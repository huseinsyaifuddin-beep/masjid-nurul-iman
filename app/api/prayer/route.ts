const PRAYER_API = "https://api.aladhan.com/v1";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!date || !/^\d{2}-\d{2}-\d{4}$/.test(date)) {
    return Response.json({ error: "Tanggal tidak valid." }, { status: 400 });
  }

  const params = new URLSearchParams({
    address: "Dusun Tutul, Desa Tegalsari, Ambulu, Jember, Indonesia",
    method: "20",
    timezonestring: "Asia/Jakarta",
  });

  try {
    const response = await fetch(`${PRAYER_API}/timingsByAddress/${date}?${params}`, {
      next: { revalidate: 60 * 60 * 12 },
    });

    if (!response.ok) {
      return Response.json({ error: "Jadwal salat belum dapat dimuat." }, { status: 502 });
    }

    const result = await response.json();
    const timings = result?.data?.timings;
    if (!timings) {
      return Response.json({ error: "Jadwal salat belum tersedia." }, { status: 502 });
    }

    return Response.json({
      times: {
        Subuh: String(timings.Fajr).slice(0, 5),
        Zuhur: String(timings.Dhuhr).slice(0, 5),
        Asar: String(timings.Asr).slice(0, 5),
        Magrib: String(timings.Maghrib).slice(0, 5),
        Isya: String(timings.Isha).slice(0, 5),
      },
    });
  } catch {
    return Response.json({ error: "Koneksi jadwal salat sedang terganggu." }, { status: 502 });
  }
}
