import { getSupabase } from "../cms/supabase";
import { periodError } from "./periods";
export const MAX_RUPIAH = 1_000_000_000_000;
export const rupiah = (value: number) => `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}`;
export function parseRupiah(value: string): number {
  if (!/^\d+$/.test(value)) throw new Error("Isi nominal rupiah bulat positif.");
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > MAX_RUPIAH) throw new Error("Nominal harus Rp 1 sampai Rp 1.000.000.000.000.");
  return amount;
}
export type CashReceipt = { id: string; period_id: string; label: string; donor: string; amount: number; created_at: string };
export type CashAllocation = { id: string; period_id: string; receipt_id: string; team_id: string; courier_id: string; amount: number; returned_amount: number; closed: boolean; created_at: string };
export type CashDelivery = { id: string; allocation_id: string; recipient_id: string; amount: number; request_id: string; notes: string; created_at: string };
export type CashData = { receipts: CashReceipt[]; allocations: CashAllocation[]; deliveries: CashDelivery[] };
export type CashSummary = { received: number; available: number; inTransit: number; delivered: number; recipients: number };
export const emptyCash: CashData = { receipts: [], allocations: [], deliveries: [] };
export function cashAllocationRemaining(data: CashData, a: CashAllocation) { return a.amount - a.returned_amount - data.deliveries.filter(d => d.allocation_id === a.id).reduce((n, d) => n + d.amount, 0); }
export function cashReceiptRemaining(data: CashData, r: CashReceipt) { return r.amount - data.allocations.filter(a => a.receipt_id === r.id).reduce((n, a) => n + a.amount - a.returned_amount, 0); }
export function summarizeCash(data: CashData): CashSummary {
  const received = data.receipts.reduce((n, r) => n + r.amount, 0), assigned = data.allocations.reduce((n, a) => n + a.amount - a.returned_amount, 0), delivered = data.deliveries.reduce((n, d) => n + d.amount, 0);
  return { received, available: received - assigned, inTransit: assigned - delivered, delivered, recipients: new Set(data.deliveries.map(d => d.recipient_id)).size };
}
export async function cashRpc(name: "receive" | "allocate" | "deliver" | "close_allocation", period: string, args: Record<string, unknown>) {
  const client = getSupabase(); if (!client) throw new Error("Hubungkan Supabase terlebih dahulu.");
  const result = await client.rpc(`aid_cash_${name}`, { p_period: period, ...args });
  if (result.error) throw Object.assign(new Error(periodError(result.error)), { code: result.error.code });
  return result.data;
}
export async function loadCash(period: string): Promise<CashData> {
  const client = getSupabase(); if (!client) throw new Error("Hubungkan Supabase terlebih dahulu.");
  const entries = await Promise.all((["receipts", "allocations", "deliveries"] as const).map(async key => {
    const rows: unknown[] = [];
    for (let start = 0; ; start += 500) {
      const result = await client.from(`aid_cash_${key}`).select("*").eq("period_id", period).order("created_at", { ascending: false }).order("id").range(start, start + 499);
      if (result.error) throw Object.assign(new Error(result.error.message), { code: result.error.code });
      rows.push(...(result.data || [])); if ((result.data?.length || 0) < 500) break;
    }
    return [key, rows];
  }));
  return Object.fromEntries(entries) as CashData;
}
