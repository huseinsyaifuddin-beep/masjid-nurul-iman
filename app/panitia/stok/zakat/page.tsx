import type { Metadata } from "next";
import InventoryDashboard from "../dashboard";

export const metadata: Metadata = {
  title: "Kontrol Zakat Panitia | Masjid Nurul Iman",
  robots: { index: false, follow: false },
};

export default function ZakatInventoryPage() {
  return <InventoryDashboard program="zakat" />;
}
