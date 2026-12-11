"use client";
import "./zakat-cash.css";
import { MAX_RUPIAH } from "../../lib/aid/cash";
export default function MoneyField({ label, value, onChange, disabled, hint }: { label: string; value: string; onChange: (value: string) => void; disabled?: boolean; hint?: string }) {
  return <label className="bo-field"><span>{label}</span><div className="aid-money-input"><span aria-hidden="true">Rp</span><input aria-label={label} type="text" inputMode="numeric" autoComplete="off" placeholder="0" disabled={disabled} value={value ? new Intl.NumberFormat("id-ID").format(Number(value)) : ""} onChange={event => {
    if (!/^[\d.]*$/.test(event.target.value)) return;
    const digits = event.target.value.replaceAll(".", "");
    if (!digits || (Number.isSafeInteger(Number(digits)) && Number(digits) <= MAX_RUPIAH)) onChange(digits ? String(Number(digits)) : "");
  }}/></div>{hint && <small>{hint}</small>}</label>;
}
