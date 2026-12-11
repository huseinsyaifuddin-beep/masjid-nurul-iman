import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(request:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,token=request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
 if(!url||!key||!token)return json({error:"Login super admin diperlukan."},401);
 try{
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:`Bearer ${token}`}}});
  const user=await client.auth.getUser(token);if(user.error||!user.data.user)return json({error:"Sesi tidak valid."},401);
  const member=await client.from("cms_admins").select("role,active").eq("user_id",user.data.user.id).maybeSingle();
  if(member.error||!member.data?.active||member.data.role!=="super_admin")return json({error:"Hanya super admin yang dapat mengaktifkan pengantaran tim."},403);
  const host=new URL(url).hostname,ref=host.endsWith(".supabase.co")?host.split(".")[0]:"";
  return json({sql:await readFile(join(process.cwd(),"supabase","member-delivery-access.sql"),"utf8"),sqlEditorUrl:/^[a-z0-9]{20}$/.test(ref)?`https://supabase.com/dashboard/project/${ref}/sql/new`:"https://supabase.com/dashboard"});
 }catch{return json({error:"SQL aktivasi belum dapat dimuat. Gunakan file supabase/member-delivery-access.sql dari proyek."},502);}
}
