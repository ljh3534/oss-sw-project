"""14일 A/B 테스트 '시뮬레이션'. 실제 트래픽이 아니다.

가정: 하루 노출 40명(15~65), 전환 확률 A=0.55, B=0.62 (가정값이며 근거 데이터는 없다).
할당은 앱과 같은 FNV-1a 해시(src/flags.ts, src/experiment.ts)를 쓴다.
"""
import csv, math, pathlib, random

def bucket(key):
    h = 0x811C9DC5
    for c in key:
        h = ((h ^ ord(c)) * 0x01000193) & 0xFFFFFFFF
    return h % 100

random.seed(42)
rows, total = [], {"A": [0, 0], "B": [0, 0]}
for day in range(1, 15):
    d = {"A": [0, 0], "B": [0, 0]}
    for i in range(random.randint(15, 65)):
        v = "A" if bucket(f"cta-copy:sim-{day}-{i}") < 50 else "B"
        d[v][0] += 1
        d[v][1] += random.random() < (0.55 if v == "A" else 0.62)
    for v in "AB":
        rows.append([day, v, *d[v]])
        total[v][0] += d[v][0]
        total[v][1] += d[v][1]

here = pathlib.Path(__file__).parent
with open(here / "ab-simulated.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["sim_day", "variant", "exposed", "calculated"])
    w.writerows(rows)

(na, ca), (nb, cb) = total["A"], total["B"]
p = (ca + cb) / (na + nb)
z = (cb / nb - ca / na) / math.sqrt(p * (1 - p) * (1 / na + 1 / nb))
print(f"A {ca}/{na}={ca/na:.1%}  B {cb}/{nb}={cb/nb:.1%}  z={z:.2f}  p={math.erfc(abs(z)/math.sqrt(2)):.3f}")
