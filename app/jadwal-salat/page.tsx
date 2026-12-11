import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Jadwal Salat Bulanan | Masjid Nurul Iman",
  description: "Jadwal salat bulanan untuk wilayah Dusun Tutul, Tegalsari, Ambulu, Jember.",
};
export default function Page(){return <Content/>;}
