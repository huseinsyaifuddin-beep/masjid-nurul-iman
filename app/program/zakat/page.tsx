import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Layanan Zakat | Masjid Nurul Iman",
  description: "Panduan, simulasi perhitungan, dan informasi penyaluran zakat Masjid Nurul Iman.",
};
export default function Page(){return <Content/>;}
