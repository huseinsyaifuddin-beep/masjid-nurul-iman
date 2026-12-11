"use client";

import { useState } from "react";
import Link from "next/link";

import { useSite } from "./cms/provider";
import { DEFAULT_NAVIGATION, DEFAULT_HOME_APPEARANCE, type NavigationLink as MenuLink } from "../lib/cms/home-settings";
import { cmsBinding } from "./cms/home-bindings";

function MenuItems({
  links,
  closeMenu,
  parent,
  path,
  openNested,
  setOpenNested,
}: {
  links: MenuLink[];
  closeMenu: () => void;
  parent: string;
  path: string;
  openNested: string | null;
  setOpenNested: (value: string | null) => void;
}) {
  return <>
    {links.map((link,index) => !link.enabled ? null : link.children.some(child=>child.enabled) ? (
      <details
        className="nav-nested"
        key={link.id}
        open={openNested === `${parent}:${link.id}`}
        onPointerEnter={(event) => { if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1025px)").matches) setOpenNested(`${parent}:${link.id}`); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1025px)").matches) setOpenNested(null); }}
        onFocus={() => { if (window.matchMedia("(min-width: 1025px)").matches) setOpenNested(`${parent}:${link.id}`); }}
      >
        <summary data-cms-bindings={cmsBinding(`${path}.${index}.label`)} onClick={(event) => {
          event.preventDefault();
          const key = `${parent}:${link.id}`;
          const isMobile = window.matchMedia("(max-width: 1024px)").matches;
          setOpenNested(isMobile && openNested === key ? null : key);
        }}>{link.label}<span aria-hidden="true">›</span></summary>
        <div className="nested-menu">
          {link.children.map((child,childIndex) => child.enabled && <Link data-cms-bindings={cmsBinding(`${path}.${index}.children.${childIndex}.label`,`${path}.${index}.children.${childIndex}.href`)} href={child.href.startsWith("#") ? `/${child.href}` : child.href} key={child.id} onClick={closeMenu}>{child.label}<span aria-hidden="true">↗</span></Link>)}
        </div>
      </details>
    ) : <Link data-cms-bindings={cmsBinding(`${path}.${index}.label`,`${path}.${index}.href`)} href={link.href.startsWith("#") ? `/${link.href}` : link.href} key={link.id} onClick={closeMenu}>{link.label}<span aria-hidden="true">↗</span></Link>)}
  </>;
}

export default function Navigation() {
  const {home}=useSite(),menus=home.navigation||DEFAULT_NAVIGATION,settings=home.appearance?.header||DEFAULT_HOME_APPEARANCE.header;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openNested, setOpenNested] = useState<string | null>(null);
  const closeMenu = () => {
    setMobileOpen(false);
    setOpenMenu(null);
    setOpenNested(null);
  };

  return (
    <>
      <nav id="main-navigation" className={`main-nav${mobileOpen ? " is-open" : ""}`} aria-label="Navigasi utama">
        <Link className="nav-current" data-cms-bindings={cmsBinding("home.appearance.header.homeLabel","home.appearance.header.homeHref")} href={settings.homeHref} onClick={closeMenu}>{settings.homeLabel}</Link>
        {menus.map((menu,menuIndex) => menu.enabled && (
          <details
            className="nav-dropdown"
            key={menu.id}
            open={openMenu === menu.id}
            onPointerEnter={(event) => { if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1025px)").matches) setOpenMenu(menu.id); }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse" || !window.matchMedia("(min-width: 1025px)").matches) return;
              setOpenMenu(null);
              setOpenNested(null);
            }}
            onFocus={() => { if (window.matchMedia("(min-width: 1025px)").matches) setOpenMenu(menu.id); }}
          >
            <summary data-cms-bindings={cmsBinding(`home.navigation.${menuIndex}.title`)} onClick={(event) => {
              event.preventDefault();
              const isMobile = window.matchMedia("(max-width: 1024px)").matches;
              setOpenMenu(isMobile && openMenu === menu.id ? null : menu.id);
              setOpenNested(null);
            }}>{menu.title}<span aria-hidden="true">⌄</span></summary>
            <div className="dropdown-menu"><MenuItems links={menu.links} closeMenu={closeMenu} path={`home.navigation.${menuIndex}.links`} parent={menu.id} openNested={openNested} setOpenNested={setOpenNested} /></div>
          </details>
        ))}
        {settings.showCta&&<Link className="mobile-donate" data-cms-bindings={cmsBinding("home.appearance.header.ctaLabel","home.appearance.header.ctaHref")} href={settings.ctaHref} onClick={closeMenu}>{settings.ctaLabel} <span>→</span></Link>}
      </nav>
      <button
        className={`mobile-menu${mobileOpen ? " is-open" : ""}`}
        type="button"
        onClick={() => {
          if (mobileOpen) closeMenu();
          else setMobileOpen(true);
        }}
        aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={mobileOpen}
        aria-controls="main-navigation"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          {mobileOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
        </svg>
      </button>
    </>
  );
}
