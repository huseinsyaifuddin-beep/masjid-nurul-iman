"use client";
import "./zakat-cash.css";
export default function ZakatTypeSwitch({ value, onChange }: { value: "fitrah" | "mal"; onChange: (value: "fitrah" | "mal") => void }) {
  return <nav className="zakat-type-switch" aria-label="Jenis zakat"><button type="button" aria-pressed={value === "fitrah"} onClick={() => onChange("fitrah")}>Zakat fitrah <small>Kantong</small></button><button type="button" aria-pressed={value === "mal"} onClick={() => onChange("mal")}>Zakat mal <small>Rupiah</small></button></nav>;
}
