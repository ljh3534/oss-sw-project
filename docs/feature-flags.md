# Feature Flag · A/B · Canary

| 플래그 | 기본 | 환경 변수 |
|---|---|---|
| copyQuote | 켜짐 | `VITE_FLAG_COPY_QUOTE` |
| feedbackWidget | 켜짐 | `VITE_FLAG_FEEDBACK_WIDGET` |
| rangeHint | 꺼짐 (대상 사용자 `beta`: `?user=beta`) | `VITE_FLAG_RANGE_HINT` |

값은 `on` / `off` / `10%`. 빌드 시점에 적용된다.

- **A/B `cta-copy`**: A "계산하기" / B "내 단가 확인하기". `userId` 해시로 고정 할당.
- **이벤트**: `exposure`, `calculated`, `quote_copied`, `feedback` 을 `localStorage["adprice.events"]`에 기록한다. 서버 수집은 없다.
- **Canary**: `src/rollout.ts` 의 1→10→50→100% 단계와 헬스체크 실패 시 0% 롤백 (`tests/rollout.test.ts`로 검증, 실제 트래픽에 적용한 것은 아니다).
- 코드: `src/flags.ts`, `src/experiment.ts`, `src/events.ts`
