"use client";
import { Children, Fragment } from "react";
import { DEFAULT_SITE } from "../../lib/cms/defaults";
import { useSite } from "./provider";
import CmsBlocks from "./blocks";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  const site = useSite(), nodes = Children.toArray(children);
  return <>{site.home.sections.filter(section=>section.enabled).map(section=>{
    const index = DEFAULT_SITE.home.sections.findIndex(s=>s.id===section.id);
    return <Fragment key={section.id}>{nodes[index]}</Fragment>;
  })}<CmsBlocks blocks={site.pages.find(p=>p.path==="/")?.blocks || []} /></>;
}
