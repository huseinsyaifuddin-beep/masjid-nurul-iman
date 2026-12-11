import VisualBridge from "./visual-bridge";
import GuideDetail from "../../panduan-ibadah/[id]/guide-detail-client";
import { Suspense } from "react";
import Home from "../../page";
import History from "../../tentang/sejarah/page";
import Organization from "../../tentang/pengurus/page";
import Facilities from "../../tentang/fasilitas/page";
import Reports from "../../tentang/transparansi/page";
import Prayer from "../../jadwal-salat/page";
import Khutbah from "../../jadwal-salat/khutbah/page";
import Guides from "../../panduan-ibadah/page";
import Calendar from "../../jadwal-salat/kalender/page";
import Zakat from "../../program/zakat/page";
import Qurban from "../../program/qurban/page";
import Donation from "../../program/infak-wakaf/page";
import Agenda from "../../kegiatan/page";
import Gallery from "../../kegiatan/galeri/page";
import Contact from "../../kontak/page";
import ManagedPage from "../../cms/managed-page";
import SubmenuPage from "../../cms/submenu-page";
import PreviewExtras from "./extras";
import { PreviewScope } from "../../cms/preview-context";
const pages:Record<string,React.ComponentType>={"/":Home,"/tentang/sejarah":History,"/tentang/pengurus":Organization,"/tentang/fasilitas":Facilities,"/tentang/transparansi":Reports,"/jadwal-salat":Prayer,"/jadwal-salat/khutbah":Khutbah,"/panduan-ibadah":Guides,"/jadwal-salat/kalender":Calendar,"/program/zakat":Zakat,"/program/qurban":Qurban,"/program/infak-wakaf":Donation,"/kegiatan":Agenda,"/kegiatan/galeri":Gallery,"/kontak":Contact};
async function Preview({searchParams}:{searchParams:Promise<{path?:string;edit?:string}>}) { const query=await searchParams,path=query.path||"/",Page=pages[path]; return <PreviewScope editable={query.edit==="1"}><ManagedPage path={path}>{/^\/panduan-ibadah\/\d{2,3}$/.test(path)?<GuideDetail guideId={path.split("/").at(-1)}/>:Page?<><Page/><PreviewExtras path={path}/></>:<SubmenuPage path={path}/>}</ManagedPage><VisualBridge/></PreviewScope>; }
export default function PreviewPage(props:{searchParams:Promise<{path?:string}>}) { return <Suspense fallback={<p>Memuat pratinjau halaman…</p>}><Preview {...props}/></Suspense>; }
