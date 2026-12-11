import {getSupabase} from "../cms/supabase";
import type {AidProgram} from "./model";
export type AidPeriod={id:string;program:AidProgram;year:number|null;name:string;active:boolean;legacy:boolean;created_at:string};
export function periodError(error:unknown){
 const e=error as {code?:string;message?:string};
 if(["PGRST202","PGRST204","42P01","42703","42883"].includes(e?.code||""))return "Periode tahunan belum diaktifkan. Jalankan SQL aktivasi periode satu kali.";
 if(e?.message?.includes("AID_PERIOD_ARCHIVED"))return "Periode ini sudah menjadi arsip. Muat ulang dan pilih periode aktif untuk mencatat.";
 if(e?.message?.includes("AID_FORBIDDEN"))return "Hanya super admin yang dapat mengelola periode.";
 return e?.message||"Periode belum dapat dimuat.";
}
export function periodsMissing(error:unknown){return ["PGRST202","PGRST204","PGRST205","42P01","42703","42883"].includes((error as {code?:string})?.code||"");}
export async function periodRpc(name:string,args:Record<string,unknown>={}){
 const db=getSupabase();if(!db)throw new Error("Hubungkan Supabase terlebih dahulu.");
 const result=await db.rpc(name,args);if(result.error)throw Object.assign(new Error(periodError(result.error)),{code:result.error.code});return result.data;
}
export async function listAidPeriods(program:AidProgram):Promise<AidPeriod[]>{return periodRpc("aid_list_periods",{p_program:program});}
export async function createAidPeriod(program:AidProgram,year:number):Promise<string>{return periodRpc("aid_create_period",{p_program:program,p_year:year});}
export async function activateAidPeriod(id:string){return periodRpc("aid_activate_period",{p_period:id});}
export async function labelLegacyPeriod(id:string,year:number){return periodRpc("aid_label_legacy_period",{p_period:id,p_year:year});}
export async function copyPeriodRecipients(source:string,target:string):Promise<{inserted:number;skipped:number}>{return periodRpc("aid_copy_period_recipients",{p_source:source,p_target:target});}
