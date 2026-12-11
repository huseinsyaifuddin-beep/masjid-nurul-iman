import { createClient } from "@supabase/supabase-js";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!url || !key || !token) return json({ error: "Login pengurus diperlukan." }, 401);
  const { id } = await context.params;
  const program = new URL(request.url).searchParams.get("program");
  const period = new URL(request.url).searchParams.get("period");
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id) || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(period || "") || !["zakat", "qurban"].includes(program || "")) return json({ error: "Penerima tidak valid." }, 400);
  try {
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const caller = createClient(url, key, { ...options, global: { headers: { Authorization: `Bearer ${token}` } } });
    const user = await caller.auth.getUser(token);
    if (user.error || !user.data.user) return json({ error: "Sesi tidak valid. Masuk kembali." }, 401);
    const membership = await caller.from("cms_admins").select("role,active").eq("user_id", user.data.user.id).maybeSingle();
    if (membership.error || !membership.data?.active || membership.data.role !== "super_admin") return json({ error: "Hanya super admin yang dapat menghapus penerima." }, 403);
    const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!secret) return json({ error: "Kunci server Supabase belum dikonfigurasi. Hubungi super admin." }, 503);
    const server = createClient(url, secret, options);
    // The foreign key rejects deletion if ANY delivery references this recipient,
    // including a delivery recorded concurrently. Never delete delivery history.
    const result = await server.from("aid_recipients").delete().eq("id", id).eq("program", program).eq("period_id", period).select("id");
    if (result.error?.code === "55000") return json({ error: "Periode ini sudah menjadi arsip. Aktifkan kembali untuk melakukan koreksi." }, 409);
    if (result.error?.code === "23503") return json({ error: "Penerima sudah memiliki riwayat penyaluran. Gunakan Nonaktifkan agar riwayat tetap tersimpan." }, 409);
    if (result.error) return json({ error: "Penerima belum dapat dihapus. Periksa akses server Supabase." }, 500);
    if (!result.data?.length) return json({ error: "Penerima tidak ditemukan atau sudah dihapus." }, 404);
    return json({ ok: true });
  } catch { return json({ error: "Hasil penghapusan belum dapat dikonfirmasi. Muat ulang daftar sebelum mencoba lagi." }, 502); }
}
