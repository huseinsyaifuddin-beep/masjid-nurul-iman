// Username accounts use a deterministic, non-deliverable Auth identifier.
// The optional contact email belongs to cms_admins, not this internal address.
export const USERNAME_DOMAIN = "accounts.masjid-nurul-iman.invalid";
export type AccountRole = "admin" | "super_admin";
export function normalizeUsername(value:unknown):string {
 if(typeof value!=="string")throw new Error("Username wajib diisi.");
 const username=value.trim().toLowerCase();
 if(!/^[a-z0-9][a-z0-9._-]{1,30}[a-z0-9]$/.test(username)||username.includes(".."))throw new Error("Username 3–32 karakter: huruf, angka, titik, garis bawah, atau tanda hubung; awali dan akhiri dengan huruf/angka.");
 return username;
}
export function usernameEmail(value:unknown):string {return `${normalizeUsername(value)}@${USERNAME_DOMAIN}`;}
export function contactEmail(value:unknown,required=false):string {
 if(value===undefined&&!required)return "";
 if(typeof value!=="string")throw new Error("Email tidak valid.");
 const email=value.trim().toLowerCase();
 if(!email&&!required)return "";
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.endsWith(`@${USERNAME_DOMAIN}`))throw new Error("Masukkan email yang valid, atau kosongkan jika tidak digunakan.");
 return email;
}
export function loginEmail(identifier:string):string {
 const value=identifier.trim();
 return value.includes("@")?contactEmail(value,true):usernameEmail(value);
}
export function usernameFromAuthEmail(value:unknown):string {
 if(typeof value!=="string"||!value.endsWith(`@${USERNAME_DOMAIN}`))return "";
 try{return normalizeUsername(value.slice(0,-USERNAME_DOMAIN.length-1));}catch{return "";}
}
export function accountRole(value:unknown):AccountRole {
 if(value===undefined)return "admin";
 if(value!=="admin"&&value!=="super_admin")throw new Error("Peran akun harus Admin atau Super admin.");
 return value;
}
export function accountPassword(value:unknown):string {
 if(typeof value!=="string"||value.length<12||value.length>128)throw new Error("Kata sandi harus 12–128 karakter.");
 return value;
}
