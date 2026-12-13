import { formatKRW, type CalculationResult } from "./calculator";

export function buildQuoteText(r: CalculationResult): string {
  return [
    `[AdPrice 예상 단가] ${formatKRW(r.minPrice)} ~ ${formatKRW(r.maxPrice)}`,
    ...r.breakdown.map((s) => `- ${s.label}: × ${s.multiplier} → ${formatKRW(s.amount)}`),
    "※ 참고용 추정치이며 실제 거래 금액과 다를 수 있습니다.",
  ].join("\n");
}
