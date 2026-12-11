"use client";
import { usePathname } from "next/navigation";
import { useSite } from "./provider";
import CmsBlocks from "./blocks";

export default function AdditionalPageBlocks() {
  const pathname = usePathname();
  const site = useSite();
  if (!pathname || pathname === "/" || pathname.startsWith("/backoffice") || pathname.startsWith("/halaman/")) return null;
  const page=site.pages.find(p=>p.path===pathname);
  if(page?.mode==="custom" || ["/tentang/visi","/jadwal-salat/kalender","/program/pendidikan","/program/sosial","/kegiatan/berita","/kontak/pengurus","/kontak/aspirasi","/kontak/konsultasi"].includes(pathname))return null;
  return <CmsBlocks blocks={site.pages.find(p=>p.path===pathname)?.blocks || []} />;
}
