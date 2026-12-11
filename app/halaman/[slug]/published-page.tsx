"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import BrandMark from "../../brand-mark";
import { useSite } from "../../cms/provider";
import CmsBlocks from "../../cms/blocks";
export default function CustomPage() {
  const { slug } = useParams<{slug:string}>(), site=useSite();
  const page=site.pages.find(p=>p.path===`/halaman/${slug}`);
  return <main className="program-page"><header className="program-page-header"><BrandMark /><Link className="program-back" href="/">← Kembali ke beranda</Link></header><section className="program-hero"><p className="eyebrow">{site.identity.name}</p><h1>{page?.title || "Halaman belum tersedia"}</h1>{!page && <p>Halaman ini belum diterbitkan. Silakan kembali ke beranda.</p>}</section>{page && <CmsBlocks blocks={page.blocks} />}</main>;
}
