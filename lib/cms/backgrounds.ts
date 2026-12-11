// Stable area IDs keep old CMS documents compatible as new backgrounds are added.
export type BackgroundSettings={image:string;positionX:number;positionY:number;shade:number};
type Area={id:string;route:string;label:string;selector:string;image:string;tone:string;shade:number;positionY?:number;variable?:string};
export const BACKGROUND_AREAS:Area[]=[
 {id:"zakat_hero",route:"/program/zakat",label:"Sampul halaman zakat",selector:".program-hero",image:"https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1800&q=85",tone:"#f5f2eb",shade:86,positionY:45},
 {id:"qurban_hero",route:"/program/qurban",label:"Sampul halaman qurban",selector:".qurban-hero",image:"https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1800&q=85",tone:"#f5f2eb",shade:86,positionY:45},
 {id:"gallery_header",route:"/kegiatan/galeri",label:"Latar judul galeri",selector:".gallery-poster-head",image:"https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=2000&q=85",tone:"#f8f6f0",shade:75,positionY:47},
 {id:"guide_art",route:"/panduan-ibadah",label:"Foto sampul panduan ibadah",selector:".prayer-guide-hero-art",image:"https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1400&q=90",tone:"#102f25",shade:35,positionY:48},
 {id:"home_calendar",route:"/",label:"Pemandangan kalender di beranda",selector:".desk-calendar-landscape",image:"https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=800&q=80",tone:"#ffffff",shade:0,variable:"--calendar-landscape-image"},
 {id:"home_newsletter",route:"/",label:"Latar ajakan menghubungi",selector:".newsletter-inner",image:"",tone:"#f5f2eb",shade:85},
 {id:"history_poster",route:"/tentang/sejarah",label:"Latar poster sejarah & profil",selector:".history-page",image:"",tone:"#f8f5ec",shade:92},
 {id:"organization_poster",route:"/tentang/pengurus",label:"Latar struktur pengurus",selector:".org-poster",image:"",tone:"#f8f5ec",shade:92},
 {id:"facilities_poster",route:"/tentang/fasilitas",label:"Latar fasilitas & layanan",selector:".facility-poster",image:"",tone:"#f8f5ec",shade:92},
 {id:"reports_poster",route:"/tentang/transparansi",label:"Latar poster laporan",selector:".transparency-poster",image:"",tone:"#102f25",shade:88},
 {id:"prayer_poster",route:"/jadwal-salat",label:"Latar jadwal salat bulanan",selector:".monthly-prayer-sheet",image:"",tone:"#fbf7e7",shade:94},
 {id:"khutbah_poster",route:"/jadwal-salat/khutbah",label:"Latar jadwal khutbah Jumat",selector:".khutbah-poster",image:"",tone:"#fbf7e7",shade:92},
 {id:"hijri_poster",route:"/jadwal-salat/kalender",label:"Latar kalender Hijriah",selector:".hc-poster",image:"",tone:"#fffdf7",shade:95},
 {id:"agenda_poster",route:"/kegiatan",label:"Latar halaman agenda",selector:".agenda-poster",image:"",tone:"#f8f6ef",shade:94},
 {id:"donation_poster",route:"/program/infak-wakaf",label:"Latar gerakan infak",selector:".donation-poster",image:"",tone:"#faf9f4",shade:92},
 ...[["visi","/tentang/visi"],["pendidikan","/program/pendidikan"],["sosial","/program/sosial"],["berita","/kegiatan/berita"],["pengurus","/kontak/pengurus"],["aspirasi","/kontak/aspirasi"],["konsultasi","/kontak/konsultasi"]].map(([id,route])=>({id:`intro_${id}`,route,label:"Latar judul halaman",selector:".cms-page-intro",image:"",tone:"#f8f6ef",shade:90})),
 {id:"guide_detail",route:"/panduan-ibadah/[id]",label:"Latar poster detail panduan",selector:".guide-detail-poster",image:"",tone:"#fcf8ee",shade:94},
];
export const DEFAULT_BACKGROUNDS:Record<string,BackgroundSettings>=Object.fromEntries(BACKGROUND_AREAS.map(area=>[area.id,{image:area.image,positionX:50,positionY:area.positionY??50,shade:area.shade}]));
export type BackgroundChoice={label:string;path:string;selector:string;kind:"image"|"context"};
export function backgroundChoices(route:string):BackgroundChoice[]{
 const key=/^\/panduan-ibadah\/\d{2,3}$/.test(route)?"/panduan-ibadah/[id]":route;
 const choices:BackgroundChoice[]=BACKGROUND_AREAS.filter(area=>area.route===key).map(area=>({label:area.label,path:`content.backgrounds.${area.id}`,selector:area.selector,kind:"context"}));
 const existing:Record<string,BackgroundChoice[]>={
  "/kontak":[{label:"Gambar latar alamat & peta lokasi",path:"content.contact.cover",selector:".contact-hero",kind:"image"}],
  "/tentang/sejarah":[{label:"Foto utama masjid",path:"content.history.mainPhotoUrl",selector:".history-photo-main",kind:"image"},{label:"Foto kegiatan / lingkungan",path:"content.history.communityPhotoUrl",selector:".history-profile-photo",kind:"image"}],
  "/tentang/fasilitas":[{label:"Foto fasilitas masjid",path:"content.facilities.photoUrl",selector:".facility-feature-photo",kind:"image"}],
  "/program/infak-wakaf":[{label:"Foto gerakan infak",path:"content.donation.photoUrl",selector:".donation-photo",kind:"image"}],
 };
 return [...choices,...existing[route]||[]];
}
export function backgroundCss(id:string,settings:BackgroundSettings):Record<string,string>{
 const area=BACKGROUND_AREAS.find(item=>item.id===id);if(!area)return {};
 if(!settings.image&&!area.image)return {};
 const image=settings.image?`url(${JSON.stringify(settings.image)})`:"none";
 const alpha=Math.round(settings.shade/100*255).toString(16).padStart(2,"0"),tint=area.tone+alpha;
 if(area.variable)return {[area.variable]:`linear-gradient(${tint},${tint}),${image}`,[area.variable+"-position"]:`${settings.positionX}% ${settings.positionY}%`};
 return {backgroundImage:`linear-gradient(${tint},${tint}),${image}`,backgroundPosition:`${settings.positionX}% ${settings.positionY}%`,backgroundSize:"cover"};
}
