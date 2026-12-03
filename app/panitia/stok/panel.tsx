"use client";

import { useEffect, useState, type FormEvent } from "react";

type Stock = {
  id: string;
  category: "Zakat" | "Qurban";
  name: string;
  quantity: number;
  distributed: number;
  unit: string;
};

type Distribution = {
  id: string;
  stockName: string;
  quantity: number;
  unit: string;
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

export default function InventoryPanel() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [chartMonths, setChartMonths] = useState<ChartMonth[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [category, setCategory] = useState<Stock["category"]>("Zakat");
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("paket");
  const [stockId, setStockId] = useState("");
  const [deliveryQuantity, setDeliveryQuantity] = useState("");
  const [team, setTeam] = useState("");
  const [deliverer, setDeliverer] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const currentDate = new Date();
      const months = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - (5 - index), 1);
        return {
          key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
          label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
        };
      });
      setChartMonths(months);
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as { stocks?: Stock[]; distributions?: Distribution[] };
          setStocks(Array.isArray(parsed.stocks) ? parsed.stocks : []);
          setDistributions(Array.isArray(parsed.distributions) ? parsed.distributions : []);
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ stocks, distributions }));
  }, [loaded, stocks, distributions]);

  function addStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(quantity);
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const item: Stock = { id: newId(), category, name: name.trim(), quantity: amount, distributed: 0, unit: unit.trim() || "unit" };
    setStocks((current) => [...current, item]);
    setStockId(item.id);
    setName("");
    setQuantity("");
    setMessage("Stok berhasil ditambahkan di perangkat ini.");
  }

  function recordDistribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(deliveryQuantity);
    const stock = stocks.find((item) => item.id === stockId);
    if (!stock || !Number.isFinite(amount) || amount <= 0 || amount > stock.quantity || !team.trim() || !deliverer.trim()) {
      setMessage("Periksa pilihan stok, jumlah, nama tim, dan petugas pengantar.");
      return;
    }
    const record: Distribution = {
      id: newId(),
      stockName: stock.name,
      quantity: amount,
      unit: stock.unit,
      team: team.trim(),
      deliverer: deliverer.trim(),
      date: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date()),
      dateISO: new Date().toISOString(),
    };
    setStocks((current) => current.map((item) => item.id === stock.id
      ? { ...item, quantity: item.quantity - amount, distributed: item.distributed + amount }
      : item));
    setDistributions((current) => [record, ...current]);
    setDeliveryQuantity("");
    setTeam("");
    setDeliverer("");
    setMessage("Penyaluran dicatat. Sisa stok telah diperbarui.");
  }

  function removeStock(id: string) {
    const stock = stocks.find((item) => item.id === id);
    if (!stock || stock.distributed > 0) {
      setMessage("Stok yang sudah disalurkan tidak dapat dihapus dari catatan.");
      return;
    }
    setStocks((current) => current.filter((item) => item.id !== id));
    setMessage("Item stok dihapus dari perangkat ini.");
  }

  const availableCount = stocks.filter((item) => item.quantity > 0).length;
  const emptyCount = stocks.filter((item) => item.quantity <= 0).length;
  const distributedCount = stocks.reduce((total, item) => total + item.distributed, 0);
  const monthlyDispatches = chartMonths.map((month) => ({
    ...month,
    count: distributions.filter((item) => item.dateISO?.startsWith(month.key)).length,
  }));
  const maxDispatches = Math.max(1, ...monthlyDispatches.map((item) => item.count));
  const zakatTypes = stocks.filter((item) => item.category === "Zakat").length;
  const qurbanTypes = stocks.filter((item) => item.category === "Qurban").length;

  return (
    <>
      <div className="inventory-stats">
        <article><span>Jenis stok tersedia</span><strong>{availableCount}</strong><i>●</i></article>
        <article><span>Stok habis</span><strong>{emptyCount}</strong><i>◌</i></article>
        <article><span>Total tersalurkan</span><strong>{distributedCount}</strong><i>↗</i></article>
      </div>
      <div className="inventory-analytics">
        <section className="inventory-chart-card">
          <div className="inventory-card-heading"><div><p className="eyebrow">AKTIVITAS</p><h2>Penyaluran per bulan</h2></div><span>6 bulan terakhir</span></div>
          <div className="inventory-chart-area"><div className="chart-axis"><span>{maxDispatches}</span><span>{Math.ceil(maxDispatches * .66)}</span><span>{Math.ceil(maxDispatches * .33)}</span><span>0</span></div><div className="inventory-bars">{monthlyDispatches.map((item) => <div className="inventory-bar-column" key={item.key}><span>{item.count || ""}</span><i style={{ height: `${item.count ? Math.max(16, (item.count / maxDispatches) * 100) : 9}%` }} /><small>{item.label}</small></div>)}</div></div>
          <p className="chart-footnote">Jumlah catatan penyaluran yang tersimpan pada perangkat ini.</p>
        </section>
        <section className="inventory-availability-card">
          <div className="inventory-card-heading"><div><p className="eyebrow">RINGKASAN STOK</p><h2>Ketersediaan</h2></div><span>hari ini</span></div>
          <div className="availability-line"><span className="availability-icon zakat-icon">Z</span><span><b>Program zakat</b><small>{zakatTypes} jenis stok tercatat</small></span><strong>{stocks.filter((item) => item.category === "Zakat" && item.quantity > 0).length} aktif</strong></div>
          <div className="availability-line"><span className="availability-icon qurban-icon">Q</span><span><b>Program qurban</b><small>{qurbanTypes} jenis stok tercatat</small></span><strong>{stocks.filter((item) => item.category === "Qurban" && item.quantity > 0).length} aktif</strong></div>
          <a href="#stok-form">Kelola persediaan <span>→</span></a>
        </section>
      </div>
      <div className="inventory-columns">
        <section className="inventory-card">
          <div className="inventory-card-heading"><div><p className="eyebrow">PERSEDIAAN</p><h2>Stok zakat & qurban</h2></div><span>{stocks.length} item</span></div>
          <form className="inventory-form inventory-add-form" id="stok-form" onSubmit={addStock}>
            <label>Jenis program<select value={category} onChange={(event) => setCategory(event.target.value as Stock["category"])}><option>Zakat</option><option>Qurban</option></select></label>
            <label>Nama stok<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Beras zakat fitrah" required /></label>
            <div className="inventory-inline-fields"><label>Jumlah awal<input type="number" min="1" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label><label>Satuan<input value={unit} onChange={(event) => setUnit(event.target.value)} placeholder="kg / paket / ekor" required /></label></div>
            <button className="button button-dark" type="submit">Tambah stok <span>＋</span></button>
          </form>
          <div className="stock-list">
            {stocks.length === 0 ? <p className="inventory-empty">Belum ada stok. Tambahkan item pertama untuk mulai mencatat.</p> : stocks.map((item) => (
              <article className="stock-row" key={item.id}>
                <div><span className={`stock-status${item.quantity <= 0 ? " is-empty" : ""}`}>{item.quantity <= 0 ? "Habis" : item.category}</span><h3>{item.name}</h3><p>Sudah tersalurkan {item.distributed} {item.unit}</p></div>
                <strong className="stock-quantity">{item.quantity} <small>{item.unit}</small></strong>
                <button type="button" className="stock-remove" onClick={() => removeStock(item.id)} aria-label={`Hapus ${item.name}`}>×</button>
              </article>
            ))}
          </div>
        </section>

        <section className="inventory-card">
          <div className="inventory-card-heading"><div><p className="eyebrow">PENYALURAN</p><h2>Catat pengantaran</h2></div><span>{distributions.length} catatan</span></div>
          <form className="inventory-form" id="penyaluran" onSubmit={recordDistribution}>
            <label>Pilih stok<select value={stockId} onChange={(event) => setStockId(event.target.value)} required><option value="">Pilih item tersedia</option>{stocks.filter((item) => item.quantity > 0).map((item) => <option key={item.id} value={item.id}>{item.name} · sisa {item.quantity} {item.unit}</option>)}</select></label>
            <div className="inventory-inline-fields"><label>Jumlah disalurkan<input type="number" min="0.01" step="any" value={deliveryQuantity} onChange={(event) => setDeliveryQuantity(event.target.value)} required /></label><label>Kelompok tim remaja masjid<input value={team} onChange={(event) => setTeam(event.target.value)} placeholder="Contoh: Tim Utara" required /></label></div>
            <label>Petugas pengantar<input value={deliverer} onChange={(event) => setDeliverer(event.target.value)} placeholder="Nama petugas" required /></label>
            <button className="button button-dark" type="submit" disabled={!stocks.some((item) => item.quantity > 0)}>Simpan penyaluran <span>→</span></button>
          </form>
          <div className="distribution-list" id="riwayat">
            <h3>Riwayat pengantaran</h3>
            {distributions.length === 0 ? <p className="inventory-empty">Belum ada catatan penyaluran.</p> : distributions.slice(0, 8).map((item) => (
              <article className="distribution-row" key={item.id}><span className="distribution-date">{item.date}</span><div><b>{item.stockName}</b><small>{item.team} · diantar {item.deliverer}</small></div><strong>{item.quantity} {item.unit}</strong></article>
            ))}
          </div>
        </section>
      </div>
      <p className="inventory-feedback" role="status">{message || (loaded ? "Perubahan tersimpan di browser ini." : "Memuat data lokal...")}</p>
    </>
  );
}
