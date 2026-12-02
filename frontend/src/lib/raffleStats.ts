import type { Raffle } from "@/types";

/** Contagens da rifa no formato das páginas públicas, a partir do RaffleStats devolvido pela API. */
export function raffleDisplayStats(raffle: Pick<Raffle, "stats" | "totalQuotas">) {
  const s = raffle.stats;
  const total = s?.totalQuotas || raffle.totalQuotas;
  const reserved = s?.reservedCount ?? 0;
  return {
    available: s?.availableCount ?? raffle.totalQuotas,
    reserved,
    paid: s?.paidCount ?? 0,
    percentPaid: s?.percentPaid ?? 0,
    percentReserved: total > 0 ? Math.round((reserved / total) * 100) : 0,
  };
}
