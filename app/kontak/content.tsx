"use client";
import { usePageCopy } from "../cms/page-copy";
import { useSite, useContent } from "../cms/provider";
import { DEFAULT_CONTENT } from "../../lib/cms/content-defaults";


import Link from "next/link";
import BrandMark from "../brand-mark";
import ContactForm from "./contact-form";




export default function ContactPage() {
  const visualCopy=usePageCopy("/kontak");
  const site=useSite(),content=useContent("contact",DEFAULT_CONTENT.contact);
  const mapsUrl=content.mapsUrl,mapEmbedUrl=content.embedUrl;
  return (
    <main className="contact-page">
      <header className="site-header contact-site-header">
        <div className="header-inner"><BrandMark /><Link className="program-back" href="/">← Kembali ke beranda</Link></div>
      </header>

      <section className="contact-hero" style={{backgroundImage:`linear-gradient(90deg,#102f25e6,#173b2fcf 55%,#102f25e8),url(${JSON.stringify(content.cover)})`}} data-cms-bindings={JSON.stringify([{path:"content.contact.cover",kind:"image"}])}>
        <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_3"),kind:"text"}])}>{visualCopy["text_kontak_3"]}</p>
        <h1 data-cms-bindings={JSON.stringify([{path:("content.contact"+".title"),kind:"text"}])}>{content.title}</h1>
        <p data-cms-bindings={JSON.stringify([{path:("content.contact"+".description"),kind:"text"}])}>{content.description}</p>
      </section>

      <section className="contact-card" aria-label="Informasi kontak dan formulir pesan">
        <div className="contact-details" id="kontak-pengurus">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_4"),kind:"text"}])}>{visualCopy["text_kontak_4"]}</p>
          <h2 data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_5"),kind:"text"}])}>{visualCopy["text_kontak_5"]}</h2>
          <p className="contact-lead" data-cms-bindings={JSON.stringify([{path:("content.contact"+".lead"),kind:"text"}])}>{content.lead}</p>
          <div className="contact-detail-list">
            <div className="contact-detail-item">
              <span className="contact-detail-icon" aria-hidden="true">⌖</span>
              <div><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_6"),kind:"text"}])}>{visualCopy["text_kontak_6"]}</strong><p data-cms-bindings={JSON.stringify([{path:("identity"+".address"),kind:"text"}])}>{site.identity.address}</p><a href={mapsUrl} target="_blank" rel="noreferrer" data-cms-bindings={JSON.stringify([{path:("content.contact"+".mapsUrl"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_7"),kind:"text"}])}>{visualCopy["text_kontak_7"]}<b>↗</b></a></div>
            </div>
            <div className="contact-detail-item">
              <span className="contact-detail-icon" aria-hidden="true">✉</span>
              <div><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_8"),kind:"text"}])}>{visualCopy["text_kontak_8"]}</strong><a href={`mailto:${site.identity.email}`} data-cms-bindings={JSON.stringify([{path:("identity"+".email"),kind:"text"}])}>{site.identity.email}</a></div>
            </div>
            <div className="contact-detail-item">
              <span className="contact-detail-icon" aria-hidden="true">◷</span>
              <div><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_9"),kind:"text"}])}>{visualCopy["text_kontak_9"]}</strong><p data-cms-bindings={JSON.stringify([{path:("content.contact"+".visitingHours"),kind:"text"}])}>{content.visitingHours}</p></div>
            </div>
          </div>
          <div className="contact-social-note"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_10"),kind:"text"}])}>{visualCopy["text_kontak_10"]}</span><p data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_11"),kind:"text"}])}>{visualCopy["text_kontak_11"]}</p></div>
        </div>
        <div className="contact-form-panel" id="form-pesan">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_12"),kind:"text"}])}>{visualCopy["text_kontak_12"]}</p>
          <h2 data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_13"),kind:"text"}])}>{visualCopy["text_kontak_13"]}</h2>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_14"),kind:"text"}])}>{visualCopy["text_kontak_14"]}</p>
          <ContactForm />
        </div>
      </section>

      <section className="contact-map-section" aria-labelledby="contact-map-title">
        <div className="contact-map-heading"><div><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_15"),kind:"text"}])}>{visualCopy["text_kontak_15"]}</p><h2 id="contact-map-title" data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_16"),kind:"text"}])}>{visualCopy["text_kontak_16"]}</h2><p data-cms-bindings={JSON.stringify([{path:("identity"+".address"),kind:"text"}])}>{site.identity.address}</p></div><a className="button button-dark" href={mapsUrl} target="_blank" rel="noreferrer" data-cms-bindings={JSON.stringify([{path:("content.contact"+".mapsUrl"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_17"),kind:"text"}])}>{visualCopy["text_kontak_17"]}<span>↗</span></a></div>
        <div className="contact-map-frame"><iframe title="Peta menuju Masjid Nurul Iman, Dusun Tutul, Desa Tegalsari, Kecamatan Ambulu" src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-cms-bindings={JSON.stringify([{path:("content.contact"+".embedUrl"),kind:"image"}])} /><div className="contact-map-label"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_18"),kind:"text"}])}>{visualCopy["text_kontak_18"]}</span><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_19"),kind:"text"}])}>{visualCopy["text_kontak_19"]}</strong><a href={mapsUrl} target="_blank" rel="noreferrer" data-cms-bindings={JSON.stringify([{path:("content.contact"+".mapsUrl"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_20"),kind:"text"}])}>{visualCopy["text_kontak_20"]}<b>↗</b></a></div></div>
      </section>

      <footer className="site-footer contact-site-footer">
        <div className="footer-main">
          <div className="footer-about"><BrandMark /><p data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_21"),kind:"text"}])}>{visualCopy["text_kontak_21"]}</p></div>
          <div className="footer-column"><h3 data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_22"),kind:"text"}])}>{visualCopy["text_kontak_22"]}</h3><Link href={visualCopy["href_kontak_23"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_23"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_24"),kind:"text"}])}>{visualCopy["text_kontak_24"]}</Link><Link href={visualCopy["href_kontak_25"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_25"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_26"),kind:"text"}])}>{visualCopy["text_kontak_26"]}</Link><Link href={visualCopy["href_kontak_27"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_27"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_28"),kind:"text"}])}>{visualCopy["text_kontak_28"]}</Link></div>
          <div className="footer-column"><h3 data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_29"),kind:"text"}])}>{visualCopy["text_kontak_29"]}</h3><Link href={visualCopy["href_kontak_30"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_30"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_31"),kind:"text"}])}>{visualCopy["text_kontak_31"]}</Link><Link href={visualCopy["href_kontak_32"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_32"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_33"),kind:"text"}])}>{visualCopy["text_kontak_33"]}</Link><Link href={visualCopy["href_kontak_34"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_34"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_35"),kind:"text"}])}>{visualCopy["text_kontak_35"]}</Link></div>
          <div className="footer-column footer-contact"><h3 data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_36"),kind:"text"}])}>{visualCopy["text_kontak_36"]}</h3><p data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_37"),kind:"text"}])}>{visualCopy["text_kontak_37"]}</p><a href={`mailto:${site.identity.email}`} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_38"),kind:"text"}])}>{visualCopy["text_kontak_38"]}</a><a href={mapsUrl} target="_blank" rel="noreferrer" data-cms-bindings={JSON.stringify([{path:("content.contact"+".mapsUrl"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_39"),kind:"text"}])}>{visualCopy["text_kontak_39"]}</a></div>
        </div>
        <div className="footer-bottom"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".text_kontak_40"),kind:"text"}])}>{visualCopy["text_kontak_40"]}</span><Link href={visualCopy["href_kontak_41"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kontak"+".href_kontak_41"),kind:"href"},{path:("pageCopy./kontak"+".text_kontak_42"),kind:"text"}])}>{visualCopy["text_kontak_42"]}</Link></div>
      </footer>
    </main>
  );
}
