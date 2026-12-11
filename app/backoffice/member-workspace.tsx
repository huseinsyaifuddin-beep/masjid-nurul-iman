"use client";
import { useState } from "react";
import Link from "next/link";
import type { Access } from "./access";
import type { DeliveryTeam } from "../../lib/aid/delivery";
import { usernameFromAuthEmail } from "../../lib/auth/accounts";
import DeliveryWorkspace from "./delivery-workspace";
import DeliveryIcon from "./delivery-icon";
import "./member-workspace.css";
export default function MemberWorkspace({ access,initialProgram="zakat" }: { access: Access;initialProgram?:"zakat"|"qurban" }) {
  const [team,setTeam]=useState<DeliveryTeam|null>(null);
  const username=usernameFromAuthEmail(access.session?.user.email);
  const name=username||access.member.display_name||"Pengantar";
  return <main className="bo member-dashboard"><div className="member-canvas">
    <aside className="member-sidebar">
      <Link className="member-brand" href="/"><span>N</span><b>Nurul Iman<small>RUANG PENGANTARAN</small></b></Link>
      <p className="member-nav-label">MENU PENGANTARAN</p>
      <nav className="member-navigation" aria-label="Pilih program pengantaran">
        <Link href="/panitia/stok/zakat" prefetch={false} aria-current={initialProgram==="zakat"?"page":undefined}><DeliveryIcon name="zakat"/><span>Pengantaran zakat</span><span className="member-nav-arrow" aria-hidden="true">›</span></Link>
        <Link href="/panitia/stok/qurban" prefetch={false} aria-current={initialProgram==="qurban"?"page":undefined}><DeliveryIcon name="qurban"/><span>Pengantaran qurban</span><span className="member-nav-arrow" aria-hidden="true">›</span></Link>
      </nav>
      <div className="member-sidebar-bottom"><div className="member-help"><DeliveryIcon name="team"/><strong>Bersama menebar manfaat.</strong><p>Catat setiap penyerahan agar amanah sampai kepada penerima.</p></div><Link href="/"><DeliveryIcon name="home"/>Kembali ke website</Link></div>
    </aside>
    <div className="member-main">
      <header className="member-header"><div><p className="member-kicker">AMANAH BERSAMA</p><h1>Assalamu’alaikum, <span>{name}</span></h1><p className="member-team-identity"><DeliveryIcon name="team"/><span>{team?`Tim pengantar · ${team.name}`:"Admin pengantaran"}</span></p></div>
        <div className="bo-account member-account"><span className="member-avatar" aria-hidden="true">{name.slice(0,2).toUpperCase()}</span><span>{access.member.display_name||name}<small>Admin anggota</small></span><button type="button" aria-label="Keluar dari akun" title="Keluar" onClick={()=>void access.signOut()}><DeliveryIcon name="logout"/>Keluar</button></div>
      </header>
      <DeliveryWorkspace key={initialProgram} program={initialProgram} onTeamChange={setTeam}/>
      <footer className="member-footer">Masjid Nurul Iman <span>Menyalurkan amanah, menghadirkan kebaikan.</span></footer>
    </div>
  </div></main>;
}
