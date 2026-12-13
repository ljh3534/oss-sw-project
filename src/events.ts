import type { Variant } from "./experiment";

export interface TrackedEvent {
  name: "exposure" | "calculated" | "quote_copied" | "feedback";
  variant: Variant;
  userId: string;
  value?: string;
  at: string;
}

type Store = Pick<Storage, "getItem" | "setItem">;
const KEY = "adprice.events";

export function readEvents(store: Store): TrackedEvent[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as TrackedEvent[]) : [];
  } catch {
    return [];
  }
}

export function track(store: Store, event: Omit<TrackedEvent, "at">, now = () => new Date().toISOString()): void {
  // ponytail: 서버가 없어 localStorage에 최근 500건만 둔다. 실사용자 집계가 필요해지면 PostHog 등으로 전송.
  const events = [...readEvents(store), { ...event, at: now() }].slice(-500);
  store.setItem(KEY, JSON.stringify(events));
}

export function summarize(events: TrackedEvent[]) {
  const of = (variant: Variant) => {
    const users = (name: TrackedEvent["name"]) =>
      new Set(events.filter((e) => e.variant === variant && e.name === name).map((e) => e.userId)).size;
    const exposed = users("exposure");
    const converted = users("calculated");
    return { users: exposed, converted, rate: exposed ? converted / exposed : 0 };
  };
  return { A: of("A"), B: of("B") };
}
