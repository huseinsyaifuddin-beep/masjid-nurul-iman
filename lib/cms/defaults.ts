import { DEFAULT_VISUAL_COPY } from "./visual-copy";
import { PAGE_CATALOG } from "./catalog";
import { DEFAULT_CONTENT } from "./content-defaults";
import type { SiteDocument } from "./model";
import { DEFAULT_HOME_APPEARANCE, DEFAULT_NAVIGATION, DEFAULT_GIVING_PHOTOS } from "./home-settings";
import { DEFAULT_TICKER } from "./ticker";

export const DEFAULT_SITE: SiteDocument = {
  schemaVersion: 1,
  identity: { name: "Masjid Nurul Iman", tagline: "Menyatukan dalam kebaikan", logoUrl: "/logo-masjid-nurul-iman.png", footerLogoWhite: true, address: "Dusun Tutul, Desa Tegalsari, Kecamatan Ambulu, Kabupaten Jember", email: "kontak@masjidnuruliman.id", phone: "(021) 1234 5678" },
  theme: { primary: "#173b2f", deep: "#102f25", gold: "#bc9860", cream: "#f5f2eb", ink: "#1d2622", headingFont: "Playfair Display", bodyFont: "DM Sans", radius: 4, spacing: "normal" },
  home: {
    ticker: DEFAULT_TICKER,
    appearance: DEFAULT_HOME_APPEARANCE, navigation: DEFAULT_NAVIGATION, givingPhotos: DEFAULT_GIVING_PHOTOS,
    sections: ["hero", "prayer", "services", "calendar", "giving", "updates", "testimonials", "newsletter"].map(id => ({ id, enabled: true })),
    slides: [
      { id: "banner-1", eyebrow: "RUANG IBADAH, RUANG KEBERSAMAAN", first: "Tempat hati", second: "menemukan", highlight: "teduh.", description: "Selamat datang di Masjid Nurul Iman. Mari menjaga iman, menebar manfaat, dan tumbuh bersama dalam kebaikan.", image: "/Gemini_Generated_Image_y6lwnsy6lwnsy6lw.jpg", caption: "MASJID NURUL IMAN · AMBULU", poster: true },
      { id: "banner-2", eyebrow: "BELAJAR, BERBAGI, SALING MENGUATKAN", first: "Ibadah tumbuh", second: "dalam ukhuwah", highlight: "dan peduli.", description: "Temukan ruang belajar dan persaudaraan. Bersama jamaah, kita hadirkan manfaat bagi lingkungan sekitar.", image: "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=2200&q=90", caption: "RUANG UNTUK TUMBUH BERSAMA", poster: false },
      { id: "banner-3", eyebrow: "MENJAGA IMAN DI SETIAP GENERASI", first: "Belajar Qur’an", second: "bersama, menuju", highlight: "hidup berkah.", description: "Dari kelas mengaji hingga kajian rutin, mari menuntut ilmu dan menjaga nilai-nilai kebaikan bersama.", image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=2200&q=90", caption: "ILMU YANG MENUNTUN LANGKAH", poster: false },
      { id: "banner-4", eyebrow: "KEBAIKAN KECIL, DAMPAK YANG BESAR", first: "Satu kepedulian", second: "menguatkan", highlight: "banyak hati.", description: "Salurkan zakat, infak, dan sedekah melalui program yang amanah untuk membantu warga yang membutuhkan.", image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=2200&q=90", caption: "BERSAMA MENEBAR MANFAAT", poster: false },
      { id: "banner-5", eyebrow: "MASJID YANG MENYAMBUT SEMUA", first: "Satu ruang", second: "untuk berbagi", highlight: "kebaikan.", description: "Dari ibadah hingga pelayanan umat, Masjid Nurul Iman hadir untuk jamaah dan warga sekitar.", image: "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=2200&q=90", caption: "TERBUKA UNTUK WARGA", poster: false },
      { id: "banner-6", eyebrow: "MARI MERAWAT RUMAH IBADAH", first: "Bersama kita", second: "jaga dan", highlight: "tumbuhkan.", description: "Dukungan jamaah menguatkan kegiatan masjid, pendidikan, serta kepedulian kepada sesama.", image: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=2200&q=90", caption: "IKHTIAR BERSAMA", poster: false },
    ].map(slide=>({...slide,href:"/kegiatan"})),
  },
  pageCopy: DEFAULT_VISUAL_COPY,
  content: DEFAULT_CONTENT,
  pages: PAGE_CATALOG.map(({id,path,title}) => ({ id,path,title,blocks: [] })),
};
export function freshSite(): SiteDocument { return structuredClone(DEFAULT_SITE); }
