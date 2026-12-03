import Link from "next/link";
import Image from "next/image";

export default function BrandMark() {
  return (
    <Link className="brand" href="/#beranda" aria-label="Masjid Nurul Iman, beranda">
      <span className="brand-symbol" aria-hidden="true">
        <Image src="/User%20attachment.png" alt="" width={48} height={49} className="brand-logo-image" unoptimized />
      </span>
      <span className="brand-type"><strong>MASJID</strong><strong>NURUL IMAN</strong><small>MENYATUKAN DALAM KEBAIKAN</small></span>
    </Link>
  );
}
