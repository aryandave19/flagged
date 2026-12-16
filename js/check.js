// The Check page: reads the message, runs the rules and shows the result.

const MAX_LOOKUPS = 3; // look up at most 3 domains for one message

const form = document.getElementById("check-form");
const messageBox = document.getElementById("message");
const errorText = document.getElementById("message-error");
const checkButton = document.getElementById("check-button");
const resultPanel = document.getElementById("result");

let lastCheck = null; // kept so the result can be shown again in the other language

async function runCheck(message) {
  const links = findLinks(message);

  // A shortener's own age says nothing about the hidden site, so skip those.
  const domains = [...new Set(links
    .filter((link) => !isShortened(link) && !isIpAddress(link.host))
    .map((link) => link.domain))];

  const ages = {};
  for (const domain of domains) {
    ages[domain] = null; // unknown until the lookup says otherwise
  }
  await Promise.all(domains.slice(0, MAX_LOOKUPS).map(async function (domain) {
    ages[domain] = await getDomainAge(domain);
  }));

  return { message: message, ages: ages, ...scoreMessage(message, links, ages) };
}

// Makes an element with plain text inside. textContent never runs HTML.
function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function describeAge(days) {
  if (days === null) return t("age_unknown");
  if (days < 730) return t("age_days").replace("{days}", days);
  return t("age_years").replace("{years}", Math.floor(days / 365));
}

function showResult() {
  const check = lastCheck;
  resultPanel.className = "result result-" + check.result;
  resultPanel.replaceChildren(
    makeElement("h2", t("result_" + check.result)),
    makeElement("p", t("score_label").replace("{score}", check.score), "score"),
    makeElement("p", t("advice_" + check.result))
  );

  if (check.reasons.length > 0) {
    const list = makeElement("ul", "", "reason-list");
    for (const reason of check.reasons) {
      const item = document.createElement("li");
      const domain = reason.domain ? ": " + reason.domain : "";
      item.append(
        makeElement("strong", "+" + reason.points + " "),
        makeElement("span", t("sign_" + reason.rule) + domain),
        makeElement("p", t("sign_" + reason.rule + "_text"))
      );
      list.append(item);
    }
    resultPanel.append(makeElement("h3", t("reasons_title")), list);
  }

  const domains = Object.keys(check.ages);
  if (domains.length > 0) {
    const list = document.createElement("ul");
    for (const domain of domains) {
      list.append(makeElement("li", domain + ": " + describeAge(check.ages[domain])));
    }
    resultPanel.append(makeElement("h3", t("age_title")), list);
  }
  resultPanel.hidden = false;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault(); // stay on this page
  const message = messageBox.value.trim();
  errorText.hidden = message !== "";
  messageBox.setAttribute("aria-invalid", message === "");
  if (message === "") {
    messageBox.focus();
    return;
  }

  checkButton.disabled = true;
  checkButton.textContent = t("checking");
  lastCheck = await runCheck(message);
  checkButton.disabled = false;
  checkButton.textContent = t("check_button");
  showResult();
  resultPanel.focus();
});

document.addEventListener("language-changed", function () {
  if (lastCheck) showResult();
});
