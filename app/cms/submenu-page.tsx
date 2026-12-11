"use client";
import BrandMark from "../brand-mark";
import Link from "next/link";
import { useSite } from "./provider";
import CmsBlocks from "./blocks";
import { PAGE_CATALOG } from "../../lib/cms/catalog";
import { usePageCopy } from "./page-copy";
import { useBackground } from "./background";
import { BACKGROUND_AREAS } from "../../lib/cms/backgrounds";
export default function SubmenuPage({path}:{path:string}) {
 const background=useBackground(BACKGROUND_AREAS.find(area=>area.route===path)?.id);
 const site=useSite(),page=site.pages.find(p=>p.path===path),entry=PAGE_CATALOG.find(p=>p.path===path);
 const copy=usePageCopy(path),base=`pages.${site.pages.findIndex(p=>p.path===path)}`,copyPath=`pageCopy.${path}`;
 return <main className="cms-managed-page"><header className="program-page-header"><BrandMark/><Link href="/" className="program-back">← Kembali ke beranda</Link></header><section className="cms-page-intro" {...background}><p className="eyebrow">{entry?.group}</p><h1 data-cms-bindings={JSON.stringify([{path:base+'.title',kind:'text'}])}>{page?.title||entry?.title}</h1><p data-cms-bindings={JSON.stringify([{path:base+'.intro',kind:'text'}])}>{page?.intro||"Informasi kegiatan dan pelayanan Masjid Nurul Iman untuk jamaah serta warga sekitar."}</p></section>{page?.blocks.length?<CmsBlocks blocks={page.blocks}/>:<section className="cms-block cms-block-cream cms-submenu-default"><h2 data-cms-bindings={JSON.stringify([{path:copyPath+'.text_heading',kind:'text'}])}>{copy.text_heading||"Informasi dari pengurus"}</h2><p data-cms-bindings={JSON.stringify([{path:copyPath+'.text_body',kind:'text'}])}>{copy.text_body||"Rincian akan diumumkan oleh pengurus masjid. Untuk informasi dan koordinasi, silakan menghubungi kami."}</p><Link className="button button-dark" href={copy.href_contact||'/kontak'} data-cms-bindings={JSON.stringify([{path:copyPath+'.text_button',kind:'text'},{path:copyPath+'.href_contact',kind:'href'}])}>{copy.text_button||"Hubungi pengurus"} ↗</Link></section>}<footer className="cms-simple-footer"><BrandMark/><p data-cms-bindings={JSON.stringify([{path:'identity.address',kind:'text'}])}>{site.identity.address}</p><Link href="/">Kembali ke beranda ↗</Link></footer></main>;
}
