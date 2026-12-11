import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Fasilitas & Pelayanan | Masjid Nurul Iman",
  description: "Informasi fasilitas, kegiatan, dan pelayanan Masjid Nurul Iman untuk jamaah dan warga sekitar.",
};
export default function Page(){return <Content/>;}
