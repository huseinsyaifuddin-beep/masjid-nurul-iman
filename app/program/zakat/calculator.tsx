"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const menu = [
  { id: "fitrah", label: "Zakat Fitrah", icon: "🌾" },
  { id: "income", label: "Penghasilan / Profesi", icon: "💼" },
  { id: "metals", label: "Emas, Perak & Logam Mulia", icon: "💎" },
  { id: "savings", label: "Uang & Surat Berharga", icon: "🏦" },
  { id: "trade", label: "Perdagangan / Perniagaan", icon: "🛒" },
  { id: "agriculture", label: "Pertanian, Perkebunan & Kehutanan", icon: "🌱" },
  { id: "livestock", label: "Peternakan", icon: "🐄" },
  { id: "fishery", label: "Perikanan", icon: "🐟" },
] as const;

type Category = (typeof menu)[number]["id"];
type Unit = "Rupiah" | "kg beras" | "liter beras" | "ekor";
type Result = { eligible: boolean; due: number; unit: Unit; formula: string; nisab: string; rate: string; note?: string };

const rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const number = (value: number) => rupiah.format(Math.max(0, Math.round(value)));

function livestockDue(kind: "goat" | "cow", count: number) {
  if (kind === "goat") {
    if (count < 40) return 0;
    if (count <= 120) return 1;
    if (count <= 200) return 2;
    if (count < 400) return 3;
    return Math.floor(count / 100);
  }

  if (count < 30) return 0;
  let bestCovered = 0;
  let bestDue = 0;
  for (let tabi = 0; tabi <= Math.floor(count / 30); tabi += 1) {
    for (let musinnah = 0; musinnah <= Math.floor(count / 40); musinnah += 1) {
      const covered = tabi * 30 + musinnah * 40;
      const due = tabi + musinnah;
      if (covered <= count && (covered > bestCovered || (covered === bestCovered && due < bestDue))) {
        bestCovered = covered;
        bestDue = due;
      }
    }
  }
  return bestDue;
}

