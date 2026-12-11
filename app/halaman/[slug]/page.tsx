import { Suspense } from "react";
import CustomPage from "./published-page";
export default function Page() { return <Suspense fallback={<p>Memuat halaman…</p>}><CustomPage /></Suspense>; }
