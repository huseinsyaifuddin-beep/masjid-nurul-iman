import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

// Do not use the OpenAPI root: hosted Supabase restricts it to secret API keys.
// LIMIT 0 checks columns without retrieving recipients. The empty import probe
// is rejected by the RPC's validation before any insert (see migration/tests).
export async function GET(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!url || !key || !token) return json({ error: "Masuk sebagai pengurus untuk memeriksa kesiapan impor." }, 401);
  const program = new URL(request.url).searchParams.get("program") || "zakat";
  if (!["zakat", "qurban"].includes(program)) return json({ error: "Program tidak valid." }, 400);
  try {
    const caller = createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` }, fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(12000) }) }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await caller.auth.getUser(token);
    if (error || !data.user) return json({ error: "Sesi tidak valid. Masuk kembali." }, 401);
    const membership = await caller.from("cms_admins").select("role,active").eq("user_id", data.user.id).maybeSingle();
    if (membership.error || !membership.data?.active || membership.data.role !== "super_admin") return json({ error: "Akses pengurus aktif diperlukan." }, 403);
    const [columns, rpc] = await Promise.all([
      Promise.all((program === "zakat" ? ["asnaf", "planned_bags"] : ["planned_bags"]).map(async column => {
        try {
          const result = await caller.from("aid_recipients").select(column).limit(0);
          return { column, available: !result.error ? true : ["42703", "PGRST204"].includes(result.error.code) ? false : null };
        } catch { return { column, available: null }; }
      })),
      (async () => {
        try {
          if (program === "qurban") {
            const result = await caller.rpc("aid_qurban_ready");
            if (!result.error && result.data === true) return true;
            return result.error && ["PGRST202", "42883"].includes(result.error.code) ? false : null;
          }
          const result = await caller.rpc("aid_import_zakat_recipients", { p_rows: [] });
          if (!result.error && result.data?.inserted === 0 && result.data?.skipped === 0) return true;
          if (result.error?.code === "P0001" && /Impor harus berisi 1 sampai 1\.000 penerima/.test(result.error.message)) return true;
          if (["PGRST202", "42883"].includes(result.error?.code || "")) return false;
          return null;
        } catch { return null; }
      })(),
    ]);
    const missingColumns = columns.filter(c => c.available === false).map(c => c.column);
    const functionAvailable = rpc;
    const checksComplete = columns.every(c => c.available !== null) && functionAvailable !== null;
    const ready = checksComplete && !missingColumns.length && functionAvailable === true;
    const canManageSetup = membership.data.role === "super_admin";
    const hostname = new URL(url).hostname;
    const projectRef = hostname.endsWith(".supabase.co") ? hostname.split(".")[0] : "";
    const sqlEditorUrl = /^[a-z0-9]{20}$/.test(projectRef) ? `https://supabase.com/dashboard/project/${projectRef}/sql/new` : "https://supabase.com/dashboard";
    return json({ ready, checksComplete, missingColumns, functionAvailable, canManageSetup, sqlEditorUrl,
      verificationWarning: checksComplete ? null : "Sebagian pemeriksaan belum berhasil. Anda tetap dapat menyalin dan menjalankan SQL aktivasi, lalu klik Periksa lagi.",
      migrationSql: !ready && canManageSetup ? await (program === "qurban"
        ? readFile(join(process.cwd(), "supabase", "qurban-management.sql"), "utf8")
        : readFile(join(process.cwd(), "supabase", "zakat-recipient-import.sql"), "utf8")) : null,
    });
  } catch { return json({ error: "Pemeriksaan database belum berhasil. Periksa koneksi lalu coba lagi." }, 502); }
}
