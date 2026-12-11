"use client";
import { useEffect, useRef } from "react";
import { useSite } from "../../cms/provider";
import { editablePath, fieldLabel, readPath, type VisualKind, type VisualTarget } from "../../../lib/cms/visual-editing";
export default function VisualBridge() {
  const site=useSite();
  const siteRef=useRef(site);
  useEffect(()=>{siteRef.current=site;},[site]);
  useEffect(()=>{
    if(window.parent===window||new URL(window.location.href).searchParams.get("edit")!=="1")return;
    let editing=true,selected:Element|null=null,hovered:Element|null=null,frame=0;
    const style=document.createElement("style");style.textContent='html.cms-visual-edit [data-cms-bindings],html.cms-visual-edit [data-cms-image-target]{cursor:pointer!important}html.cms-visual-edit iframe{pointer-events:none}.cms-editor-outline{position:fixed;z-index:2147483000;pointer-events:none;border:2px solid #bc9860;border-radius:4px;box-shadow:0 0 0 2px #ffffffc0;display:none}.cms-editor-outline span{position:absolute;left:-2px;top:-26px;max-width:280px;white-space:nowrap;padding:5px 9px;background:#173b2f;color:white;border-radius:4px;font:500 11px/1.3 Arial,sans-serif}.cms-editor-outline.is-selected{border-color:#173b2f}';
    const outline=document.createElement("div");outline.className="cms-editor-outline";const label=document.createElement("span");outline.appendChild(label);document.head.appendChild(style);document.body.appendChild(outline);document.documentElement.classList.add("cms-visual-edit");
    const send=(type:string,payload:Record<string,unknown>={})=>window.parent.postMessage({type,...payload},window.location.origin);
    function bindings(element:Element):VisualTarget[]{
      let list:{path:string;kind:VisualKind}[]=[];
      try{list=JSON.parse(element.getAttribute("data-cms-bindings")||"[]");}catch{return [];}
      return list.filter(b=>typeof b.path==="string"&&editablePath(b.path)&&["text","href","image","number","context"].includes(b.kind)).flatMap(b=>{
        const value=readPath(siteRef.current,b.path);if(value===undefined||value===null)return [];
        if(typeof value==="object"&&b.kind!=="context")return [];
        const kind=typeof value==="number"?"number":b.kind;
        return [{path:b.path,kind,label:fieldLabel(b.path,kind)}];
      });
    }
    function hit(target:EventTarget|null){
      if(!(target instanceof Element))return null;
      if(target.closest("[data-cms-interactive]"))return null;
      const image=target.closest("[data-cms-image-target]");
      if(image){const path=image.getAttribute("data-cms-image-target")||"";if(editablePath(path)&&typeof readPath(siteRef.current,path)==="string")return {element:image,targets:[{path,kind:"image" as const,label:"Gambar"}]};}
      let element:Element|null=target.closest("[data-cms-bindings]");
      while(element){const targets=bindings(element);if(targets.length){if(element.matches('h1,h2,h3,a,button'))for(const child of element.querySelectorAll('[data-cms-bindings]'))targets.push(...bindings(child).filter(b=>b.kind==='text'));
        const link=element.closest("a[data-cms-bindings]");if(link&&link!==element)targets.push(...bindings(link).filter(b=>b.kind==="href"));return {element,targets:targets.filter((b,i,a)=>a.findIndex(v=>v.path===b.path)===i)};}element=element.parentElement?.closest("[data-cms-bindings]")||null;}
      return null;
    }
    function draw(){
      frame=0;const target=hovered||selected;
      if(!editing||!target||!target.isConnected){outline.style.display="none";return;}
      const rect=target.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight){outline.style.display="none";return;}
      const meta=hit(target);label.textContent=meta?.targets[0]?.label+" · klik untuk ubah";
      const left=Math.max(0,rect.left),top=Math.max(0,rect.top);
      label.style.top=top<26?'2px':'-26px';
      Object.assign(outline.style,{display:"block",left:`${left}px`,top:`${top}px`,width:`${Math.max(0,Math.min(rect.right,innerWidth)-left)}px`,height:`${Math.max(0,Math.min(rect.bottom,innerHeight)-top)}px`});
      outline.classList.toggle("is-selected",target===selected);
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw);};
    const over=(event:PointerEvent)=>{hovered=hit(event.target)?.element||null;schedule();};
    const leave=()=>{hovered=null;schedule();};
    function click(event:MouseEvent|KeyboardEvent){
      const fridayButton=event.target instanceof Element?event.target.closest("[data-cms-create-friday-report]"):null;
      if(fridayButton){event.preventDefault();event.stopImmediatePropagation();send("cms-editor-create-friday-report",{period:fridayButton.getAttribute("data-cms-create-friday-report")});return;}
      const guideButton=event.target instanceof Element?event.target.closest("[data-cms-guide-action]"):null;
      if(guideButton){event.preventDefault();event.stopImmediatePropagation();send("cms-editor-guide-action",{number:guideButton.getAttribute("data-guide-number"),action:guideButton.getAttribute("data-cms-guide-action")});return;}
      const reportButton=event.target instanceof Element?event.target.closest("[data-cms-create-report]"):null;
      if(reportButton){event.preventDefault();event.stopImmediatePropagation();send("cms-editor-create-report",{period:reportButton.getAttribute("data-cms-create-report")});return;}
      const match=editing?hit(event.target):null;
      if(match){event.preventDefault();event.stopImmediatePropagation();selected=match.element;const rect=match.element.getBoundingClientRect();const targets=match.targets.map(target=>target.kind==="image"&&rect.width>0&&rect.height>0?{...target,frame:{width:rect.width,height:rect.height}}:target);send("cms-editor-select",{selection:{title:match.targets[0].label,targets}});schedule();return;}
      const anchor=event.target instanceof Element?event.target.closest("a"):null;
      if(anchor){const raw=anchor.getAttribute("href")||"";if(raw.startsWith("#"))return;event.preventDefault();event.stopImmediatePropagation();
        const url=new URL(anchor.href,location.origin);if(url.origin===location.origin&&!/^\/(api|panitia|backoffice)(\/|$)/.test(url.pathname))send("cms-editor-navigate",{path:url.pathname,hash:url.hash});else send("cms-editor-note",{message:`Tujuan tautan: ${raw}`});
      }
    }
    const key=(event:KeyboardEvent)=>{if(event.key==="Enter"&&event.target instanceof Element&&event.target.matches("[data-cms-bindings]"))click(event);if(event.key==="Escape"){selected=null;hovered=null;send("cms-editor-clear");schedule();}};
    function message(event:MessageEvent){if(event.origin!==location.origin||event.source!==window.parent)return;
      if(event.data?.type==="cms-editor-mode"){editing=event.data.editing===true;document.documentElement.classList.toggle("cms-visual-edit",editing);hovered=null;schedule();}
      if(event.data?.type==="cms-editor-clear"){selected=null;hovered=null;schedule();}
      if(event.data?.type==="cms-editor-reveal"&&typeof event.data.path==="string"){
        const target=[...document.querySelectorAll("[data-cms-bindings]")].find(el=>bindings(el).some(b=>b.path===event.data.path));target?.scrollIntoView({behavior:"smooth",block:"center"});if(target){selected=target;schedule();}
      }
    }
    const preventMail=(event:SubmitEvent)=>{if(event.target instanceof Element&&event.target.matches(".contact-form")){event.preventDefault();event.stopImmediatePropagation();send("cms-editor-note",{message:"Formulir kontak tetap berada dalam pratinjau."});}};
    const observer=new MutationObserver(records=>{if(records.some(record=>!outline.contains(record.target)))schedule();});observer.observe(document.body,{subtree:true,childList:true});
    document.addEventListener("pointerover",over,true);document.addEventListener("pointerleave",leave);document.addEventListener("click",click,true);document.addEventListener("keydown",key,true);document.addEventListener("submit",preventMail,true);document.addEventListener("scroll",schedule,true);window.addEventListener("resize",schedule);window.addEventListener("message",message);
    send("cms-editor-ready");
    return()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener("pointerover",over,true);document.removeEventListener("pointerleave",leave);document.removeEventListener("click",click,true);document.removeEventListener("keydown",key,true);document.removeEventListener("submit",preventMail,true);document.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);window.removeEventListener("message",message);outline.remove();style.remove();document.documentElement.classList.remove("cms-visual-edit");};
  },[]);
  return null;
}
