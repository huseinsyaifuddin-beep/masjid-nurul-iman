import {parseCountdownTarget} from "./countdown-settings";
// Old drafts receive missing settings on load.
export const DEFAULT_NAVIGATION: NavigationMenu[] = [
  {
    "id": "menu-0",
    "title": "Tentang",
    "enabled": true,
    "links": [
      {
        "label": "Sejarah & profil masjid",
        "href": "/tentang/sejarah",
        "id": "link-0-0",
        "enabled": true,
        "children": []
      },
      {
        "label": "Visi, misi & nilai",
        "href": "/tentang/visi",
        "id": "link-0-1",
        "enabled": true,
        "children": []
      },
      {
        "label": "Struktur pengurus",
        "href": "/tentang/pengurus",
        "id": "link-0-2",
        "enabled": true,
        "children": []
      },
      {
        "label": "Fasilitas & layanan",
        "href": "/tentang/fasilitas",
        "id": "link-0-3",
        "enabled": true,
        "children": []
      },
      {
        "label": "Transparansi & laporan",
        "href": "/tentang/transparansi",
        "id": "link-0-4",
        "enabled": true,
        "children": []
      }
    ]
  },
  {
    "id": "menu-1",
    "title": "Jadwal salat",
    "enabled": true,
    "links": [
      {
        "label": "Jadwal harian & iqamah",
        "href": "/jadwal-salat",
        "id": "link-1-0",
        "enabled": true,
        "children": []
      },
      {
        "label": "Panduan doa & salat",
        "href": "/panduan-ibadah",
        "id": "link-1-1",
        "enabled": true,
        "children": []
      },
      {
        "label": "Jadwal khutbah Jumat",
        "href": "/jadwal-salat/khutbah",
        "id": "link-1-2",
        "enabled": true,
        "children": []
      },
      {
        "label": "Kalender Hijriah & hari besar",
        "href": "/jadwal-salat/kalender",
        "id": "link-1-3",
        "enabled": true,
        "children": []
      }
    ]
  },
  {
    "id": "menu-2",
    "title": "Program",
    "enabled": true,
    "links": [
      {
        "label": "Zakat",
        "href": "/program/zakat",
        "children": [
          {
            "label": "Halaman utama zakat",
            "href": "/program/zakat",
            "id": "child-2-0-0",
            "enabled": true,
            "children": []
          },
          {
            "label": "Kalkulator zakat",
            "href": "/program/zakat#kalkulator",
            "id": "child-2-0-1",
            "enabled": true,
            "children": []
          },
          {
            "label": "Panduan & ketentuan",
            "href": "/program/zakat#panduan",
            "id": "child-2-0-2",
            "enabled": true,
            "children": []
          },
          {
            "label": "Penyaluran & laporan",
            "href": "/program/zakat#laporan",
            "id": "child-2-0-3",
            "enabled": true,
            "children": []
          }
        ],
        "id": "link-2-0",
        "enabled": true
      },
      {
        "label": "Qurban",
        "href": "/program/qurban",
        "children": [
          {
            "label": "Halaman utama qurban",
            "href": "/program/qurban",
            "id": "child-2-1-0",
            "enabled": true,
            "children": []
          },
          {
            "label": "Paket sapi & kambing",
            "href": "/program/qurban#paket",
            "id": "child-2-1-1",
            "enabled": true,
            "children": []
          },
          {
            "label": "Alur pendaftaran",
            "href": "/program/qurban#alur",
            "id": "child-2-1-2",
            "enabled": true,
            "children": []
          },
          {
            "label": "Laporan distribusi",
            "href": "/program/qurban#laporan",
            "id": "child-2-1-3",
            "enabled": true,
            "children": []
          }
        ],
        "id": "link-2-1",
        "enabled": true
      },
      {
        "label": "Infak, sedekah & wakaf",
        "href": "/program/infak-wakaf",
        "id": "link-2-2",
        "enabled": true,
        "children": []
      },
      {
        "label": "Pendidikan & kajian rutin",
        "href": "/program/pendidikan",
        "id": "link-2-3",
        "enabled": true,
        "children": []
      },
      {
        "label": "Santunan & sosial",
        "href": "/program/sosial",
        "id": "link-2-4",
        "enabled": true,
        "children": []
      }
    ]
  },
  {
    "id": "menu-3",
    "title": "Kegiatan",
    "enabled": true,
    "links": [
      {
        "label": "Agenda & kegiatan",
        "href": "/kegiatan",
        "id": "link-3-0",
        "enabled": true,
        "children": []
      },
      {
        "label": "Galeri dokumentasi",
        "href": "/kegiatan/galeri",
        "id": "link-3-1",
        "enabled": true,
        "children": []
      },
      {
        "label": "Artikel & berita masjid",
        "href": "/kegiatan/berita",
        "id": "link-3-2",
        "enabled": true,
        "children": []
      }
    ]
  },
  {
    "id": "menu-4",
    "title": "Kontak",
    "enabled": true,
    "links": [
      {
        "label": "Alamat & peta lokasi",
        "href": "/kontak",
        "id": "link-4-0",
        "enabled": true,
        "children": []
      },
      {
        "label": "Kontak pengurus",
        "href": "/kontak/pengurus",
        "id": "link-4-1",
        "enabled": true,
        "children": []
      },
      {
        "label": "Pertanyaan & aspirasi",
        "href": "/kontak/aspirasi",
        "id": "link-4-2",
        "enabled": true,
        "children": []
      },
      {
        "label": "Konsultasi & pinjam fasilitas",
        "href": "/kontak/konsultasi",
        "id": "link-4-3",
        "enabled": true,
        "children": []
      }
    ]
  }
];
export type NavigationLink = {id:string;label:string;href:string;enabled:boolean;children:NavigationLink[]};
export type NavigationMenu = {id:string;title:string;enabled:boolean;links:NavigationLink[]};
export const DEFAULT_HOME_APPEARANCE = {
 header:{height:82,mobileHeight:74,menuGap:28,logoSize:48,alignment:'spread' as 'spread'|'center',homeLabel:'Beranda',homeHref:'/#beranda',ctaLabel:'Dukung masjid',ctaHref:'/#donasi',showCta:true},
 hero:{height:548,mobileHeight:390,titleSize:71,mobileTitleSize:38,titleLineHeight:1.07,descriptionLineHeight:1.8,contentTop:94,descriptionGap:20,shadeOpacity:1,autoplay:true,intervalSeconds:7,transitionSeconds:1.2,showCountdown:true,actionsBottom:58,countdownPosition:'aligned' as 'aligned'|'custom',countdownBottom:110,countdownMode:'prayer' as 'prayer'|'event',countdownTitle:'Agenda masjid',countdownTarget:'',countdownFinishedText:'Acara sudah dimulai',primaryLabel:'Lihat jadwal salat',primaryHref:'/jadwal-salat',secondaryLabel:'Kenali kegiatan kami',secondaryHref:'/kegiatan'},
 layout:{sectionSpacing:52,mobileSectionSpacing:32,cardGap:19,textLineHeight:1.7,contentWidth:1172}
};
export type HomeAppearance = typeof DEFAULT_HOME_APPEARANCE;
export const DEFAULT_GIVING_PHOTOS = [
 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1100&q=85',
 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1100&q=85',
 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1100&q=85'
].map((image,index)=>({id:'giving-'+index,image}));

