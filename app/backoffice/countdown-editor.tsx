"use client";
import type {HomeAppearance} from "../../lib/cms/home-settings";
import {Field,SelectField,Toggle} from "./fields";
type Settings=HomeAppearance["hero"];
export default function CountdownEditor({value,change}:{value:Settings;change:(update:(settings:Settings)=>void)=>void}){
 return <div className="he-countdown-settings"><h3>Countdown banner</h3>
  <Toggle label="Tampilkan countdown di beranda" checked={value.showCountdown} onChange={show=>change(v=>{v.showCountdown=show;})}/>
  <h4>Posisi di desktop</h4>
  <SelectField label="Posisi countdown kanan" value={value.countdownPosition} onChange={position=>change(v=>{v.countdownPosition=position as Settings["countdownPosition"];})} options={[{value:"aligned",label:"Rata bawah dengan tombol kiri"},{value:"custom",label:"Atur jarak countdown sendiri"}]}/>
  <Offset label="Jarak tombol kiri dari bawah banner" value={value.actionsBottom} min={24} max={140} change={bottom=>change(v=>{v.actionsBottom=bottom;})}/>
  {value.countdownPosition==="custom"&&<Offset label="Jarak countdown dari bawah banner" value={value.countdownBottom} min={0} max={160} change={bottom=>change(v=>{v.countdownBottom=bottom;})}/>}
  <p className="bo-muted">Saat rata bawah, countdown mengikuti posisi tombol kiri. Pada ponsel, countdown tetap berada di bawah tombol agar tidak menutupi banner.</p>
  <h4>Jadwal yang dihitung</h4>
  <SelectField label="Jenis countdown" value={value.countdownMode} onChange={mode=>change(v=>{v.countdownMode=mode as Settings["countdownMode"];})} options={[{value:"prayer",label:"Salat berikutnya (otomatis)"},{value:"event",label:"Acara / jadwal sendiri"}]}/>
  {value.countdownMode==="prayer"?<p className="bo-muted">Mengikuti waktu salat Ambulu, Jember dalam WIB dan otomatis berganti ke salat berikutnya.</p>:<>
   <Field label="Nama acara / jadwal" value={value.countdownTitle} onChange={title=>change(v=>{v.countdownTitle=title;})} hint="Contoh: Kajian Ahad Pagi atau Pembagian Zakat."/>
   <Field label="Tanggal & jam acara (WIB)" type="datetime-local" value={value.countdownTarget} onChange={target=>change(v=>{v.countdownTarget=target;})} hint="Waktu Indonesia Barat (UTC+7), termasuk jika pengunjung memakai zona waktu lain."/>
   {!value.countdownTarget&&<p className="bo-muted" role="status">Isi tanggal dan jam agar hitungan mundur mulai ditampilkan.</p>}
   <Field label="Tulisan setelah waktu tercapai" value={value.countdownFinishedText} onChange={text=>change(v=>{v.countdownFinishedText=text;})}/>
   <p className="bo-muted">Hitungan menampilkan hari, jam, menit, dan detik. Setelah waktunya tercapai, hitungan berhenti di nol dan menampilkan tulisan di atas.</p>
  </>}
 </div>;
}
function Offset({label,value,min,max,change}:{label:string;value:number;min:number;max:number;change:(value:number)=>void}){
 return <label className="bo-field he-range"><span>{label}<output>{value} px</output></span><input type="range" min={min} max={max} value={value} onChange={event=>change(Number(event.target.value))}/></label>;
}
