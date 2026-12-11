import type { Metadata } from "next";
import InventoryDashboard from "../dashboard";

export const metadata: Metadata = {
  title: "Kontrol Qurban Panitia | Masjid Nurul Iman",
  robots: { index: false, follow: false },
};

export default function QurbanInventoryPage() {
  return <InventoryDashboard program="qurban" />;
}
