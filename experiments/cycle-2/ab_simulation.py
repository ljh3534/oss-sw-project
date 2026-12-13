"""10명 LLM 페르소나의 14일 A/B '시뮬레이션'. 실제 트래픽이 아니다.

PATTERN = (주당 방문 횟수, A에서 계산까지 갈 확률, B에서 갈 확률, 계산 후 견적 복사 확률)
값은 feedback.md 의 행동 패턴을 보고 LLM이 정한 가정이며 근거 데이터는 없다.
할당은 앱과 같은 FNV-1a 해시(src/flags.ts, src/experiment.ts)를 쓴다.
"""
import csv, pathlib, random

PATTERN = {
    "P01": (2, .60, .75, .0), "P02": (4, .70, .75, .1), "P03": (5, .80, .80, .7),
    "P04": (4, .75, .80, .6), "P05": (3, .55, .65, .1), "P06": (2, .80, .80, .2),
    "P07": (1, .45, .65, .0), "P08": (2, .60, .70, .2), "P09": (3, .65, .65, .3),
    "P10": (2, .35, .55, .0),
}

def bucket(key):
    h = 0x811C9DC5
    for c in key:
        h = ((h ^ ord(c)) * 0x01000193) & 0xFFFFFFFF
    return h % 100

random.seed(42)
events = []
total = {v: {"users": set(), "visits": 0, "calculated": 0, "copied": 0} for v in "AB"}
for day in range(1, 15):
    for user, (per_week, pa, pb, copy) in PATTERN.items():
        if random.random() >= per_week / 7:
            continue
        v = "A" if bucket(f"cta-copy:{user}") < 50 else "B"
        t = total[v]
        t["users"].add(user)
        t["visits"] += 1
        events.append([day, user, v, "exposure"])
        if random.random() < (pa if v == "A" else pb):
            t["calculated"] += 1
            events.append([day, user, v, "calculated"])
            if random.random() < copy:
                t["copied"] += 1
                events.append([day, user, v, "quote_copied"])

with open(pathlib.Path(__file__).parent / "ab-simulated.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["sim_day", "persona", "variant", "event"])
    w.writerows(events)

for v, t in total.items():
    print(v, sorted(t["users"]), f"calc {t['calculated']}/{t['visits']}={t['calculated']/t['visits']:.1%}", f"copied {t['copied']}")
