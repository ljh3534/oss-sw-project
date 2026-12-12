# 08. 기술 스택

| 제품 | 버전 | 최종 수정 | 관련 가설 |
|---|---|---|---|
| AdPrice | 0.5 | 2026-12-12 | 전체 |

선택 원칙: ① 2주 내 첫 사용자 도달 ② 분석 이벤트 심기 쉬움 ③ Feature Flag 가능 ④ 팀이 이미 아는 것 ⑤ 무료/종량제 시작

이 문서는 `PROPOSAL.md`의 계획이 아니라 **실제 저장소의 `package.json`과 `src/`를 기준**으로 쓴다. 제안서에 있던 React·Tailwind·html2canvas·jsPDF는 현재 의존성에 없다.

## 1. 아키텍처 개요

```mermaid
flowchart LR
  U[사용자 브라우저] --> FE[정적 SPA<br/>Vite + TypeScript]
  FE --> CALC[계산 모듈<br/>calculator.ts + coefficients.json]
  FE --> EXP[견적서 인쇄·복사<br/>CSS print]
  FE -. 이벤트 .-> PH[PostHog Cloud<br/>분석 + Feature Flag]
  FE -. 응답 링크 .-> TL[Tally 폼 → Google Sheets]
  GH[GitHub Actions<br/>테스트·배포·PRD 검증] --> PG[GitHub Pages]
  PG --> U
```

## 2. 계층별 스택

가격과 무료 한도는 **PostHog·Tally·GitHub Pages·GitHub Actions만 2026-12-12에 공식 화면으로 확인**했고 나머지(Google Workspace)는 미확인이다. 제출 전 각 공식 페이지에서 확인하고 날짜를 고쳐 쓴다.

