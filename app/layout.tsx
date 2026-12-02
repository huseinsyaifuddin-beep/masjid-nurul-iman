import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Masjid Nurul Iman — Tumbuh dalam Kebaikan",
  description:
    "Masjid Nurul Iman, ruang ibadah dan kebersamaan. Temukan jadwal salat, kajian, pendidikan, dan kegiatan sosial kami.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
