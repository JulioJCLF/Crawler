import { describe, it, expect } from "vitest";
import { raffleDisplayStats } from "./raffleStats";

describe("raffleDisplayStats", () => {
  it("lê as contagens que a API devolve (paidCount, availableCount, reservedCount)", () => {
    const stats = raffleDisplayStats({
      totalQuotas: 100,
      stats: { totalQuotas: 100, paidCount: 1, reservedCount: 10, availableCount: 89, percentPaid: 1, totalRevenue: 25 },
    });
    expect(stats).toEqual({ available: 89, reserved: 10, paid: 1, percentPaid: 1, percentReserved: 10 });
  });

  it("sem estatísticas, considera todas as cotas livres", () => {
    expect(raffleDisplayStats({ totalQuotas: 1000 })).toEqual({
      available: 1000, reserved: 0, paid: 0, percentPaid: 0, percentReserved: 0,
    });
  });
});
