"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Category = "Zakat" | "Qurban";
type Stock = {
  id: string;
  category: Category;
  zakatType?: "Zakat fitrah" | "Zakat mal";
  name: string;
  quantity: number;
  received: number;
  distributed: number;
  animalType?: "Kambing" | "Sapi";
  animalCount: number;
  unit: "kantong";
};
type Distribution = {
  id: string;
  category: Category;
  stockName: string;
  quantity: number;
  unit: "kantong";
  recipient: string;
  address: string;
  photo?: string;
  team: string;
  deliverer: string;
  date: string;
  dateISO: string;
};
type ChartMonth = { key: string; label: string };

const STORAGE_KEY = "nurul-iman-inventory-demo-v1";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function compressPhoto(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Tidak dapat memproses foto.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.62);
}

export default function InventoryPanel({ category }: { category: Category }) {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [chartMonths, setChartMonths] = useState<ChartMonth[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [zakatType, setZakatType] = useState<"Zakat fitrah" | "Zakat mal">("Zakat fitrah");
  const [animalType, setAnimalType] = useState<"Kambing" | "Sapi">("Kambing");
  const [name, setName] = useState("");
  const [animalCount, setAnimalCount] = useState("");
  const [quantity, setQuantity] = useState("");
  const [stockId, setStockId] = useState("");
  const [deliveryQuantity, setDeliveryQuantity] = useState("");
  const [recipient, setRecipient] = useState("");
  const [address, setAddress] = useState("");
  const [photo, setPhoto] = useState("");
  const [team, setTeam] = useState("");
  const [deliverer, setDeliverer] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const currentDate = new Date();
      setChartMonths(Array.from({ length: 6 }, (_, index) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - (5 - index), 1);
        return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date) };
      }));
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as { stocks?: Partial<Stock>[]; distributions?: Partial<Distribution>[] };
          setStocks(Array.isArray(parsed.stocks) ? parsed.stocks.map((item) => ({
            id: item.id || newId(), category: item.category === "Qurban" ? "Qurban" : "Zakat",
            name: item.name || "Stok zakat", zakatType: item.zakatType || (/mal|maal/i.test(item.name || "") ? "Zakat mal" : "Zakat fitrah"), quantity: Number(item.quantity) || 0,
            received: Number(item.received) || (Number(item.quantity) || 0) + (Number(item.distributed) || 0),
            distributed: Number(item.distributed) || 0, animalType: item.animalType,
            animalCount: Number(item.animalCount) || 0, unit: "kantong",
          })) : []);
          setDistributions(Array.isArray(parsed.distributions) ? parsed.distributions.map((item) => ({
            id: item.id || newId(), category: item.category === "Qurban" ? "Qurban" : "Zakat",
            stockName: item.stockName || "Penyaluran", quantity: Number(item.quantity) || 0, unit: "kantong",
            recipient: item.recipient || "Belum dicatat", address: item.address || "Belum dicatat", photo: item.photo,
            team: item.team || "", deliverer: item.deliverer || "", date: item.date || "", dateISO: item.dateISO || "",
          })) : []);
        }
      } catch {
        setMessage("Data lokal tidak dapat dibaca. Coba bersihkan data demo di browser.");
      }
      setLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ stocks, distributions }));
    } catch {
      setMessage("Penyimpanan perangkat penuh. Hapus foto lama atau gunakan foto yang lebih kecil.");
    }
  }, [loaded, stocks, distributions]);

  const activeStocks = useMemo(() => stocks.filter((item) => item.category === category), [stocks, category]);
  const activeDistributions = useMemo(() => distributions.filter((item) => item.category === category), [distributions, category]);
  const zakatBags = stocks.filter((item) => item.category === "Zakat").reduce((total, item) => total + item.quantity, 0);
  const qurbanBags = stocks.filter((item) => item.category === "Qurban").reduce((total, item) => total + item.quantity, 0);
  const qurbanAnimals = stocks.filter((item) => item.category === "Qurban").reduce((total, item) => total + item.animalCount, 0);
  const totalDistributed = activeDistributions.reduce((total, item) => total + item.quantity, 0);
  const monthlyDispatches = chartMonths.map((month) => ({ ...month, count: activeDistributions.filter((item) => item.dateISO.startsWith(month.key)).length }));
  const maxDispatches = Math.max(1, ...monthlyDispatches.map((item) => item.count));

  function addStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const bags = Number(quantity);
    const animals = category === "Qurban" ? Number(animalCount) : 0;
    if (!Number.isFinite(bags) || bags <= 0 || (category === "Qurban" && (!Number.isFinite(animals) || animals <= 0))) return;
    const title = name.trim() || (category === "Zakat" ? zakatType : `Qurban ${animalType.toLowerCase()}`);
    const item: Stock = { id: newId(), category, name: title, zakatType: category === "Zakat" ? zakatType : undefined, quantity: bags, received: bags, distributed: 0, animalCount: animals, animalType: category === "Qurban" ? animalType : undefined, unit: "kantong" };
    setStocks((current) => [...current, item]);
    setStockId(item.id);
    setName(""); setAnimalCount(""); setQuantity("");
    setMessage(`Penerimaan ${category.toLowerCase()} dicatat: ${bags} kantong${category === "Qurban" ? ` dari ${animals} ekor ${animalType.toLowerCase()}` : ""}.`);
  }

  async function handlePhoto(file?: File) {
    if (!file) { setPhoto(""); return; }
    if (!file.type.startsWith("image/")) { setMessage("Pilih file gambar untuk foto penerima."); return; }
    try {
      setPhoto(await compressPhoto(file));
      setMessage("Foto penerima siap disimpan bersama catatan penyaluran.");
    } catch {
      setMessage("Foto tidak dapat diproses. Coba pilih gambar lain.");
    }
  }

  function recordDistribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(deliveryQuantity);
    const stock = stocks.find((item) => item.id === stockId && item.category === category);
    if (!stock || !Number.isFinite(amount) || amount <= 0 || amount > stock.quantity || !recipient.trim() || !address.trim() || !team.trim() || !deliverer.trim()) {
      setMessage("Lengkapi stok, jumlah kantong, nama dan alamat penerima, tim, serta petugas pengantar.");
      return;
    }
    const now = new Date();
    const record: Distribution = {
      id: newId(), category, stockName: stock.name, quantity: amount, unit: "kantong", recipient: recipient.trim(), address: address.trim(), photo: photo || undefined,
      team: team.trim(), deliverer: deliverer.trim(),
      date: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(now),
      dateISO: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(now),
    };
    setStocks((current) => current.map((item) => item.id === stock.id ? { ...item, quantity: item.quantity - amount, distributed: item.distributed + amount } : item));
    setDistributions((current) => [record, ...current]);
    setDeliveryQuantity(""); setRecipient(""); setAddress(""); setPhoto(""); setTeam(""); setDeliverer("");
    setMessage(`Penyaluran ${amount} kantong kepada ${record.recipient} dicatat. Sisa stok diperbarui.`);
  }

  function removeStock(id: string) {
    const stock = stocks.find((item) => item.id === id);
    if (!stock || stock.distributed > 0) { setMessage("Stok yang sudah disalurkan tidak dapat dihapus dari catatan."); return; }
    setStocks((current) => current.filter((item) => item.id !== id));
    setMessage("Penerimaan stok dihapus dari perangkat ini.");
  }

  return <>
    <div className="inventory-stats">
      {category === "Zakat" ? <>
        <article><span>Sisa kantong zakat</span><strong>{zakatBags}</strong><i>kantong</i></article>
        <article><span>Zakat fitrah tersisa</span><strong>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat fitrah").reduce((sum, item) => sum + item.quantity, 0)}</strong><i>kantong</i></article>
        <article><span>Zakat mal tersisa</span><strong>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat mal").reduce((sum, item) => sum + item.quantity, 0)}</strong><i>kantong</i></article>
      </> : <>
        <article><span>Sisa stok daging</span><strong>{qurbanBags}</strong><i>kantong</i></article>
        <article><span>Kambing diterima</span><strong>{stocks.filter((item) => item.category === "Qurban" && item.animalType === "Kambing").reduce((sum, item) => sum + item.animalCount, 0)}</strong><i>ekor</i></article>
        <article><span>Sapi diterima</span><strong>{stocks.filter((item) => item.category === "Qurban" && item.animalType === "Sapi").reduce((sum, item) => sum + item.animalCount, 0)}</strong><i>ekor</i></article>
      </>}
      <article><span>Total kantong tersalurkan</span><strong>{totalDistributed}</strong><i>↗</i></article>
    </div>

    <div className="inventory-analytics">
      <section className="inventory-chart-card">
        <div className="inventory-card-heading"><div><p className="eyebrow">AKTIVITAS</p><h2>Penyaluran per bulan</h2></div><span>6 bulan terakhir</span></div>
        <div className="inventory-chart-area"><div className="chart-axis"><span>{maxDispatches}</span><span>{Math.ceil(maxDispatches * .66)}</span><span>{Math.ceil(maxDispatches * .33)}</span><span>0</span></div><div className="inventory-bars">{monthlyDispatches.map((item) => <div className="inventory-bar-column" key={item.key}><span>{item.count || ""}</span><i style={{ height: `${item.count ? Math.max(16, (item.count / maxDispatches) * 100) : 9}%` }} /><small>{item.label}</small></div>)}</div></div>
        <p className="chart-footnote">Jumlah kantong {category.toLowerCase()} yang disalurkan per bulan.</p>
      </section>
      <section className="inventory-availability-card">
        <div className="inventory-card-heading"><div><p className="eyebrow">RINGKASAN STOK</p><h2>{category === "Zakat" ? "Ketersediaan zakat" : "Ketersediaan qurban"}</h2></div><span>tersedia</span></div>
        {category === "Zakat" ? <>
          <div className="availability-line"><span className="availability-icon zakat-icon">F</span><span><b>Zakat fitrah</b><small>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat fitrah").length} penerimaan</small></span><strong>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat fitrah").reduce((sum, item) => sum + item.quantity, 0)} kantong</strong></div>
          <div className="availability-line"><span className="availability-icon zakat-icon">M</span><span><b>Zakat mal</b><small>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat mal").length} penerimaan</small></span><strong>{stocks.filter((item) => item.category === "Zakat" && item.zakatType === "Zakat mal").reduce((sum, item) => sum + item.quantity, 0)} kantong</strong></div>
        </> : <>
          <div className="availability-line"><span className="availability-icon qurban-icon">K</span><span><b>Kambing diterima</b><small>Jumlah hewan masuk</small></span><strong>{stocks.filter((item) => item.category === "Qurban" && item.animalType === "Kambing").reduce((sum, item) => sum + item.animalCount, 0)} ekor</strong></div>
          <div className="availability-line"><span className="availability-icon qurban-icon">S</span><span><b>Sapi diterima</b><small>Jumlah hewan masuk</small></span><strong>{stocks.filter((item) => item.category === "Qurban" && item.animalType === "Sapi").reduce((sum, item) => sum + item.animalCount, 0)} ekor</strong></div>
          <div className="availability-line"><span className="availability-icon qurban-icon">Q</span><span><b>Sisa kantong daging</b><small>Siap dibagikan</small></span><strong>{qurbanBags} kantong</strong></div>
        </>}
        <a href="#stok-form">Kelola penerimaan <span>→</span></a>
      </section>
    </div>

    <div className="inventory-card inventory-program-card" id="stok-form">
      <div className="inventory-card-heading"><div><p className="eyebrow">PENERIMAAN & PENYALURAN</p><h2>Kelola {category.toLowerCase()}</h2></div><span>{activeStocks.length} jenis penerimaan</span></div>
      <div className="inventory-program-summary">
        <div><small>Sisa kantong {category.toLowerCase()}</small><strong>{category === "Zakat" ? zakatBags : qurbanBags} kantong</strong></div>
        {category === "Qurban" && <div><small>Hewan diterima</small><strong>{qurbanAnimals} ekor</strong></div>}
        <div><small>Sudah disalurkan</small><strong>{activeDistributions.reduce((sum, item) => sum + item.quantity, 0)} kantong</strong></div>
      </div>
      <div className="inventory-columns inventory-program-columns">
        <section className="inventory-subcard">
          <div className="inventory-card-heading"><div><p className="eyebrow">CATAT PENERIMAAN</p><h3>{category === "Zakat" ? "Zakat masuk" : "Hewan qurban masuk"}</h3></div></div>
          <form className="inventory-form" onSubmit={addStock}>
            {category === "Zakat" ? <label>Jenis zakat<select value={zakatType} onChange={(event) => setZakatType(event.target.value as "Zakat fitrah" | "Zakat mal")}><option>Zakat fitrah</option><option>Zakat mal</option></select></label> : <div className="inventory-inline-fields"><label>Jenis hewan<select value={animalType} onChange={(event) => setAnimalType(event.target.value as "Kambing" | "Sapi")}><option>Kambing</option><option>Sapi</option></select></label><label>Jumlah hewan<input type="number" min="1" step="1" value={animalCount} onChange={(event) => setAnimalCount(event.target.value)} placeholder="Contoh: 3" required /></label></div>}
            <label>Nama penerimaan / catatan<input value={name} onChange={(event) => setName(event.target.value)} placeholder={category === "Zakat" ? "Contoh: Fitrah Ramadan 1448 H" : "Contoh: Qurban warga RT 02"} /></label>
            <label>{category === "Qurban" ? "Hasil pengolahan menjadi kantong" : "Jumlah zakat dalam kantong"}<input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Jumlah kantong" required /></label>
            <p className="inventory-helper">{category === "Qurban" ? "Catat jumlah kambing/sapi yang diterima, lalu masukkan total kantong daging setelah proses penyembelihan." : "Catat zakat fitrah atau zakat mal dalam satuan kantong yang siap disalurkan."}</p>
            <button className="button button-dark" type="submit">Simpan penerimaan <span>＋</span></button>
          </form>
          <div className="stock-list">
            {activeStocks.length === 0 ? <p className="inventory-empty">Belum ada penerimaan {category.toLowerCase()}.</p> : activeStocks.map((item) => <article className="stock-row" key={item.id}>
              <div><span className={`stock-status${item.quantity <= 0 ? " is-empty" : ""}`}>{item.quantity <= 0 ? "Habis" : category}</span><h3>{item.name}</h3><p>{category === "Qurban" ? `${item.animalCount} ekor ${item.animalType || "hewan"} · ` : ""}Masuk {item.received} kantong · tersalur {item.distributed} kantong</p></div>
              <strong className="stock-quantity">{item.quantity} <small>kantong</small></strong>
              <button type="button" className="stock-remove" onClick={() => removeStock(item.id)} aria-label={`Hapus ${item.name}`}>×</button>
            </article>)}
          </div>
        </section>

        <section className="inventory-subcard">
          <div className="inventory-card-heading"><div><p className="eyebrow">DISTRIBUSI</p><h3>Catat penerima & tim</h3></div><span>{activeDistributions.length} penerima</span></div>
          <form className="inventory-form" id="penyaluran" onSubmit={recordDistribution}>
            <label>Pilih stok<select value={stockId} onChange={(event) => setStockId(event.target.value)} required><option value="">Pilih stok {category.toLowerCase()}</option>{activeStocks.filter((item) => item.quantity > 0).map((item) => <option key={item.id} value={item.id}>{item.name} · sisa {item.quantity} kantong</option>)}</select></label>
            <div className="inventory-inline-fields"><label>Jumlah kantong<input type="number" min="1" step="1" value={deliveryQuantity} onChange={(event) => setDeliveryQuantity(event.target.value)} placeholder="0" required /></label><label>Nama penerima<input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Nama lengkap" required /></label></div>
            <label>Alamat penerima<input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Dusun / RT / RW" required /></label>
            <label>Foto rumah (opsional)<input type="file" accept="image/*" onChange={(event) => void handlePhoto(event.target.files?.[0])} /></label>
            {photo && <div className="recipient-photo-preview"><img src={photo} alt="Pratinjau foto rumah penerima" /><button type="button" onClick={() => setPhoto("")}>Hapus foto</button></div>}
            <div className="inventory-inline-fields"><label>Kelompok tim<input value={team} onChange={(event) => setTeam(event.target.value)} placeholder="Contoh: Tim Utara" required /></label><label>Petugas pengantar<input value={deliverer} onChange={(event) => setDeliverer(event.target.value)} placeholder="Nama petugas" required /></label></div>
            <button className="button button-dark" type="submit" disabled={!activeStocks.some((item) => item.quantity > 0)}>Simpan penyaluran <span>→</span></button>
          </form>
          <div className="distribution-list" id="riwayat">
            <h3>Riwayat penerima</h3>
            {activeDistributions.length === 0 ? <p className="inventory-empty">Belum ada penerima tercatat untuk program ini.</p> : activeDistributions.slice(0, 12).map((item) => <article className="distribution-row distribution-recipient-row" key={item.id}>
              {item.photo ? <img src={item.photo} alt="" /> : <span className="recipient-initial">{item.recipient.slice(0, 1).toUpperCase()}</span>}
              <span className="distribution-date">{item.date}</span><div><b>{item.recipient}</b><small>{item.address} · {item.team} · diantar {item.deliverer}</small><small>{item.stockName}</small></div><strong>{item.quantity} kantong</strong>
            </article>)}
          </div>
        </section>
      </div>
    </div>
    <p className="inventory-feedback" role="status">{message || (loaded ? "Perubahan tersimpan di browser ini." : "Memuat data lokal...")}</p>
  </>;
}
