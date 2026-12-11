export type GalleryItem = {
  title: string;
  category: string;
  date: string;
  description: string;
  cover: string;
  photos: string[];
  videoUrl?: string;
};

export const galleries: GalleryItem[] = [
  {
    title: "Belajar Al-Qur’an bersama",
    category: "PENDIDIKAN",
    date: "Dokumentasi kegiatan",
    description: "Suasana belajar membaca Al-Qur’an dan membangun kebiasaan baik bersama anak-anak serta jamaah.",
    cover: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1400&q=85",
    ],
  },
  {
    title: "Kajian dan kebersamaan jamaah",
    category: "KAJIAN & ILMU",
    date: "Dokumentasi kegiatan",
    description: "Ruang untuk menyimak ilmu, bertanya, dan menguatkan silaturahmi dalam suasana yang hangat.",
    cover: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1400&q=85",
    ],
  },
  {
    title: "Berbagi untuk warga sekitar",
    category: "KEPEDULIAN",
    date: "Dokumentasi kegiatan",
    description: "Jamaah menyiapkan dan menyalurkan bantuan bagi warga sebagai wujud kepedulian bersama.",
    cover: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1400&q=85",
    ],
  },
  {
    title: "Remaja masjid berkolaborasi",
    category: "REMAJA MASJID",
    date: "Dokumentasi kegiatan",
    description: "Para remaja berkolaborasi menyiapkan kegiatan dan menjaga masjid sebagai ruang tumbuh bersama.",
    cover: "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85",
    ],
  },
  {
    title: "Merawat masjid bersama",
    category: "GOTONG ROYONG",
    date: "Dokumentasi kegiatan",
    description: "Jamaah dan warga bergotong royong merawat lingkungan masjid agar nyaman untuk beribadah.",
    cover: "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85",
    ],
  },
  {
    title: "Ibadah dan silaturahmi",
    category: "KEBERSAMAAN",
    date: "Dokumentasi kegiatan",
    description: "Momen ibadah bersama yang menguatkan ukhuwah dan menjadikan masjid rumah bagi seluruh warga.",
    cover: "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1500&q=85",
    photos: [
      "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1400&q=85",
    ],
  },
];

