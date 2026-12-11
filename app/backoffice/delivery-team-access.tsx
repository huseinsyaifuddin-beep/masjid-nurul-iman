"use client";
import { useCallback, useEffect, useState } from "react";
import { assignDeliveryTeams, deliveryError, loadDeliveryTeams, type DeliveryTeamSettings } from "../../lib/aid/delivery";
import { getSupabase } from "../../lib/cms/supabase";
import { SelectField } from "./fields";
export default function DeliveryTeamAccess({revision}:{revision:string}){
 const [data,setData]=useState<DeliveryTeamSettings|null>(null),[error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const [sql,setSql]=useState(""),[sqlUrl,setSqlUrl]=useState("https://supabase.com/dashboard");
 const refresh=useCallback(async()=>{setError("");try{setData(await loadDeliveryTeams());}catch(value){setError(deliveryError(value));}},[]);
 useEffect(()=>{void Promise.resolve().then(refresh);},[refresh,revision]);
 async function activation(){setBusy(true);setMessage("");try{const session=await getSupabase()?.auth.getSession();const response=await fetch("/api/backoffice/delivery/setup",{headers:{Authorization:`Bearer ${session?.data.session?.access_token||""}`}});const result=await response.json();if(!response.ok)throw new Error(result.error);setSql(result.sql);setSqlUrl(result.sqlEditorUrl);try{await navigator.clipboard.writeText(result.sql);setMessage("SQL disalin. Tempelkan di SQL Editor Supabase dan jalankan, lalu klik Periksa lagi.");}catch{setMessage("Salin seluruh SQL di bawah ke SQL Editor Supabase, lalu jalankan.");}}catch(value){setError(deliveryError(value));}finally{setBusy(false);}}
 return <section className="bo-panel delivery-team-access"><h2>Penugasan tim untuk admin anggota</h2><p className="bo-muted">Tetapkan satu tim untuk setiap akun anggota. Tim ini digunakan otomatis saat anggota mencatat pengantaran. Penerimaan, stok, alokasi kantong, dan data penerima tetap dikelola super admin.</p>
  {error&&<div className="bo-local-notice"><p role="alert">{error}</p><div className="bo-user-actions"><button type="button" className="bo-button bo-secondary" disabled={busy} onClick={()=>void activation()}>Salin SQL aktivasi</button><button type="button" className="bo-button bo-secondary" disabled={busy} onClick={()=>void refresh()}>Periksa lagi</button>{sql&&<a className="bo-text-button" href={sqlUrl} target="_blank" rel="noreferrer">Buka SQL Editor ↗</a>}</div>{sql&&<textarea aria-label="SQL aktivasi pengantaran tim" readOnly value={sql} rows={8} style={{width:"100%",marginTop:16,fontFamily:"monospace",fontSize:12}}/>}</div>}
  {message&&<p className="bo-feedback" role="status">{message}</p>}
  {data&&<><button type="button" className="bo-text-button" disabled={busy} onClick={()=>void refresh()}>↻ Muat ulang tim & akun</button>{!data.teams.length&&<p className="bo-muted">Buat tim terlebih dahulu melalui Kontrol zakat atau Kontrol qurban → Tim & pengantar.</p>}{!data.members.length&&<p className="bo-muted">Buat akun Admin anggota terlebih dahulu.</p>}{data.members.map(member=><TeamAssignment key={member.user_id+JSON.stringify(data.assignments.filter(a=>a.user_id===member.user_id))} member={member} data={data} busy={busy} save={async teams=>{setBusy(true);setMessage("");try{await assignDeliveryTeams(member.user_id,teams);await refresh();setMessage(`Penugasan ${member.name||"anggota"} diperbarui.`);}catch(value){setError(deliveryError(value));}finally{setBusy(false);}}}/>)}</>}
 </section>;
}
function TeamAssignment({member,data,busy,save}:{member:DeliveryTeamSettings['members'][number];data:DeliveryTeamSettings;busy:boolean;save:(teams:string[])=>Promise<void>}){
 const assigned=data.assignments.filter(a=>a.user_id===member.user_id);
 const [selected,setSelected]=useState(assigned.length===1?assigned[0].team_id:"");
 return <details className="bo-user-team-assignment"><summary>{member.name||"Admin anggota"}<small>{member.active?"Aktif":"Nonaktif"} · {assigned.length>1&&!selected?'Perlu satu tim':selected?'1 tim':'Belum ditugaskan'}</small></summary><div>
  {assigned.length>1&&<p className="bo-local-notice">Penugasan lama memiliki beberapa tim. Pilih satu tim untuk akun ini, lalu simpan.</p>}
  <SelectField label="Tim pengantar akun ini" value={selected} onChange={setSelected} options={[{value:"",label:"Belum ditugaskan"},...data.teams.map(team=>({value:team.id,label:team.name}))]}/>
  <p className="bo-muted">Anggota tidak perlu memilih tim lagi. Pilih “Belum ditugaskan” untuk mencabut akses pengantaran akun ini.</p><button type="button" className="bo-button bo-primary" disabled={busy} onClick={()=>void save(selected?[selected]:[])}>Simpan penugasan tim</button></div></details>;
}
