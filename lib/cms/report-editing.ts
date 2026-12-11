import { DEFAULT_CONTENT } from "./content-defaults";
import type { SiteDocument } from "./model";
import { patchVisual } from "./visual-editing";
import { emptyFridayReport, fridaySummary } from "./friday-reports";

export function createMonthlyReport(document: SiteDocument, period: string): SiteDocument {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error("Pilih bulan dan tahun laporan yang valid.");
  const reports = document.content?.reports || DEFAULT_CONTENT.reports;
  if (reports.some(report => report.period === period)) return document;
  const report = { ...structuredClone(DEFAULT_CONTENT.reports[0]), period, published: false };
  return patchVisual(document, [{ path: "content.reports", value: [...reports, report] }]);
}

export function createFridayReport(document: SiteDocument, period: string): SiteDocument {
  const reports = document.content?.fridayReports || [];
  if (reports.some(report => report.period === period)) return document;
  const report = emptyFridayReport(period);
  const [year, month] = period.split("-").map(Number), previous = new Date(Date.UTC(year, month - 2, 1));
  const previousKey = `${previous.getUTCFullYear()}-${String(previous.getUTCMonth() + 1).padStart(2,"0")}`;
  const previousReport = reports.find(item => item.period === previousKey);
  if (previousReport?.weeks.some(week => week.published)) report.openingBalance = fridaySummary(previousReport).closing;
  return patchVisual(document, [{ path: "content.fridayReports", value: [...reports, report] }]);
}
