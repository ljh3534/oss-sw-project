import { describe, expect, it } from "vitest";
import { assignVariant } from "../src/experiment";

describe("A/B 할당", () => {
  it("같은 사용자는 항상 같은 variant", () => {
    for (let i = 0; i < 50; i++) expect(assignVariant("cta", `u${i}`)).toBe(assignVariant("cta", `u${i}`));
  });
  it("대략 절반씩 나뉜다", () => {
    const a = Array.from({ length: 2000 }, (_, i) => assignVariant("cta", `u${i}`)).filter((v) => v === "A").length;
    expect(a).toBeGreaterThan(900);
    expect(a).toBeLessThan(1100);
  });
});
