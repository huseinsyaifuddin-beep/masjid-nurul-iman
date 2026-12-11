import type { Asnaf } from "./asnaf";
export type AidProgram = "zakat" | "qurban";
export type Team = { id: string; name: string; area: string; active: boolean };
export type Courier = { id: string; name: string; phone: string; team_id: string; active: boolean };
export type Recipient = { id: string; program: AidProgram; name: string; address: string; household_size: number; notes: string; house_photo_path: string; active: boolean; recipient_no?: string; asnaf?: Asnaf | null; planned_amount?: number | null; planned_bags?: number | null };
export type Receipt = { id: string; program: AidProgram; kind: string; label: string; donor: string; animal_count: number; prepared_bags: number; created_at: string };
export type Allocation = { id: string; receipt_id: string; team_id: string; courier_id: string; quantity: number; returned_quantity: number; closed: boolean; created_at: string; group_id?: string | null };
export type Delivery = { id: string; allocation_id: string; recipient_id: string; quantity: number; notes: string; created_at: string; group_id?: string | null };
export type AidData = { teams: Team[]; couriers: Courier[]; recipients: Recipient[]; receipts: Receipt[]; allocations: Allocation[]; deliveries: Delivery[] };
export const emptyAid: AidData = { teams: [], couriers: [], recipients: [], receipts: [], allocations: [], deliveries: [] };
export type AidSummary = { prepared: number; available: number; inTransit: number; delivered: number; recipients: number; cows: number; goats: number; cash?: { received:number;available:number;inTransit:number;delivered:number;recipients:number } };
export function recipientDeliveryProgress(recipient: Recipient, deliveries: Delivery[]) {
  const received = deliveries.filter(d => d.recipient_id === recipient.id).reduce((sum, d) => sum + d.quantity, 0);
  const target = recipient.planned_bags ?? null;
  return { received, target, complete: received > 0 && (target === null || received >= target), partial: received > 0 && target !== null && received < target };
}
export function allocationRemaining(data: AidData, allocation: Allocation) { return allocation.quantity - allocation.returned_quantity - data.deliveries.filter(d => d.allocation_id === allocation.id).reduce((sum, d) => sum + d.quantity, 0); }
export function receiptRemaining(data: AidData, receipt: Receipt) { return receipt.prepared_bags - data.allocations.filter(a => a.receipt_id === receipt.id).reduce((sum, a) => sum + a.quantity - a.returned_quantity, 0); }
export function qurbanAllocationGroups(data: AidData) {
  const receiptIds = new Set(data.receipts.filter(r => r.program === "qurban").map(r => r.id));
  const groups = new Map<string, { id: string; team_id: string; courier_id: string; quantity: number; remaining: number; returned: number; closed: boolean }>();
  for (const a of data.allocations.filter(a => receiptIds.has(a.receipt_id))) {
    const id = a.group_id || a.id;
    const group = groups.get(id) || { id, team_id: a.team_id, courier_id: a.courier_id, quantity: 0, remaining: 0, returned: 0, closed: true };
    group.quantity += a.quantity; group.remaining += allocationRemaining(data, a); group.returned += a.returned_quantity; group.closed &&= a.closed;
    groups.set(id, group);
  }
  return [...groups.values()];
}
export function qurbanDeliveryGroups(data: AidData) {
  const receipts = new Set(data.receipts.filter(r => r.program === "qurban").map(r => r.id));
  const allocations = new Map(data.allocations.filter(a => receipts.has(a.receipt_id)).map(a => [a.id, a]));
  const groups = new Map<string, Delivery>();
  for (const d of data.deliveries.filter(d => allocations.has(d.allocation_id))) {
    const key = `${d.group_id || d.id}:${d.recipient_id}`;
    const group = groups.get(key);
    if (group) group.quantity += d.quantity; else groups.set(key, { ...d });
  }
  return [...groups.values()];
}
export function summarizeAid(data: AidData, program: AidProgram): AidSummary {
  const receipts = data.receipts.filter(r => r.program === program), ids = new Set(receipts.map(r => r.id));
  const allocations = data.allocations.filter(a => ids.has(a.receipt_id)), allocationIds = new Set(allocations.map(a => a.id));
  const deliveries = data.deliveries.filter(d => allocationIds.has(d.allocation_id));
  const prepared = receipts.reduce((s, r) => s + r.prepared_bags, 0), assigned = allocations.reduce((s, a) => s + a.quantity - a.returned_quantity, 0), delivered = deliveries.reduce((s, d) => s + d.quantity, 0);
  return { prepared, available: prepared - assigned, inTransit: assigned - delivered, delivered, recipients: new Set(deliveries.map(d => d.recipient_id)).size, cows: receipts.filter(r => r.kind === "sapi").reduce((s, r) => s + r.animal_count, 0), goats: receipts.filter(r => r.kind === "kambing").reduce((s, r) => s + r.animal_count, 0) };
}
