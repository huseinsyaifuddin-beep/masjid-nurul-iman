"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "../../lib/cms/supabase";
import { accountPassword, contactEmail, normalizeUsername, type AccountRole } from "../../lib/auth/accounts";
import type { Member } from "./access";
import { Field, SelectField } from "./fields";
import "./users.css";
import DeliveryTeamAccess from "./delivery-team-access";

type ManagedUser=Member & {username:string;login_type:"username"|"email";is_self:boolean};
export default function Users() {
 const [users,setUsers]=useState<ManagedUser[]>([]);
 const [name,setName]=useState(""),[username,setUsername]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 const [role,setRole]=useState<AccountRole>("admin"),[busy,setBusy]=useState(false);
 const [feedback,setFeedback]=useState<{error:boolean;text:string}|null>(null);
 const [resetId,setResetId]=useState<string|null>(null),[resetPassword,setResetPassword]=useState(""),[repeatPassword,setRepeatPassword]=useState("");
 const request=useCallback(async(method="GET",body?:unknown)=>{
  const session=await getSupabase()?.auth.getSession();
  const response=await fetch("/api/backoffice/users",{method,headers:{"Content-Type":"application/json",Authorization:`Bearer ${session?.data.session?.access_token||""}`},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json();if(!response.ok)throw new Error(result.error||"Pengelolaan akun belum dapat diproses.");return result;
 },[]);
 const load=useCallback(async()=>{setUsers((await request()).users);},[request]);
 useEffect(()=>{if(supabaseConfigured)void Promise.resolve().then(load).catch(error=>setFeedback({error:true,text:error instanceof Error?error.message:"Daftar akun belum dapat dimuat."}));},[load]);
 const error=(value:unknown)=>setFeedback({error:true,text:value instanceof Error?value.message:"Perubahan belum dapat disimpan."});
 async function create(event:React.FormEvent){
  event.preventDefault();setFeedback(null);
  let login,mail,secret;try{login=normalizeUsername(username);mail=contactEmail(email);secret=accountPassword(password);}catch(value){error(value);return;}
  setBusy(true);
  try{
   await request("POST",{name:name.trim(),username:login,email:mail,password:secret,role});
   setName("");setUsername("");setEmail("");setPassword("");setRole("admin");
   const label=role==="super_admin"?"Super admin":"Admin anggota";
   try{await load();setFeedback({error:false,text:`${label} berhasil dibuat. Akun dapat masuk memakai username ${login} dan kata sandi yang telah Anda tentukan.`});}
   catch{setFeedback({error:true,text:`${label} sudah dibuat dengan username ${login}, tetapi daftar akun belum dapat dimuat ulang.`});}
  }catch(value){error(value);}finally{setBusy(false);}
 }
 async function changeActive(user:ManagedUser){
  setBusy(true);setFeedback(null);
  try{await request("PATCH",{user_id:user.user_id,action:"set_active",active:!user.active});await load();setFeedback({error:false,text:"Status akses diperbarui."});}catch(value){error(value);}finally{setBusy(false);}
 }
 function closeReset(){setResetId(null);setResetPassword("");setRepeatPassword("");}
 async function reset(event:React.FormEvent,user:ManagedUser){
  event.preventDefault();setFeedback(null);
  try{accountPassword(resetPassword);if(resetPassword!==repeatPassword)throw new Error("Ulangi kata sandi baru dengan nilai yang sama.");}catch(value){error(value);return;}
  setBusy(true);
  try{await request("PATCH",{action:"reset_password",user_id:user.user_id,password:resetPassword});closeReset();setFeedback({error:false,text:`Kata sandi ${user.display_name||user.username||"pengurus"} berhasil diubah.`});}catch(value){error(value);}finally{setBusy(false);}
 }
 return <div className="bo-users">
  <section className="bo-panel"><div className="bo-panel-heading"><span>A</span><div><h2>Buat akun pengurus</h2><p>Gunakan username untuk masuk. Email boleh dikosongkan.</p></div></div>
   {!supabaseConfigured?<p className="bo-local-notice">Pembuatan akun tersedia setelah Supabase terhubung. Akun lokal tidak dibuat.</p>:<form onSubmit={create} className="bo-user-create">
    <div className="bo-two"><Field label="Nama pengurus" value={name} onChange={setName}/><Field label="Username" autoComplete="off" value={username} onChange={setUsername} hint="3–32 karakter, tanpa spasi. Contoh: remas01 atau takmir.ali."/></div>
   <div className="bo-two"><Field label="Email kontak (opsional)" type="email" value={email} onChange={setEmail} hint="Untuk informasi kontak. Akun baru tetap masuk menggunakan username."/><SelectField label="Peran akun" value={role} onChange={value=>setRole(value as AccountRole)} options={[{value:"admin",label:"Admin anggota — pengantaran saja"},{value:"super_admin",label:"Super admin"}]}/></div>
    <p className="bo-user-role-help">{role==="super_admin"?"Super admin dapat mengubah website, menerbitkan konten, mengelola seluruh data panitia, dan membuat akun pengurus.":"Admin anggota hanya mencatat pengantaran zakat/qurban serta melihat sisa bawaan tim yang ditugaskan kepadanya."}</p>
    <Field label="Kata sandi awal" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint="Minimal 12 karakter. Kata sandi tidak ditampilkan pada daftar akun."/>
    <button className="bo-button bo-primary" disabled={busy||!name.trim()||!username.trim()||password.length<12}>{busy?"Memproses…":role==="super_admin"?"+ Buat super admin":"+ Buat admin anggota"}</button>
   </form>}
  </section>
  {feedback&&<p role={feedback.error?"alert":"status"} className={feedback.error?"bo-error":"bo-feedback"}>{feedback.text}</p>}
  {supabaseConfigured&&<section className="bo-panel"><h2>Daftar akun pengurus</h2><p className="bo-muted">Akun tanpa email dapat diatur ulang kata sandinya di sini. Akun lama tetap dapat masuk memakai email.</p>
   <div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Nama & akun masuk</th><th>Peran</th><th>Status</th><th>Kelola</th></tr></thead><tbody>{users.map(user=><Fragment key={user.user_id}>
    <tr><td><strong>{user.display_name||"Pengurus"}</strong><small>{user.username?`Username: ${user.username}`:`Email: ${user.email}`}</small>{user.username&&user.email&&<small>Kontak: {user.email}</small>}{user.is_self&&<small>Akun Anda</small>}</td><td>{user.role==="super_admin"?"Super admin":"Admin anggota"}</td><td><span className={`bo-user-status${user.active?" is-active":""}`}>{user.active?"Aktif":"Nonaktif"}</span></td><td><div className="bo-user-actions">{user.role==="admin"&&!user.is_self&&<button type="button" disabled={busy} className="bo-text-button" onClick={()=>void changeActive(user)}>{user.active?"Nonaktifkan":"Aktifkan"}</button>}{!user.is_self&&<button type="button" disabled={busy} className="bo-text-button" onClick={()=>{closeReset();setFeedback(null);setResetId(user.user_id);}}>Atur kata sandi</button>}{user.is_self&&<span className="bo-muted">Sedang digunakan</span>}</div></td></tr>
    {resetId===user.user_id&&<tr className="bo-user-reset-row"><td colSpan={4}><form onSubmit={event=>void reset(event,user)}><h3>Kata sandi baru untuk {user.display_name||user.username}</h3><div className="bo-two"><Field label="Kata sandi baru" type="password" autoComplete="new-password" value={resetPassword} onChange={setResetPassword}/><Field label="Ulangi kata sandi baru" type="password" autoComplete="new-password" value={repeatPassword} onChange={setRepeatPassword}/></div><p className="bo-muted">Minimal 12 karakter. Sampaikan kata sandi baru langsung kepada pemilik akun.</p><div className="bo-user-actions"><button className="bo-button bo-primary" disabled={busy||resetPassword.length<12||resetPassword!==repeatPassword}>Simpan kata sandi</button><button type="button" className="bo-button bo-secondary" disabled={busy} onClick={closeReset}>Batal</button></div></form></td></tr>}
   </Fragment>)}</tbody></table>{users.length===0&&<p className="bo-muted">Belum ada akun yang dapat ditampilkan.</p>}</div>
  </section>}
  {supabaseConfigured&&<DeliveryTeamAccess revision={users.map(u=>`${u.user_id}:${u.active}`).join(',')}/>}
 </div>;
}
