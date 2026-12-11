export type OrganizationGroup = { title: string; members: string[]; photoUrl?: string };
export type Organization = {
  id: "takmir" | "remas";
  label: string;
  name: string;
  chair: OrganizationGroup;
  deputies: OrganizationGroup[];
  advisors: OrganizationGroup[];
  secretary: OrganizationGroup;
  treasurer: OrganizationGroup;
  divisions: OrganizationGroup[];
  forum?: string;
  membersLabel?: string;
};

// Transcribed from the organization charts supplied by the mosque.
export const organizations: Organization[] = [
  {
    id: "takmir", label: "Takmir", name: "Takmir Masjid Nurul Iman",
    advisors: [
      { title: "Pelindung", members: ["Kepala Desa Tegalsari", "Kepala Dusun Tutul"] },
      { title: "Pembina", members: ["Kyai Mujiburrohman", "H. Ahmad Faizin", "Budi Prio Utomo"] },
      { title: "Dewan Imam Masjid", members: ["Ust. Abdul Afif"] },
    ],
    chair: { title: "Ketua Umum", members: ["Erfanto"] },
    deputies: [
      { title: "Ketua 1", members: ["Nur Rofi’i"] },
      { title: "Ketua 2", members: ["Gatot Sudirman"] },
    ],
    secretary: { title: "Sekretaris", members: ["Sofyan Sauri", "M. Budiono"] },
    treasurer: { title: "Bendahara", members: ["Agus Hariyanto", "Abdul Kozis"] },
    forum: "Forum Musyawarah",
    divisions: [
      { title: "Bidang Peribadatan", members: ["H. Ramidi", "Abdul Manan", "Khusaini", "M. Junaidi", "Purwanto", "Imam Tajali", "Rosidi", "Sugianto"] },
      { title: "Bidang PHBI, Seni dan Budaya", members: ["Arif Subkhan", "Subur Irianto", "Syaifudin Almahira", "Santoso", "Ekwanu Weri Ananta", "M. Romadhon", "Muhammad Ali"] },
      { title: "Bidang Pembinaan Remaja Masjid, Ngopi Alus & Khotmil Qur’an", members: ["Mustofa Zailani Idris", "Qomariyanto", "Moestofa", "Faizin", "M. Anam Adi Putra", "M. Tha’dim", "Rohman", "Moch. Zaenuri"] },
      { title: "Bidang Pembangunan, Sarana dan Prasarana", members: ["H. Abdul Rahman", "Zainul Arifin", "M. Taufiq", "Mardoto", "Sugito", "Irfan", "Machmudi", "Muhammad Imron"] },
      { title: "Bidang Kesejahteraan Umat, Zakat, Infaq dan Shodaqoh", members: ["M. Yazid", "M. Cholid Tantowi", "Ahmad Affandy", "M. Zainuri", "M. Rohmatulloh", "Sujono", "H. M. Rosyad", "M. Arfan"] },
      { title: "Bidang Humas", members: ["Nur Cholis", "Dedy Irawan", "Hamdani", "Permadi", "Rama", "Ahmad Sutiyo", "Ali Mahmudi", "M. Toha"] },
    ],
  },
  {
    id: "remas", label: "Remas", name: "Remaja Masjid Nurul Iman", advisors: [],
    chair: { title: "Ketua", members: ["A. Machrus Madani"] },
    deputies: [
      { title: "Wakil Ketua 1", members: ["Wildanul Birrul Y."] },
      { title: "Wakil Ketua 2", members: ["M. Ainul Fata"] },
      { title: "Wakil Ketua 3", members: ["Wahyu Nur H."] },
    ],
    secretary: { title: "Sekretaris", members: ["M. Rizal Fathoni", "Miftahul Rizky"] },
    treasurer: { title: "Bendahara", members: ["A. Nizam Arif", "Khoirun Nasihin"] },
    divisions: [
      { title: "Bidang Sarana dan Prasarana", members: ["Bagas", "Azwar Anas", "Angga Doni", "Yusuf Fanani", "Dadang"] },
      { title: "Bidang Humas", members: ["Faiq Burhan", "M. Sohibul", "Jakfar Shodiq", "Ananda Hilmi", "Putra Febriano"] },
      { title: "Bidang Kesejahteraan (Zakat dan Qurban)", members: ["Asmaul Muqit", "Ahmad Dardiri", "Alfandi", "Tomi Suhendra", "Dimas"] },
      { title: "Bidang Keamanan", members: ["Marta Lutfi", "Yoga Ainul R.", "Anam Keho", "A. Wiryo", "Aldi"] },
      { title: "Bidang Dakwah", members: ["M. Nizar A.", "Abu Tholib", "Miftahul Hanif", "Habib", "Nadiful Fuad"] },
      { title: "Bidang IT / Media", members: ["Husen Syafudin", "Oktavian F.", "A. Hasby", "A. Hafid", "Nanda"] },
    ],
    membersLabel: "Anggota Remas",
  },
];
