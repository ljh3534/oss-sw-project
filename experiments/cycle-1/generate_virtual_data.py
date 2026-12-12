#!/usr/bin/env python3
"""
Cycle 1 가상 데이터 생성 스크립트 (E1 — H2 검증, 보조 H1)

!! 이 데이터는 실제 사람에게서 수집한 것이 아니다 — 가상 데이터다 !!

생성 근거 (모형 가정 — 실제 시장 사실이 아님):
  1. 참가자 8명(P1~P8)의 프로필(플랫폼·팔로워·좋아요·댓글·카테고리·콘텐츠 유형)을 직접 정했다.
     광고주 측 4명(P1~P4)은 "협업해 본 계정", 인플루언서·소속사 측 4명(P5~P8)은 "본인/담당 계정"을 넣는다.
  2. 계산기 결과(min/max/estimate)는 src/calculator.ts 와 src/coefficients.json 의 공식을 그대로 재현해 계산했다.
  3. 각 참가자가 "실제로 지불/수령해 본 금액"은 estimate 에 ratio 를 곱해 만들었다. ratio 는 아래 PROFILES 에 있는
     가정값이며, "릴스·스토리의 현금 단가는 낮고 협찬은 제품 제공이 많다 / 유튜브 영상·큰 계정은 공식보다 비싸다"는
     시나리오를 의도적으로 넣은 것이다. 근거 데이터가 아니라 이 연습을 위한 설정이다.
  4. 판정 규칙: ratio 가 [range.min, range.max] 안이면 '적정', 그보다 낮으면 '높음'(계산이 실제보다 높다),
     그보다 높으면 '낮음'. 결과적으로 적정 3 / 높음 3 / 낮음 2 → M2 = 3/8 = 37.5%.
  5. 사전 임계값(06 §3: 통과 ≥ 60%, 실패 < 40%)은 이 스크립트를 쓰기 전에 PRD v0.1에 이미 고정돼 있었다.
     (git 이력: docs/prd 초안 커밋 6bf7643 이 이 폴더의 첫 커밋보다 앞선다.)

실행: python3 experiments/cycle-1/generate_virtual_data.py  → participants.csv 생성
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
C = json.loads((ROOT / "src" / "coefficients.json").read_text(encoding="utf-8"))


def tier(followers):
    for t in reversed(C["followerTiers"]):
        if followers >= t["min"]:
            return t
    raise ValueError


def eng_mult(rate):
    for b in C["engagement"]:
        if b["below"] is None or rate < b["below"]:
            return b["multiplier"]


def calc(p):
    t = tier(p["followers"])
    rate = (p["likes"] + p["comments"]) / p["followers"] * 100
    amount = round(p["followers"] / 1000 * t["ratePer1000"])
    for m in (
        eng_mult(rate),
        C["category"][p["category"]]["multiplier"],
        C["contentType"][p["content"]]["multiplier"],
        C["platform"][p["platform"]]["multiplier"],
    ):
        amount = round(amount * m)
    return rate, amount, round(amount * C["range"]["min"]), round(amount * C["range"]["max"])


# side: A=광고주 측, B=인플루언서·소속사 측.  problem: 단가 기준 부재를 겪는 빈도(H1 보조 질문, M1)
# ratio: 가정 — 실제 지불/수령 금액 ÷ 계산기 estimate
PROFILES = [
    dict(id="P1", side="A", role="개인 카페 사장", platform="instagram", followers=30000, likes=1000, comments=100, category="food", content="feed", ratio=0.98, problem="자주"),
    dict(id="P2", side="A", role="뷰티 소상공인", platform="instagram", followers=80000, likes=1800, comments=200, category="beauty", content="reels", ratio=0.62, problem="매번"),
    dict(id="P3", side="A", role="대학 동아리 홍보 담당", platform="instagram", followers=12000, likes=190, comments=26, category="life", content="story", ratio=0.50, problem="가끔"),
    dict(id="P4", side="A", role="중소 브랜드 마케터", platform="instagram", followers=50000, likes=1300, comments=150, category="tech", content="feed", ratio=1.05, problem="자주"),
    dict(id="P5", side="B", role="뷰티 인플루언서", platform="instagram", followers=40000, likes=1850, comments=250, category="beauty", content="reels", ratio=0.70, problem="매번"),
    dict(id="P6", side="B", role="푸드 인플루언서", platform="instagram", followers=15000, likes=950, comments=130, category="food", content="feed", ratio=1.00, problem="자주"),
    dict(id="P7", side="B", role="테크 유튜버", platform="youtube", followers=120000, likes=3600, comments=600, category="tech", content="video", ratio=1.55, problem="매번"),
    dict(id="P8", side="B", role="라이프 계정 소속사 매니저", platform="instagram", followers=300000, likes=3000, comments=500, category="life", content="reels", ratio=1.40, problem="자주"),
]

rows = []
for p in PROFILES:
    rate, est, lo, hi = calc(p)
    actual = round(est * p["ratio"], -3)
    if lo <= actual <= hi:
        verdict = "적정"
    elif actual < lo:
        verdict = "높음"
    else:
        verdict = "낮음"
    rows.append(
        dict(
            participant=p["id"], side=p["side"], role=p["role"], platform=p["platform"], followers=p["followers"],
            engagement_pct=round(rate, 2), category=p["category"], content_type=p["content"],
            calc_min=lo, calc_max=hi, reported_actual_price=int(actual), actual_in_range="예" if lo <= actual <= hi else "아니오",
            verdict=verdict, problem_frequency=p["problem"], is_virtual="TRUE",
        )
    )

out = Path(__file__).with_name("participants.csv")
with out.open("w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)

n = len(rows)
ok = sum(r["verdict"] == "적정" for r in rows)
freq = sum(r["problem_frequency"] in ("자주", "매번") for r in rows)
print(f"M2 신뢰 판정률 = {ok}/{n} = {ok / n:.1%}  (적정 {ok}, 높음 {sum(r['verdict']=='높음' for r in rows)}, 낮음 {sum(r['verdict']=='낮음' for r in rows)})")
print(f"M1 문제 경험률 = {freq}/{n} = {freq / n:.1%}")
for r in rows:
    print(r["participant"], r["platform"], r["followers"], f'{r["engagement_pct"]}%', r["content_type"], f'{r["calc_min"]:,}~{r["calc_max"]:,}', f'실제 {r["reported_actual_price"]:,}', r["verdict"])
