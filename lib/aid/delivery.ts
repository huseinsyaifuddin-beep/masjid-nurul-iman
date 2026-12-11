import { getSupabase } from "../cms/supabase";
import type { AidProgram } from "./model";
import type { AidPeriod } from "./periods";
export type DeliveryTeam={id:string;name:string;carried:number;delivered:number;remaining:number};
export type DeliveryRecipient={id:string;name:string;address:string;planned_bags:number|null;received:number};
export type DeliveryWorkspaceData={period:AidPeriod;teams:DeliveryTeam[];recipients:DeliveryRecipient[];history:{id:string;team_id:string;team:string;recipient:string;address:string;quantity:number;created_at:string;notes:string}[]};
export type DeliveryTeamSettings={teams:{id:string;name:string}[];members:{user_id:string;name:string;active:boolean}[];assignments:{user_id:string;team_id:string}[]};
export function deliveryError(error:unknown){
 const value=error as {code?:string;message?:string};
 if(["PGRST202","42883","42P01"].includes(value?.code||""))return "Periode program belum diaktifkan. Minta super admin menggunakan aktivasi periode di Kontrol zakat atau Kontrol qurban.";
 if(value?.message?.includes("AID_PERIOD_ARCHIVED"))return "Periode telah berubah atau menjadi arsip. Muat ulang dan periksa periode aktif sebelum mengirim kembali.";
 if(value?.message?.includes("AID_FORBIDDEN"))return "Akses tim tidak tersedia. Masuk kembali atau hubungi super admin untuk memeriksa penugasan Anda.";
 return value?.message||"Data pengantaran belum dapat dimuat.";
}
async function rpc(name:string,args?:Record<string,unknown>){const client=getSupabase();if(!client)throw new Error("Hubungkan Supabase terlebih dahulu.");const result=await client.rpc(name,args);if(result.error)throw new Error(deliveryError(result.error));return result.data;}
export async function loadDeliveryWorkspace(program:AidProgram,money=false):Promise<DeliveryWorkspaceData>{const data=await (money?rpc("aid_cash_delivery_workspace",{p_period:null}):rpc("aid_period_delivery_workspace",{p_program:program,p_period:null}));if(!data?.period?.active)throw new Error("Periode aktif belum tersedia. Hubungi super admin.");return data;}
export async function recordTeamDelivery(program:AidProgram,team:string,recipient:string,quantity:number,notes:string,request:string,periodId:string,money=false){if(money)return rpc("aid_cash_record_team_delivery",{p_period:periodId,p_team:team,p_recipient:recipient,p_amount:quantity,p_notes:notes,p_request:request});return rpc("aid_period_record_team_delivery",{p_program:program,p_team:team,p_recipient:recipient,p_quantity:quantity,p_notes:notes,p_request:request,p_period:periodId});}
export async function loadDeliveryTeams():Promise<DeliveryTeamSettings>{return rpc("aid_delivery_team_settings");}
export async function assignDeliveryTeams(user:string,teams:string[]){return rpc("aid_set_delivery_teams",{p_user:user,p_teams:teams});}
