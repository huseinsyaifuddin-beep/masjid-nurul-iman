"use client";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { CmsMedia } from "../../lib/cms/model";
import { IMAGE_GUIDANCE, imageGuidance, imagePixels, type ImageGuidance } from "../../lib/cms/image-guidance";
import { validateImageFile } from "../../lib/cms/image-processing";
import ImageCropper, { type ImageFrame } from "./image-cropper";

export function Field({ label, value, onChange, multiline = false, hint, type = "text", autoComplete }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; hint?: string; type?: string; autoComplete?: string }) {
  const inputId = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  if (type === "password" && !multiline) return <div className="bo-field"><label className="bo-password-label" htmlFor={inputId}>{label}</label><div className="bo-password-control"><input id={inputId} className="bo-password-input" type={passwordVisible ? "text" : "password"} value={value} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} onChange={e=>onChange(e.target.value)}/><button type="button" className="bo-password-toggle" aria-label={passwordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} title={passwordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={passwordVisible} aria-controls={inputId} onClick={()=>setPasswordVisible(v=>!v)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{passwordVisible ? <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A11.8 11.8 0 0 1 12 5c5.5 0 9 7 9 7a17 17 0 0 1-3.1 3.9M6.2 6.2A19.7 19.7 0 0 0 3 12s3.5 7 9 7a10.2 10.2 0 0 0 5.1-1.5"/></> : <><path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z"/><circle cx="12" cy="12" r="3"/></>}</svg></button></div>{hint && <small>{hint}</small>}</div>;
  return <label className="bo-field"><span>{label}</span>{multiline ? <textarea rows={4} value={value} onChange={e=>onChange(e.target.value)} /> : <input type={type} autoComplete={autoComplete} value={value} onChange={e=>onChange(e.target.value)} />}{hint && <small>{hint}</small>}</label>;
}
export function SelectField({ label, value, onChange, options }: { label: string; value: string | number; onChange: (value: string) => void; options: { value: string | number; label: string }[] }) {
  return <label className="bo-field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="bo-toggle"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} /><span>{label}</span></label>;
}
export function ImageSizeHint({ guidance, id }: { guidance: ImageGuidance; id?: string }) {
  return <div className="bo-image-size-hint" id={id}><span>UKURAN YANG DISARANKAN</span><strong>{imagePixels(guidance.width, guidance.height)}</strong><span className="bo-image-ratio">Rasio {guidance.ratio}</span><p>{guidance.note}</p></div>;
}

export function MediaSizeGuide() {
  return <details className="bo-media-size-guide"><summary>Panduan ukuran gambar sesuai penempatan</summary><p>Ukuran dan rasio hanya saran. File dari laptop maksimal 20 MB; hasil yang disimpan maksimal 5 MB dan diperkecil otomatis bila diperlukan.</p><dl>{Object.values(IMAGE_GUIDANCE).filter(item => item !== IMAGE_GUIDANCE.flexible && item !== IMAGE_GUIDANCE.house).map(item => <div key={item.title}><dt>{item.title}</dt><dd>{imagePixels(item.width,item.height)}<small>{item.ratio}</small></dd></div>)}</dl></details>;
}

export function ImageField({ label, value, onChange, media, upload, disabled, imagePath, frame }: { label: string; value: string; onChange: (value: string) => void; media: CmsMedia[]; upload: (file: File, apply?: (url: string) => void) => Promise<void>; disabled: boolean; imagePath?: string; frame?: ImageFrame }) {
  const hintId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dimensions, setDimensions] = useState<{ src: string; width: number; height: number } | null>(null);
  const [editing, setEditing] = useState<{ source: string; name: string } | null>(null), [error, setError] = useState("");
  useEffect(() => () => { if (editing?.source.startsWith("blob:")) URL.revokeObjectURL(editing.source); }, [editing]);
  const guidance = imageGuidance(imagePath, label);
  const current = dimensions?.src === value ? dimensions : null;
  function chooseFile(file: File) {
    setError("");
    try { validateImageFile(file); setEditing({ source: URL.createObjectURL(file), name: file.name }); }
    catch (e) { setError(e instanceof Error ? e.message : "File belum dapat dipilih."); }
  }
  return <div className="bo-image-field"><span className="bo-label">{label}</span><ImageSizeHint id={hintId} guidance={guidance}/>{value && <><div className="bo-image-preview"><Image src={value} alt="Pratinjau gambar pilihan" width={800} height={500} unoptimized onLoad={e => { const { naturalWidth: width, naturalHeight: height } = e.currentTarget; if (width && height) setDimensions({ src: value, width, height }); }}/></div>{current && <p className="bo-image-current-size" role="status">Ukuran gambar saat ini: <strong>{imagePixels(current.width, current.height)}</strong></p>}</>}<div className="bo-image-actions">
    <input ref={fileRef} type="file" hidden aria-label={`Unggah ${label} dari laptop`} accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif" aria-describedby={hintId} disabled={disabled} onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) chooseFile(file); }}/>
    <button type="button" className="bo-button bo-secondary bo-image-open-upload" disabled={disabled} onClick={() => fileRef.current?.click()}>Unggah dari laptop</button>
    {value && <button type="button" className="bo-button bo-secondary bo-image-adjust" disabled={disabled} onClick={() => { setError(""); setEditing({ source: value, name: "gambar" }); }}>Atur posisi & ukuran</button>}
    <select aria-label={`Pilih ${label} dari media`} aria-describedby={hintId} value="" disabled={disabled} onChange={e=>{const selected=media.find(m=>m.id===e.target.value);if(selected){onChange(selected.url);setError("");}}}><option value="">Pilih dari pustaka media</option>{media.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
    {error && <p className="bo-image-error" role="alert">{error}</p>}
    <label className="bo-field"><span>URL atau path gambar</span><input aria-describedby={hintId} value={value.startsWith("data:") ? "Gambar tersimpan di browser ini" : value} readOnly={value.startsWith("data:")} disabled={disabled} onChange={e=>onChange(e.target.value)} placeholder="/gambar.png atau https://..." /></label>{value && <button type="button" className="bo-text-button" disabled={disabled} onClick={()=>onChange("")}>Kosongkan gambar</button>}
    <small>PNG, JPG, WebP, GIF · file laptop maksimal 20 MB. Rasio bebas; sesuaikan dengan geser dan zoom. Hasil pengaturan berupa gambar diam. Simpan draf atau terbitkan setelah menerapkannya.</small>
    {editing && <ImageCropper source={editing.source} name={editing.name} guidance={guidance} frame={frame} onClose={() => setEditing(null)} onApply={async file => { let applied = false; await upload(file, url => { applied = true; onChange(url); }); if (!applied) throw new Error("Unggah belum berhasil. Periksa koneksi atau ruang penyimpanan, lalu coba lagi."); }}/>}</div>;
}
