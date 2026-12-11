import type { Metadata } from "next";
import "./globals.css";
import "./mobile.css";
import "./cms/cms.css";
import { Suspense } from "react";
import SiteProvider from "./cms/provider";
import ManagedPage from "./cms/managed-page";
import AdditionalPageBlocks from "./cms/page-blocks";

export const metadata: Metadata = {
  title: "Masjid Nurul Iman — Tumbuh dalam Kebaikan",
  description:
    "Masjid Nurul Iman, ruang ibadah dan kebersamaan. Temukan jadwal salat, kajian, pendidikan, dan kegiatan sosial kami.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="cms-theme">
      <body><SiteProvider><Suspense fallback={children}><ManagedPage>{children}</ManagedPage></Suspense><Suspense fallback={null}><AdditionalPageBlocks /></Suspense></SiteProvider></body>
    </html>
  );
}
