import "./style.css";
import coefficients from "./coefficients.json";
import { ValidationError, calculatePrice, formatKRW, parseOptionalNumber, type CalculationResult, type InfluencerInput } from "./calculator";
import { track, type TrackedEvent } from "./events";
import { assignVariant } from "./experiment";
import { isEnabled, resolveRule, type FlagName } from "./flags";
import { buildQuoteText } from "./quote";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function fillSelect(id: string, options: Record<string, { label: string }>) {
  const select = $<HTMLSelectElement>(id);
  for (const [value, { label }] of Object.entries(options)) {
    select.add(new Option(label, value));
  }
}

fillSelect("platform", coefficients.platform);
fillSelect("category", coefficients.category);
fillSelect("contentType", coefficients.contentType);
$("build-info").textContent = `${import.meta.env.VITE_BUILD_SHA ?? "local"} · 계수 ${coefficients.version}`;

// ?user=beta 로 대상 사용자를 지정할 수 있다. 없으면 브라우저별 익명 ID.
const userId =
  new URLSearchParams(location.search).get("user") ?? localStorage.getItem("adprice.user") ?? crypto.randomUUID();
localStorage.setItem("adprice.user", userId);
const variant = assignVariant("cta-copy", userId);
const log = (name: TrackedEvent["name"], value?: string) => track(localStorage, { name, variant, userId, value });
const flag = (name: FlagName) => isEnabled(name, resolveRule(name, import.meta.env), userId);

$("submit").textContent = variant === "A" ? "계산하기" : "내 단가 확인하기";
log("exposure");
$("range-hint").hidden = !flag("rangeHint");
$("copy-quote").hidden = !flag("copyQuote");
$("feedback").hidden = !flag("feedbackWidget");

let last: CalculationResult | undefined;
$("copy-quote").addEventListener("click", async () => {
  if (!last) return;
  await navigator.clipboard.writeText(buildQuoteText(last));
  log("quote_copied");
  $("copy-quote").textContent = "복사됨";
});
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-feedback]")) {
  button.addEventListener("click", () => {
    log("feedback", button.dataset.feedback);
    $("feedback-done").textContent = "기록했습니다";
  });
}

$<HTMLFormElement>("calc-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget as HTMLFormElement);
  const input: InfluencerInput = {
    platform: data.get("platform") as InfluencerInput["platform"],
    followerCount: parseOptionalNumber(data.get("followerCount")) ?? Number.NaN,
    avgLikes: parseOptionalNumber(data.get("avgLikes")),
    avgComments: parseOptionalNumber(data.get("avgComments")),
    category: data.get("category") as InfluencerInput["category"],
    contentType: data.get("contentType") as InfluencerInput["contentType"],
  };

  const error = $("error");
  const result = $("result");
  try {
    const r = calculatePrice(input);
    error.hidden = true;
    $("min").textContent = formatKRW(r.minPrice);
    $("max").textContent = formatKRW(r.maxPrice);
    $("breakdown").replaceChildren(
      ...r.breakdown.map((step) => {
        const tr = document.createElement("tr");
        for (const text of [step.label, `× ${step.multiplier}`, formatKRW(step.amount)]) {
          const td = document.createElement("td");
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      }),
    );
    result.hidden = false;
    last = r;
    log("calculated");
  } catch (e) {
    if (!(e instanceof ValidationError)) throw e;
    error.textContent = e.message;
    error.hidden = false;
    result.hidden = true;
  }
});
