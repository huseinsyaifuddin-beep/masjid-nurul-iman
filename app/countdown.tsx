"use client";

import { useEffect, useState } from "react";

const prayerNames = ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"] as const;
type PrayerTimes = Record<(typeof prayerNames)[number], string>;

function jakartaDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("day")}-${get("month")}-${get("year")}`;
}

function jakartaSeconds(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return get("hour") * 3600 + get("minute") * 60 + get("second");
}

function formatCountdown(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export default function PrayerCountdown() {
  const [now, setNow] = useState<Date | null>(null);
  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [loadedDate, setLoadedDate] = useState("");

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dateKey = now ? jakartaDateKey(now) : "";
  useEffect(() => {
    if (!dateKey || loadedDate === dateKey) return;
    let cancelled = false;
    fetch(`/api/prayer?date=${dateKey}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Prayer schedule unavailable");
        return response.json() as Promise<{ times: PrayerTimes }>;
      })
      .then((data) => { if (!cancelled) { setTimes(data.times); setLoadedDate(dateKey); } })
      .catch(() => { if (!cancelled) setLoadedDate(dateKey); });
    return () => { cancelled = true; };
  }, [dateKey, loadedDate]);

  const secondsNow = now ? jakartaSeconds(now) : null;
  const upcoming = times && secondsNow !== null
    ? prayerNames.map((name) => {
        const [hour, minute] = times[name].split(":").map(Number);
        return { name, time: times[name], seconds: hour * 3600 + minute * 60 };
      }).find((prayer) => prayer.seconds > secondsNow) ?? {
        name: "Subuh" as const,
        time: times.Subuh,
        seconds: Number(times.Subuh.slice(0, 2)) * 3600 + Number(times.Subuh.slice(3, 5)) * 60,
      }
    : null;
  let remaining = 0;
  if (upcoming && secondsNow !== null) {
    remaining = upcoming.seconds > secondsNow ? upcoming.seconds - secondsNow : 86400 - secondsNow + upcoming.seconds;
  }

  return (
    <aside className="hero-note countdown-card" aria-label="Hitung mundur jadwal salat berikutnya">
      <span className="note-icon" aria-hidden="true">◷</span>
      <p className="note-kicker">SALAT BERIKUTNYA</p>
      <h2>{upcoming?.name ?? "Memuat jadwal"}</h2>
      <p className="countdown-time" aria-live="off">{upcoming ? formatCountdown(remaining) : "--:--:--"}</p>
      <p className="countdown-caption">{upcoming ? `menuju waktu ${upcoming.time} WIB` : "Ambulu, Jember · WIB (UTC+7)"}</p>
    </aside>
  );
}
