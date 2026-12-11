"use client";
import { useBackground } from "./cms/background";
import { usePageCopy } from "./cms/page-copy";

import PrayerCountdown from "./countdown";
import HeroSlider from "./hero-slider";
import Navigation from "./navigation";
import BrandMark from "./brand-mark";
import CalendarRow from "./calendar-row";
import PrayerSchedule from "./prayer-schedule";
import GivingPhotoSlider from "./giving-photo-slider";
import AnnouncementTicker from "./announcement-ticker";
import Link from "next/link";
import { homeStyle } from "./cms/home-style";
import { DEFAULT_HOME_APPEARANCE } from "../lib/cms/home-settings";
import { cmsBinding, cmsImage } from "./cms/home-bindings";
import "./cms/home.css";
import HomeLayout from "./cms/home-layout";
import { useSite } from "./cms/provider";

export default function Home() {
  const background=useBackground("home_newsletter");
  const { identity, home } = useSite();
  const copy=usePageCopy("/"), header=home.appearance?.header||DEFAULT_HOME_APPEARANCE.header;
const services = [
  {
    number: "01",
    id: "pendidikan",
    icon: copy["text_home_1"],
    title: copy["text_home_2"],
    description: copy["text_home_3"],
    image:
      copy["image_home_4"],
  },
  {
    number: "02",
    id: "kajian",
    icon: copy["text_home_5"],
    title: copy["text_home_6"],
    description: copy["text_home_7"],
    image:
      copy["image_home_8"],
  },
  {
    number: "03",
    id: "sosial",
    icon: copy["text_home_9"],
    title: copy["text_home_10"],
    description: copy["text_home_11"],
    image:
      copy["image_home_12"],
  },
  {
    number: "04",
    id: "fasilitas",
    icon: copy["text_home_13"],
    title: copy["text_home_14"],
    description: copy["text_home_15"],
    image:
      copy["image_home_16"],
  },
];

const values = [
  { icon: copy["text_home_17"], title: copy["text_home_18"], text: copy["text_home_19"] },
  { icon: copy["text_home_20"], title: copy["text_home_21"], text: copy["text_home_22"] },
  { icon: copy["text_home_23"], title: copy["text_home_24"], text: copy["text_home_25"] },
  { icon: copy["text_home_26"], title: copy["text_home_27"], text: copy["text_home_28"] },
];


  return (
    <main id="beranda" className="cms-home" style={homeStyle(home.appearance)}>
      <AnnouncementTicker />

      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <Navigation />
          {header.showCta&&<a className="button button-dark header-cta" data-cms-bindings={cmsBinding("home.appearance.header.ctaLabel","home.appearance.header.ctaHref")} href={header.ctaHref}><span aria-hidden="true">♡</span> {header.ctaLabel}</a>}
        </div>
      </header>

      <HomeLayout><section className="hero" id="tentang">
        <HeroSlider />
        <div className="hero-overlay">
          <div className="hero-inner">{(home.appearance?.hero.showCountdown??true)&&<PrayerCountdown />}</div>
        </div>
      </section>

      <section className="prayer-wrap" id="jadwal" aria-label="Jadwal salat">
        <PrayerSchedule />
      </section>

      <section className="services section-shell" id="program">
        <div className="section-heading">
          <p className="eyebrow eyebrow-center" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_31\",\"kind\":\"text\"}]"}>{copy["text_home_31"]}</p>
          <h2 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_32\",\"kind\":\"text\"}]"}>{copy["text_home_32"]}</h2>
          <p className="section-intro" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_33\",\"kind\":\"text\"}]"}>{copy["text_home_33"]}</p>
        </div>
        <div className="service-grid" id="kegiatan">
          {services.map((service,index) => (
            <article className="service-card" id={service.id} key={service.number}>
              <div className="service-photo" data-cms-bindings={cmsImage(`pageCopy./.image_home_${4+index*4}`)} style={{ backgroundImage: `url(${JSON.stringify(service.image)})` }}><span className="service-number">{service.number}</span><span className="service-icon" data-cms-bindings={cmsBinding(`pageCopy./.text_home_${1+index*4}`)}>{service.icon}</span></div>
              <div className="service-content"><h3 data-cms-bindings={cmsBinding(`pageCopy./.text_home_${2+index*4}`)}>{service.title}</h3><p data-cms-bindings={cmsBinding(`pageCopy./.text_home_${3+index*4}`)}>{service.description}</p><Link href={copy[`href_home_service_${index}`]} data-cms-bindings={cmsBinding("pageCopy./.text_home_34",`pageCopy./.href_home_service_${index}`)}>{copy["text_home_34"]}<span>→</span></Link></div>
            </article>
          ))}
        </div>
      </section>

      <CalendarRow />

      <section className="giving" id="donasi">
        <GivingPhotoSlider />
        <div className="giving-panel">
          <p className="eyebrow" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_35\",\"kind\":\"text\"}]"}>{copy["text_home_35"]}</p>
          <h2 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_36\",\"kind\":\"text\"}]"}>{copy["text_home_36"]}<br /><em data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_37\",\"kind\":\"text\"}]"}>{copy["text_home_37"]}</em></h2>
          <p className="giving-copy" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_38\",\"kind\":\"text\"}]"}>{copy["text_home_38"]}</p>
          <a className="button button-gold" href={copy["href_home_39"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_39\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_40\",\"kind\":\"text\"}]"}>{copy["text_home_40"]}<span>→</span></a>
          <div className="giving-quicklinks" id="transparansi">
            <a id="zakat" href={copy["href_home_41"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_41\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_42\",\"kind\":\"text\"}]"}>{copy["text_home_42"]}<span>↗</span></a>
            <a id="qurban" href={copy["href_home_43"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_43\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_44\",\"kind\":\"text\"}]"}>{copy["text_home_44"]}<span>↗</span></a>
            <a id="infaq" href={copy["href_home_45"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_45\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_46\",\"kind\":\"text\"}]"}>{copy["text_home_46"]}<span>↗</span></a>
          </div>
          <span className="giving-watermark">✳</span>
        </div>
        <div className="values-grid" id="nilai">
          {values.map((value,index) => <article className="value-item" key={value.title}><span className="value-icon" data-cms-bindings={cmsBinding(`pageCopy./.text_home_${17+index*3}`)}>{value.icon}</span><div><h3 data-cms-bindings={cmsBinding(`pageCopy./.text_home_${18+index*3}`)}>{value.title}</h3><p data-cms-bindings={cmsBinding(`pageCopy./.text_home_${19+index*3}`)}>{value.text}</p></div></article>)}
        </div>
      </section>

      <section className="updates section-shell" aria-labelledby="updates-title">
        <div className="updates-heading"><div><p className="eyebrow" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_47\",\"kind\":\"text\"}]"}>{copy["text_home_47"]}</p><h2 id="updates-title" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_48\",\"kind\":\"text\"}]"}>{copy["text_home_48"]}</h2><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_49\",\"kind\":\"text\"}]"}>{copy["text_home_49"]}</p></div><a href={copy["href_home_50"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_50\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_51\",\"kind\":\"text\"}]"}>{copy["text_home_51"]}<span>→</span></a></div>
        <div className="updates-grid">
          <article className="update-card"><div className="update-photo update-photo-study" data-cms-bindings={cmsImage("pageCopy./.image_home_update_study")} style={{backgroundImage:`url(${JSON.stringify(copy["image_home_update_study"])})`}} /><div className="update-copy"><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_52\",\"kind\":\"text\"}]"}>{copy["text_home_52"]}</span><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_53\",\"kind\":\"text\"}]"}>{copy["text_home_53"]}</h3><a href={copy["href_home_54"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_54\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_55\",\"kind\":\"text\"}]"}>{copy["text_home_55"]}<b>↗</b></a></div></article>
          <article className="update-card"><div className="update-photo update-photo-social" data-cms-bindings={cmsImage("pageCopy./.image_home_update_social")} style={{backgroundImage:`url(${JSON.stringify(copy["image_home_update_social"])})`}} /><div className="update-copy"><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_56\",\"kind\":\"text\"}]"}>{copy["text_home_56"]}</span><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_57\",\"kind\":\"text\"}]"}>{copy["text_home_57"]}</h3><a href={copy["href_home_58"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_58\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_59\",\"kind\":\"text\"}]"}>{copy["text_home_59"]}<b>↗</b></a></div></article>
          <article className="update-card"><div className="update-photo update-photo-community" data-cms-bindings={cmsImage("pageCopy./.image_home_update_community")} style={{backgroundImage:`url(${JSON.stringify(copy["image_home_update_community"])})`}} /><div className="update-copy"><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_60\",\"kind\":\"text\"}]"}>{copy["text_home_60"]}</span><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_61\",\"kind\":\"text\"}]"}>{copy["text_home_61"]}</h3><a href={copy["href_home_62"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_62\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_63\",\"kind\":\"text\"}]"}>{copy["text_home_63"]}<b>↗</b></a></div></article>
        </div>
      </section>

      <section className="testimonials section-shell">
        <div className="section-heading">
          <p className="eyebrow eyebrow-center" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_64\",\"kind\":\"text\"}]"}>{copy["text_home_64"]}</p>
          <h2 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_65\",\"kind\":\"text\"}]"}>{copy["text_home_65"]}</h2>
        </div>
        <div className="testimonial-grid">
          <article className="quote-card"><span className="quote-mark">“</span><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_66\",\"kind\":\"text\"}]"}>{copy["text_home_66"]}</p><div className="quote-person"><span className="avatar avatar-one" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_67\",\"kind\":\"text\"}]"}>{copy["text_home_67"]}</span><span><strong data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_68\",\"kind\":\"text\"}]"}>{copy["text_home_68"]}</strong><small data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_69\",\"kind\":\"text\"}]"}>{copy["text_home_69"]}</small></span><span className="stars">★★★★★</span></div></article>
          <article className="quote-card quote-featured"><span className="quote-mark">“</span><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_70\",\"kind\":\"text\"}]"}>{copy["text_home_70"]}</p><div className="quote-person"><span className="avatar avatar-two" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_71\",\"kind\":\"text\"}]"}>{copy["text_home_71"]}</span><span><strong data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_72\",\"kind\":\"text\"}]"}>{copy["text_home_72"]}</strong><small data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_73\",\"kind\":\"text\"}]"}>{copy["text_home_73"]}</small></span><span className="stars">★★★★★</span></div></article>
          <article className="quote-card"><span className="quote-mark">“</span><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_74\",\"kind\":\"text\"}]"}>{copy["text_home_74"]}</p><div className="quote-person"><span className="avatar avatar-three" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_75\",\"kind\":\"text\"}]"}>{copy["text_home_75"]}</span><span><strong data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_76\",\"kind\":\"text\"}]"}>{copy["text_home_76"]}</strong><small data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_77\",\"kind\":\"text\"}]"}>{copy["text_home_77"]}</small></span><span className="stars">★★★★★</span></div></article>
        </div>
      </section>

      <section className="newsletter">
        <div className="newsletter-inner" {...background}><div><p className="eyebrow" data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_78\",\"kind\":\"text\"}]"}>{copy["text_home_78"]}</p><h2 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_79\",\"kind\":\"text\"},{\"path\":\"pageCopy./.text_home_80\",\"kind\":\"text\"}]"}>{copy["text_home_79"]}<br />{copy["text_home_80"]}</h2><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_81\",\"kind\":\"text\"}]"}>{copy["text_home_81"]}</p></div><a className="button button-dark" href={copy["href_home_82"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_82\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_83\",\"kind\":\"text\"}]"}>{copy["text_home_83"]}<span>→</span></a></div>
      </section>

      </HomeLayout><footer className="site-footer" id="kontak">
        <div className="footer-main">
          <div className="footer-about"><BrandMark /><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_84\",\"kind\":\"text\"}]"}>{copy["text_home_84"]}</p><div className="socials"><a href={copy["href_home_85"]} aria-label="Instagram" data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_85\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_86\",\"kind\":\"text\"}]"}>{copy["text_home_86"]}</a><a href={copy["href_home_87"]} aria-label="Facebook" data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_87\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_88\",\"kind\":\"text\"}]"}>{copy["text_home_88"]}</a><a href={copy["href_home_89"]} aria-label="YouTube" data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_89\",\"kind\":\"href\"}]"}>▶</a></div></div>
          <div className="footer-column"><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_90\",\"kind\":\"text\"}]"}>{copy["text_home_90"]}</h3><Link href={copy["href_home_91"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_91\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_92\",\"kind\":\"text\"}]"}>{copy["text_home_92"]}</Link><Link href={copy["href_home_93"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_93\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_94\",\"kind\":\"text\"}]"}>{copy["text_home_94"]}</Link><Link href={copy["href_home_95"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_95\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_96\",\"kind\":\"text\"}]"}>{copy["text_home_96"]}</Link><Link href={copy["href_home_97"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_97\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_98\",\"kind\":\"text\"}]"}>{copy["text_home_98"]}</Link></div>
          <div className="footer-column"><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_99\",\"kind\":\"text\"}]"}>{copy["text_home_99"]}</h3><Link href={copy["href_home_100"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_100\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_101\",\"kind\":\"text\"}]"}>{copy["text_home_101"]}</Link><Link href={copy["href_home_102"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_102\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_103\",\"kind\":\"text\"}]"}>{copy["text_home_103"]}</Link><Link href={copy["href_home_104"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_104\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_105\",\"kind\":\"text\"}]"}>{copy["text_home_105"]}</Link><Link href={copy["href_home_106"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_106\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_107\",\"kind\":\"text\"}]"}>{copy["text_home_107"]}</Link></div>
          <div className="footer-column footer-contact" id="pengurus"><h3 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_108\",\"kind\":\"text\"}]"}>{copy["text_home_108"]}</h3><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_109\",\"kind\":\"text\"}]"}>{copy["text_home_109"]}<span data-cms-bindings={cmsBinding("identity.address")}>{identity.address}</span></p><a href={`tel:${identity.phone.replace(/[^+\d]/g, "")}`} data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_110\",\"kind\":\"text\"}]"}>{copy["text_home_110"]}<span data-cms-bindings={cmsBinding("identity.phone")}>{identity.phone}</span></a><a href={`mailto:${identity.email}`} data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_111\",\"kind\":\"text\"}]"}>{copy["text_home_111"]}<span data-cms-bindings={cmsBinding("identity.email")}>{identity.email}</span></a><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_112\",\"kind\":\"text\"}]"}>{copy["text_home_112"]}</p></div>
        </div>
        <div className="footer-bottom"><span>© 2026 {identity.name}. {identity.tagline}.</span><div><a href={copy["href_home_113"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_113\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_114\",\"kind\":\"text\"}]"}>{copy["text_home_114"]}</a><a href={copy["href_home_115"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_115\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_116\",\"kind\":\"text\"}]"}>{copy["text_home_116"]}</a><Link href={copy["href_home_117"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_117\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_118\",\"kind\":\"text\"}]"}>{copy["text_home_118"]}</Link></div><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_119\",\"kind\":\"text\"}]"}>{copy["text_home_119"]}</span></div>
      </footer>
    </main>
  );
}
