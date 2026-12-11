import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Agenda & Kegiatan | Masjid Nurul Iman",
  description: "Agenda kegiatan bulanan Masjid Nurul Iman dan informasi poster kegiatan.",
};
export default function Page(){return <Content/>;}
