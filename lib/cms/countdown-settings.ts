// datetime-local values are always interpreted in WIB, independent of the device timezone.
export function parseCountdownTarget(value: unknown): string {
  if (value === "") return "";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error("Tanggal countdown harus berisi tanggal dan jam WIB.");
  const [year, month, day, hour, minute] = value.split(/[-T:]/).map(Number);
  if (year < 2000 || year > 2200 || month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate() || hour > 23 || minute > 59) throw new Error("Tanggal atau jam countdown tidak valid.");
  return value;
}
export function countdownTargetMs(value: string): number | null {
  try { if (!parseCountdownTarget(value)) return null; return Date.parse(value + ":00+07:00"); } catch { return null; }
}
export function formatCountdownClock(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map(part => String(part).padStart(2, "0")).join(":");
}
export function eventCountdown(target: number, now: number) {
  const remaining = Math.max(0, Math.ceil((target - now) / 1000));
  return { days: Math.floor(remaining / 86400), clock: formatCountdownClock(remaining % 86400), finished: target <= now };
}
