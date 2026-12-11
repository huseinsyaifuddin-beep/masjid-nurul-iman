import type { ReactNode } from "react";
type IconName = "zakat" | "qurban" | "bags" | "pending" | "check" | "home" | "logout" | "refresh" | "team";
const paths: Record<IconName, ReactNode> = {
  zakat: <><path d="M4 9h16v11H4zM3 5h18v4H3zM12 5v15"/><path d="M12 5C8 5 7 1 9 2c2 0 3 3 3 3s1-3 3-3c2-1 1 3-3 3"/></>,
  qurban: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/></>,
  bags: <><path d="M6 7h12l2 13H4L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></>,
  pending: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  home: <><path d="m3 11 9-8 9 8M5 9v12h14V9M9 21v-7h6v7"/></>,
  logout: <><path d="M9 3H4v18h5M9 12h12m-4-4 4 4-4 4"/></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.2 6.2A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.8 5.8"/></>,
  team: <><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v1"/></>,
};
export default function DeliveryIcon({name}:{name:IconName}) {
  return <svg className="delivery-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
