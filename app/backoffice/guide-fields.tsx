"use client";

import { emptyGuideReading, GUIDE_CATEGORIES, type EditableGuide } from "../../lib/cms/guide-editing";
import { Field, SelectField } from "./fields";
import "./guide-fields.css";

export default function GuideFields({ value, change }: { value: EditableGuide; change: (value: EditableGuide) => void }) {
  const steps = value.steps || [], readings = value.readings || [];
  function move<T,>(items: T[], index: number, delta: number): T[] {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    return next;
  }
  return <div className="bo-guide-fields">
    <p className="bo-guide-help">Susun seperti poster: pengantar di atas, langkah satu per satu, lalu bacaan Arab, latin, dan arti pada kotak tersendiri. Tidak perlu menempel seluruh artikel dalam satu langkah.</p>
    <Field label="Judul panduan / doa" value={value.title} onChange={title => change({ ...value, title })}/>
    <SelectField label="Kategori panduan" value={value.category} options={GUIDE_CATEGORIES.map(category => ({ value: category, label: category }))} onChange={category => change({ ...value, category: category as EditableGuide["category"] })}/>
    <Field label="Label pendek (opsional)" value={value.tag} onChange={tag => change({ ...value, tag })} hint="Contoh: Amalan harian atau Panduan dasar."/>
    <Field label="Pengantar singkat" value={value.description} onChange={description => change({ ...value, description })} multiline/>
    <section className="bo-guide-parts" aria-label="Tata cara panduan"><header><h3>Tata cara / penjelasan</h3><span>{steps.length} langkah</span></header><p>Satu kotak untuk satu langkah atau paragraf. Bacaan doa diletakkan pada bagian bacaan di bawah.</p>
      {steps.map((step, index) => <div className="bo-guide-part" key={index}><PartActions title={`Langkah ${index + 1}`} index={index} length={steps.length} move={delta => change({ ...value, steps: move(steps, index, delta) })} remove={() => change({ ...value, steps: steps.filter((_, item) => item !== index) })}/><Field label={`Isi langkah ${index + 1}`} value={step} multiline onChange={text => change({ ...value, steps: steps.map((item, itemIndex) => itemIndex === index ? text : item) })}/></div>)}
      <button type="button" className="bo-button bo-secondary" disabled={steps.length >= 200} onClick={() => change({ ...value, steps: [...steps, ""] })}>+ Tambah langkah</button>
    </section>
    <section className="bo-guide-parts" aria-label="Bacaan doa panduan"><header><h3>Bacaan / doa / sholawat</h3><span>{readings.length} bacaan</span></header><p>Setiap bacaan menjadi kotak tersendiri di poster. Kolom yang kosong tidak ditampilkan kepada pengunjung.</p>
      {readings.map((reading, index) => <div className="bo-guide-part" key={index}><PartActions title={`Bacaan ${index + 1}`} index={index} length={readings.length} move={delta => change({ ...value, readings: move(readings, index, delta) })} remove={() => change({ ...value, readings: readings.filter((_, item) => item !== index) })}/><Field label={`Judul bacaan ${index + 1}`} value={reading.title} onChange={title => change({ ...value, readings: readings.map((item, itemIndex) => itemIndex === index ? { ...item, title } : item) })}/>
        {([['arabic','Bacaan Arab'],['latin','Bacaan latin'],['meaning','Arti / terjemahan'],['note','Catatan bacaan (opsional)']] as const).map(([key, label]) => <label className="bo-field" key={key}><span>{label}</span><textarea lang={key === "arabic" ? "ar" : undefined} dir={key === "arabic" ? "rtl" : undefined} className={key === "arabic" ? "bo-guide-arabic" : undefined} rows={key === "arabic" ? 4 : 3} value={reading[key] || ""} onChange={event => change({ ...value, readings: readings.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: event.target.value } : item) })}/></label>)}
      </div>)}
      <button type="button" className="bo-button bo-secondary" disabled={readings.length >= 200} onClick={() => change({ ...value, readings: [...readings, emptyGuideReading()] })}>+ Tambah bacaan</button>
    </section>
    <Field label="Catatan panduan (opsional)" value={value.note || ""} multiline onChange={note => change({ ...value, note })}/>
    <Field label="Sumber rujukan" value={value.source} multiline onChange={source => change({ ...value, source })} hint="Cantumkan nama sumber, rujukan ayat/hadis atau judul artikel, serta URL bila ada."/>
    <small className="bo-guide-id">Nomor {value.number} · otomatis, agar alamat panduan tetap sama.</small>
  </div>;
}

function PartActions({ title, index, length, move, remove }: { title: string; index: number; length: number; move: (delta: number) => void; remove: () => void }) {
  return <header className="bo-guide-part-actions"><strong>{title}</strong><div><button type="button" aria-label={`Naikkan ${title.toLowerCase()}`} disabled={index === 0} onClick={() => move(-1)}>↑</button><button type="button" aria-label={`Turunkan ${title.toLowerCase()}`} disabled={index === length - 1} onClick={() => move(1)}>↓</button><button type="button" className="bo-danger" aria-label={`Hapus ${title.toLowerCase()}`} onClick={remove}>Hapus</button></div></header>;
}
