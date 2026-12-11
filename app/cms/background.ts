"use client";
import type { CSSProperties } from "react";
import { useContent } from "./provider";
import { DEFAULT_BACKGROUNDS, backgroundCss } from "../../lib/cms/backgrounds";
export function useBackground(id?:string){
 const backgrounds=useContent("backgrounds",DEFAULT_BACKGROUNDS);
 if(!id)return {};
 return {style:backgroundCss(id,backgrounds[id]??DEFAULT_BACKGROUNDS[id]) as CSSProperties,"data-cms-bindings":JSON.stringify([{path:`content.backgrounds.${id}`,kind:"context"}])};
}
