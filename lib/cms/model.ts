import { DEFAULT_CONTENT } from "./content-defaults";
import { PAGE_CATALOG } from "./catalog";
import { DEFAULT_VISUAL_COPY } from "./visual-copy";
import { parseTicker, type TickerSettings } from "./ticker";
import { parseFridayReports } from "./friday-reports";
import { parseHomeAppearance, parseNavigation, parseGivingPhotos, parseSlidePosition, type HomeAppearance, type NavigationMenu } from "./home-settings";
export const FONT_OPTIONS = ["DM Sans", "Playfair Display", "Arial", "Georgia", "Verdana", "Trebuchet MS"] as const;
export type FontName = (typeof FONT_OPTIONS)[number];
export const ICONS = { mosque: "⌂", heart: "♡", book: "▤", calendar: "▦", people: "♧", star: "✧", arrow: "↗", clock: "◷" };
export type IconName = keyof typeof ICONS;
export const PAGE_MODULES = { agenda: "Kalender agenda", gallery: "Galeri foto & video", organization: "Bagan takmir & remas", prayer: "Jadwal salat bulanan", khutbah: "Jadwal khutbah Jumat", calculator: "Kalkulator zakat", guides: "Panduan ibadah", reports: "Laporan bulanan" };
export const SECTION_LABELS: Record<string, string> = { hero: "Banner utama", prayer: "Jadwal salat", services: "Layanan & program", calendar: "Kalender hari besar", giving: "Donasi & nilai", updates: "Kabar kegiatan", testimonials: "Cerita jamaah", newsletter: "Ajakan menghubungi" };
export type HeroSlide = { id: string; eyebrow: string; first: string; second: string; highlight: string; description: string; image: string; caption: string; poster: boolean; href?:string; positionX?:number; positionY?:number; mobileImage?:string;mobilePositionX?:number;mobilePositionY?:number;mobileFit?:"cover"|"contain";mobilePoster?:boolean;mobileShadeOpacity?:number };
export type CmsBlock = { id: string; type: "text" | "image" | "table" | "cards" | "cta" | "divider" | "module"; module?: keyof typeof PAGE_MODULES; title: string; text: string; imageUrl: string; alt: string; icon: IconName; tone: "cream" | "green" | "white"; align: "left" | "center"; columns: 1 | 2 | 3; href: string; buttonLabel: string; headers: string[]; rows: string[][]; items: { title: string; text: string; icon: IconName; href: string }[] };
export type CmsPage = { id: string; path: string; title: string; blocks: CmsBlock[]; mode?: "builtin" | "custom"; intro?: string; coverUrl?: string };
export type SiteDocument = {
  schemaVersion: 1;
  identity: { name: string; tagline: string; logoUrl: string; footerLogoWhite: boolean; address: string; email: string; phone: string };
  theme: { primary: string; deep: string; gold: string; cream: string; ink: string; headingFont: FontName; bodyFont: FontName; radius: number; spacing: "compact" | "normal" | "spacious" };
  home: { sections: { id: string; enabled: boolean }[]; slides: HeroSlide[]; ticker?: TickerSettings; appearance?:HomeAppearance; navigation?:NavigationMenu[]; givingPhotos?:{id:string;image:string}[] };
  pages: CmsPage[];
  content?: typeof DEFAULT_CONTENT;
  pageCopy?: Record<string, Record<string,string>>;
};
export type CmsMedia = { id: string; name: string; url: string; createdAt: string; size: number };
export type CmsVersion = { id: string; revision: number; createdAt: string; document: SiteDocument };

export function newId() { return crypto.randomUUID(); }
export function createBlock(type: CmsBlock["type"]): CmsBlock {
  return { id: newId(), type, title: type === "table" ? "Tabel informasi" : "Bagian baru", text: "Tuliskan informasi untuk jamaah di sini.", imageUrl: "", alt: "", icon: "star", tone: "cream", align: "left", columns: 3, href: "/kontak", buttonLabel: "Selengkapnya", headers: ["Nama", "Keterangan"], rows: [["Contoh", "Isi keterangan"]], items: [{ title: "Judul kartu", text: "Keterangan singkat.", icon: "heart", href: "/kontak" }] };
}

