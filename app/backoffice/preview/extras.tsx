"use client";
import { useSite } from "../../cms/provider";
import CmsBlocks from "../../cms/blocks";
export default function PreviewExtras({path}:{path:string}) { const page=useSite().pages.find(p=>p.path===path); return path!=="/"&&page?.mode!=="custom"?<CmsBlocks blocks={page?.blocks||[]}/>:null; }
