"use client";
import { useId, useRef, useState } from "react";
import type { DeliveryRecipient } from "../../lib/aid/delivery";

type Props={recipients:DeliveryRecipient[];query:string;value:string;label:string;disabled:boolean;onQuery:(query:string)=>void;onSelect:(recipient:DeliveryRecipient)=>void};
export default function DeliveryRecipientSearch({recipients,query,value,label,disabled,onQuery,onSelect}:Props){
 const id=useId(),input=useRef<HTMLInputElement>(null);
 const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const terms=query.trim().toLocaleLowerCase('id-ID').split(/\s+/).filter(Boolean);
 const matches=terms.length?recipients.filter(r=>terms.every(term=>`${r.name} ${r.address}`.toLocaleLowerCase('id-ID').includes(term))):[];
 const suggestions=matches.slice(0,8),expanded=open&&terms.length>0&&!disabled;
 const option=(index:number)=>`${id}-option-${index}`;
 function choose(recipient:DeliveryRecipient){onSelect(recipient);input.current?.focus();setOpen(false);setActive(-1);}
 return <div className="delivery-recipient-search" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null)){setOpen(false);setActive(-1);}}}>
  <label className="bo-label" htmlFor={id}>{label}</label>
  <div className="delivery-search-control"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
   <input ref={input} id={id} type="text" role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={`${id}-list`} aria-activedescendant={expanded&&active>=0&&active<suggestions.length?option(active):undefined} aria-describedby={`${id}-help`} autoComplete="off" spellCheck={false} disabled={disabled} value={query} placeholder="Ketik nama atau alamat penerima…" onFocus={()=>{setOpen(true);setActive(-1);}} onChange={event=>{onQuery(event.target.value);setOpen(true);setActive(0);}} onKeyDown={event=>{
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
     event.preventDefault();setOpen(true);if(suggestions.length)setActive(current=>event.key==='ArrowDown'?(current+1)%suggestions.length:(current<=0?suggestions.length:current)-1);
    }else if(event.key==='Enter'&&expanded){event.preventDefault();const recipient=suggestions[active>=0?active:0];if(recipient)choose(recipient);}
    else if(event.key==='Escape'){event.preventDefault();setOpen(false);setActive(-1);}
   }}/>
  {expanded&&<div className="delivery-search-results">
   <ul id={`${id}-list`} role="listbox" aria-label="Penerima terdaftar">{suggestions.map((recipient,index)=><li key={recipient.id} role="presentation"><button type="button" id={option(index)} role="option" aria-selected={active===index} tabIndex={-1} onMouseDown={event=>event.preventDefault()} onPointerMove={()=>setActive(index)} onClick={()=>choose(recipient)}><strong>{recipient.name}</strong><span>{recipient.address}</span></button></li>)}</ul>
   {!suggestions.length&&<p role="status">Tidak ada penerima terdaftar yang cocok.</p>}
   {matches.length>8&&<p>{matches.length} penerima cocok. Ketik nama atau alamat lebih lengkap.</p>}
  </div>}
  </div>
  <small id={`${id}-help`}>{value?'Penerima terdaftar dipilih.':query.trim()?'Pilih nama dari saran agar penerima sesuai daftar.':'Cari penerima dari daftar yang sudah disiapkan.'}</small>
 </div>;
}
