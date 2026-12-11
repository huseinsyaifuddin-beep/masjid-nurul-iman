"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AidProgram } from "../../lib/aid/model";
import { getSupabase } from "../../lib/cms/supabase";

type Setup = { ready: boolean; checksComplete?: boolean; missingColumns: string[]; functionAvailable: boolean | null; canManageSetup: boolean; sqlEditorUrl: string; migrationSql: string | null; verificationWarning?: string | null };
export default function ZakatImportSetup({ program = "zakat", onReady }: { program?: AidProgram; onReady: (ready: boolean) => void }) {
  const [setup, setSetup] = useState<Setup | null>(null), [checking, setChecking] = useState(true);
  const [error, setError] = useState(""), [copied, setCopied] = useState(false), [showSql, setShowSql] = useState(false);
  const sqlRef = useRef<HTMLTextAreaElement>(null);
  const check = useCallback(async (signal?: AbortSignal) => {
    setChecking(true); setError("");
    try {
      const db = getSupabase();
      const session = await db?.auth.getSession();
      const token = session?.data.session?.access_token;
      if (!token) throw new Error("Masuk kembali sebagai pengurus untuk memeriksa fitur impor.");
      const response = await fetch(`/api/backoffice/zakat-import/setup?program=${program}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kesiapan database belum dapat diperiksa.");
      if (!signal?.aborted) { setSetup(result); onReady(result.ready === true); }
    } catch (e) { if (!signal?.aborted) { setError(e instanceof Error ? e.message : "Koneksi belum dapat diperiksa."); onReady(false); } }
    finally { if (!signal?.aborted) setChecking(false); }
  }, [onReady, program]);
  useEffect(() => { const controller = new AbortController(); void Promise.resolve().then(() => { if (!controller.signal.aborted) return check(controller.signal); }); return () => controller.abort(); }, [check]);
  async function copySql() {
    if (!setup?.migrationSql) return;
    try { await navigator.clipboard.writeText(setup.migrationSql); setCopied(true); }
    catch { setShowSql(true); setCopied(false); }
  }
  useEffect(() => { if (showSql) sqlRef.current?.select(); }, [showSql]);

  if (setup?.ready && !error) return <p className="zakat-setup-ready" role="status">✓ Database siap untuk pengelolaan {program}.</p>;
  return <aside className="zakat-setup" aria-labelledby="zakat-setup-title" aria-busy={checking}>
    <div className="zakat-setup-heading"><div><strong id="zakat-setup-title">{checking && !setup ? "Memeriksa kesiapan database…" : `Aktifkan pengelolaan ${program}`}</strong><p>File Excel tetap bisa dipilih dan diperiksa. Penyimpanan memerlukan pembaruan database satu kali.</p></div><button type="button" className="bo-button bo-secondary" disabled={checking} onClick={() => void check()}>{checking ? "Memeriksa…" : "↻ Periksa lagi"}</button></div>
    {error && <p className="bo-error" role="alert">{error}</p>}
    {setup && !setup.ready && <>
      {setup.verificationWarning && <p className="zakat-setup-diagnosis" role="status">{setup.verificationWarning}</p>}
      {(!!setup.missingColumns.length || setup.functionAvailable === false) && <p className="zakat-setup-diagnosis">Belum tersedia: {[...(setup.missingColumns.includes("asnaf") ? ["status penerima"] : []), ...(setup.missingColumns.includes("planned_bags") ? ["jumlah kantong"] : []), ...(setup.functionAvailable === false ? [program === "qurban" ? "fungsi stok gabungan dan impor qurban" : "fungsi impor Excel"] : [])].join(", ")}.</p>}
      {setup.canManageSetup ? <><ol><li>Salin SQL aktivasi di bawah.</li><li>Buka SQL Editor proyek Supabase, tempel pada query baru, lalu klik <b>Run</b>.</li><li>Kembali ke sini dan klik <b>Periksa lagi</b>. File yang sudah dipilih tetap tersedia.</li></ol><div className="bo-inline-actions"><button type="button" className="bo-button bo-primary" onClick={() => void copySql()}>{copied ? "✓ SQL disalin" : "Salin SQL aktivasi"}</button><a className="bo-button bo-secondary" href={setup.sqlEditorUrl} target="_blank" rel="noreferrer">Buka SQL Editor Supabase ↗</a><button type="button" className="bo-text-button" onClick={() => setShowSql(v => !v)}>{showSql ? "Sembunyikan SQL" : "Lihat SQL"}</button></div><small>Skrip menambahkan kolom dan fungsi impor; data penerima serta penyaluran lama tetap tersimpan.</small>{showSql && <label className="bo-field zakat-setup-sql"><span>SQL aktivasi — salin seluruh isi</span><textarea ref={sqlRef} readOnly rows={10} value={setup.migrationSql || ""}/></label>}</> : <p>Hubungi super admin untuk mengaktifkan fitur ini melalui SQL Editor Supabase. Setelah diaktifkan, klik <b>Periksa lagi</b>.</p>}
    </>}
  </aside>;
}
