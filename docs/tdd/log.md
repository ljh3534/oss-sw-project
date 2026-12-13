# TDD 로그 (Red → Green → Refactor)

각 기능은 테스트 커밋(Red) → 구현 커밋(Green) 순서로 남겼고, 아래는 각 시점의 `vitest` 실제 출력 요약이다.

| 기능 | Red | Green |
|---|---|---|
| 환경 변수·대상 사용자 기반 Feature Flag | 실패 (구현 모듈 없음) | Tests  5 passed (5) |
| A/B variant 일관 할당 | 실패 (구현 모듈 없음) | Tests  2 passed (2) |
| 실험 이벤트 추적·집계 | 실패 (구현 모듈 없음) | Tests  3 passed (3) |
| 견적 텍스트 복사 | 실패 (구현 모듈 없음) | Tests  1 passed (1) |
| Canary 단계·자동 롤백 | 실패 (구현 모듈 없음) | Tests  3 passed (3) |
