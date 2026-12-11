import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Panduan Doa & Salat | Masjid Nurul Iman",
  description: "Kumpulan rujukan panduan salat, doa, istigasah, dan tahlil dari Kementerian Agama dan sumber Islam tepercaya.",
};
export default function Page(){return <Content/>;}
