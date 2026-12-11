"use client";
import { visualIndexOf } from "../../lib/cms/visual-editing";
import { usePageCopy } from "../cms/page-copy";

import { useState } from "react";
import Image from "next/image";

import { events as defaultItems } from "../../lib/cms/agenda-data";
import { useContent } from "../cms/provider";
const weekdayNames = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function formatShortDate(day: number, month: Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(month.getFullYear(), month.getMonth(), day));
}

export default function AgendaCalendar() {
  const visualCopy=usePageCopy("/kegiatan");
  const events = useContent("agenda", defaultItems);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState("Semua kegiatan");
  const [monthOffset, setMonthOffset] = useState(0);
  const month = new Date(2026, 11 + monthOffset, 1);
  const monthName = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(month);
  const monthEvents = events.filter((event) => event.month === month.getMonth() + 1 && event.year === month.getFullYear());
  const eventByDay = new Map(monthEvents.map((event) => [event.day, event]));
  const activeEvent = monthEvents.find((event) => event.id === activeId) ?? null;
  const offset = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, index) => index + 1)];
  const filters = ["Semua kegiatan", "Kajian", "Pendidikan", "Sosial", "Remaja"];
  const visibleEvents = activeFilter === "Semua kegiatan" ? monthEvents : monthEvents.filter((event) => event.category.toLowerCase().includes(activeFilter.toLowerCase()));

  function changeMonth(amount: number) {
    setMonthOffset((current) => current + amount);
    setActiveId(null);
  }

  return (
    <div className="agenda-content">
      <section className="agenda-calendar-panel" aria-label={`Kalender agenda ${monthName}`}>
        <div className="agenda-calendar-title">
          <div>
            <span className="agenda-section-label" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_1"),kind:"text"}])}>{visualCopy["text_agenda_calendar_1"]}</span>
            <h2>{monthName}</h2>
          </div>
          <div className="agenda-calendar-actions">
            <div className="agenda-month-controls" aria-label="Pilih bulan agenda">
              <button type="button" aria-label="Bulan sebelumnya" onClick={() => changeMonth(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg></button>
              <button type="button" aria-label="Bulan berikutnya" onClick={() => changeMonth(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7" /></svg></button>
            </div>
          </div>
        </div>
        <div className="agenda-calendar-grid">
          {weekdayNames.map((day) => <span className="agenda-weekday" key={day}>{day}</span>)}
          {cells.map((day, index) => {
            if (day === null) return <span className="agenda-date-empty" key={`empty-${index}`} />;
            const event = eventByDay.get(day);
            const selected = event?.id === activeId;
            return (
              <button
                className={`agenda-date${event ? " has-event" : ""}${selected ? " is-selected" : ""}`}
                type="button"
                key={day}
                aria-label={event ? `${formatShortDate(day, month)}: ${event.title}` : formatShortDate(day, month)}
                aria-pressed={event ? selected : undefined}
                onPointerEnter={() => event && setActiveId(event.id)}
                onFocus={() => event && setActiveId(event.id)}
                onClick={() => event && setActiveId(event.id)}
              >
                <span>{day}</span>{event && <i aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="agenda-calendar-legend"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_2"),kind:"text"}])}><i />{visualCopy["text_agenda_calendar_2"]}</span><span className="agenda-legend-count" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_3"),kind:"text"}])}><b>{monthEvents.length}</b>{visualCopy["text_agenda_calendar_3"]}</span></div>
      </section>

      <div className="agenda-poster-column">
        <aside className={`agenda-poster-preview${activeEvent ? " is-visible" : ""}`} aria-live="polite" aria-label={activeEvent ? `Poster ${activeEvent.title}` : "Pratinjau poster agenda"} key={activeEvent?.id ?? "poster-placeholder"}>
          {activeEvent ? <Image className="agenda-poster-image" data-cms-image-target={`content.agenda.${events.indexOf(activeEvent)}.poster`} src={activeEvent.poster} alt={`Poster ${activeEvent.title}`} width={800} height={1000} unoptimized priority /> : <div className="agenda-poster-placeholder"><span>&#10022;</span><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_4"),kind:"text"},{path:("pageCopy./kegiatan"+".text_agenda_calendar_5"),kind:"text"}])}>{visualCopy["text_agenda_calendar_4"]}<br />{visualCopy["text_agenda_calendar_5"]}</strong></div>}
        </aside>
        <p className="agenda-poster-instruction" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_6"),kind:"text"}])}>{visualCopy["text_agenda_calendar_6"]}</p>
      </div>

      <section className="agenda-list-section" aria-labelledby="agenda-list-title">
        <div className="agenda-list-heading">
          <div><span className="agenda-section-label" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_7"),kind:"text"}])}>{visualCopy["text_agenda_calendar_7"]}</span><h2 id="agenda-list-title" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_agenda_calendar_8"),kind:"text"}])}>{visualCopy["text_agenda_calendar_8"]}</h2></div>
          <div className="agenda-filters" aria-label="Filter agenda">
            {filters.map((filter) => <button className={activeFilter === filter ? "is-active" : ""} type="button" key={filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
          </div>
        </div>
        <div className="agenda-event-list">
          {visibleEvents.map((event, index) => (
            <button className={`agenda-event-row event-${event.theme}`} type="button" key={event.id} onMouseEnter={() => setActiveId(event.id)} onFocus={() => setActiveId(event.id)} onClick={() => setActiveId(event.id)}>
              <span className="agenda-event-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="agenda-event-date"><strong>{String(event.day).padStart(2, "0")}</strong><small>{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(event.year, event.month - 1, 1)).replace(".", "").toUpperCase()}</small></span>
              <span className="agenda-event-detail"><strong data-cms-bindings={JSON.stringify([{path:(("content.agenda"+"."+visualIndexOf(events,event))+".title"),kind:"text"}])}>{event.title}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.agenda"+"."+visualIndexOf(events,event))+".category"),kind:"text"},{path:(("content.agenda"+"."+visualIndexOf(events,event))+".time"),kind:"text"}])}>{event.category} · {event.time}</small></span>
              <span className="agenda-event-location" data-cms-bindings={JSON.stringify([{path:(("content.agenda"+"."+visualIndexOf(events,event))+".location"),kind:"text"}])}>{event.location}</span>
              <span className="agenda-event-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
          {visibleEvents.length === 0 && <p className="agenda-empty">{monthEvents.length === 0 ? `Belum ada agenda untuk ${monthName}.` : "Belum ada agenda pada kategori ini bulan ini."}</p>}
        </div>
      </section>
    </div>
  );
}
