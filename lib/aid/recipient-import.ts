import { parseAsnaf, type Asnaf } from "./asnaf";
import type { AidProgram } from "./model";

export const MAX_IMPORT_ROWS = 1000;
export type ImportedRecipient = { name: string; asnaf: Asnaf | null; address: string; planned_bags: number | null; notes: string };
export type ImportRow = { row: number; name: string; address: string; originalStatus: string; asnaf: Asnaf | null; planned_bags: string; notes: string };
type ExistingRecipient = { name: string; address: string; program: string };
export type CheckedRow = ImportRow & { errors: string[]; duplicate: string | null };
export function normalizeRecipientText(value: string) { return value.trim().replace(/\s+/g, " ").toLowerCase(); }
const key = (name: string, address: string) => JSON.stringify([normalizeRecipientText(name), normalizeRecipientText(address)]);
const text = (value: unknown) => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : typeof value === "number" && Number.isFinite(value) ? String(value) : "";
const headerKey = (value: unknown) => text(value).toLowerCase().replace(/[^a-z]/g, "");
const headers: Record<string, keyof ImportedRecipient> = { nama: "name", namapenerima: "name", status: "asnaf", asnaf: "asnaf", golongan: "asnaf", statuspenerima: "asnaf", alamat: "address", alamatlengkap: "address", jumlahkantong: "planned_bags", jmlkantong: "planned_bags", kantong: "planned_bags", jumlahkantongditerima: "planned_bags", catatan: "notes", profil: "notes", kebutuhan: "notes" };
export function parsePlannedBags(value: string): number | null {
  if (!value.trim()) return null;
  if (!/^\d+$/.test(value.trim()) || Number(value) < 1 || Number(value) > 1000000) throw new Error("Jumlah kantong harus bilangan bulat 1–1.000.000, atau kosongkan jika belum ditentukan.");
  return Number(value);
}
export function recipientImportPayload(row: ImportRow, program: AidProgram = "zakat"): ImportedRecipient {
  if (program === "zakat" && !row.asnaf) throw new Error("Pilih status penerima.");
  return { name: row.name.trim(), asnaf: program === "zakat" ? row.asnaf : null, address: row.address.trim(), planned_bags: parsePlannedBags(row.planned_bags), notes: row.notes.trim() };
}

export function parseRecipientSheet(data: unknown[][], program: AidProgram = "zakat"): ImportRow[] {
  const required = program === "zakat" ? ["name", "asnaf", "address"] : ["name", "address"];
  const headerIndex = data.slice(0, 20).findIndex(row => required.every(field => row.some(cell => headers[headerKey(cell)] === field)));
  if (headerIndex < 0) throw new Error(`Kolom wajib: nama penerima | ${program === "zakat" ? "status | " : ""}alamat. Jumlah kantong dan catatan boleh ditambahkan. Unduh template untuk contoh susunannya.`);
  const indexes: Partial<Record<keyof ImportedRecipient, number>> = {};
  data[headerIndex].forEach((cell, i) => {
    const field = headers[headerKey(cell)]; if (!field || (program === "qurban" && field === "asnaf")) return;
    if (indexes[field] !== undefined) throw new Error(`Kolom ${text(cell)} terdeteksi lebih dari satu kali.`);
    indexes[field] = i;
  });
  const rows: ImportRow[] = [];
  for (let i = headerIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (Object.values(indexes).every(index => row[index] == null || text(row[index]) === "")) continue;
    const get = (field: keyof ImportedRecipient) => indexes[field] === undefined ? "" : text(row[indexes[field]!]);
    const originalStatus = get("asnaf");
    rows.push({ row: i + 1, name: get("name"), address: get("address"), originalStatus, asnaf: parseAsnaf(originalStatus), planned_bags: get("planned_bags"), notes: get("notes") });
    if (rows.length > MAX_IMPORT_ROWS) throw new Error("Maksimal 1.000 penerima per impor. Pisahkan data menjadi beberapa file.");
  }
  if (!rows.length) throw new Error("Belum ada data penerima di lembar ini. Isi baris di bawah judul kolom terlebih dahulu.");
  return rows;
}

export function checkImportRows(rows: ImportRow[], existing: ExistingRecipient[], program: AidProgram = "zakat"): CheckedRow[] {
  const registered = new Set(existing.filter(r => r.program === program).map(r => key(r.name, r.address)));
  const seen = new Set<string>();
  return rows.map(row => {
    const errors: string[] = [];
    if (!/\p{L}/u.test(row.name) || row.name.trim().length > 150) errors.push("Isi nama penerima (maks. 150 karakter).");
    if (!row.address.trim() || row.address.trim().length > 1000) errors.push("Isi alamat (maks. 1.000 karakter).");
    if (program === "zakat" && !row.asnaf) errors.push("Pilih salah satu dari 8 golongan penerima.");
    try { parsePlannedBags(row.planned_bags); } catch (e) { errors.push((e as Error).message); }
    if (row.notes.trim().length > 2000) errors.push("Catatan maksimal 2.000 karakter.");
    const identity = key(row.name, row.address);
    const duplicate = !row.name || !row.address ? null : registered.has(identity) ? "Sudah terdaftar" : seen.has(identity) ? "Duplikat dalam file" : null;
    // A malformed first occurrence must not hide a later, valid row.
    if (!errors.length) seen.add(identity);
    return { ...row, errors, duplicate };
  });
}

// XLSX is a ZIP archive. Check expansion before the spreadsheet parser unpacks it.
export function validateWorkbookArchive(buffer: ArrayBuffer) {
  if (buffer.byteLength > 5 * 1024 * 1024) throw new Error("File Excel maksimal 5 MB.");
  const view = new DataView(buffer);
  let end = -1;
  for (let i = view.byteLength - 22; i >= Math.max(0, view.byteLength - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50 && i + 22 + view.getUint16(i + 20, true) === view.byteLength) { end = i; break; }
  }
  if (end < 0 || view.getUint16(end + 4, true) !== 0 || view.getUint16(end + 6, true) !== 0) throw new Error("File bukan Excel .xlsx yang didukung. Simpan ulang sebagai .xlsx tanpa kata sandi.");
  const count = view.getUint16(end + 10, true), size = view.getUint32(end + 12, true), start = view.getUint32(end + 16, true);
  if (count > 1000 || start + size !== end) throw new Error("Struktur Excel terlalu besar atau tidak didukung. Gunakan template yang tersedia.");
  let offset = start, total = 0; const names = new Set<string>();
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50 || (view.getUint16(offset + 8, true) & 1)) throw new Error("File Excel rusak atau terkunci. Simpan ulang tanpa kata sandi.");
    total += view.getUint32(offset + 24, true);
    const length = view.getUint16(offset + 28, true), next = offset + 46 + length + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
    if (next > end || total > 25 * 1024 * 1024) throw new Error("Isi Excel terlalu besar. Hapus lembar yang tidak diperlukan lalu unggah ulang.");
    names.add(new TextDecoder().decode(new Uint8Array(buffer, offset + 46, length)));
    offset = next;
  }
  if (offset !== end || !names.has("[Content_Types].xml") || !names.has("xl/workbook.xml")) throw new Error("Gunakan berkas Excel .xlsx yang valid.");
}
