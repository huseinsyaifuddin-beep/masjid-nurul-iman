"use client";
import type {CmsMedia,HeroSlide} from "../../lib/cms/model";
import {ImageField,SelectField,Toggle} from "./fields";
type Device="desktop"|"mobile";
export default function BannerImageEditor({slide,index,device,onDevice,change,media,upload,busy,mobileShade}:{slide:HeroSlide;index:number;device:Device;onDevice:(value:Device)=>void;change:(fn:(slide:HeroSlide)=>void)=>void;media:CmsMedia[];upload:(file:File,apply?:(url:string)=>void)=>Promise<void>;busy:boolean;mobileShade:number}){
 return <div className="he-banner-image-editor"><div className="he-banner-devices" role="group" aria-label="Versi banner yang diedit">
  <button type="button" aria-pressed={device==="desktop"} onClick={()=>onDevice("desktop")}>Desktop <small>Gambar lebar</small></button>
  <button type="button" aria-pressed={device==="mobile"} onClick={()=>onDevice("mobile")}>Mobile <small>1:1 · Persegi</small></button>
 </div>
 {device==="desktop"?<>
  <ImageField imagePath={`home.slides.${index}.image`} label="Cover / gambar slide desktop" value={slide.image} onChange={image=>change(s=>{s.image=image;})} media={media} upload={upload} disabled={busy}/>
  <div className="he-two"><Position label="Posisi gambar kiri–kanan" value={slide.positionX??50} change={value=>change(s=>{s.positionX=value;})}/><Position label="Posisi gambar atas–bawah" value={slide.positionY??49} change={value=>change(s=>{s.positionY=value;})}/></div>
  <p className="bo-muted">Gambar dan posisi ini hanya untuk desktop. Pilih Mobile untuk menyiapkan versi persegi.</p>
 </>:<>
  <ImageField imagePath={`home.slides.${index}.mobileImage`} frame={{width:1,height:1}} label="Gambar banner mobile" value={slide.mobileImage||""} onChange={image=>change(s=>{s.mobileImage=image;s.mobileFit=image?"cover":s.poster?"contain":"cover";})} media={media} upload={upload} disabled={busy}/>
  <p className="bo-muted">Disarankan 1.080 × 1.080 px (1:1). Unggah gambar khusus mobile lalu geser/zoom potongannya. Jika kosong, gambar desktop tetap dipakai.</p>
  <SelectField label="Cara gambar mobile ditampilkan" value={slide.mobileFit??(slide.poster?"contain":"cover")} onChange={value=>change(s=>{s.mobileFit=value as "cover"|"contain";})} options={[{value:"cover",label:"Penuhi persegi (tepi dapat terpotong)"},{value:"contain",label:"Gambar utuh (bisa ada ruang kosong)"}]}/>
  <div className="he-two"><Position label="Posisi gambar mobile kiri–kanan" value={slide.mobilePositionX??50} change={value=>change(s=>{s.mobilePositionX=value;})}/><Position label="Posisi gambar mobile atas–bawah" value={slide.mobilePositionY??50} change={value=>change(s=>{s.mobilePositionY=value;})}/></div>
  <Toggle label="Poster mobile: tanpa teks dan lapisan penutup" checked={slide.mobilePoster??slide.poster} onChange={value=>change(s=>{s.mobilePoster=value;})}/>
  {!(slide.mobilePoster??slide.poster)&&<label className="bo-field he-range"><span>Lapisan penutup khusus mobile<output>{Math.round((slide.mobileShadeOpacity??mobileShade)*100)}%</output></span><input type="range" min={0} max={1} step={.05} value={slide.mobileShadeOpacity??mobileShade} onChange={event=>change(s=>{s.mobileShadeOpacity=Number(event.target.value);})}/></label>}
 </>}
 </div>;
}
function Position({label,value,change}:{label:string;value:number;change:(value:number)=>void}){
 return <label className="bo-field he-range"><span>{label}<output>{value}%</output></span><input type="range" min={0} max={100} value={value} onChange={event=>change(Number(event.target.value))}/></label>;
}
