import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import personas from "../experiments/cycle-2/personas.json";
import { calculatePrice, type InfluencerInput } from "../src/calculator";

describe("사용자 시나리오 (LLM 페르소나 10인)", () => {
  it("모든 시나리오가 유효한 범위를 낸다", () => {
    const rows = personas.map((p) => {
      const r = calculatePrice(p.input as InfluencerInput);
      expect(r.minPrice).toBeGreaterThan(0);
      expect(r.maxPrice).toBeGreaterThan(r.minPrice);
      return `${p.id} ${p.who}: ${r.minPrice}~${r.maxPrice}`;
    });
    expect(rows).toHaveLength(10);
    if (process.env.PRINT) writeFileSync("/dev/stdout", rows.join("\n") + "\n");
  });
});
