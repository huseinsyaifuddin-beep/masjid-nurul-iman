import { Suspense } from "react";
import PrayerGuideDetailClient from "./guide-detail-client";

function GuidePosterFallback() {
  return (
    <main className="guide-detail-page">
      <div className="guide-detail-loading" role="status" aria-label="Memuat panduan">
        <span className="guide-detail-loading-seal" aria-hidden="true" />
        <span className="guide-detail-loading-line guide-detail-loading-short" />
        <span className="guide-detail-loading-title" />
        <span className="guide-detail-loading-copy" />
        <span className="guide-detail-loading-panel" />
      </div>
    </main>
  );
}

export default function PrayerGuideDetailPage() {
  return (
    <Suspense fallback={<GuidePosterFallback />}>
      <PrayerGuideDetailClient />
    </Suspense>
  );
}