const record = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("Format dokumen tidak valid.");
  return v as Record<string, unknown>;
};
const text = (v: unknown, max = 5000) => { if (typeof v !== "string" || v.length > max) throw new Error("Teks kosong atau terlalu panjang."); return v; };
const list = (v: unknown, max: number): unknown[] => { if (!Array.isArray(v) || v.length > max) throw new Error("Jumlah item melebihi batas."); return v; };
const pick = <T extends string>(v: unknown, values: readonly T[]): T => { if (!values.includes(v as T)) throw new Error("Pilihan pengaturan tidak valid."); return v as T; };
const bool = (v: unknown) => { if (typeof v !== "boolean") throw new Error("Pengaturan tampil/sembunyi tidak valid."); return v; };
const identifier = (v: unknown) => { const s = text(v, 100); if (!/^[a-zA-Z0-9_-]+$/.test(s)) throw new Error("ID tidak valid."); return s; };
const color = (v: unknown) => { const s = text(v, 7); if (!/^#[\da-f]{6}$/i.test(s)) throw new Error("Warna harus berformat #RRGGBB."); return s; };
export function safeHref(v: unknown) {
  const s = text(v, 2048).trim();
  if (!s || (/^(\/(?!\/)|#)/.test(s) && !/[\\\u0000-\u0020]/.test(s))) return s;
  if (/^(https:\/\/|mailto:|tel:)/i.test(s) && !/[\u0000-\u0020]/.test(s)) return s;
  throw new Error("Tautan harus berupa alamat website HTTPS, path lokal, email, atau telepon.");
}
export function safeImage(v: unknown) {
  const s = text(v, 1800000).trim();
  if (!s || (/^\/(?!\/)/.test(s) && !/[\\\u0000-\u001f]/.test(s)) || /^https:\/\/[^\s]+$/i.test(s) || /^data:image\/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(s)) return s;
  throw new Error("Gambar harus berupa file PNG/JPG/WebP/GIF atau URL HTTPS.");
}
function parseBlock(input: unknown): CmsBlock {
  const b = record(input);
  const headers = list(b.headers, 12).map(v => text(v, 200));
  const rows = list(b.rows, 100).map(r => list(r, 12).map(v => text(v, 1000)));
  if (!headers.length || rows.some(r => r.length !== headers.length)) throw new Error("Setiap baris tabel harus memiliki jumlah kolom yang sama.");
  return { id: identifier(b.id), type: pick(b.type, ["text", "image", "table", "cards", "cta", "divider", "module"]), module: b.module === undefined ? "agenda" : pick(b.module,Object.keys(PAGE_MODULES) as (keyof typeof PAGE_MODULES)[]), title: text(b.title, 200), text: text(b.text, 10000), imageUrl: safeImage(b.imageUrl), alt: text(b.alt, 300), icon: pick(b.icon, Object.keys(ICONS) as IconName[]), tone: pick(b.tone, ["cream", "green", "white"]), align: pick(b.align, ["left", "center"]), columns: b.columns === 1 || b.columns === 2 || b.columns === 3 ? b.columns : 3, href: safeHref(b.href), buttonLabel: text(b.buttonLabel, 100), headers, rows, items: list(b.items, 24).map(value => { const item = record(value); return { title: text(item.title, 200), text: text(item.text), icon: pick(item.icon, Object.keys(ICONS) as IconName[]), href: safeHref(item.href) }; }) };
}
export function parseDocument(input: unknown): SiteDocument {
  if (new TextEncoder().encode(JSON.stringify(input)).length > 1800000) throw new Error("Dokumen terlalu besar. Gunakan URL gambar dari Supabase Storage dan kurangi gambar lokal di dalam draf.");
  const d = record(input), i = record(d.identity), t = record(d.theme), h = record(d.home);
  if (d.schemaVersion !== 1) throw new Error("Versi dokumen tidak didukung.");
  const name = text(i.name, 120).trim();
  if (!name) throw new Error("Nama masjid wajib diisi.");
  const sections = list(h.sections, 8).map(v => { const s = record(v); return { id: pick(s.id, Object.keys(SECTION_LABELS)), enabled: bool(s.enabled) }; });
  if (new Set(sections.map(s => s.id)).size !== 8) throw new Error("Delapan bagian beranda harus tetap terdaftar. Gunakan tombol tampil/sembunyi.");
  const slides = list(h.slides, 12).map(v => { const s = record(v);
    if(s.mobileShadeOpacity!==undefined&&(typeof s.mobileShadeOpacity!=="number"||!Number.isFinite(s.mobileShadeOpacity)||s.mobileShadeOpacity<0||s.mobileShadeOpacity>1))throw new Error("Lapisan banner mobile harus 0–1.");
    return { id: identifier(s.id), eyebrow: text(s.eyebrow, 160), first: text(s.first, 120), second: text(s.second, 120), highlight: text(s.highlight, 120), description: text(s.description, 500), image: safeImage(s.image), caption: text(s.caption, 160), poster: bool(s.poster), href:s.href===undefined?"/kegiatan":safeHref(s.href), positionX:parseSlidePosition(s.positionX),positionY:parseSlidePosition(s.positionY??49), mobileImage:s.mobileImage===undefined?"":safeImage(s.mobileImage),mobilePositionX:parseSlidePosition(s.mobilePositionX),mobilePositionY:parseSlidePosition(s.mobilePositionY),mobileFit:s.mobileFit===undefined?(bool(s.poster)?"contain" as const:"cover" as const):pick(s.mobileFit,["cover","contain"]),...(s.mobilePoster===undefined?{}:{mobilePoster:bool(s.mobilePoster)}),...(s.mobileShadeOpacity===undefined?{}:{mobileShadeOpacity:s.mobileShadeOpacity as number}) };
  });
  if (!slides.length || new Set(slides.map(s=>s.id)).size !== slides.length) throw new Error("Banner minimal satu slide dengan ID yang berbeda.");
  const pages = list(d.pages, 100).map(v => { const p = record(v), path = text(p.path, 160); if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(path) || path.startsWith("/backoffice") || path.startsWith("/api") || path.startsWith("/panitia")) throw new Error("Path halaman tidak valid."); const blocks = list(p.blocks, 30).map(parseBlock); if (new Set(blocks.map(b=>b.id)).size !== blocks.length) throw new Error("ID blok harus berbeda."); return { id: identifier(p.id), path, title: text(p.title, 160), blocks, mode: p.mode === undefined ? "builtin" as const : pick(p.mode, ["builtin", "custom"]), intro: p.intro === undefined ? "" : text(p.intro), coverUrl: p.coverUrl === undefined ? "" : safeImage(p.coverUrl) }; });
  if (new Set(pages.map(p=>p.path)).size !== pages.length || new Set(pages.map(p=>p.id)).size !== pages.length || !pages.some(p=>p.path==="/")) throw new Error("ID dan path halaman harus berbeda dan beranda wajib tersedia.");
  for (const entry of PAGE_CATALOG) if (!pages.some(p=>p.path===entry.path)) { let id=entry.id,index=0; while(pages.some(p=>p.id===id))id='catalog-'+entry.id+'-'+(++index); pages.push({id,path:entry.path,title:entry.title,blocks:[],mode:'builtin',intro:'',coverUrl:''}); }
  if(pages.length>100)throw new Error('Jumlah halaman termasuk seluruh submenu maksimal 100.');
  const content = parseContent(d.content);
  const copySource=d.pageCopy===undefined?{}:record(d.pageCopy),pageCopy:Record<string,Record<string,string>>={};
  for(const [route,defaults] of Object.entries(DEFAULT_VISUAL_COPY)){
    const values=copySource[route]===undefined?{}:record(copySource[route]);pageCopy[route]={};
    for(const [key,fallback] of Object.entries(defaults)){const value=values[key]===undefined?fallback:values[key];pageCopy[route][key]=key.startsWith("href_")?safeHref(value):key.startsWith("image_")?safeImage(value):text(value,10000);}
  }
  if (typeof t.radius !== "number" || !Number.isFinite(t.radius) || t.radius < 0 || t.radius > 24) throw new Error("Radius harus 0–24.");
  return { schemaVersion: 1, identity: { name, tagline: text(i.tagline, 160), logoUrl: safeImage(i.logoUrl), footerLogoWhite: bool(i.footerLogoWhite), address: text(i.address, 500), email: text(i.email, 160), phone: text(i.phone, 80) }, theme: { primary: color(t.primary), deep: color(t.deep), gold: color(t.gold), cream: color(t.cream), ink: color(t.ink), headingFont: pick(t.headingFont, FONT_OPTIONS), bodyFont: pick(t.bodyFont, FONT_OPTIONS), radius: t.radius, spacing: pick(t.spacing, ["compact", "normal", "spacious"]) }, home: { sections, slides, ticker: parseTicker(h.ticker),appearance:parseHomeAppearance(h.appearance??{layout:{sectionSpacing:t.spacing==="compact"?32:t.spacing==="spacious"?80:52,mobileSectionSpacing:t.spacing==="compact"?24:t.spacing==="spacious"?48:32}},safeHref),navigation:parseNavigation(h.navigation,safeHref),givingPhotos:parseGivingPhotos(h.givingPhotos,safeImage) }, pages, content, pageCopy };
}

function parseContent(input: unknown): typeof DEFAULT_CONTENT {
  if (input === undefined) return structuredClone(DEFAULT_CONTENT);
  const source=record(input);
  function shape(value: unknown, sample: unknown, key: string): unknown {
    if(key==='fridayReports')return parseFridayReports(value);
    if (Array.isArray(sample)) {
      const values=list(value, key==='photos'?50:200);
      if(['advisors','deputies','divisions'].includes(key)&&values.length!==sample.length)throw new Error('Jumlah tingkat bagan tidak boleh berubah; edit judul dan anggotanya.');
      if (key==='organizations' && values.length!==2) throw new Error('Struktur takmir dan remas harus tetap tersedia.');
      if (key==='khutbah' && values.length!==6) throw new Error('Jadwal memuat enam Jumat.');
      if (key==='galleries' && !values.length) throw new Error('Galeri minimal satu album.');
      return values.map((item,index)=>shape(item,key==='readings'?{title:'',arabic:'',latin:'',meaning:'',note:''}:sample[key==='organizations'?index:0], key==='organizations'?'organization':key==='agenda'?'event':key==='galleries'?'gallery':key==='guides'?'guide':key==='reports'?'report':key==='photos'?'image':key==='members'?'member':key==='advisors'||key==='deputies'||key==='divisions'?'group':key));
    }
    if (sample && typeof sample==='object') {
      const v=record(value), template=sample as Record<string,unknown>, result:Record<string,unknown>={};
      for(const field of Object.keys(template)) result[field]=shape(v[field]===undefined?template[field]:v[field],template[field],field);
      if(key==='organization' && (!['takmir','remas'].includes(String(result.id)) || (result.divisions as unknown[]).length!==6 || (result.id==='takmir' && (result.advisors as unknown[]).length!==3))) throw new Error('Susunan bagan pengurus tidak valid.');
      if(key==='guide' && (!/^\d{2,3}$/.test(String(result.number)) || !['Panduan salat','Doa & amalan','Tahlil & istigasah','Sholawat'].includes(String(result.category))))throw new Error('ID atau kategori panduan tidak valid.');
      if(key==='report' && !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(result.period)))throw new Error('Periode laporan harus YYYY-MM.');
      if(key==='report'){
        const photos=result.photos as string[],captions=result.photoCaptions as string[];
        while(photos.length<3)photos.push('');
        while(captions.length<Math.max(3,photos.length))captions.push(`Dokumentasi ${captions.length+1}`);
      }
      if(key==='event') { const e=result; if(!Number.isInteger(e.year)||!Number.isInteger(e.month)||!Number.isInteger(e.day)||Number(e.year)<1900||Number(e.year)>2200||Number(e.month)<1||Number(e.month)>12||Number(e.day)<1||Number(e.day)>new Date(Date.UTC(Number(e.year),Number(e.month),0)).getUTCDate()||!['green','sage','gold'].includes(String(e.theme)))throw new Error('Tanggal atau tema agenda tidak valid.'); }
      return result;
    }
    if(typeof sample==='boolean') return bool(value);
    if(typeof sample==='number') { if(['positionX','positionY','shade'].includes(key)&&(typeof value!=='number'||!Number.isFinite(value)||value<0||value>100))throw new Error('Posisi dan lapisan latar harus 0-100%.'); if(['subuh','zuhur','asar','magrib','isya'].includes(key) && (typeof value!=='number'||!Number.isInteger(value)||value<0||value>120))throw new Error('Jeda iqamah harus 0-120 menit.'); if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1000000000000000)throw new Error('Angka konten tidak valid.'); return value; }
    // Uploaded images may be data URLs in local mode. Validate their image
    // budget before the ordinary text limit; a real photo commonly exceeds 10 KB.
    if(['poster','cover','image','imageUrl','logoUrl','photoUrl','qrisUrl'].includes(key)||/PhotoUrl$/.test(key))return safeImage(value);
    if(['href','url','videoUrl','mapsUrl','embedUrl','confirmationHref'].includes(key))return safeHref(value);
    return text(value,10000);
  }
  const result:Record<string,unknown>={};for(const [key,value]of Object.entries(DEFAULT_CONTENT))result[key]=shape(source[key]===undefined?value:source[key],value,key);
  const reports=result.reports as {period:string}[];if(new Set(reports.map(r=>r.period)).size!==reports.length)throw new Error("Periode laporan harus berbeda.");
  const guides=result.guides as {number:string}[];if(new Set(guides.map(g=>g.number)).size!==guides.length)throw new Error("ID panduan harus berbeda.");
  const events=result.agenda as {id:string}[];if(new Set(events.map(e=>e.id)).size!==events.length)throw new Error('ID agenda harus berbeda.');
  const organizations=result.organizations as {id:string}[];if(organizations[0].id!=='takmir'||organizations[1].id!=='remas')throw new Error('Urutan bagan takmir dan remas harus tetap.');
  return result as typeof DEFAULT_CONTENT;
}
