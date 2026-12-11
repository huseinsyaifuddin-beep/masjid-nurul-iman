import type { Metadata } from "next";
import HijriCalendar from "./hijri-calendar";
import "./calendar.css";

export const metadata: Metadata = {
  title: "Kalender Hijriah & Hari Besar | Masjid Nurul Iman",
  description: "Kalender Hijriah 1448 H, hari besar Islam, serta jadwal dan panduan puasa sunnah dengan rujukan Kemenag dan NU Online.",
};

export default function CalendarPage() {
  return <HijriCalendar />;
}
