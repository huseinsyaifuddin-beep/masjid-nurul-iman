export type FridayExpense = { label: string; amount: number };
export type FridayWeek = { date: string; published: boolean; infaq: number; otherIncome: number; expenses: FridayExpense[]; note: string };
export type FridayCashReport = { period: string; openingBalance: number; weeks: FridayWeek[] };
export const MAX_FRIDAY_AMOUNT = 1_000_000_000_000;

export function fridayDates(period: string): string[] {
  if (!/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(period)) throw new Error("Pilih bulan dan tahun laporan yang valid (1900–2199).");
  const [year, month] = period.split("-").map(Number), dates: string[] = [];
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let day = 1; day <= last; day++) if (new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 5) dates.push(`${period}-${String(day).padStart(2, "0")}`);
  return dates;
}

export function emptyFridayReport(period: string): FridayCashReport {
  return { period, openingBalance: 0, weeks: fridayDates(period).map(date => ({ date, published: false, infaq: 0, otherIncome: 0, expenses: [], note: "" })) };
}

export function fridayLedger(report: FridayCashReport, includeDrafts = false) {
  let balance = report.openingBalance;
  return report.weeks.filter(week => includeDrafts || week.published).map(week => {
    const opening = balance, expenses = week.expenses.reduce((total, expense) => total + expense.amount, 0);
    balance += week.infaq + week.otherIncome - expenses;
    return { ...week, opening, expenseTotal: expenses, closing: balance };
  });
}

export function fridaySummary(report: FridayCashReport, includeDrafts = false) {
  const ledger = fridayLedger(report, includeDrafts);
  return { opening: report.openingBalance, infaq: ledger.reduce((sum, week) => sum + week.infaq, 0), otherIncome: ledger.reduce((sum, week) => sum + week.otherIncome, 0), expenses: ledger.reduce((sum, week) => sum + week.expenseTotal, 0), closing: ledger.at(-1)?.closing ?? report.openingBalance, count: ledger.length };
}

export function parseFridayReports(input: unknown): FridayCashReport[] {
  if (!Array.isArray(input) || input.length > 200) throw new Error("Maksimal 200 bulan laporan infak Jumat.");
  const object = (value: unknown): Record<string, unknown> => { if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Format laporan infak Jumat tidak valid."); return value as Record<string, unknown>; };
  const text = (value: unknown, max: number): string => { if (typeof value !== "string" || value.length > max) throw new Error("Keterangan laporan Jumat terlalu panjang atau tidak valid."); return value; };
  const amount = (value: unknown): number => { if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 || value > MAX_FRIDAY_AMOUNT) throw new Error("Nominal infak Jumat harus rupiah bulat, tidak minus, maksimal Rp 1.000.000.000.000."); return value; };
  const reports = input.map(value => {
    const source = object(value), period = text(source.period, 7), dates = fridayDates(period);
    if (!Array.isArray(source.weeks) || source.weeks.length !== dates.length) throw new Error("Jumlah pekan laporan harus sesuai jumlah Jumat pada bulan tersebut.");
    const report: FridayCashReport = { period, openingBalance: amount(source.openingBalance), weeks: source.weeks.map((item, index) => {
      const week = object(item);
      if (week.date !== dates[index]) throw new Error("Tanggal dan urutan laporan harus sesuai Jumat pada kalender bulan tersebut.");
      if (typeof week.published !== "boolean") throw new Error("Status tampil laporan Jumat tidak valid.");
      if (!Array.isArray(week.expenses) || week.expenses.length > 100) throw new Error("Maksimal 100 rincian pengeluaran per Jumat.");
      return { date: dates[index], published: week.published, infaq: amount(week.infaq), otherIncome: amount(week.otherIncome), note: text(week.note, 5000), expenses: week.expenses.map(item => {
        const expense = object(item), label = text(expense.label, 200), value = amount(expense.amount);
        if (value > 0 && !label.trim()) throw new Error("Isi keterangan setiap pengeluaran infak Jumat.");
        return { label, amount: value };
      }) };
    }) };
    if (fridayLedger(report, true).some(week => week.closing < 0)) throw new Error("Pengeluaran melebihi kas tersedia. Periksa saldo awal bulan dan pemasukan Jumat sebelumnya.");
    if (fridayLedger(report).some(week => week.closing < 0)) throw new Error("Saldo laporan yang ditampilkan tidak cukup. Tampilkan laporan Jumat sebelumnya yang menjadi sumber saldo, atau periksa pemasukan dan pengeluaran.");
    return report;
  });
  if (new Set(reports.map(report => report.period)).size !== reports.length) throw new Error("Laporan infak Jumat untuk bulan yang sama sudah ada.");
  return reports;
}

export function fridayMoney(value: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function fridayDateLabel(date: string): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T12:00:00+07:00`));
}
