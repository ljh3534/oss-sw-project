import { describe, expect, it } from "vitest";
import { FLAGS, hashToBucket, isEnabled, resolveRule } from "../src/flags";

describe("feature flags", () => {
  it("버킷은 0~99이고 같은 키는 항상 같다", () => {
    for (const k of ["a", "user-1", "한글"]) {
      expect(hashToBucket(k)).toBe(hashToBucket(k));
      expect(hashToBucket(k)).toBeGreaterThanOrEqual(0);
      expect(hashToBucket(k)).toBeLessThan(100);
    }
  });
  it("플래그가 3개 이상이다", () => expect(Object.keys(FLAGS).length).toBeGreaterThanOrEqual(3));
  it("환경 변수 on/off/N% 가 기본값을 덮어쓴다", () => {
    expect(resolveRule("rangeHint", { VITE_FLAG_RANGE_HINT: "on" })).toMatchObject({ enabled: true, rollout: 100 });
    expect(resolveRule("copyQuote", { VITE_FLAG_COPY_QUOTE: "off" }).enabled).toBe(false);
    expect(resolveRule("copyQuote", { VITE_FLAG_COPY_QUOTE: "10%" })).toMatchObject({ enabled: true, rollout: 10 });
    expect(resolveRule("copyQuote", { VITE_FLAG_COPY_QUOTE: "??" })).toEqual(FLAGS.copyQuote);
  });
  it("대상 사용자는 꺼져 있어도 켜진다", () => {
    expect(isEnabled("x", { enabled: false, users: ["beta"] }, "beta")).toBe(true);
    expect(isEnabled("x", { enabled: false, users: ["beta"] }, "other")).toBe(false);
    expect(isEnabled("x", { enabled: false }, "other")).toBe(false);
  });
  it("rollout 비율만큼만 켜진다", () => {
    const on = Array.from({ length: 2000 }, (_, i) => isEnabled("x", { enabled: true, rollout: 10 }, `u${i}`));
    expect(on.filter(Boolean).length).toBeGreaterThan(140);
    expect(on.filter(Boolean).length).toBeLessThan(260);
    expect(isEnabled("x", { enabled: true }, "u")).toBe(true);
  });
});
