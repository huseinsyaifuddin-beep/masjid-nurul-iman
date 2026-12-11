"use client";

import Link from "next/link";
import Image from "next/image";
import { useSite } from "./cms/provider";

export default function BrandMark() {
  const { identity } = useSite();
  const words = identity.name.trim().split(/\s+/);
  return (
    <Link className={`brand${identity.footerLogoWhite ? "" : " brand-logo-natural"}`} href="/#beranda" aria-label={`${identity.name}, beranda`}>
      <span className="brand-symbol" aria-hidden="true">
        <Image src={identity.logoUrl || "/logo-masjid-nurul-iman.png"} alt="" width={48} height={49} className="brand-logo-image" data-cms-bindings={JSON.stringify([{path:"identity.logoUrl",kind:"image"}])} unoptimized />
      </span>
      <span className="brand-type" data-cms-bindings={JSON.stringify([{path:"identity.name",kind:"text"},{path:"identity.tagline",kind:"text"}])}><strong>{words[0].toUpperCase()}</strong>{words.length > 1 && <strong>{words.slice(1).join(" ").toUpperCase()}</strong>}<small>{identity.tagline.toUpperCase()}</small></span>
    </Link>
  );
}
