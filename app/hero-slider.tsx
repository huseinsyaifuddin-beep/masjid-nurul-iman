"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useCmsPreview } from "./cms/preview-context";
import { DEFAULT_HOME_APPEARANCE } from "../lib/cms/home-settings";
import { cmsBinding } from "./cms/home-bindings";
import { useSite } from "./cms/provider";
import "./hero-slider.css";

export default function HeroSlider() {
  const { home } = useSite();
  const slides = home.slides, settings=home.appearance?.hero||DEFAULT_HOME_APPEARANCE.hero;
  const {editable,preview}=useCmsPreview();
  const [activeSlide, setActiveSlide] = useState(0);
  const [hovered,setHovered]=useState(false),[focused,setFocused]=useState(false);

  useEffect(() => {
    if (editable || hovered || focused || !settings.autoplay || slides.length<2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, settings.intervalSeconds*1000);
    return () => window.clearTimeout(interval);
  }, [slides.length,editable,hovered,focused,activeSlide,settings.autoplay,settings.intervalSeconds]);
  useEffect(()=>{if(!preview)return;const listener=(event:MessageEvent)=>{if(event.origin===location.origin&&event.source===window.parent&&event.data?.type==="cms-home-slide"&&Number.isInteger(event.data.index))setActiveSlide(Math.max(0,Math.min(slides.length-1,event.data.index)));};window.addEventListener("message",listener);return()=>window.removeEventListener("message",listener);},[preview,slides.length]);

  const visibleIndex = Math.min(activeSlide, slides.length - 1);
  const slide = slides[visibleIndex];
  const mobilePoster=slide.mobilePoster??slide.poster,hasCopy=!slide.poster||!mobilePoster;
  const path=`home.slides.${visibleIndex}`;
  const href=slide.href??"/kegiatan";
  function selectSlide(index:number){
    const next=(index+slides.length)%slides.length;
    setActiveSlide(next);
    if(preview)window.parent.postMessage({type:"cms-home-slide-selected",index:next},location.origin);
  }

  return (
    <div className={`hero-carousel${slide.poster ? " is-poster" : ""}`} data-desktop-poster={slide.poster} data-mobile-poster={mobilePoster} style={{"--slide-mobile-shade":slide.mobileShadeOpacity??settings.shadeOpacity} as CSSProperties} aria-roledescription="carousel" aria-label="Sorotan Masjid Nurul Iman" onPointerEnter={()=>setHovered(true)} onPointerLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}} onKeyDown={event=>{if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();selectSlide(visibleIndex+(event.key==="ArrowLeft"?-1:1));}}}>
      <div className="hero-slides" aria-hidden="true">
        {slides.map((item, index) => (
          <div
            className={`hero-slide${index === visibleIndex ? " is-visible" : ""}`}
            key={item.id}
            style={{ "--slide-image":`url(${JSON.stringify(item.image)})`,"--slide-mobile-image":`url(${JSON.stringify(item.mobileImage||item.image)})`,"--slide-x":`${item.positionX??50}%`,"--slide-y":`${item.positionY??49}%`,"--slide-mobile-x":`${item.mobilePositionX??50}%`,"--slide-mobile-y":`${item.mobilePositionY??50}%`,"--slide-mobile-fit":item.mobileFit??(item.poster?"contain":"cover") } as CSSProperties}
          />
        ))}
      </div>
      {hasCopy && <div className="hero-shade" />}
      {href&&<a key={slide.id} className="hero-banner-link" href={href} aria-label={`Buka informasi banner ${visibleIndex+1}: ${slide.caption||slide.eyebrow}`} data-cms-bindings={JSON.stringify([{path:path+".href",kind:"href"}])} />}
      <div className="hero-inner">
        {hasCopy && <>
          <div className="hero-copy" key={activeSlide} aria-live="polite">
            <p className="eyebrow" data-cms-bindings={cmsBinding(path+".eyebrow")}><span /> {slide.eyebrow}</p>
            <h1><span data-cms-bindings={cmsBinding(path+".first")}>{slide.first}</span>{slide.second&&<><br/><span data-cms-bindings={cmsBinding(path+".second")}>{slide.second}</span></>}{slide.highlight&&<><br/><em data-cms-bindings={cmsBinding(path+".highlight")}>{slide.highlight}</em></>}</h1>
            <div className="ornament"><span /></div>
            <p className="hero-description" data-cms-bindings={cmsBinding(path+".description")}>{slide.description}</p>
          </div>
          <div className="hero-caption"><span>{String(activeSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span><span className="caption-line" /><span data-cms-bindings={cmsBinding(path+".caption")}>{slide.caption}</span></div>
        </>}
        <div className="hero-actions hero-actions-fixed">
          <a data-cms-bindings={cmsBinding("home.appearance.hero.primaryLabel","home.appearance.hero.primaryHref")} href={settings.primaryHref} className="button button-dark"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M8 4.4v3.9l2.7 1.6" /></svg>{settings.primaryLabel}</a>
          <a data-cms-bindings={cmsBinding("home.appearance.hero.secondaryLabel","home.appearance.hero.secondaryHref")} href={settings.secondaryHref} className="button button-outline">{settings.secondaryLabel} <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" /></svg></a>
        </div>
        <div className="hero-pagination" aria-label="Pilih slide sorotan">
          {slides.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={index === visibleIndex ? "is-active" : ""}
              onClick={() => selectSlide(index)}
              aria-label={`Slide ${index + 1}: ${item.eyebrow}`}
              aria-current={index === visibleIndex ? "true" : undefined}
            />
          ))}
        </div>
      </div>
      {slides.length>1&&<><button type="button" className="hero-side-zone hero-slide-previous" onClick={()=>selectSlide(visibleIndex-1)} aria-label="Banner sebelumnya"/><button type="button" className="hero-side-zone hero-slide-next" onClick={()=>selectSlide(visibleIndex+1)} aria-label="Banner berikutnya"/></>}
    </div>
  );
}

