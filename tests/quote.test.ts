import { describe, expect, it } from "vitest";
import { calculatePrice } from "../src/calculator";
import { buildQuoteText } from "../src/quote";

describe("견적 텍스트", () => {
  it("범위·근거·참고용 안내를 담는다", () => {
    const r = calculatePrice({ platform: "instagram", followerCount: 50_000, engagementRate: 3, category: "beauty", contentType: "reels" });
    const text = buildQuoteText(r);
    expect(text).toContain(`${r.minPrice.toLocaleString("ko-KR")}원 ~ ${r.maxPrice.toLocaleString("ko-KR")}원`);
    for (const step of r.breakdown) expect(text).toContain(step.label);
    expect(text).toContain("참고용 추정치");
  });
});
