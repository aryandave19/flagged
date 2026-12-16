// The Dashboard: the user's name, saved checks and reports.
// The queries do not filter by user. Row Level Security only returns own rows.

const welcome = document.getElementById("welcome");
const checkList = document.getElementById("check-list");
const errorMessage = document.getElementById("dashboard-error");

let fullName = "";
let checks = [];
let reports = [];
let checksShown = 10; // long lists start short and grow with "Show 10 more"
let reportsShown = 10;

function makeCheckItem(check) {
  const item = makeElement("li", "", "saved-check");
  const reasons = check.reasons.map((reason) => "+" + reason.points + " " + t("sign_" + reason.rule));
  const deleteButton = makeElement("button", t("delete_button"));
  deleteButton.type = "button";
  deleteButton.addEventListener("click", () => deleteCheck(check.id));

  item.append(
    makeElement("h3", t("result_" + check.result) + " · " + t("score_label").replace("{score}", check.score)),
    makeElement("p", formatDate(check.created_at), "hint"),
    makeElement("p", check.message, "saved-message")
  );
  if (reasons.length > 0) {
    const list = document.createElement("ul");
    list.append(...reasons.map((reason) => makeElement("li", reason)));
    item.append(list);
  }
  item.append(deleteButton);
  return item;
}

// Counts each result and draws the counts as a bar and a list.
function showSummary() {
  const bar = document.getElementById("summary-bar");
  const list = document.getElementById("summary-list");
  bar.replaceChildren();
  list.replaceChildren();
  for (const result of ["high", "careful", "none"]) {
    const count = checks.filter((check) => check.result === result).length;
    const section = makeElement("span", "", "summary-" + result);
    section.style.flexGrow = count; // more checks make a wider section
    section.hidden = count === 0;
    bar.append(section);

    const group = makeElement("div", "", "summary-" + result);
    group.append(makeElement("dt", t("result_" + result)), makeElement("dd", count));
    list.append(group);
  }
  document.getElementById("summary").hidden = checks.length === 0;
}

function showDashboard() {
  showSummary();
  welcome.textContent = t("welcome").replace("{name}", () => fullName);

  checkList.replaceChildren(...checks.slice(0, checksShown).map(makeCheckItem));
  document.getElementById("more-checks").hidden = checks.length <= checksShown;
  document.getElementById("no-checks").hidden = checks.length > 0;

  fillTable(document.getElementById("my-reports"), reports.slice(0, reportsShown).map((report) => [
    report.domain,
    t("type_" + report.scam_type),
    t("status_" + report.status),
    formatDate(report.created_at)
  ]));
  document.getElementById("more-reports").hidden = reports.length <= reportsShown;
  document.getElementById("my-reports-table").hidden = reports.length === 0;
  document.getElementById("no-reports").hidden = reports.length > 0;
}

async function deleteCheck(id) {
  if (!confirm(t("delete_question"))) return;
  const { error } = await db.from("checks").delete().eq("id", id);
  if (error) {
    showMessage(errorMessage, "error_general");
    return;
  }
  checks = checks.filter((check) => check.id !== id);
  showDashboard();
}

document.getElementById("more-checks").addEventListener("click", function () {
  checksShown += 10;
  showDashboard();
});

document.getElementById("more-reports").addEventListener("click", function () {
  reportsShown += 10;
  showDashboard();
});

document.getElementById("logout-button").addEventListener("click", async function () {
  await db.auth.signOut({ scope: "local" });
  location.replace("login.html");
});

async function loadDashboard() {
  const user = await getUser();
  if (!user) {
    location.replace("login.html");
    return;
  }

  const [profileReply, checksReply, reportsReply] = await Promise.all([
    db.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    db.from("checks").select("*").order("created_at", { ascending: false }),
    db.from("reports").select("*").order("created_at", { ascending: false })
  ]);
  document.getElementById("dashboard").hidden = false;

  if (profileReply.error || checksReply.error || reportsReply.error) {
    showMessage(errorMessage, "error_general");
    return;
  }
  fullName = profileReply.data ? profileReply.data.full_name : "";
  checks = checksReply.data;
  reports = reportsReply.data;
  showDashboard();
  document.addEventListener("language-changed", showDashboard);
}

loadDashboard();
