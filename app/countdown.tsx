"use client";
import {useEffect,useState,type ReactNode} from "react";
import {usePageCopy} from "./cms/page-copy";
import {useSite} from "./cms/provider";
import {cmsBinding} from "./cms/home-bindings";
import {DEFAULT_HOME_APPEARANCE} from "../lib/cms/home-settings";
import {countdownTargetMs,eventCountdown,formatCountdownClock} from "../lib/cms/countdown-settings";

const prayerNames=["Subuh","Zuhur","Asar","Magrib","Isya"] as const;
type PrayerTimes=Record<(typeof prayerNames)[number],string>;
function jakartaDateKey(date:Date){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",day:"2-digit",month:"2-digit",year:"numeric"}).formatToParts(date);
 const get=(type:string)=>parts.find(part=>part.type===type)?.value??"00";
 return `${get("day")}-${get("month")}-${get("year")}`;
}
function jakartaSeconds(date:Date){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date);
 const get=(type:string)=>Number(parts.find(part=>part.type===type)?.value??0);
 return get("hour")*3600+get("minute")*60+get("second");
}
const prayerSeconds=(time:string)=>Number(time.slice(0,2))*3600+Number(time.slice(3,5))*60;
async function fetchTimes(date:string,signal:AbortSignal):Promise<PrayerTimes>{
 const response=await fetch(`/api/prayer?date=${date}`,{cache:"no-store",signal});if(!response.ok)throw new Error("Schedule unavailable");
 const data=await response.json();
 if(!data.times||!prayerNames.every(name=>typeof data.times[name]==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(data.times[name])))throw new Error("Invalid schedule");
 return data.times;
}
export default function PrayerCountdown(){
 const {home}=useSite(),settings={...DEFAULT_HOME_APPEARANCE.hero,...home.appearance?.hero};
 const [now,setNow]=useState<Date|null>(null);
 useEffect(()=>{const tick=()=>setNow(new Date());tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);},[]);
 if(settings.countdownMode==="event"){
  const target=countdownTargetMs(settings.countdownTarget),value=target!==null&&now?eventCountdown(target,now.getTime()):null;
  const date=target!==null?new Intl.DateTimeFormat("id-ID",{dateStyle:"long",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(new Date(target))+" WIB":"";
  return <CountdownCard event title={settings.countdownTitle||"Agenda masjid"} kicker="MENUJU ACARA" clock={value?.clock??"--:--:--"} days={value?.days} caption={target===null?"Tanggal dan jam acara belum diatur.":value?.finished?`${settings.countdownFinishedText} - ${date}`:date}/>;
 }
 return <NextPrayerCountdown now={now}/>;
}
function NextPrayerCountdown({now}:{now:Date|null}){
 const copy=usePageCopy("/");
 const [schedule,setSchedule]=useState<{date:string;today:PrayerTimes|null;tomorrow:PrayerTimes|null}|null>(null);
 const dateKey=now?jakartaDateKey(now):"",tomorrowKey=now?jakartaDateKey(new Date(now.getTime()+86400000)):"";
 useEffect(()=>{
  if(!dateKey||!tomorrowKey)return;
  const controller=new AbortController();
  void Promise.all([fetchTimes(dateKey,controller.signal).catch(()=>null),fetchTimes(tomorrowKey,controller.signal).catch(()=>null)]).then(([today,tomorrow])=>{if(!controller.signal.aborted)setSchedule({date:dateKey,today,tomorrow});});
  return()=>controller.abort();
 },[dateKey,tomorrowKey]);
 const current=schedule?.date===dateKey?schedule:null,secondsNow=now?jakartaSeconds(now):null;
 const upcoming=current?.today&&secondsNow!==null?prayerNames.map(name=>({name,time:current.today![name],seconds:prayerSeconds(current.today![name])})).find(prayer=>prayer.seconds>secondsNow):null;
 const next=upcoming??(current?.today&&current.tomorrow&&secondsNow!==null?{name:"Subuh",time:current.tomorrow.Subuh,seconds:86400+prayerSeconds(current.tomorrow.Subuh)}:null);
 const remaining=next&&secondsNow!==null?next.seconds-secondsNow:null;
 return <CountdownCard title={next?.name??(current?"Jadwal belum tersedia":"Memuat jadwal")} kicker={<span data-cms-bindings={cmsBinding("pageCopy./.text_home_countdown_1")}>{copy["text_home_countdown_1"]}</span>} clock={remaining!==null?formatCountdownClock(remaining):"--:--:--"} caption={next?`menuju waktu ${next.time} WIB`:"Ambulu, Jember - WIB (UTC+7)"}/>;
}
function CountdownCard({event=false,title,kicker,clock,days,caption}:{event?:boolean;title:string;kicker:ReactNode;clock:string;days?:number;caption:string}){
 return <aside className={`hero-note countdown-card${event?" is-event":""}`} aria-label={event?"Hitung mundur agenda masjid":"Hitung mundur jadwal salat berikutnya"}>
  <span className="note-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 6v6h6"/></svg></span>
  <p className="note-kicker">{kicker}</p>
  <h2 data-cms-bindings={event?cmsBinding("home.appearance.hero.countdownTitle"):undefined}>{title}</h2>
  <p className="countdown-time" aria-live="off">{!!days&&<span className="countdown-days">{new Intl.NumberFormat("id-ID").format(days)} hari</span>}<span className="countdown-clock">{clock}</span></p>
  <p className="countdown-caption">{caption}</p>
 </aside>;
}
