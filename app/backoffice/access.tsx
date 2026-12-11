"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "../../lib/cms/supabase";
import { Field } from "./fields";
import { loginEmail } from "../../lib/auth/accounts";

export type Member = { user_id: string; role: "super_admin" | "admin"; active: boolean; display_name: string; email: string };
export type Access = { member: Member; session: Session | null; signOut: () => Promise<void>; local: boolean };
export default function AccessGate({ children, allowLocal = false }: { children: (access: Access) => ReactNode; allowLocal?: boolean }) {
  const [session, setSession] = useState<Session | null>(null), [member, setMember] = useState<Member | null>(null);
  const [checking, setChecking] = useState(supabaseConfigured), [error, setError] = useState("");
  const [identifier, setIdentifier] = useState(""), [password, setPassword] = useState(""), [busy, setBusy] = useState(false);
  const lastUser = useRef<string | null>(null);
  useEffect(() => {
    const client = getSupabase(); if (!client) return;
    let active = true, generation = 0;
    async function check(value: Session | null) {
      const current = ++generation;
      if (!active) return;
      if (lastUser.current !== (value?.user.id || null)) { setMember(null); setChecking(!!value); lastUser.current = value?.user.id || null; }
      setSession(value);
      if (!value) { setMember(null); setChecking(false); return; }
      const result = await client!.from("cms_admins").select("user_id,role,active,display_name,email").eq("user_id", value.user.id).maybeSingle();
      if (!active || current !== generation) return;
      setMember(result.data?.active && ["admin", "super_admin"].includes(result.data.role) ? result.data as Member : null);
      setError(result.error ? "Akses belum dapat diperiksa. Jalankan schema.sql dan backoffice-v2.sql di Supabase." : "");
      setChecking(false);
    }
    void client.auth.getSession().then(({ data }) => check(data.session));
    const { data } = client.auth.onAuthStateChange((_event, value) => { if (active) { window.setTimeout(() => { if (active) void check(value); }, 0); } });
    const refresh = () => { void client.auth.getSession().then(({ data }) => check(data.session)); };
    const timer = window.setInterval(refresh, 60000); window.addEventListener("focus", refresh);
    return () => { active = false; data.subscription.unsubscribe(); window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);
  async function signOut() { setMember(null); const result = await getSupabase()?.auth.signOut(); if (result?.error) setError(result.error.message); }
  async function login(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { const result = await getSupabase()!.auth.signInWithPassword({ email: loginEmail(identifier), password }); if (result.error) throw result.error; setPassword(""); }
    catch (e) { const message=e instanceof Error?e.message:"Login gagal.";setError(/invalid login credentials/i.test(message)?"Username/email atau kata sandi tidak sesuai.":message); } finally { setBusy(false); }
  }
  if (!supabaseConfigured && allowLocal) return children({ member: { user_id: "local", role: "super_admin", active: true, display_name: "Demo lokal", email: "Pengelola lokal" }, session: null, local: true, signOut });
  if (!checking && member && session) return children({ member, session, local: false, signOut });
  return <main className="bo bo-login"><div className="bo-login-story"><Link href="/" className="bo-brand"><span>N</span><b>Nurul Iman<small>RUANG KERJA PENGURUS</small></b></Link><div><p className="bo-eyebrow">AMANAH BERSAMA</p><h1>Kelola dengan mudah.<br /><em>Hadirkan kebaikan.</em></h1><p>Data penerima dan pencatatan stok hanya tersedia bagi pengurus yang memiliki akses.</p></div><small>Masjid Nurul Iman · Ambulu, Jember</small></div><section className="bo-login-card"><p className="bo-eyebrow">BACKOFFICE</p><h2>{checking ? "Memeriksa akses…" : !supabaseConfigured ? "Hubungkan Supabase" : session ? "Akses belum diberikan" : "Masuk sebagai pengurus"}</h2>{!supabaseConfigured ? <p>Kontrol stok memerlukan Supabase dan akun admin aktif. Ikuti SUPABASE_SETUP.md untuk mengaktifkan database dan autentikasi.</p> : !checking && !session ? <form onSubmit={login}><Field label="Username atau email" autoComplete="username" value={identifier} onChange={setIdentifier} hint="Akun baru menggunakan username. Akun lama tetap bisa masuk dengan email."/><Field label="Kata sandi" type="password" autoComplete="current-password" value={password} onChange={setPassword}/><button className="bo-button bo-primary" disabled={busy || !identifier.trim() || !password}>{busy ? "Masuk…" : "Masuk →"}</button></form> : session && !checking ? <><p>Hubungi super admin untuk mengaktifkan akun anggota Anda.</p><button className="bo-button bo-secondary" onClick={() => void signOut()}>Keluar</button></> : null}{error && <p role="alert" className="bo-error">{error}</p>}<Link href="/" className="bo-back-link">← Kembali ke website</Link></section></main>;
}
