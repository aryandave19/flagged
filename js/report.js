// Draws the assessment report: result, score bar, marked message and findings.
// Needs language.js, helpers.js, score.js and evidence.js.

const RULES = Object.keys(POINTS); // brand, otp, new, urgent, short
const STEP_TIME = 250;             // 5 rules take 1.25 seconds in total

let currentRun = 0; // goes up by one for each report, so an older one can stop

function wait(milliseconds) {
  const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return new Promise((done) => setTimeout(done, lessMotion ? 0 : milliseconds));
}

function describeAge(days) {
  if (days === null) return t("age_unknown");
  if (days < 730) return t("age_days").replace("{days}", days);
  return t("age_years").replace("{years}", Math.floor(days / 365));
}

// Counts a number up smoothly, so 35 becomes 65 in small steps.
function countUp(element, from, to) {
  const start = performance.now();
  const run = currentRun;
  function step(now) {
    if (run !== currentRun) return;
    const progress = Math.min(Math.max((now - start) / STEP_TIME, 0), 1);
    element.textContent = Math.round(from + (to - from) * progress);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// The status and explanation for one rule.
function getFinding(check, rule) {
  const reason = check.reasons.find((item) => item.rule === rule);
  const domains = Object.keys(check.ages);
  const ageText = domains.map((domain) => domain + ": " + describeAge(check.ages[domain])).join(". ");

  if (reason) {
    const domain = reason.domain && rule !== "new" ? reason.domain + ". " : "";
    const age = rule === "new" ? ageText + ". " : "";
    return {
      found: true,
      status: t("finding_found").replace("{points}", reason.points),
      text: domain + age + t("sign_" + rule + "_text")
    };
  }
  const ageIsUnknown = rule === "new" && domains.some((domain) => check.ages[domain] === null);
  return {
    found: false,
    status: t(ageIsUnknown ? "finding_unknown" : "finding_missing"),
    text: rule === "new" ? ageText : ""
  };
}

// check: { message, ages, score, result, reasons }
// animate: true examines the rules one by one, false shows the result at once.
async function showReport(panel, check, animate) {
  currentRun++;
  const thisRun = currentRun;

  // ---------- Build the report ----------
  const title = makeElement("h2", t("checking"));
  const advice = makeElement("p", "");
  const heading = makeElement("div", "");
  heading.setAttribute("aria-live", "polite"); // read out when the result is ready
  heading.append(title, advice);

  const number = makeElement("strong", "0");
  const scoreText = makeElement("p", "", "report-score");
  scoreText.append(number, " ", makeElement("span", t("out_of")));

  const bar = makeElement("div", "", "score-bar");
  bar.setAttribute("aria-hidden", "true"); // the findings say the same in words
  const findings = makeElement("ul", "", "findings");
  const message = makeElement("p", "", "report-message");
  const explanation = makeElement("p", "", "explanation");
  explanation.setAttribute("aria-live", "polite");

  const summary = makeElement("div", "", "report-summary");
  summary.append(heading, scoreText, bar);
  const left = document.createElement("div");
  left.append(makeElement("h3", t("report_message")), message, explanation);
  const right = document.createElement("div");
  right.append(makeElement("h3", t("report_findings")), findings);
  const details = makeElement("div", "", "report-details");
  details.append(left, right);

  panel.className = "report";
  panel.replaceChildren(summary, details);

  // Everything that belongs to a rule is kept here: bar section, finding, marks.
  const partsOfRule = {};

  // ---------- Pointing at a mark or finding ----------
  const foundAny = check.reasons.length > 0;
  const hint = t(foundAny ? "explain_hint" : "explain_none");

  function select(rules) {
    const isSelecting = rules.length > 0;
    panel.classList.toggle("selecting", isSelecting);
    for (const rule of RULES) {
      for (const part of partsOfRule[rule]) part.classList.remove("selected");
    }
    for (const rule of rules) {
      for (const part of partsOfRule[rule]) part.classList.add("selected");
    }
    explanation.textContent = isSelecting
      ? rules.map((rule) => t("sign_" + rule) + ". " + t("sign_" + rule + "_text")).join(" ")
      : hint;
  }

  function makeSelectable(element, rules) {
    element.tabIndex = 0;
    for (const name of ["mouseenter", "focus", "click"]) {
      element.addEventListener(name, () => select(rules));
    }
    for (const name of ["mouseleave", "blur"]) {
      element.addEventListener(name, () => select([]));
    }
  }

  // ---------- Fill it in ----------
  for (const rule of RULES) {
    const section = document.createElement("span");
    section.style.flexGrow = POINTS[rule]; // a 35 point rule is 35 parts wide
    bar.append(section);

    const item = document.createElement("li");
    item.append(makeElement("span", t("sign_" + rule)), makeElement("span", "", "finding-status"));
    const text = getFinding(check, rule).text;
    if (text) item.append(makeElement("p", text));
    if (animate) item.classList.add("waiting");
    findings.append(item);
    partsOfRule[rule] = [section, item];
  }

  for (const piece of splitByEvidence(check.message, check.ages)) {
    if (piece.rules.length === 0) {
      message.append(piece.text);
      continue;
    }
    const mark = makeElement("mark", piece.text);
    mark.setAttribute("role", "button");
    makeSelectable(mark, piece.rules);
    for (const rule of piece.rules) partsOfRule[rule].push(mark);
    message.append(mark);
  }
  explanation.textContent = hint;

  // ---------- Show the rules one by one ----------
  let total = 0;
  for (const rule of RULES) {
    const item = partsOfRule[rule][1];
    const status = item.querySelector(".finding-status");
    if (animate) {
      status.textContent = t("checking");
      await wait(STEP_TIME);
      if (thisRun !== currentRun) return; // a newer report has replaced this one
    }
    const finding = getFinding(check, rule);
    status.textContent = finding.status;
    item.classList.remove("waiting");
    if (finding.found) {
      for (const part of partsOfRule[rule]) part.classList.add("found");
      makeSelectable(item, [rule]);
      if (animate) {
        countUp(number, total, total + POINTS[rule]);
      } else {
        number.textContent = total + POINTS[rule];
      }
      total += POINTS[rule];
    }
  }
  panel.classList.add("report-" + check.result);
  title.textContent = t("result_" + check.result);
  advice.textContent = t("advice_" + check.result);
}
