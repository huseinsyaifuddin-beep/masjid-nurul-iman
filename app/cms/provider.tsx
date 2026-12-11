"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { DEFAULT_SITE } from "../../lib/cms/defaults";
import { parseDocument } from "../../lib/cms/model";
import { loadPublished, LOCAL_PUBLIC_KEY } from "../../lib/cms/repository";
import { DEFAULT_CONTENT, type ContentKey } from "../../lib/cms/content-defaults";
import { createSiteStore, type SiteSnapshotStore } from "../../lib/cms/site-store";

const SiteContext = createContext<SiteSnapshotStore>({
  getSnapshot: () => DEFAULT_SITE,
  getServerSnapshot: () => DEFAULT_SITE,
  subscribe: () => () => {},
});
export const PREVIEW_KEY = "nurul-iman-cms-preview";
export function useSite() {
  const store = useContext(SiteContext);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
export function useContent<T>(key: ContentKey, fallback: T): T { const site=useSite(); return (site.content?.[key] ?? DEFAULT_CONTENT[key] ?? fallback) as T; }

export default function SiteProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => createSiteStore(DEFAULT_SITE));
  const site = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  useEffect(() => {
    let active = true;
    const preview = window.location.pathname === "/backoffice/preview";
    const update = () => { void loadPublished().then(r => { if (active) store.setDocument(r.document); }).catch(() => { /* Keep the last usable public document when the backend is unavailable. */ }); };
    if (preview) {
      void Promise.resolve().then(() => { if (!active) return; try { const raw = sessionStorage.getItem(PREVIEW_KEY); if (raw) store.setDocument(parseDocument(JSON.parse(raw))); } catch { /* The preview can wait for its parent's valid document. */ } });
    } else update();
    const storage = (event: StorageEvent) => { if (event.key === LOCAL_PUBLIC_KEY && !preview) update(); };
    const message = (event: MessageEvent) => {
      if (!preview || event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== "cms-preview") return;
      try { store.setDocument(parseDocument(event.data.document)); } catch { /* Invalid drafts stay in the editor for correction. */ }
    };
    const timer = window.setInterval(() => { if (!preview && !document.hidden) update(); }, 60000);
    window.addEventListener("storage", storage); window.addEventListener("message", message);
    if (!preview) { window.addEventListener("cms-published", update); window.addEventListener("focus", update); }
    return () => { active = false; window.clearInterval(timer); window.removeEventListener("storage", storage); window.removeEventListener("message", message); window.removeEventListener("cms-published", update); window.removeEventListener("focus", update); };
  }, [store]);

  useEffect(() => {
    const root = document.documentElement.style, theme = site.theme;
    const vars: Record<string, string> = { "--green": theme.primary, "--green-deep": theme.deep, "--gold": theme.gold, "--cream": theme.cream, "--ink": theme.ink, "--font-body": `'${theme.bodyFont}',Arial,sans-serif`, "--font-display": `'${theme.headingFont}',Georgia,serif`, "--cms-radius": `${theme.radius}px`, "--cms-spacing": theme.spacing === "compact" ? "32px" : theme.spacing === "spacious" ? "80px" : "52px" };
    for (const [key, value] of Object.entries(vars)) root.setProperty(key, value);
  }, [site.theme]);

  return <SiteContext.Provider value={store}>{children}</SiteContext.Provider>;
}
