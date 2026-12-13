export interface FlagRule {
  enabled: boolean;
  /** 대상 사용자: enabled 와 무관하게 항상 켠다 */
  users?: string[];
  /** 0~100, 기본 100 */
  rollout?: number;
}

export const FLAGS = {
  copyQuote: { enabled: true },
  feedbackWidget: { enabled: true },
  rangeHint: { enabled: false, users: ["beta"] },
} satisfies Record<string, FlagRule>;

export type FlagName = keyof typeof FLAGS;

/** FNV-1a 해시를 0~99 버킷으로. 서버 없이도 사용자별 결과가 고정된다. */
export function hashToBucket(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % 100;
}

/** VITE_FLAG_COPY_QUOTE=on | off | 10% 로 기본값을 덮어쓴다. */
export function resolveRule(name: FlagName, env: Record<string, unknown>): FlagRule {
  const base: FlagRule = FLAGS[name];
  const raw = env[`VITE_FLAG_${name.replace(/[A-Z]/g, "_$&").toUpperCase()}`];
  if (raw === "on") return { ...base, enabled: true, rollout: 100 };
  if (raw === "off") return { ...base, enabled: false };
  const percent = typeof raw === "string" ? /^(\d{1,3})%$/.exec(raw) : null;
  return percent ? { ...base, enabled: true, rollout: Number(percent[1]) } : base;
}

export function isEnabled(name: string, rule: FlagRule, userId: string): boolean {
  if (rule.users?.includes(userId)) return true;
  return rule.enabled && hashToBucket(`${name}:${userId}`) < (rule.rollout ?? 100);
}
