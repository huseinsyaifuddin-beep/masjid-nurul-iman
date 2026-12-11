import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Galeri Dokumentasi | Masjid Nurul Iman",
  description: "Foto, video, dan cerita kegiatan Masjid Nurul Iman.",
};
export default function Page(){return <Content/>;}
