"use client";
import { useSite } from "./provider";
import { DEFAULT_VISUAL_COPY } from "../../lib/cms/visual-copy";
export function usePageCopy(path:string):Record<string,string> {return useSite().pageCopy?.[path]||DEFAULT_VISUAL_COPY[path]||{};}
