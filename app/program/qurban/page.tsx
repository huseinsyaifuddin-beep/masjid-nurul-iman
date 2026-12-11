import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Program Qurban | Masjid Nurul Iman",
  description: "Informasi paket, pendaftaran, dan penyaluran hewan qurban Masjid Nurul Iman.",
};
export default function Page(){return <Content/>;}
