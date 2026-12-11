"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { imagePixels, type ImageGuidance } from "../../lib/cms/image-guidance";
import { canvasImageFile, imagePlacement } from "../../lib/cms/image-processing";
import "./image-cropper.css";

export type ImageFrame = { width: number; height: number };
type Props = { source: string; name: string; guidance: ImageGuidance; frame?: ImageFrame; onClose: () => void; onApply: (file: File) => Promise<void> };
const clamp = (value: number) => Math.max(-1, Math.min(1, value));

export default function ImageCropper({ source, name, guidance, frame, onClose, onApply }: Props) {
  const headingId = useId(), helpId = useId();
  const dialogRef = useRef<HTMLElement>(null), imageRef = useRef<HTMLImageElement>(null), stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; panX: number; panY: number; limitX: number; limitY: number } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 }), [viewport, setViewport] = useState({ width: 1, height: 1 });
  const [ratio, setRatio] = useState("suggested"), [mode, setMode] = useState<"cover" | "contain">(/logo|qris|poster/i.test(guidance.title) ? "contain" : "cover");
  const [zoom, setZoom] = useState(1), [pan, setPan] = useState({ x: 0, y: 0 }), [background, setBackground] = useState("transparent");
  const [saving, setSaving] = useState(false), [error, setError] = useState("");
  const options = [{ value: "suggested", label: frame ? "Sesuai area di halaman" : `Sesuai saran · ${guidance.ratio}`, width: guidance.width, height: guidance.height }, { value: "original", label: "Rasio asli gambar", width: size.width, height: size.height }, { value: "1:1", label: "1:1 · persegi", width: 1000, height: 1000 }, { value: "4:5", label: "4:5 · potret", width: 1080, height: 1350 }, { value: "4:3", label: "4:3 · lanskap", width: 1200, height: 900 }, { value: "3:2", label: "3:2 · lanskap", width: 1200, height: 800 }, { value: "16:9", label: "16:9 · lebar", width: 1600, height: 900 }, { value: "12:5", label: "12:5 · banner", width: 1920, height: 800 }];
  const option = options.find(item => item.value === ratio)!;
  let output = { width: Math.max(1, option.width), height: Math.max(1, option.height) };
  if (ratio === "suggested" && frame) output = { width: guidance.width, height: Math.max(1, Math.round(guidance.width * frame.height / frame.width)) };
  const shrink = Math.min(1, 2400 / Math.max(output.width, output.height));
  output = { width: Math.max(1, Math.round(output.width * shrink)), height: Math.max(1, Math.round(output.height * shrink)) };
  const placement = size.width ? imagePlacement(size.width, size.height, viewport.width, viewport.height, mode, zoom, pan.x, pan.y) : null;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => { const rect = element.getBoundingClientRect(); setViewport({ width: rect.width, height: rect.height }); });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function reset() { setZoom(1); setPan({ x: 0, y: 0 }); }
  async function apply() {
    const image = imageRef.current;
    if (!image || !size.width) return;
    setSaving(true); setError("");
    try {
      const canvas = document.createElement("canvas"); canvas.width = output.width; canvas.height = output.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");
      if (background !== "transparent") { context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height); }
      const result = imagePlacement(size.width, size.height, canvas.width, canvas.height, mode, zoom, pan.x, pan.y);
      context.drawImage(image, result.left, result.top, result.width, result.height);
      await onApply(await canvasImageFile(canvas, name));
      onClose();
    } catch (e) {
      setError(e instanceof DOMException && e.name === "SecurityError" ? "Sumber gambar ini tidak mengizinkan pengaturan langsung. Unduh gambarnya, lalu pilih melalui Unggah dari laptop." : e instanceof Error ? e.message : "Gambar belum dapat disimpan. Coba lagi.");
    } finally { setSaving(false); }
  }

  return createPortal(<div className="bo bo-crop-backdrop" onClick={e => { if (e.target === e.currentTarget && !saving) onClose(); }} onKeyDown={e => {
    if (e.key === "Escape") { e.stopPropagation(); if (!saving) onClose(); }
    if (e.key === "Tab") { const elements = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled),input:not(:disabled),[tabindex="0"]') || []), first = elements[0], last = elements.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); } }
  }}><section className="bo-crop-dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId} aria-busy={saving}>
    <header><div><small>SESUAIKAN SEBELUM DIPAKAI</small><h2 id={headingId}>Atur gambar</h2><p>Gambar boleh berbeda rasio. Geser atau perbesar sampai pas.</p></div><button type="button" className="bo-crop-close" aria-label="Tutup pengaturan gambar" disabled={saving} onClick={onClose}>×</button></header>
    <div className="bo-crop-body"><div className="bo-crop-preview"><div className="bo-crop-stage" ref={stageRef} style={{ width: `min(100%, ${420 * output.width / output.height}px)`, aspectRatio: `${output.width} / ${output.height}`, backgroundColor: background === "transparent" ? undefined : background, backgroundImage: background === "transparent" ? undefined : "none" }} tabIndex={0} role="group" aria-label="Area gambar. Geser dengan mouse atau sentuhan; gunakan tombol panah untuk mengatur posisi." aria-describedby={helpId}
      onPointerDown={e => { if (!placement || saving) return; e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y, limitX: placement.limitX, limitY: placement.limitY }; }}
      onPointerMove={e => { const start = drag.current; if (!start || start.id !== e.pointerId || saving) return; setPan({ x: start.limitX ? clamp(start.panX + (e.clientX - start.x) / start.limitX) : 0, y: start.limitY ? clamp(start.panY + (e.clientY - start.y) / start.limitY) : 0 }); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={e => { if (!saving && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) { e.preventDefault(); setPan(p => ({ x: clamp(p.x + (e.key === "ArrowLeft" ? -.08 : e.key === "ArrowRight" ? .08 : 0)), y: clamp(p.y + (e.key === "ArrowUp" ? -.08 : e.key === "ArrowDown" ? .08 : 0)) })); } }}>
      {/* A native image supplies the exact decoded pixels to the export canvas. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imageRef} src={source} crossOrigin={/^https?:/.test(source) ? "anonymous" : undefined} alt="Gambar yang sedang disesuaikan" draggable={false} onLoad={e => { setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight }); setError(""); }} onError={() => setError("Gambar tidak dapat dibuka untuk diatur. Coba unggah ulang dari laptop sebagai JPG, PNG, atau WebP.")} style={placement ? { width: placement.width, height: placement.height, left: placement.left, top: placement.top, opacity: 1 } : { opacity: 0 }} />
      <div className="bo-crop-grid" aria-hidden="true" />{!size.width && !error && <span className="bo-crop-loading">Membaca gambar…</span>}
    </div><p id={helpId}>↔ Geser gambar di dalam area. Bagian di luar bingkai tidak ikut disimpan.</p><p className="bo-crop-size">Hasil: <strong>{imagePixels(output.width, output.height)}</strong>{size.width > 0 && <span>Asli: {imagePixels(size.width, size.height)}</span>}</p></div>
    <div className="bo-crop-controls"><label className="bo-field"><span>Bentuk / rasio hasil</span><select value={ratio} disabled={saving} onChange={e => { setRatio(e.target.value); reset(); }}>{options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <div className="bo-crop-mode"><button type="button" disabled={saving} aria-pressed={mode === "cover"} onClick={() => { setMode("cover"); reset(); }}>Penuhi area</button><button type="button" disabled={saving} aria-pressed={mode === "contain"} onClick={() => { setMode("contain"); reset(); }}>Tampilkan utuh</button></div>
      <p className="bo-crop-mode-hint">{mode === "cover" ? "Area terisi penuh; sebagian tepi gambar bisa terpotong." : "Seluruh gambar terlihat; ruang sisa mengikuti latar pilihan."}</p>
      <label className="bo-field bo-crop-range"><span>Perbesar <b>{Math.round(zoom * 100)}%</b></span><input aria-label="Perbesar gambar" type="range" min="1" max="4" step="0.01" value={zoom} disabled={saving || !size.width} onChange={e => setZoom(Number(e.target.value))}/></label>
      <label className="bo-field"><span>Latar ruang kosong</span><select value={background} disabled={saving} onChange={e => setBackground(e.target.value)}><option value="transparent">Transparan</option><option value="#ffffff">Putih</option><option value="#173b2f">Hijau masjid</option><option value="#f5f2eb">Krem</option></select></label>
      <button type="button" className="bo-text-button" disabled={saving} onClick={reset}>↶ Atur ulang posisi & zoom</button><p className="bo-crop-tip">File asli di laptop tetap tersimpan. Yang dipakai website adalah salinan hasil pengaturan.</p>
    </div></div>
    {error && <p className="bo-crop-error" role="alert">{error}</p>}
    <footer><button type="button" className="bo-button bo-secondary" disabled={saving} onClick={onClose}>Batal</button><button type="button" className="bo-button bo-primary" disabled={saving || !size.width} onClick={() => void apply()}>{saving ? "Menyimpan gambar…" : "Gunakan gambar ini"}<span aria-hidden="true">✓</span></button></footer>
  </section></div>, document.body);
}
