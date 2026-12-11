"use client";
import { usePageCopy } from "./cms/page-copy";

import { useEffect, useState } from "react";
import Link from "next/link";

const prayerNames = ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"] as const;
const prayerIcons = ["☼", "☀", "◉", "◔", "☾"];
type PrayerTimes = Record<(typeof prayerNames)[number], string>;

function jakartaDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("day")}-${get("month")}-${get("year")}`;
}

function jakartaNow(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { seconds: get("hour") * 3600 + get("minute") * 60 + get("second"), clock: parts.filter((part) => ["hour", "minute", "second"].includes(part.type)).map((part) => part.value).join(":") };
}

export default function PrayerSchedule() {
  const copy=usePageCopy("/");
  const [now, setNow] = useState<Date | null>(null);
  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [loadedDate, setLoadedDate] = useState("");
  const [error, setError] = useState(false);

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
      .then((data) => { if (!cancelled) { setTimes(data.times); setError(false); setLoadedDate(dateKey); } })
      .catch(() => { if (!cancelled) { setError(true); setLoadedDate(dateKey); } });
    return () => { cancelled = true; };
  }, [dateKey, loadedDate]);

  const nowParts = now ? jakartaNow(now) : null;
  const nextPrayer = times && nowParts ? prayerNames.find((name) => {
    const [hour, minute] = times[name].split(":").map(Number);
    return hour * 3600 + minute * 60 > nowParts.seconds;
  }) ?? "Subuh" : null;
  const date = now ? new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now) : "Memuat tanggal";

  return (
    <div className="prayer-card">
      <div className="prayer-heading">
        <div className="prayer-title"><span className="prayer-mark">◷</span><div><h2 data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_prayer_1\",\"kind\":\"text\"}]"}>{copy["text_home_prayer_1"]}</h2><p data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_prayer_2\",\"kind\":\"text\"}]"}>{copy["text_home_prayer_2"]}</p></div></div>
        <div className="prayer-meta"><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_prayer_3\",\"kind\":\"text\"}]"}>{copy["text_home_prayer_3"]}</span><span className="meta-divider" /><span data-cms-bindings={"[{\"path\":\"pageCopy./.text_home_prayer_4\",\"kind\":\"text\"}]"}><time>{nowParts ? `${nowParts.clock} WIB` : "--:--:-- WIB"}</time><span className="prayer-date-separator">{copy["text_home_prayer_4"]}</span>{date}</span></div>
      </div>
      <div className="prayer-times">
        {prayerNames.map((name, index) => (
          <div className={`prayer-time${nextPrayer === name ? " is-active" : ""}`} key={name}>
            <span className="prayer-glyph">{prayerIcons[index]}</span><span className="prayer-name">{name}</span><strong>{times ? times[name].replace(":", ".") : "--.--"}</strong>
          </div>
        ))}
        <Link className="all-times" href={copy["href_home_prayer_5"]} data-cms-bindings={"[{\"path\":\"pageCopy./.href_home_prayer_5\",\"kind\":\"href\"},{\"path\":\"pageCopy./.text_home_prayer_6\",\"kind\":\"text\"}]"}>{copy["text_home_prayer_6"]}<span>↗</span></Link>
      </div>
      <p className={`prayer-footnote${error ? " is-error" : ""}`} data-cms-bindings={JSON.stringify([{path:"pageCopy./.text_home_prayer_footnote",kind:"text"}])}>{error ? "Jadwal belum tersedia. Periksa koneksi internet." : copy["text_home_prayer_footnote"]}</p>
    </div>
  );
}
