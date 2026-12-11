import fs from "node:fs/promises";
import writeXlsxFile from "write-excel-file/node";

const heading = text => ({ value: text, fontWeight: "bold", color: "#FFFFFF", backgroundColor: "#173B2F", height: 28 });
const cell = value => ({ value, type: String, wrap: true });
const statuses = ["Fakir", "Miskin", "Amil", "Mualaf", "Riqab", "Gharimin", "Fisabilillah", "Ibnu Sabil"];
await fs.mkdir("public/templates", { recursive: true });
await writeXlsxFile([
  { sheet: "Penerima Zakat", columns: [{ width: 30 }, { width: 22 }, { width: 65 }, { width: 22 }, { width: 50 }], data: [
    ["nama penerima", "status", "alamat", "jumlah kantong", "catatan"].map(heading),
  ], stickyRowsCount: 1 },
  { sheet: "Panduan", columns: [{ width: 25 }, { width: 105 }], data: [
    ["PANDUAN", "IMPOR PENERIMA ZAKAT · MASJID NURUL IMAN"].map(heading),
    [cell("Pengisian"), cell("Isi lembar Penerima Zakat mulai baris 2. Jangan mengubah nama kolom. Maksimal 1.000 penerima per file .xlsx (5 MB).")],
    [cell("Kolom wajib"), cell("Hanya nama penerima, status, dan alamat. File dengan tiga kolom ini sudah bisa diimpor. Kolom no dari file lama diabaikan.")],
    [cell("nama penerima"), cell("Nama lengkap, maksimal 150 karakter.")],
    [cell("status"), cell("Pilih salah satu dari 8 golongan di bawah. Muallaf dan fi sabilillah juga dikenali.")],
    [cell("alamat"), cell("Alamat lengkap, maksimal 1.000 karakter.")],
    [cell("jumlah kantong (opsional)"), cell("Bilangan bulat 1 sampai 1.000.000; kosongkan jika belum ditentukan. Rencana pembagian ini belum mengurangi stok.")],
    [cell("catatan (opsional)"), cell("Profil, kebutuhan, atau catatan penerima, maksimal 2.000 karakter. Boleh kosong.")],
    ...statuses.map(status => [cell("Status yang diterima"), cell(status)]),
    [cell("Pemeriksaan"), cell("Unggah file di Kontrol zakat → Data penerima. Periksa pratinjau sebelum menekan Impor penerima. Nama dan alamat yang sama dilewati; penerima lama tidak ditimpa.")],
    [cell("Crosscheck"), cell("Alamat, status, jumlah kantong, dan catatan dapat diedit pada pratinjau sebelum impor. Sesudah impor, gunakan Edit untuk memperbaruinya.")],
    [cell("Rujukan"), cell("QS At-Taubah: 60; BAZNAS: https://baznas.go.id/artikel-show/Siapa-Saja-yang-Berhak-Menerima-Zakat:-Mengenal-8-Asnaf/2562")],
  ] },
]).toFile("public/templates/penerima-zakat.xlsx");
console.log("Template siap: public/templates/penerima-zakat.xlsx");
