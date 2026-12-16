// The Check page: reads the message, runs the rules and shows the report.

const MAX_LOOKUPS = 3; // look up at most 3 domains for one message

const form = document.getElementById("check-form");
const messageBox = document.getElementById("message");
const errorText = document.getElementById("message-error");
const checkButton = document.getElementById("check-button");
const resultPanel = document.getElementById("result");

let lastCheck = null; // kept so the report can be shown again in the other language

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

  const outcome = scoreMessage(message, links, ages);
  // Remember the suspicious domain if there is one, or else the first link.
  const badReason = outcome.reasons.find((reason) => reason.domain);
  const firstDomain = links.length > 0 ? links[0].domain : null;
  const domain = badReason ? badReason.domain : firstDomain;
  return { message: message, domain: domain, ages: ages, ...outcome };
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

  document.getElementById("save-panel").hidden = true;
  resultPanel.hidden = false;
  resultPanel.focus(); // moves the page down to the report
  await showReport(resultPanel, lastCheck, true);
  showSavePanel();
});

document.addEventListener("language-changed", function () {
  if (lastCheck) showReport(resultPanel, lastCheck, false);
});

// ---------- Saving ----------

const saveButton = document.getElementById("save-button");
const saveNote = document.getElementById("save-note");
const saveLogin = document.getElementById("save-login");
const saveMessage = document.getElementById("save-message");

async function showSavePanel() {
  const user = await getUser();
  saveButton.hidden = !user;
  saveNote.hidden = !user;
  saveLogin.hidden = Boolean(user);
  saveMessage.hidden = true;
  document.getElementById("save-panel").hidden = false;
}

// Nothing is saved until the user presses this button.
saveButton.addEventListener("click", async function () {
  saveButton.disabled = true;
  const { error } = await db.from("checks").insert({
    message: lastCheck.message,
    domain: lastCheck.domain,
    score: lastCheck.score,
    result: lastCheck.result,
    reasons: lastCheck.reasons
  });
  saveButton.disabled = false;
  saveButton.hidden = !error;
  saveNote.hidden = !error;
  showMessage(saveMessage, error ? "error_general" : "save_done");
});

// Keep the message in this tab while the user logs in, then put it back.
saveLogin.addEventListener("click", function () {
  sessionStorage.setItem("draft", lastCheck.message);
});

const draft = sessionStorage.getItem("draft");
if (draft) {
  messageBox.value = draft;
  sessionStorage.removeItem("draft");
}