const ranges:Record<string,[number,number]>={height:[360,800],mobileHeight:[240,560],titleSize:[36,90],mobileTitleSize:[26,46],titleLineHeight:[1,1.6],descriptionLineHeight:[1.2,2.4],contentTop:[24,140],descriptionGap:[8,48],shadeOpacity:[0,1],intervalSeconds:[3,30],transitionSeconds:[0.2,3],actionsBottom:[24,140],countdownBottom:[0,160],sectionSpacing:[12,120],mobileSectionSpacing:[12,80],cardGap:[8,40],textLineHeight:[1.2,2.4],contentWidth:[900,1400]};
export function parseHomeAppearance(input:unknown,href:(v:unknown)=>string):HomeAppearance {
 const value=object(input??{}),result=structuredClone(DEFAULT_HOME_APPEARANCE);
 for(const group of ['header','hero','layout'] as const){const v=object(value[group]??{}),target=result[group] as Record<string,unknown>;for(const [key,fallback]of Object.entries(target)){const next=v[key]??fallback;
 if(typeof fallback==='number'){let range=ranges[key];if(group==='header')range=key==='height'?[64,110]:key==='mobileHeight'?[64,90]:key==='logoSize'?[32,60]:[8,36];if(typeof next!=='number'||!Number.isFinite(next)||next<range[0]||next>range[1])throw new Error('Ukuran/jarak '+key+' di luar batas.');target[key]=next;}
 else if(typeof fallback==='boolean'){if(typeof next!=='boolean')throw new Error('Pengaturan tampil tidak valid.');target[key]=next;}
 else if(key==='alignment'){if(!['spread','center'].includes(String(next)))throw new Error('Susunan navbar tidak valid.');target[key]=next;}
 else if(key==='countdownPosition'){if(!['aligned','custom'].includes(String(next)))throw new Error('Posisi countdown tidak valid.');target[key]=next;}
 else if(key==='countdownMode'){if(!['prayer','event'].includes(String(next)))throw new Error('Jenis countdown tidak valid.');target[key]=next;}
 else if(key==='countdownTarget'){target[key]=parseCountdownTarget(next);}
 else{const s=key.endsWith('Href')?href(next):label(next);if(!s.trim())throw new Error('Teks dan tujuan tombol beranda wajib diisi.');target[key]=s;}
 }}return result;
}
function object(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Pengaturan beranda tidak valid.');return v as Record<string,unknown>;}
function label(v:unknown){if(typeof v!=='string'||v.length>100)throw new Error('Nama menu/tombol maksimal 100 karakter.');return v;}
export function parseNavigation(input:unknown,href:(v:unknown)=>string):NavigationMenu[]{
 if(input===undefined)return structuredClone(DEFAULT_NAVIGATION);if(!Array.isArray(input)||input.length>7)throw new Error('Navbar maksimal tujuh kelompok menu.');
 const ids=new Set<string>();function id(v:unknown){if(typeof v!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(v)||ids.has(v))throw new Error('ID menu harus unik.');ids.add(v);return v;}
 function enabled(v:unknown){if(typeof v!=='boolean')throw new Error('Status menu tidak valid.');return v;}
 function links(v:unknown,depth=0):NavigationLink[]{if(!Array.isArray(v)||v.length>12)throw new Error('Maksimal 12 tautan per menu.');if(depth>1&&v.length)throw new Error('Submenu maksimal dua tingkat.');return v.map(item=>{const l=object(item),name=label(l.label);if(!name.trim())throw new Error('Nama submenu wajib diisi.');return {id:id(l.id),label:name,href:href(l.href),enabled:enabled(l.enabled),children:links(l.children??[],depth+1)};});}
 return input.map(item=>{const m=object(item),title=label(m.title);if(!title.trim())throw new Error('Nama menu wajib diisi.');return {id:id(m.id),title,enabled:enabled(m.enabled),links:links(m.links)};});
}
export function parseGivingPhotos(input:unknown,image:(v:unknown)=>string){if(input===undefined)return structuredClone(DEFAULT_GIVING_PHOTOS);if(!Array.isArray(input)||!input.length||input.length>12)throw new Error('Foto donasi harus 1–12 gambar.');const result=input.map(v=>{const p=object(v);if(typeof p.id!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(p.id))throw new Error('ID foto tidak valid.');return {id:p.id,image:image(p.image)};});if(new Set(result.map(p=>p.id)).size!==result.length)throw new Error('ID foto harus berbeda.');return result;}
export function parseSlidePosition(v:unknown){const n=v??50;if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>100)throw new Error('Posisi gambar harus 0–100%.');return n;}
