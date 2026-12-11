import { parseDocument, type SiteDocument } from "./model";
export type VisualKind = "text" | "href" | "image" | "number" | "context";
export type VisualTarget = { path: string; kind: VisualKind; label: string; frame?: { width: number; height: number } };
export type VisualSelection = { title: string; targets: VisualTarget[] };
const forbidden = new Set(["__proto__", "prototype", "constructor", "length"]);
export function visualIndexOf(array:unknown,item:unknown):number {return Array.isArray(array)?array.indexOf(item):-1;}
export function editablePath(path: string): boolean {
  const keys=path.split(".");
  return path.length<500 && keys.length>1 && (["content","pageCopy","pages","identity"].includes(keys[0]) || (keys[0]==="home" && ["slides","navigation","appearance","givingPhotos"].includes(keys[1]))) && keys.every(key=>!!key&&!forbidden.has(key));
}
export function readPath(document: SiteDocument, path: string): unknown {
  if(!editablePath(path))return undefined;
  let value:unknown=document;
  for(const key of path.split(".")){if(value===null||typeof value!=="object")return undefined;value=(value as Record<string,unknown>)[key];}
  return value;
}
export function patchVisual(document: SiteDocument, values: {path:string;value:unknown}[]): SiteDocument {
  const next=parseDocument(document);
  for(const patch of values){
    if(!editablePath(patch.path))throw new Error("Bagian yang dipilih tidak dapat diedit.");
    const keys=patch.path.split(".");let target:unknown=next;
    for(const key of keys.slice(0,-1)){if(target===null||typeof target!=="object"||!Object.hasOwn(target,key))throw new Error("Bagian ini sudah berubah. Pilih kembali pada halaman.");target=(target as Record<string,unknown>)[key];}
    const key=keys.at(-1)!;
    if(target===null||typeof target!=="object"||!Object.hasOwn(target,key))throw new Error("Bagian ini tidak tersedia.");
    (target as Record<string,unknown>)[key]=patch.value;
  }
  return parseDocument(next);
}
export function fieldLabel(path:string,kind?:VisualKind):string {
  const key=path.split(".").at(-1)||"";
  if(/^content\.fridayReports\.\d+$/.test(path))return "Infak Jumat & kas mingguan";
  if(/^content\.guides\.\d+\.steps\.\d+$/.test(path))return `Langkah ${Number(key)+1}`;
  if(/^content\.guides\.\d+\.readings\.\d+\./.test(path))return ({title:"Judul bacaan",arabic:"Bacaan Arab",latin:"Bacaan latin",meaning:"Arti / terjemahan",note:"Catatan bacaan"} as Record<string,string>)[key]||"Bacaan";
  if(path==="content.contact.cover")return "Gambar latar alamat & peta lokasi";
  if(/^content\.backgrounds\.[^.]+$/.test(path))return "Latar belakang bagian ini";
  if(/^content\.reports\.\d+$/.test(path))return "Pengaturan laporan bulan ini";
  if(/^content\.reports\.\d+\.categories$/.test(path))return "Rincian total penyaluran";
  if(/^content\.reports\.\d+\.photos\.\d+$/.test(path))return `Foto dokumentasi ${Number(key)+1}`;
  if(/^content\.reports\.\d+\.photoCaptions\.\d+$/.test(path))return `Keterangan foto ${Number(key)+1}`;
  if(kind==="href"||key.startsWith("href_"))return "Tujuan tautan";
  if(kind==="image"||/photo|poster|cover|qris|logo|image/i.test(key))return "Gambar";
  if(/judul|title/.test(key))return "Judul";
  if(/paragraf|description|meaning|text|lead|teks_|tautan_/.test(key))return "Isi teks";
  if(key==='buttonLabel')return "Tulisan tombol";
  return ({name:"Nama",title:"Judul",speaker:"Nama khatib",theme:"Tema khutbah",amount:"Nominal rupiah",address:"Alamat",email:"Alamat email",phone:"Nomor telepon",latin:"Bacaan latin",arabic:"Bacaan Arab",source:"Sumber rujukan",time:"Waktu",location:"Lokasi",number:"Nomor",bank:"Nama bank",holder:"Atas nama",event:"Nama hari besar",faith:"Agama",date:"Tanggal",year:"Tahun",day:"Tanggal",month:"Bulan",notes:"Catatan"} as Record<string,string>)[key]||"Teks yang dipilih";
}
