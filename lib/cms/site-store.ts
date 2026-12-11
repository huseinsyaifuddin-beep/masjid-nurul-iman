import type { SiteDocument } from "./model";

export type SiteSnapshotStore = {
  getSnapshot: () => SiteDocument;
  getServerSnapshot: () => SiteDocument;
  subscribe: (listener: () => void) => () => void;
};

export function createSiteStore(initial: SiteDocument): SiteSnapshotStore & { setDocument: (document: SiteDocument) => void } {
  let current = initial;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => current,
    // A late-hydrating component must still see the HTML's original document,
    // even when another component has already loaded the saved CMS settings.
    getServerSnapshot: () => initial,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    setDocument(document) {
      if (Object.is(current, document)) return;
      current = document;
      listeners.forEach(listener => listener());
    },
  };
}
