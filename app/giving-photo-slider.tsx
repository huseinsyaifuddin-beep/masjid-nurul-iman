"use client";

import { useEffect, useState } from "react";

const photos = [
  "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1100&q=85",
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1100&q=85",
];

export default function GivingPhotoSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % photos.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="giving-photo giving-photo-slider" role="region" aria-label="Foto kegiatan dan kepedulian masjid">
      {photos.map((photo, index) => (
        <div
          aria-hidden="true"
          className={"giving-photo-slide" + (index === active ? " is-active" : "")}
          key={photo}
          style={{ backgroundImage: "url(" + photo + ")" }}
        />
      ))}
      <div className="giving-photo-controls" aria-label="Pilih foto">
        {photos.map((photo, index) => (
          <button
            type="button"
            aria-label={"Tampilkan foto " + (index + 1)}
            aria-current={index === active ? "true" : undefined}
            className={index === active ? "is-active" : ""}
            key={photo}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </div>
  );
}
