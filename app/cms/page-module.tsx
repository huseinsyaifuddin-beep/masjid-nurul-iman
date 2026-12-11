"use client";
import AgendaCalendar from "../kegiatan/agenda-calendar";
import GalleryCarousel from "../kegiatan/galeri/gallery-carousel";
import OrganizationBoard from "../tentang/pengurus/organization-board";
import MonthlyPrayerSchedule from "../jadwal-salat/monthly-prayer-schedule";
import KhutbahSchedule from "../jadwal-salat/khutbah/khutbah-schedule";
import ZakatCalculator from "../program/zakat/calculator";
import GuideLibrary from "../panduan-ibadah/guide-library";
import TransparencyReports from "../tentang/transparansi/transparency-reports";
import "../tentang/pengurus/organization.css";
export default function PageModule({name}:{name:string}) {
 const modules:Record<string,React.ReactNode>={agenda:<AgendaCalendar/>,gallery:<GalleryCarousel/>,organization:<OrganizationBoard/>,prayer:<MonthlyPrayerSchedule/>,khutbah:<KhutbahSchedule/>,calculator:<ZakatCalculator/>,guides:<GuideLibrary/>,reports:<TransparencyReports/>};
 return <div className={`cms-interactive-module cms-module-${name}`}>{modules[name]||null}</div>;
}
