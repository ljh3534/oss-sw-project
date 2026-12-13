export const STAGES = [1, 10, 50, 100] as const;

export function nextStage(current: number, healthy: boolean): number {
  if (!healthy) return 0;
  return STAGES.find((stage) => stage > current) ?? 100;
}

/** 단계마다 헬스체크를 돌리고 적용된 비율의 이력을 돌려준다. 0은 롤백. */
export async function runRollout(check: (percent: number) => Promise<boolean>): Promise<number[]> {
  const history: number[] = [];
  let percent = nextStage(0, true);
  for (;;) {
    history.push(percent);
    if (!(await check(percent))) return [...history, 0];
    if (percent === 100) return history;
    percent = nextStage(percent, true);
  }
}
