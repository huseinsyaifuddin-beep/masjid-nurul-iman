"use client";

import { createContext, useContext, type ReactNode } from "react";

const PreviewContext = createContext({ preview: false, editable: false });

export function PreviewScope({ children, editable = false }: { children: ReactNode; editable?: boolean }) {
  return <PreviewContext.Provider value={{ preview: true, editable }}>{children}</PreviewContext.Provider>;
}

export function useCmsPreview() { return useContext(PreviewContext); }