| 계층 | 선택 | 선택 근거 (MVP 관점) | 검토한 대안 | 월 비용 (예상) | 리스크 / 전환 조건 |
|---|---|---|---|---|---|
| 프론트엔드 | Vite + TypeScript (프레임워크 없음, 현 코드) | 이미 구현·배포돼 있어 추가 학습 0. 입력 폼과 결과 카드 정도라 프레임워크가 필요 없음 (원칙 ①④) | React + Tailwind (제안서 계획 — 비교 화면·상태가 늘면 유리하나 MS0~MS1에는 재작성 비용만 듦), Next.js (SEO가 채널 가설이 아님) | $0 | 비교 화면(MS2)에서 상태 관리가 복잡해지면 React 도입 검토 |
| 계산 로직 | 순수 TS 함수 `calculator.ts` + 계수 `coefficients.json` | 계수 변경이 PR 하나로 끝나고 Vitest로 경계값을 검증 가능. 계수 공개가 신뢰 가설(H2)과 직결 | Google Sheets 공식 (비개발자가 조정 쉬우나 버전 관리·이벤트 약함), 서버 API (불필요) | $0 | 계수가 사용자별로 달라지면 DB로 이전 |
| 백엔드 / API | 사용 안 함 | 계산이 클라이언트에서 끝나고 MVP에 저장 기능이 없음 (원칙 ①⑤) | FastAPI + SQLite (제안서의 2학기 계획, BE 인력 필요), Supabase (인증·DB 필요 없음) | $0 | 계산 이력·공유 링크 저장이 In으로 올라올 때 도입 |
| 데이터 | 사용 안 함 (계수는 저장소 JSON, 실험 응답은 Google Sheets) | 저장할 사용자 데이터가 없고 인터뷰 응답은 시트로 충분 | SQLite·Postgres (쿼리할 데이터 없음), Airtable (시트와 차이 없음) | $0 (Google 개인 계정 무료 — 확인 필요: https://workspace.google.com/pricing, 2026-12-12 미확인) | 응답이 200건을 넘거나 코호트 SQL이 필요하면 PostHog로 통합 |
| 인증 | 사용 안 함 | 계정 없는 익명 사용이 활성화에 유리하고 PII를 수집하지 않음 (원칙 ① + 개인정보) | Supabase Auth, 소셜 로그인 (저장 기능이 없어 이점 없음) | $0 | 이력 저장·유료 기능이 In으로 올라올 때 도입 |
| 호스팅 / 배포 | GitHub Pages (Actions 배포, ADR-0004) | 이미 배포돼 있고 테스트를 통과한 빌드만 배포됨. 무료 | Vercel·Cloudflare Pages (PR Preview는 좋으나 이미 해결된 문제), Netlify | $0 (2026-12-12 https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits 에서 직접 확인: 사이트 1GB 이하, 월 대역폭 100GB 소프트 한도, 배포 10분 타임아웃, GitHub Free는 공개 저장소에서 사용 가능) | 서버 함수가 필요해지면 Cloudflare Pages Functions 등으로 이전. 공식 문서상 상거래·SaaS 제공이 주목적인 사이트는 Pages 사용 대상이 아니므로, 유료 기능(Value Capture)을 붙이는 시점에 호스팅 재검토. 저장소가 비공개로 바뀌면 GitHub Free에서는 Pages 사용 불가 |
| 분석 · 실험 | PostHog Cloud (이벤트 + 코호트 + Feature Flag) | M2~M5 이벤트와 7일 코호트, 계수 A/B(Feature Flag)를 한 도구에서 처리 (원칙 ②③) | GA4 (제품 내 이벤트·Feature Flag 부적합), Plausible (코호트 약함), 자체 이벤트 로그 (개발 비용) | $0 (무료 플랜은 카드 없이 사용, 2026-12-12 https://posthog.com/pricing 화면에서 직접 확인. 단 월 이벤트 무료 한도 숫자는 확인한 화면에 없어 미확인) | 카드를 등록하지 않으면 무료 한도에서 사용이 멈춤(과금 없음). 한도에 닿으면 이벤트 샘플링 또는 자체 호스팅 검토. 무료 플랜은 프로젝트 1개·데이터 보관 1년 |
| 설문·인터뷰 수집 | Tally 폼 + Google Sheets | 코드 없이 0.5일에 적정성 응답을 수집 (원칙 ①) | Google Forms (동일 기능, 분기 로직 약함), 앱 내 위젯만 (MS0에는 개발 비용) | $0 (무료 플랜: 폼·응답 무제한이고 Google Sheets 연동 포함, 2026-12-12 https://tally.so/pricing 화면에서 직접 확인. 단 "fair usage guidelines 안에서"라는 조건의 세부 기준은 미확인) | fair usage 기준을 넘으면 제한될 수 있음. 응답 100건 이상이면 앱 내 위젯 이벤트로 일원화 |
| 내보내기 | 브라우저 인쇄 CSS `@media print` + 복사 버튼 | 가장 싼 방법으로 "들고 나가는가"(H3)만 검증. 구축 2일 | html2canvas + jsPDF (제안서 계획 — 한글 폰트 임베딩과 긴 표 분할 비용), 서버 PDF 생성 | $0 | M3 ≥ 30%이고 "파일로 받고 싶다"가 3건 이상이면 파일 생성 도입 |
| 테스트 | Vitest (`tests/calculator.test.ts`) | 계산이 틀리면 신뢰 가설이 바로 깨지므로 경계값 테스트 유지 | Jest (설정 더 무거움) | $0 | 컴포넌트 테스트가 필요하면 Testing Library 추가 |
| CI/CD | GitHub Actions (`ci.yml`, `validate-prd.yml`, `metrics.yml`) | 이미 사용 중. PR마다 테스트와 PRD 검증 실행 | CircleCI 등 외부 CI (연동 비용만 증가) | $0 (2026-12-12 https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions 에서 직접 확인: 공개 저장소의 표준 GitHub 호스팅 러너는 무료이고 포함 사용량을 차감하지 않음) | 저장소가 비공개가 되면 GitHub Free는 월 12달러 상당 포함 사용량(표준 Linux 2코어 분당 0.006달러, 약 2,000분)을 쓰고 결제 수단이 없으면 초과 시 실행이 막힘. 아티팩트 저장소는 500MB, 캐시는 저장소당 10GB |

### ADR-1: 백엔드·DB·인증 없이 정적 사이트로 시작
- 상황: 1인, 주 15시간, 계산은 입력만으로 끝나고 MVP의 모든 가설(H2·H3)은 서버 없이 측정 가능
- 결정: 서버 계층 3개(백엔드·데이터·인증)를 "사용 안 함"으로 두고, 응답 수집은 Tally, 행동 측정은 PostHog에 위임
- 결과: BE 인력과 운영 부담이 0. 계산 이력·공유 링크는 MS2~MS3까지 구현하지 않는다.
- 되돌릴 조건: "이전 계산을 다시 보고 싶다"가 사용자의 30% 이상이거나 H5 공유 링크가 서버 저장을 요구할 때

### ADR-2: 프레임워크 없이 현 코드 유지
- 상황: 제안서는 React + Tailwind를 계획했으나 실제 코드는 Vite + 바닐라 TypeScript
- 결정: MS0~MS1에서는 재작성하지 않는다. 문서와 코드가 어긋난 사실을 이 문서에 기록한다.
- 결과: 재작성 비용 0. 상태 관리가 필요한 MS2(비교 화면)에서 재평가한다.
- 되돌릴 조건: 비교 화면 구현에 4일을 넘기거나 컴포넌트 재사용이 3곳 이상일 때

## 3. 분석 · 실험 · Feature Flag

- 이벤트 수집: PostHog — `04-requirements.md` §3 이벤트 표 기준 (익명 ID, `person_profiles` 식별 전용 설정)
- Feature Flag: PostHog Feature Flag — 계수 세트 A/B(예: 현재 계수 vs 보정 계수)를 노출 비율 50%로 비교할 때 사용. MS0~MS1에서는 사용하지 않는다.
- 일일 지표 수집: GitHub Actions `.github/workflows/metrics.yml`은 현재 PR 리드타임 수집용이다. 제품 지표(M2~M5) 수집은 MS1부터 같은 방식으로 추가한다.
- 코호트: 첫 `quote_calculated` 주차 기준 D7 리텐션

## 4. 지금 하지 않을 것

| 하지 않을 것 | 다시 검토할 조건 |
|---|---|
| 백엔드·DB (계산 이력 저장) | "이전 계산을 다시 보고 싶다"가 사용자의 30% 이상이거나 H5 검증이 서버 저장을 요구할 때 |
| 회원가입·로그인 | 저장·유료 기능이 In으로 올라올 때 |
| SNS API 자동 수집 | 수동 입력 이탈이 이탈 원인 1위로 확인될 때. API 약관·심사 기간을 먼저 확인 |
| 머신러닝 기반 단가 예측 | 실제 거래·견적 사례 100건 이상 확보 + 규칙 기반 오차가 목표 미달일 때 |
| 네이티브 앱 | 웹에서 D7 재방문율(M4) 15% 이상이 확인된 후 |
| 유료 결제 | 수익 가설을 세우는 마일스톤에서. 그 전에는 M6 지불 의향 설문으로 대체 |
