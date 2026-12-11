"use client";
import Link from "next/link";
import AccessGate from "../../backoffice/access";
import MemberWorkspace from "../../backoffice/member-workspace";
import AidWorkspace from "../../backoffice/aid-workspace";
import "../../backoffice/backoffice.css";
export default function InventoryDashboard({ program }: { program: "zakat" | "qurban" }) {
  return <AccessGate>{access => access.member.role==="admin"?<MemberWorkspace access={access} initialProgram={program}/>:<main className="bo aid-standalone"><header className="bo-topbar"><Link className="bo-brand" href="/backoffice"><span>N</span><b>Nurul Iman<small>PANITIA {program.toUpperCase()}</small></b></Link><div className="bo-account"><Link href="/backoffice">Backoffice</Link><Link href={'/program/'+program}>Halaman {program}</Link><button onClick={() => void access.signOut()}>Keluar</button></div></header><div className="bo-content"><AidWorkspace key={program} program={program}/></div></main>}</AccessGate>;
}