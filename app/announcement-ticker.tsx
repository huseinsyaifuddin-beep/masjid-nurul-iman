"use client";

import { useEffect, useState } from "react";
import { useSite } from "./cms/provider";
import { DEFAULT_TICKER, formatTickerCountdown, tickerHasContent, tickerTargetTimestamp, type TickerSettings } from "../lib/cms/ticker";

export function TickerBanner({ settings }: { settings: TickerSettings }) {
  const [now, setNow] = useState<number | null>(null);
  const target = tickerTargetTimestamp(settings.countdown.targetWib);
  const countdownEnabled = settings.enabled && settings.countdown.enabled;
  useEffect(() => {
    if (!countdownEnabled || !Number.isFinite(target)) return;
    let active = true;
    const update = () => { if (active) { const time = Date.now(); setNow(time); if (time >= target) window.clearInterval(timer); } };
    const timer = window.setInterval(update, 1000);
    void Promise.resolve().then(update);
    return () => { active = false; window.clearInterval(timer); };
  }, [countdownEnabled, target]);
  if (!tickerHasContent(settings)) return null;
  const remaining = now === null || !Number.isFinite(target) ? null : Math.max(0, Math.floor((target - now) / 1000));
  const messages = settings.messages.filter(item => item.enabled && item.text.trim()).map(item => <span key={`message-${item.id}`}>{item.text}{item.source && <i> — {item.source}</i>}</span>);
  if (settings.countdown.enabled) messages.push(<span key="countdown">{remaining === 0 ? settings.countdown.reachedText : <>{settings.countdown.label}: <b className="ticker-countdown" aria-live="off">{remaining === null ? "-- hari --:--:--" : formatTickerCountdown(remaining)}</b></>}{settings.countdown.note && <i> {settings.countdown.note}</i>}</span>);
  return <div className="topline"><div className="topline-inner"><div className="ticker-window" aria-label="Teks berjalan Masjid Nurul Iman"><div className="ticker-track" style={{ animationDuration: `${settings.durationSeconds}s` }}><div className="ticker-group">{messages}</div><div className="ticker-group" aria-hidden="true">{messages}</div></div></div></div></div>;
}

export default function AnnouncementTicker() {
  const { home } = useSite();
  return <TickerBanner settings={home.ticker || DEFAULT_TICKER}/>;
}
