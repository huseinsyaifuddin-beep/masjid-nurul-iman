import { createClient } from "@supabase/supabase-js";
import { accountPassword, accountRole, contactEmail, normalizeUsername, usernameEmail, usernameFromAuthEmail } from "../../../../lib/auth/accounts";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
async function authorize(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!url || !key || !token) return { response: json({ error: "Login super admin diperlukan." }, 401) };
  const caller = createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await caller.auth.getUser(token);
  if (error || !data.user) return { response: json({ error: "Sesi tidak valid. Masuk kembali." }, 401) };
  const membership = await caller.from("cms_admins").select("role,active").eq("user_id", data.user.id).maybeSingle();
  if (membership.error || membership.data?.role !== "super_admin" || !membership.data.active) return { response: json({ error: "Hanya super admin yang dapat mengelola akun." }, 403) };
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return { response: json({ error: "Tambahkan SUPABASE_SECRET_KEY pada environment server untuk mengelola akun." }, 503) };
  return { client: createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } }), userId: data.user.id };
}
export async function GET(request: Request) {
  const access = await authorize(request); if (access.response) return access.response;
  const { data, error } = await access.client.from("cms_admins").select("user_id,role,active,display_name,email,created_at").order("created_at", { ascending: false });
  if(error)return json({error:"Daftar akun tidak dapat dimuat."},500);
  const users=[];
  // Read only the listed members, in small batches; never expose other Auth users.
  for(let start=0;start<(data?.length||0);start+=8){
    const batch=await Promise.all((data||[]).slice(start,start+8).map(async member=>{
      const auth=await access.client.auth.admin.getUserById(member.user_id);
      if(auth.error||!auth.data.user)throw new Error("Data login anggota belum dapat dimuat. Coba lagi.");
      const username=usernameFromAuthEmail(auth.data.user.email);
      return {...member,username,login_type:username?"username":"email",is_self:member.user_id===access.userId};
    })).catch(()=>null);
    if(!batch)return json({error:"Data login anggota belum dapat dimuat. Coba lagi."},503);
    users.push(...batch);
  }
  return json({users});
}
export async function POST(request: Request) {
  const access = await authorize(request); if (access.response) return access.response;
  if (Number(request.headers.get("content-length") || 0) > 10000) return json({ error: "Data terlalu besar." }, 413);
  let body; try { body = await request.json(); } catch { return json({ error: "Format tidak valid." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "Format tidak valid." }, 400);
  const { name } = body;
  let username,email,password,role,authEmail;
  try{
    if(typeof name!=="string"||!name.trim()||name.length>150)throw new Error("Nama pengurus wajib diisi, maksimal 150 karakter.");
    username=body.username===undefined?"":normalizeUsername(body.username);
    email=contactEmail(body.email,!username);password=accountPassword(body.password);role=accountRole(body.role);
    authEmail=username?usernameEmail(username):email;
  }catch(error){return json({error:error instanceof Error?error.message:"Data akun tidak valid."},400);}
  const result = await access.client.auth.admin.createUser({ email: authEmail, password, email_confirm: true, app_metadata:username?{cms_username:username,cms_login_type:"username"}:{},user_metadata:{display_name:name.trim()} });
  if (result.error || !result.data.user) return json({ error: result.error?.code==="email_exists"||result.error?.code==="user_already_exists" ? (username?"Username sudah digunakan. Pilih username lain.":"Email sudah digunakan.") : result.error?.code==="weak_password"?"Kata sandi belum memenuhi kebijakan keamanan Supabase. Gunakan kata sandi yang lebih kuat.":"Akun gagal dibuat. Periksa username, kata sandi, dan koneksi Supabase." }, 400);
  const id = result.data.user.id;
  const insert = await access.client.from("cms_admins").insert({ user_id: id, role, active: true, display_name: name.trim(), email });
  if (insert.error) { const rollback = await access.client.auth.admin.deleteUser(id); return json({ error: rollback.error ? "Pemberian akses gagal. Akun tanpa akses perlu diperiksa di Supabase Authentication." : "Pemberian akses gagal; pembuatan akun dibatalkan." }, 500); }
  return json({ user: { user_id: id, role, active: true, display_name: name.trim(), email, username,login_type:username?"username":"email",is_self:false } }, 201);
}
export async function PATCH(request: Request) {
  const access = await authorize(request); if (access.response) return access.response;
  let body; try { body = await request.json(); } catch { return json({ error: "Format tidak valid." }, 400); }
  if (!body || typeof body.user_id !== "string" || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(body.user_id) || body.user_id === access.userId) return json({ error: "Perubahan akun tidak valid. Akun sendiri tidak dapat diubah melalui pengelolaan anggota." }, 400);
  if(body.action==="reset_password"){
    if(body.role!==undefined||body.active!==undefined)return json({error:"Reset kata sandi tidak dapat sekaligus mengubah peran atau status akun."},400);
    let password;try{password=accountPassword(body.password);}catch(error){return json({error:error instanceof Error?error.message:"Kata sandi tidak valid."},400);}
    const target=await access.client.from("cms_admins").select("user_id").eq("user_id",body.user_id).maybeSingle();
    if(target.error)return json({error:"Akun belum dapat diperiksa."},503);
    if(!target.data)return json({error:"Akun pengurus tidak ditemukan."},404);
    const reset=await access.client.auth.admin.updateUserById(body.user_id,{password});
    if(reset.error)return json({error:"Kata sandi belum berhasil diubah. Periksa kebijakan kata sandi Supabase dan coba lagi."},400);
    return json({ok:true});
  }
  if(body.action!==undefined&&body.action!=="set_active")return json({error:"Tindakan akun tidak valid."},400);
  if(typeof body.active!=="boolean"||body.role!==undefined||body.password!==undefined)return json({error:"Perubahan akun tidak valid."},400);
  const { data, error } = await access.client.from("cms_admins").update({ active: body.active }).eq("user_id", body.user_id).eq("role", "admin").select("user_id");
  return error ? json({ error: "Status akun gagal diubah." }, 500) : !data?.length ? json({ error: "Akun admin tidak ditemukan." }, 404) : json({ ok: true });
}
