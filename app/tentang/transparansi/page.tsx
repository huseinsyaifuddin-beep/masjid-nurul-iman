import type { Metadata } from "next";
import Content from "./content";
export const metadata: Metadata = {
  title: "Transparansi & Laporan | Masjid Nurul Iman",
  description: "Laporan program bulanan, infak Jumat mingguan, penerimaan, pengeluaran, dan saldo kas Masjid Nurul Iman.",
};
export default function Page(){return <Content/>;}
