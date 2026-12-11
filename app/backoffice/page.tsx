import type { Metadata } from "next";
import Backoffice from "./workspace";
import "./backoffice.css";
export const metadata: Metadata = { title: "Backoffice | Masjid Nurul Iman", robots: { index: false, follow: false } };
export default function BackofficePage() { return <Backoffice />; }
