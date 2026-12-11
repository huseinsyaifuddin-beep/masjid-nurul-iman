const PRAYER_API = "https://api.aladhan.com/v1";
const LATITUDE = "-8.3398929";
const LONGITUDE = "113.6028503";
type ApiEntry = {
  date?: { gregorian?: { day?: string | number } };
  timings?: Record<string, string | undefined>;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = Number(searchParams.get("month"));
  const year = Number(searchParams.get("year"));

  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 2020 || year > 2100) {
    return Response.json({ error: "Bulan atau tahun tidak valid." }, { status: 400 });
  }

  const params = new URLSearchParams({
    latitude: LATITUDE,
    longitude: LONGITUDE,
    method: "20",
    school: "0",
    timezonestring: "Asia/Jakarta",
  });

  try {
    const response = await fetch(`${PRAYER_API}/calendar/${year}/${month}?${params}`, {
      next: { revalidate: 60 * 60 * 12 },
    });

    if (!response.ok) {
      return Response.json({ error: "Jadwal salat bulanan belum dapat dimuat." }, { status: 502 });
    }

    const result = await response.json();
    const entries: unknown = result?.data;
    if (!Array.isArray(entries) || entries.length === 0) {
      return Response.json({ error: "Jadwal salat untuk bulan ini belum tersedia." }, { status: 502 });
    }

    const rows = entries.map((entry: unknown) => {
      const data = entry as ApiEntry;
      const timings = data.timings ?? {};
      return {
        day: Number(data.date?.gregorian?.day),
        times: {
          Subuh: String(timings.Fajr ?? "").slice(0, 5),
        Imsak: String(timings.Imsak ?? "").slice(0, 5),
          Terbit: String(timings.Sunrise ?? "").slice(0, 5),
          Zuhur: String(timings.Dhuhr ?? "").slice(0, 5),
          Asar: String(timings.Asr ?? "").slice(0, 5),
          Magrib: String(timings.Maghrib ?? "").slice(0, 5),
          Isya: String(timings.Isha ?? "").slice(0, 5),
        },
      };
    }).filter((row) => Number.isInteger(row.day) && row.day > 0 && Object.values(row.times).every((time) => time.length === 5));

    return Response.json({ rows, location: "Dusun Tutul, Tegalsari, Ambulu, Jember", method: "Kemenag RI (metode 20)" });
  } catch {
    return Response.json({ error: "Koneksi jadwal salat sedang terganggu." }, { status: 502 });
  }
}
