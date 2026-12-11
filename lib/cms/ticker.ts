export type TickerMessage = { id: string; text: string; source: string; enabled: boolean };
export type TickerSettings = {
  enabled: boolean;
  durationSeconds: number;
  messages: TickerMessage[];
  countdown: { enabled: boolean; label: string; targetWib: string; note: string; reachedText: string };
};
export const DEFAULT_TICKER: TickerSettings = {
  enabled: true, durationSeconds: 38,
  messages: [
    { id: "hadith", text: "“Senyummu kepada saudaramu adalah sedekah.”", source: "HR. Tirmidzi no. 1956", enabled: true },
    { id: "quran", text: "“... dan berbuat baiklah. Sesungguhnya Allah menyukai orang-orang yang berbuat baik.”", source: "QS. Al-Baqarah: 195", enabled: true },
  ],
  countdown: { enabled: true, label: "Menuju Ramadan 1448 H", targetWib: "2027-02-08T00:00", note: "Perkiraan 8 Februari 2027 · menunggu rukyat", reachedText: "Ramadan 1448 H telah tiba" },
};
export function tickerTargetTimestamp(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return NaN;
  const [, y, m, d, h, min] = match.map(Number);
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate() || h > 23 || min > 59) return NaN;
  return Date.UTC(y, m - 1, d, h - 7, min);
}
export function formatTickerCountdown(seconds: number): string {
  const value = Math.max(0, Math.floor(seconds));
  const days = Math.floor(value / 86400);
  const clock = [Math.floor(value % 86400 / 3600), Math.floor(value % 3600 / 60), value % 60].map(n => String(n).padStart(2, "0")).join(":");
  return `${days} hari ${clock}`;
}
export function tickerHasContent(settings: TickerSettings) { return settings.enabled && (settings.messages.some(item => item.enabled && item.text.trim()) || settings.countdown.enabled); }

export function parseTicker(input: unknown): TickerSettings {
  if (input === undefined) return structuredClone(DEFAULT_TICKER);
  function object(value: unknown): Record<string, unknown> { if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Pengaturan teks berjalan tidak valid."); return value as Record<string, unknown>; }
  function text(value: unknown, max: number) { if (typeof value !== "string" || value.length > max) throw new Error(`Teks berjalan maksimal ${max} karakter.`); return value.trim(); }
  function bool(value: unknown) { if (typeof value !== "boolean") throw new Error("Pilihan tampil/sembunyi teks berjalan tidak valid."); return value; }
  const source = object(input), countdown = object(source.countdown === undefined ? DEFAULT_TICKER.countdown : source.countdown);
  const messages = source.messages === undefined ? DEFAULT_TICKER.messages : source.messages;
  if (!Array.isArray(messages) || messages.length > 20) throw new Error("Teks berjalan maksimal 20 pesan.");
  const duration = source.durationSeconds === undefined ? DEFAULT_TICKER.durationSeconds : source.durationSeconds;
  if (typeof duration !== "number" || !Number.isInteger(duration) || duration < 10 || duration > 180) throw new Error("Durasi teks berjalan harus 10–180 detik.");
  const settings: TickerSettings = {
    enabled: bool(source.enabled === undefined ? DEFAULT_TICKER.enabled : source.enabled), durationSeconds: duration,
    messages: messages.map(value => {
      const row = object(value), id = text(row.id, 100);
      if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("ID pesan teks berjalan tidak valid.");
      const message = { id, text: text(row.text, 1000), source: text(row.source, 300), enabled: bool(row.enabled) };
      if (message.enabled && !message.text) throw new Error("Isi pesan teks berjalan yang ditampilkan tidak boleh kosong.");
      return message;
    }),
    countdown: {
      enabled: bool(countdown.enabled === undefined ? DEFAULT_TICKER.countdown.enabled : countdown.enabled),
      label: text(countdown.label === undefined ? DEFAULT_TICKER.countdown.label : countdown.label, 160),
      targetWib: text(countdown.targetWib === undefined ? DEFAULT_TICKER.countdown.targetWib : countdown.targetWib, 16),
      note: text(countdown.note === undefined ? DEFAULT_TICKER.countdown.note : countdown.note, 300),
      reachedText: text(countdown.reachedText === undefined ? DEFAULT_TICKER.countdown.reachedText : countdown.reachedText, 200),
    },
  };
  if (new Set(settings.messages.map(item => item.id)).size !== settings.messages.length) throw new Error("ID pesan teks berjalan harus berbeda.");
  if (!Number.isFinite(tickerTargetTimestamp(settings.countdown.targetWib))) throw new Error("Tanggal tujuan countdown harus valid, antara 1900–2200, dalam WIB.");
  if (settings.countdown.enabled && (!settings.countdown.label || !settings.countdown.reachedText)) throw new Error("Isi judul countdown dan pesan setelah waktu tujuan tercapai.");
  if (settings.enabled && !tickerHasContent(settings)) throw new Error("Tampilkan minimal satu pesan atau countdown, atau sembunyikan teks berjalan.");
  return settings;
}
