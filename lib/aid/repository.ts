import { getSupabase } from "../cms/supabase";
import type { AidData, AidProgram, AidSummary } from "./model";
import type { ImportedRecipient } from "./recipient-import";
import { periodError } from "./periods";
function client() { const value = getSupabase(); if (!value) throw new Error("Hubungkan Supabase untuk mengelola data panitia."); return value; }
function fail(error: { message: string; code?: string } | null) { if (error) throw Object.assign(new Error(periodError(error)), { code: error.code }); }
export async function loadAid(program:AidProgram,periodId:string): Promise<AidData> {
  const keys = ["teams", "couriers", "recipients", "receipts", "allocations", "deliveries"] as const;
  const entries = await Promise.all(keys.map(async key => {
    const rows: unknown[] = [];
    for (let start = 0; ; start += 500) {
      let query=client().from(`aid_${key}`).select("*").order("created_at", { ascending: false }).order("id");
      if(key!=="teams"&&key!=="couriers")query=query.eq("period_id",periodId);
      if(key==="recipients"||key==="receipts")query=query.eq("program",program);
      const result = await query.range(start, start + 499); fail(result.error);
      rows.push(...(result.data || [])); if ((result.data?.length || 0) < 500) break;
    }
    return [key, rows];
  }));
  return Object.fromEntries(entries) as AidData;
}
export async function aidRpc(name: "receive" | "prepare" | "allocate" | "deliver" | "close_allocation" | "prepare_qurban_global" | "allocate_qurban_global" | "deliver_qurban_global" | "close_qurban_allocation", args: Record<string, unknown>,periodId:string) { const result = await client().rpc(`aid_period_${name}`, {...args,p_period:periodId}); if (result.error?.code === "PGRST202" && name.includes("qurban")) throw new Error("Aktifkan pengelolaan qurban melalui panel aktivasi database terlebih dahulu."); fail(result.error); return result.data; }
export async function saveAidRecord(table: "recipients" | "teams" | "couriers", value: Record<string, unknown>, id?: string,periodId?:string) {
  if(table==="recipients"&&!periodId)throw new Error("Pilih periode penerima terlebih dahulu.");
  const query = client().from(`aid_${table}`),payload=table==="recipients"?{...value,period_id:periodId}:value;let update=id?query.update(payload).eq("id",id):null;if(update&&table==="recipients")update=update.eq("period_id",periodId!);const result=update?await update.select("id").single():await query.insert(payload).select("id").single();
  if (table === "recipients" && result.error && ["PGRST204", "42703"].includes(result.error.code)) throw new Error("Kolom penerima belum diperbarui. Gunakan panel aktivasi database pada halaman pengelolaan yang dipilih, lalu coba lagi.");
  fail(result.error); return result.data?.id as string;
}
export async function importZakatRecipients(rows: ImportedRecipient[],periodId:string): Promise<{ inserted: number; skipped: number }> {
  const result = await client().rpc("aid_period_import_recipients", { p_program:"zakat",p_rows: rows,p_period:periodId });
  if (result.error && ["PGRST202", "42703", "42883"].includes(result.error.code)) throw new Error("Fitur impor belum diaktifkan di database. Gunakan aktivasi periode pada Kontrol zakat, lalu coba lagi.");
  fail(result.error);
  return result.data as { inserted: number; skipped: number };
}
export async function importQurbanRecipients(rows: ImportedRecipient[],periodId:string): Promise<{ inserted: number; skipped: number }> {
  const result = await client().rpc("aid_period_import_recipients", { p_program:"qurban",p_rows: rows,p_period:periodId });
  if (result.error && ["PGRST202", "42703", "42883"].includes(result.error.code)) throw new Error("Aktifkan pengelolaan qurban melalui panel aktivasi database terlebih dahulu.");
  fail(result.error); return result.data as { inserted: number; skipped: number };
}
export async function deleteAidRecipient(id: string, program: AidProgram,periodId:string) {
  const session = await client().auth.getSession();
  const token = session.data.session?.access_token;
  if (!token) throw new Error("Masuk kembali sebagai pengurus untuk menghapus penerima.");
  const response = await fetch(`/api/backoffice/recipients/${encodeURIComponent(id)}?program=${program}&period=${encodeURIComponent(periodId)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Penerima belum dapat dihapus.");
}
export async function uploadHousePhoto(file: File) {
  const ext = ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext || file.size > 5242880) throw new Error("Foto rumah harus PNG/JPG/WebP, maksimal 5 MB.");
  const path = `recipients/${crypto.randomUUID()}.${ext}`;
  const result = await client().storage.from("aid-private").upload(path, file, { contentType: file.type, upsert: false }); fail(result.error); return path;
}
export async function housePhotoUrl(path: string) { const result = await client().storage.from("aid-private").createSignedUrl(path, 300); fail(result.error); return result.data?.signedUrl || ""; }
export async function publicAidSummary(program: AidProgram,periodId?:string): Promise<AidSummary | null> {
  const db = getSupabase(); if (!db) return null;
  const result = await db.rpc("aid_period_public_summary", { p_program: program,p_period:periodId||null }); fail(result.error);
  const summary=result.data as AidSummary & {period?:{id:string}};
  if(program==="zakat"&&summary){
    // Pin both units to the same period, even when the active year changes mid-request.
    try{const cash=await db.rpc("aid_cash_public_summary",{p_period:summary.period?.id||periodId||null});if(!cash.error)summary.cash=cash.data;}catch{/* Bag totals remain available when cash setup is pending. */}
  }
  return summary;
}
