"use client";
import { visualIndexOf } from "../../lib/cms/visual-editing";
import { usePageCopy } from "../cms/page-copy";

import { useMemo, useState } from "react";
import Link from "next/link";

import { guides as defaultGuides, type GuideCategory } from "../../lib/cms/guide-data";
import { useContent } from "../cms/provider";
const categories: GuideCategory[] = ["Semua", "Panduan salat", "Doa & amalan", "Tahlil & istigasah", "Sholawat"];

export default function GuideLibrary() {
  const visualCopy=usePageCopy("/panduan-ibadah");
  const guides=useContent("guides",defaultGuides);
  const [activeCategory, setActiveCategory] = useState<GuideCategory>("Semua");
  const visibleGuides = useMemo(
    () => activeCategory === "Semua" ? guides : guides.filter((guide) => guide.category === activeCategory),
    [activeCategory,guides],
  );

  return (
    <div className="guide-library">
      <div className="guide-library-toolbar">
        <div className="guide-category-tabs" role="tablist" aria-label="Kategori panduan">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              className={activeCategory === category ? "is-active" : ""}
              onClick={() => setActiveCategory(category)}
            >{category}</button>
          ))}
        </div>
        <span className="guide-results-count" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_library_1"),kind:"text"}])}>{visibleGuides.length}{visualCopy["text_guide_library_1"]}</span>
      </div>
      <div className="guide-resource-grid">
        {visibleGuides.map((guide) => (
          <article className="guide-resource-card" key={guide.number}>
            <div className="guide-resource-top"><span className="guide-resource-number" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".number"),kind:"text"}])}>{guide.number}</span><span className="guide-resource-category" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".category"),kind:"text"}])}>{guide.category}</span></div>
            <span className="guide-resource-tag" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".tag"),kind:"text"}])}>{guide.tag}</span>
            <h3 data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".title"),kind:"text"}])}>{guide.title}</h3>
            <p className="guide-resource-description" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".description"),kind:"text"}])}>{guide.description}</p>
            <p className="guide-resource-source" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".source"),kind:"text"}])}><b data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_library_2"),kind:"text"}])}>{visualCopy["text_guide_library_2"]}</b> {guide.source}</p>
            <Link className="guide-resource-open" href={`/panduan-ibadah/${guide.number}`} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_library_3"),kind:"text"}])}>{visualCopy["text_guide_library_3"]}<b aria-hidden="true">↗</b>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
