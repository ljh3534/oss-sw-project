import { describe, expect, it } from "vitest";
import { readEvents, summarize, track } from "../src/events";

function memory(initial?: string) {
  let value = initial ?? null;
  return { getItem: () => value, setItem: (_: string, v: string) => void (value = v) };
}

describe("이벤트 추적", () => {
  it("저장한 순서대로 읽는다", () => {
    const s = memory();
    track(s, { name: "exposure", variant: "A", userId: "u1" }, () => "t1");
    track(s, { name: "calculated", variant: "A", userId: "u1" });
    expect(readEvents(s)[0]).toEqual({ name: "exposure", variant: "A", userId: "u1", at: "t1" });
    expect(readEvents(s)).toHaveLength(2);
  });
  it("깨진 저장값은 빈 목록", () => {
    expect(readEvents(memory("{oops"))).toEqual([]);
    expect(readEvents(memory('{"a":1}'))).toEqual([]);
  });
  it("variant별 전환율은 사용자 단위로 센다", () => {
    const s = memory();
    for (const [name, userId] of [["exposure", "u1"], ["exposure", "u2"], ["calculated", "u1"], ["calculated", "u1"]] as const)
      track(s, { name, variant: "A", userId });
    expect(summarize(readEvents(s))).toEqual({
      A: { users: 2, converted: 1, rate: 0.5 },
      B: { users: 0, converted: 0, rate: 0 },
    });
  });
});