export default function ZakatCalculator() {
  const [category, setCategory] = useState<Category>("fitrah");
  const [hasCalculated, setHasCalculated] = useState(false);
  const [people, setPeople] = useState(1);
  const [fitrahMeasure, setFitrahMeasure] = useState<"kg" | "liter" | "cash">("kg");
  const [cashPerPerson, setCashPerPerson] = useState(0);
  const [goldPrice, setGoldPrice] = useState(0);
  const [silverPrice, setSilverPrice] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [goldGrams, setGoldGrams] = useState(0);
  const [silverGrams, setSilverGrams] = useState(0);
  const [savings, setSavings] = useState(0);
  const [securities, setSecurities] = useState(0);
  const [tradeCash, setTradeCash] = useState(0);
  const [inventory, setInventory] = useState(0);
  const [receivables, setReceivables] = useState(0);
  const [debt, setDebt] = useState(0);
  const [haul, setHaul] = useState(false);
  const [harvestKg, setHarvestKg] = useState(0);
  const [irrigation, setIrrigation] = useState<"natural" | "paid">("natural");
  const [grainPrice, setGrainPrice] = useState(0);
  const [animalKind, setAnimalKind] = useState<"goat" | "cow">("goat");
  const [animalCount, setAnimalCount] = useState(0);
  const [freeGrazing, setFreeGrazing] = useState(true);
  const [livestockAssets, setLivestockAssets] = useState(0);
  const [fishValue, setFishValue] = useState(0);

  const goldNisab = goldPrice * 85;
  const netSavings = Math.max(savings + securities - debt, 0);
  const netTrade = Math.max(tradeCash + inventory + receivables - debt, 0);
  const netLivestock = Math.max(livestockAssets - debt, 0);
  const agriRate = irrigation === "natural" ? 0.1 : 0.05;

  const result: Result = useMemo(() => {
    if (category === "fitrah") {
      const due = fitrahMeasure === "kg" ? people * 2.5 : fitrahMeasure === "liter" ? people * 3.5 : people * cashPerPerson;
      const unit: Unit = fitrahMeasure === "kg" ? "kg beras" : fitrahMeasure === "liter" ? "liter beras" : "Rupiah";
      const formula = fitrahMeasure === "cash" ? "Jumlah jiwa × nilai fitrah per jiwa" : `Jumlah jiwa × ${fitrahMeasure === "kg" ? "2,5 kg" : "3,5 liter"}`;
      return { eligible: people > 0 && (fitrahMeasure !== "cash" || cashPerPerson > 0), due, unit, formula, nisab: "2,5 kg atau 3,5 liter per jiwa", rate: "Per jiwa", note: fitrahMeasure === "cash" ? "Nominal uang mengikuti ketetapan amil setempat." : undefined };
    }

    if (category === "agriculture") {
      const eligible = harvestKg >= 653;
      const due = eligible ? harvestKg * agriRate : 0;
      return { eligible, due, unit: "kg beras", formula: `Hasil panen × ${agriRate * 100}%`, nisab: "653 kg gabah / beras", rate: `${agriRate * 100}%`, note: grainPrice > 0 ? `Perkiraan nilai rupiah: Rp ${number(due * grainPrice)}` : "Zakat dihitung dalam hasil panen; harga per kg bersifat opsional." };
    }

    if (category === "income") {
      const monthlyNisab = goldNisab / 12;
      const eligible = goldPrice > 0 && monthlyIncome >= monthlyNisab;
      return { eligible, due: eligible ? monthlyIncome * 0.025 : 0, unit: "Rupiah", formula: "Penghasilan per bulan × 2,5%", nisab: goldPrice > 0 ? `Rp ${number(monthlyNisab)} / bulan` : "Masukkan harga emas", rate: "2,5%", note: "Acuan bulanan adalah 1/12 nisab 85 gram emas." };
    }

    if (category === "metals") {
      const goldValue = goldGrams * goldPrice;
      const silverValue = silverGrams * silverPrice;
      const pricesComplete = (goldGrams === 0 || goldPrice > 0) && (silverGrams === 0 || silverPrice > 0);
      const eligible = haul && pricesComplete && ((goldPrice > 0 && goldGrams >= 85) || (silverPrice > 0 && silverGrams >= 595));
      return { eligible, due: eligible ? (goldValue + silverValue) * 0.025 : 0, unit: "Rupiah", formula: "Nilai emas dan perak × 2,5%", nisab: "85 gram emas atau 595 gram perak", rate: "2,5%", note: haul ? "Nisab tercapai bila salah satu ambang terpenuhi." : "Perlu mencapai haul satu tahun." };
    }

    if (category === "livestock") {
      if (!freeGrazing) {
        const eligible = goldPrice > 0 && haul && netLivestock >= goldNisab;
        return { eligible, due: eligible ? netLivestock * 0.025 : 0, unit: "Rupiah", formula: "Nilai aset ternak bersih × 2,5%", nisab: goldPrice > 0 ? `Rp ${number(goldNisab)}` : "Masukkan harga emas", rate: "2,5%", note: "Ternak kandang/perdagangan dihitung sebagai aset perniagaan." };
      }
      const countDue = livestockDue(animalKind, animalCount);
      const threshold = animalKind === "goat" ? 40 : 30;
      const animalLabel = animalKind === "goat" ? "kambing/domba" : "sapi/kerbau";
      return { eligible: haul && animalCount >= threshold, due: haul ? countDue : 0, unit: "ekor", formula: animalKind === "goat" ? "Nisab dan kadar bertingkat menurut jumlah ternak" : "Nisab sapi: 30 ekor; kadar mengikuti kelipatan 30 / 40", nisab: `${threshold} ekor ${animalLabel}`, rate: "Menurut jumlah ternak", note: haul ? "Perhitungan ternak yang digembalakan; jenis dan umur hewan mengikuti ketentuan amil." : "Ternak harus mencapai haul satu tahun." };
    }

    if (category === "fishery") {
      const eligible = goldPrice > 0 && fishValue >= goldNisab;
      return { eligible, due: eligible ? fishValue * 0.025 : 0, unit: "Rupiah", formula: "Nilai hasil perikanan saat panen × 2,5%", nisab: goldPrice > 0 ? `Rp ${number(goldNisab)}` : "Masukkan harga emas", rate: "2,5%", note: "Dihitung saat panen; nisab setara 85 gram emas." };
    }

    const base = category === "trade" ? netTrade : netSavings;
    const eligible = goldPrice > 0 && haul && base >= goldNisab;
    return { eligible, due: eligible ? base * 0.025 : 0, unit: "Rupiah", formula: category === "trade" ? "(Kas + persediaan + piutang − utang) × 2,5%" : "(Tabungan + surat berharga − utang) × 2,5%", nisab: goldPrice > 0 ? `Rp ${number(goldNisab)}` : "Masukkan harga emas", rate: "2,5%", note: haul ? "Harta perlu mencapai haul satu tahun." : "Harta perlu mencapai haul satu tahun." };
  }, [category, fitrahMeasure, people, cashPerPerson, harvestKg, agriRate, grainPrice, goldNisab, goldPrice, monthlyIncome, haul, goldGrams, silverGrams, silverPrice, freeGrazing, netLivestock, netTrade, animalKind, animalCount, fishValue, netSavings]);

  const missingPrice = (category === "income" || category === "savings" || category === "trade" || category === "fishery" || (category === "livestock" && !freeGrazing)) && goldPrice <= 0
    || (category === "metals" && ((goldGrams > 0 && goldPrice <= 0) || (silverGrams > 0 && silverPrice <= 0)));
  const headline = !hasCalculated
    ? "Masukkan data lalu tekan Hitung Zakat untuk melihat nominalnya."
    : missingPrice
      ? "Masukkan harga emas acuan agar nisab dapat dihitung."
      : result.eligible
        ? "Syarat perhitungan terpenuhi berdasarkan data yang dimasukkan."
          : category === "fitrah"
          ? fitrahMeasure === "cash" && cashPerPerson <= 0 ? "Masukkan nilai zakat fitrah uang per jiwa sesuai ketentuan setempat." : "Masukkan jumlah jiwa yang akan menunaikan zakat fitrah."
          : "Belum mencapai nisab atau syarat zakat berdasarkan simulasi ini.";

  const setField = (setter: (value: number) => void) => (value: number) => { setter(value); setHasCalculated(false); };
  const field = (label: string, value: number, update: (value: number) => void, hint: string, suffix = "Rp") => (
    <label className="zakat-field"><span>{label}</span><div className="zakat-input-wrap"><span>{suffix}</span><input type="number" min="0" step={suffix === "jiwa" || suffix === "ekor" ? "1" : "any"} value={value || ""} placeholder="0" onChange={(event) => update(Number(event.target.value))} /></div><small>{hint}</small></label>
  );

  const amount = result.unit === "Rupiah" ? `Rp ${number(result.due)}` : `${number(result.due)} ${result.unit}`;

  return (
    <div className="zakat-calculator zakat-tool">
      <section className="zakat-input-panel" aria-label="Masukkan data zakat">
        <div className="zakat-panel-title"><span className="zakat-panel-icon">▤</span><div><h3>Kalkulator Zakat</h3><p>Pilih jenis zakat, lengkapi data, lalu hitung kewajibannya.</p></div></div>
        <p className="zakat-label">Pilih Jenis Zakat</p>
        <div className="zakat-menu-groups" role="tablist" aria-label="Jenis zakat">
          <div className="zakat-menu-group"><p className="zakat-group-label">ZAKAT FITRAH</p><div className="zakat-kind-grid zakat-fitrah-grid">
            {menu.filter((item) => item.id === "fitrah").map((item) => <button type="button" role="tab" aria-selected={category === item.id} className={`zakat-kind${category === item.id ? " is-active" : ""}`} onClick={() => { setCategory(item.id); setHasCalculated(false); }} key={item.id}><span aria-hidden="true">{item.icon}</span><b>{item.label}</b></button>)}
          </div></div>
          <div className="zakat-menu-group"><p className="zakat-group-label">JENIS ZAKAT MAL</p><div className="zakat-kind-grid">
            {menu.filter((item) => item.id !== "fitrah").map((item) => <button type="button" role="tab" aria-selected={category === item.id} className={`zakat-kind${category === item.id ? " is-active" : ""}`} onClick={() => { setCategory(item.id); setHasCalculated(false); }} key={item.id}><span aria-hidden="true">{item.icon}</span><b>{item.label}</b></button>)}
          </div></div>
        </div>

        <div className="zakat-fields">
          {category === "fitrah" && <>
            {field("Jumlah jiwa", people, setField(setPeople), "Hitung semua jiwa yang menjadi tanggungan.", "jiwa")}
            <label className="zakat-field"><span>Bentuk zakat fitrah</span><select value={fitrahMeasure} onChange={(event) => { setFitrahMeasure(event.target.value as "kg" | "liter" | "cash"); setHasCalculated(false); }}><option value="kg">Beras — 2,5 kg per jiwa</option><option value="liter">Beras — 3,5 liter per jiwa</option><option value="cash">Uang — nilai setempat per jiwa</option></select><small>Tunaikan sebelum salat Idulfitri.</small></label>
            {fitrahMeasure === "cash" ? field("Nilai uang per jiwa", cashPerPerson, setField(setCashPerPerson), "Isi sesuai ketentuan amil setempat.") : <div className="zakat-nisab-input"><b>{fitrahMeasure === "kg" ? "2,5 kg beras" : "3,5 liter beras"} per jiwa</b><span>Besaran mengikuti ketentuan setempat.</span></div>}
          </>}
          {category === "income" && <>
            {field("Penghasilan per bulan", monthlyIncome, setField(setMonthlyIncome), "Gaji, upah, honor, dan pendapatan jasa.")}
            {field("Harga emas per gram", goldPrice, setField(setGoldPrice), "Untuk menghitung nisab 85 gram emas.")}
            <div className="zakat-nisab-input"><b>Nisab tahunan: {goldPrice > 0 ? `Rp ${number(goldNisab)}` : "masukkan harga emas"}</b><span>Nisab bulanan dihitung 1/12 dari nisab tahunan.</span></div>
          </>}
          {category === "metals" && <>
            {field("Jumlah emas", goldGrams, setField(setGoldGrams), "Nisab emas 85 gram.", "gram")}
            {field("Harga emas per gram", goldPrice, setField(setGoldPrice), "Harga acuan yang digunakan.")}
            {field("Jumlah perak", silverGrams, setField(setSilverGrams), "Nisab perak 595 gram.", "gram")}
            {field("Harga perak per gram", silverPrice, setField(setSilverPrice), "Harga acuan yang digunakan.")}
            <label className="zakat-haul"><input type="checkbox" checked={haul} onChange={(event) => { setHaul(event.target.checked); setHasCalculated(false); }} /><span>Harta telah dimiliki selama satu tahun (haul).</span></label>
          </>}
          {(category === "savings" || category === "trade") && <>
            {category === "savings" ? <>
              {field("Tabungan & deposito", savings, setField(setSavings), "Saldo pada akhir periode haul.")}
              {field("Saham & surat berharga", securities, setField(setSecurities), "Nilai investasi yang dizakati.")}
            </> : <>
              {field("Kas usaha", tradeCash, setField(setTradeCash), "Kas dan setara kas usaha.")}
              {field("Persediaan barang", inventory, setField(setInventory), "Nilai persediaan pada akhir periode.")}
              {field("Piutang yang dapat ditagih", receivables, setField(setReceivables), "Piutang lancar yang diperkirakan tertagih.")}
            </>}
            {field("Utang jangka pendek", debt, setField(setDebt), "Kewajiban yang jatuh tempo dalam waktu dekat.")}
            {field("Harga emas per gram", goldPrice, setField(setGoldPrice), "Untuk menghitung nisab 85 gram emas.")}
            <label className="zakat-haul"><input type="checkbox" checked={haul} onChange={(event) => { setHaul(event.target.checked); setHasCalculated(false); }} /><span>Harta telah mencapai haul satu tahun.</span></label>
          </>}
          {category === "agriculture" && <>
            {field("Jumlah hasil panen", harvestKg, setField(setHarvestKg), "Nisab panen setara 653 kg gabah/beras.", "kg")}
            <label className="zakat-field"><span>Metode pengairan</span><select value={irrigation} onChange={(event) => { setIrrigation(event.target.value as "natural" | "paid"); setHasCalculated(false); }}><option value="natural">Air hujan / alami — 10%</option><option value="paid">Irigasi / biaya pengairan — 5%</option></select><small>Zakat ditunaikan saat panen.</small></label>
            {field("Harga hasil panen per kg (opsional)", grainPrice, setField(setGrainPrice), "Untuk melihat perkiraan nilai dalam rupiah.")}
          </>}
          {category === "livestock" && <>
            <label className="zakat-field"><span>Jenis pengelolaan ternak</span><select value={freeGrazing ? "grazing" : "trade"} onChange={(event) => { setFreeGrazing(event.target.value === "grazing"); setHasCalculated(false); }}><option value="grazing">Digembalakan</option><option value="trade">Ternak kandang / untuk dijual</option></select><small>Ternak kandang untuk dijual mengikuti perhitungan perniagaan.</small></label>
            {freeGrazing ? <>
              <label className="zakat-field"><span>Jenis ternak</span><select value={animalKind} onChange={(event) => { setAnimalKind(event.target.value as "goat" | "cow"); setHasCalculated(false); }}><option value="goat">Kambing / domba</option><option value="cow">Sapi / kerbau</option></select><small>Nisab berbeda menurut jenis ternak.</small></label>
              {field("Jumlah ternak", animalCount, setField(setAnimalCount), "Kepemilikan dihitung selama satu tahun.", "ekor")}
              <label className="zakat-haul"><input type="checkbox" checked={haul} onChange={(event) => { setHaul(event.target.checked); setHasCalculated(false); }} /><span>Ternak telah mencapai haul satu tahun.</span></label>
            </> : <>
              {field("Nilai aset ternak untuk dijual", livestockAssets, setField(setLivestockAssets), "Nilai kas, persediaan, atau ternak dagang.")}
              {field("Utang jangka pendek", debt, setField(setDebt), "Kewajiban usaha yang segera jatuh tempo.")}
              {field("Harga emas per gram", goldPrice, setField(setGoldPrice), "Untuk menghitung nisab 85 gram emas.")}
              <label className="zakat-haul"><input type="checkbox" checked={haul} onChange={(event) => { setHaul(event.target.checked); setHasCalculated(false); }} /><span>Aset usaha telah mencapai haul satu tahun.</span></label>
            </>}
          </>}
          {category === "fishery" && <>
            {field("Nilai hasil budidaya / tangkapan", fishValue, setField(setFishValue), "Nilai hasil perikanan pada saat panen.")}
            {field("Harga emas per gram", goldPrice, setField(setGoldPrice), "Untuk menghitung nisab 85 gram emas.")}
            <div className="zakat-nisab-input"><b>Nisab: {goldPrice > 0 ? `Rp ${number(goldNisab)}` : "masukkan harga emas"}</b><span>Kadar 2,5% dan dihitung pada saat panen.</span></div>
          </>}
          <button className="zakat-calculate-button" type="button" onClick={() => setHasCalculated(true)}>Hitung Zakat <span>→</span></button>
        </div>
      </section>

      <section className="zakat-results" aria-live="polite">
        <div className={`zakat-amount-card${hasCalculated && result.eligible ? " is-eligible" : ""}`}>
          <div><span className="zakat-amount-icon">{hasCalculated && result.eligible ? "✓" : "✳"}</span><div><p>{hasCalculated ? "HASIL PERHITUNGAN" : "NOMINAL ZAKAT"}</p><h3>{category === "fitrah" ? "Zakat fitrah Anda" : "Estimasi zakat Anda"}</h3></div></div>
          <strong>{hasCalculated ? amount : "—"}</strong>
          <p className="zakat-result-message">{headline}</p>
        </div>
        <div className="zakat-detail-card">
          <h3>Detail Perhitungan</h3>
          <div className="zakat-detail-pair"><div><span>Nisab / ketentuan</span><b>{result.nisab}</b></div><div><span>Kadar</span><b>{result.rate}</b></div></div>
          <div className="zakat-formula"><span>Rumus</span><code>{result.formula}</code></div>
          <ul>
            <li>Jenis zakat: {menu.find((item) => item.id === category)?.label}</li>
            <li>{result.note ?? "Perhitungan menggunakan data yang dimasukkan."}</li>
            <li className="zakat-due-line">{hasCalculated ? `Nominal / jumlah zakat: ${amount}` : "Tekan Hitung Zakat untuk melihat nominal"}</li>
          </ul>
        </div>
        <div className="zakat-giving-card"><h3>Tetap Berbagi Kebaikan</h3><p>Jika belum wajib zakat, Anda tetap dapat berbagi melalui infak dan sedekah untuk membantu sesama.</p><Link href="/#donasi">Infak/Sedekah Sekarang <span>→</span></Link></div>
        <p className="zakat-disclaimer"><b>Catatan:</b> Kalkulator ini memberi estimasi awal. Harga emas dan ketentuan lokal dapat berubah; nisab ternak serta beberapa jenis harta memiliki rincian khusus. Konfirmasikan hasil kepada amil zakat setempat.</p>
      </section>
    </div>
  );
}
