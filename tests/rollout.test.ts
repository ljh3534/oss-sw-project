import { describe, expect, it } from "vitest";
import { STAGES, nextStage, runRollout } from "../src/rollout";

describe("Canary 롤아웃", () => {
  it("1 → 10 → 50 → 100% 순서로 올린다", () => {
    expect([0, ...STAGES].map((s) => nextStage(s, true))).toEqual([1, 10, 50, 100, 100]);
  });
  it("헬스체크 실패면 0%로 롤백", () => expect(nextStage(50, false)).toBe(0));
  it("중간 실패 시 거기서 멈춘다", async () => {
    expect(await runRollout(async (p) => p < 50)).toEqual([1, 10, 50, 0]);
    expect(await runRollout(async () => true)).toEqual([1, 10, 50, 100]);
  });
});
