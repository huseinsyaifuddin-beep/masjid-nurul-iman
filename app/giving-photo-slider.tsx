"use client";

import { useEffect, useState } from "react";

import { useSite } from "./cms/provider";
import { useCmsPreview } from "./cms/preview-context";
import { DEFAULT_GIVING_PHOTOS } from "../lib/cms/home-settings";

export default function GivingPhotoSlider() {
  const photos=useSite().home.givingPhotos||DEFAULT_GIVING_PHOTOS;
  const {editable,preview}=useCmsPreview();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (editable || photos.length<2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % photos.length), 6000);
    return () => window.clearInterval(timer);
  }, [editable,photos.length]);
  useEffect(()=>{if(!preview)return;const listener=(event:MessageEvent)=>{if(event.origin===location.origin&&event.source===window.parent&&event.data?.type==="cms-home-photo"&&Number.isInteger(event.data.index))setActive(Math.max(0,Math.min(photos.length-1,event.data.index)));};window.addEventListener("message",listener);return()=>window.removeEventListener("message",listener);},[preview,photos.length]);

  return (
    <div className="giving-photo giving-photo-slider" role="region" aria-label="Foto kegiatan dan kepedulian masjid">
      {photos.map((photo, index) => (
        <div
          aria-hidden="true"
          className={"giving-photo-slide" + (index === Math.min(active,photos.length-1) ? " is-active" : "")}
          key={photo.id}
          data-cms-image-target={index===Math.min(active,photos.length-1)?`home.givingPhotos.${index}.image`:undefined}
          style={{ backgroundImage: `url(${JSON.stringify(photo.image)})` }}
        />
      ))}
      <div className="giving-photo-controls" aria-label="Pilih foto">
        {photos.map((photo, index) => (
          <button
            type="button"
            aria-label={"Tampilkan foto " + (index + 1)}
            aria-current={index === Math.min(active,photos.length-1) ? "true" : undefined}
            className={index === active ? "is-active" : ""}
            key={photo.id}
            onClick={() => {setActive(index);if(preview)window.parent.postMessage({type:"cms-home-photo-selected",index},location.origin);}}
          />
        ))}
      </div>
    </div>
  );
}
