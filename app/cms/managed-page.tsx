"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { useSite } from "./provider";
import CmsBlocks from "./blocks";
import BrandMark from "../brand-mark";
import AidPublicSummary from "./aid-public-summary";
import { PAGE_CATALOG } from "../../lib/cms/catalog";
const subscribe=()=>()=>{};
const clientSnapshot=()=>true;
const serverSnapshot=()=>false;
export default function ManagedPage({children,path}:{children:ReactNode;path?:string}) {
 const currentPath=usePathname(),pathname=path||currentPath,site=useSite(),page=site.pages.find(p=>p.path===pathname);
 const hydrated=useSyncExternalStore(subscribe,clientSnapshot,serverSnapshot);
 if(!hydrated)return children;
 if(!page||page.mode!=="custom"||pathname==="/"||pathname?.startsWith('/panitia')||pathname?.startsWith('/backoffice'))return children;
 const prefix=`pages.${site.pages.indexOf(page)}`;
 const group=PAGE_CATALOG.find(p=>p.path===pathname)?.group||"Informasi masjid";
 return <main className="cms-managed-page"><header className="program-page-header"><BrandMark/><Link className="program-back" href="/">← Kembali ke beranda</Link></header><section className="cms-page-intro"><p className="eyebrow">{group}</p><h1 data-cms-bindings={JSON.stringify([{path:prefix+".title",kind:"text"}])}>{page.title}</h1>{page.intro&&<p data-cms-bindings={JSON.stringify([{path:prefix+".intro",kind:"text"}])}>{page.intro}</p>}{page.coverUrl&&<Image data-cms-bindings={JSON.stringify([{path:prefix+".coverUrl",kind:"image"}])} src={page.coverUrl} alt={page.title} width={1600} height={800} unoptimized/>}</section><CmsBlocks blocks={page.blocks}/>{(pathname==='/program/zakat'||pathname==='/program/qurban')&&<AidPublicSummary program={pathname.endsWith('zakat')?'zakat':'qurban'}/>}<footer className="cms-simple-footer"><BrandMark/><p>{site.identity.address}</p><Link href="/">Kembali ke beranda ↗</Link></footer></main>;
}
