// The Reported Scams page: the public list, and a report form for logged-in users.

const reportForm = document.getElementById("report-form");
const reportMessage = document.getElementById("report-message");
const listMessage = document.getElementById("list-message");
const searchField = document.getElementById("search");
const typeFilter = document.getElementById("type-filter");

let publicReports = [];

function showReports() {
  const search = searchField.value.trim().toLowerCase();
  const type = typeFilter.value; // empty means every type
  const matches = publicReports.filter((report) =>
    report.domain.includes(search) && (type === "" || report.scam_type === type)
  );

  fillTable(document.getElementById("public-reports"), matches.map((report) => [
    report.domain,
    t("type_" + report.scam_type),
    formatDate(report.reported_on)
  ]));
  document.getElementById("public-table").hidden = matches.length === 0;
  document.getElementById("filters").hidden = publicReports.length === 0;

  const count = document.getElementById("reports-count");
  count.hidden = publicReports.length === 0;
  count.textContent = matches.length === 0
    ? t("no_match")
    : t("reports_count").replace("{shown}", matches.length).replace("{total}", publicReports.length);
}

async function loadReports() {
  // This database function returns only the domain, scam type and date.
  const { data, error } = await db.rpc("get_public_reports");
  if (error) {
    showMessage(listMessage, "error_general");
    return;
  }
  publicReports = data;
  showReports();
  if (data.length === 0) {
    showMessage(listMessage, "no_public_reports");
  } else {
    listMessage.hidden = true;
  }
}

// Accepts a full link or only a domain. Returns the domain, or null.
function readDomain(text) {
  if (text === "" || /\s/.test(text)) return null;
  const address = /^https?:\/\//i.test(text) ? text : "https://" + text;
  const links = findLinks(address);
  return links.length === 1 && /^[a-z0-9.-]+$/.test(links[0].domain) ? links[0].domain : null;
}

reportForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  reportMessage.hidden = true;
  const linkField = reportForm.elements["report-link"];
  const typeField = reportForm.elements["report-type"];
  const domain = readDomain(linkField.value.trim());
  const linkOk = checkField(linkField, domain !== null);
  const typeOk = checkField(typeField, typeField.value !== "");
  if (!linkOk || !typeOk) return;

  if (isOfficial(domain)) {
    showMessage(reportMessage, "error_official");
    return;
  }

  const button = reportForm.querySelector("button");
  button.disabled = true;
  // Only the domain is saved, never the full link.
  const { error } = await db.from("reports").insert({ domain: domain, scam_type: typeField.value });
  button.disabled = false;

  if (error) {
    const alreadyReported = error.code === "23505"; // the database's "duplicate" code
    showMessage(reportMessage, alreadyReported ? "error_reported" : "error_general");
    return;
  }
  reportForm.reset();
  showMessage(reportMessage, "report_sent");
});

getUser().then(function (user) {
  reportForm.hidden = !user;
  document.getElementById("report-login").hidden = Boolean(user);
});

searchField.addEventListener("input", showReports);
typeFilter.addEventListener("input", showReports);
document.addEventListener("language-changed", showReports);
loadReports();
