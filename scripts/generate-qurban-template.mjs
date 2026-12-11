import fs from "node:fs/promises";
import writeXlsxFile from "write-excel-file/node";
const heading = value => ({ value, fontWeight: "bold", color: "#FFFFFF", backgroundColor: "#173B2F", height: 28 });
const cell = value => ({ value, type: String, wrap: true });
await fs.mkdir("public/templates", { recursive: true });
await writeXlsxFile([
  { sheet: "Penerima Qurban", columns: [{ width: 30 }, { width: 65 }, { width: 22 }, { width: 50 }], stickyRowsCount: 1, data: [["nama penerima", "alamat", "jumlah kantong", "catatan"].map(heading)] },
  { sheet: "Panduan", columns: [{ width: 28 }, { width: 105 }], data: [
    ["PANDUAN", "IMPOR PENERIMA QURBAN · MASJID NURUL IMAN"].map(heading),
    [cell("Kolom wajib"), cell("Hanya nama penerima dan alamat. Tidak ada kolom status/asnaf. File dengan dua kolom wajib sudah dapat diimpor.")],
    [cell("nama penerima"), cell("Nama lengkap maksimal 150 karakter.")],
    [cell("alamat"), cell("Alamat lengkap maksimal 1.000 karakter; dapat dikoreksi di pratinjau impor.")],
    [cell("jumlah kantong (opsional)"), cell("Rencana kantong daging gabungan sapi dan kambing. Isi bilangan bulat 1–1.000.000, atau kosongkan jika belum ditentukan.")],
    [cell("catatan (opsional)"), cell("Profil, kebutuhan, atau catatan tambahan maksimal 2.000 karakter.")],
    [cell("Cara mengimpor"), cell("Kontrol qurban → Data penerima → pilih Excel .xlsx → periksa/koreksi alamat dan jumlah kantong → Impor penerima. Maksimal 5 MB dan 1.000 penerima per file.")],
    [cell("Duplikat"), cell("Nama dan alamat yang sama dalam daftar qurban dilewati; data zakat tetap terpisah. Penerima lama tidak ditimpa. Gunakan Edit untuk memperbarui penerima yang sudah ada.")],
    [cell("Jumlah diterima"), cell("Bertambah otomatis setelah anggota mencatat penyerahan kantong. Jumlah dalam Excel adalah rencana, bukan bukti penyerahan.")],
  ] },
]).toFile("public/templates/penerima-qurban.xlsx");
console.log("Template siap: public/templates/penerima-qurban.xlsx");
