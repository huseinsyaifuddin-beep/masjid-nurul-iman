"use client";
import PageModule from "./page-module";

import Image from "next/image";
import { ICONS, type CmsBlock } from "../../lib/cms/model";
import { useSite } from "./provider";

export default function CmsBlocks({ blocks }: { blocks: CmsBlock[] }) {
  const site=useSite();
  const location=(block:CmsBlock)=>{const page=site.pages.findIndex(p=>p.blocks.some(b=>b.id===block.id));return `pages.${page}.blocks.${site.pages[page]?.blocks.findIndex(b=>b.id===block.id)}`;};
  if (!blocks.length) return null;
  return <div className="cms-public-blocks">{blocks.map(block => block.type === "divider" ? <hr key={block.id} className="cms-block-divider" /> : (
    <section id={`blok-${block.id}`} key={block.id} className={`cms-block cms-block-${block.tone} cms-align-${block.align}`}>
      {block.title && <header className="cms-block-heading"><span aria-hidden="true">{ICONS[block.icon]}</span><h2 data-cms-bindings={JSON.stringify([{path:location(block)+'.title',kind:'text'}])}>{block.title}</h2></header>}
      {block.text && <p className="cms-block-text" data-cms-bindings={JSON.stringify([{path:location(block)+'.text',kind:'text'}])}>{block.text}</p>}
      {block.type === "image" && block.imageUrl && <figure><Image data-cms-bindings={JSON.stringify([{path:location(block)+'.imageUrl',kind:'image'}])} src={block.imageUrl} alt={block.alt || block.title} width={1600} height={1000} unoptimized />{block.alt && <figcaption data-cms-bindings={JSON.stringify([{path:location(block)+'.alt',kind:'text'}])}>{block.alt}</figcaption>}</figure>}
      {block.type === "table" && <div className="cms-block-table-scroll" tabIndex={0} role="region" aria-label={block.title || "Tabel informasi"}><table><thead><tr>{block.headers.map((cell,index)=><th data-cms-bindings={JSON.stringify([{path:location(block)+'.headers.'+index,kind:'text'}])} scope="col" key={index}>{cell}</th>)}</tr></thead><tbody>{block.rows.map((row,index)=><tr key={index}>{row.map((cell,column)=><td data-cms-bindings={JSON.stringify([{path:location(block)+'.rows.'+index+'.'+column,kind:'text'}])} key={column}>{cell}</td>)}</tr>)}</tbody></table></div>}
      {block.type === "cards" && <div className="cms-block-cards" style={{ gridTemplateColumns: `repeat(${block.columns},minmax(0,1fr))` }}>{block.items.map((item,index)=><article key={index}><span aria-hidden="true">{ICONS[item.icon]}</span><h3 data-cms-bindings={JSON.stringify([{path:location(block)+'.items.'+index+'.title',kind:'text'}])}>{item.title}</h3><p data-cms-bindings={JSON.stringify([{path:location(block)+'.items.'+index+'.text',kind:'text'}])}>{item.text}</p>{item.href && <a data-cms-bindings={JSON.stringify([{path:location(block)+'.items.'+index+'.href',kind:'href'}])} href={item.href}>Selengkapnya <span aria-hidden="true">↗</span></a>}</article>)}</div>}
      {block.type === "module" && <PageModule name={block.module || "agenda"}/>}
      {block.type === "cta" && block.href && <a data-cms-bindings={JSON.stringify([{path:location(block)+'.href',kind:'href'},{path:location(block)+'.buttonLabel',kind:'text'}])} className="button button-dark" href={block.href}>{block.buttonLabel} <span aria-hidden="true">↗</span></a>}
    </section>
  ))}</div>;
}
