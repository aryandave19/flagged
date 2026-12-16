// Small functions shared by several pages. Needs language.js.

// Makes an element with plain text inside. textContent never runs HTML.
function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

// Shows a translated message. Setting data-i18n lets it change language later.
function showMessage(element, key) {
  element.dataset.i18n = key;
  element.textContent = t(key);
  element.hidden = false;
}

// Shows or hides the error below a form field. Returns true if the field is fine.
function checkField(field, isValid) {
  document.getElementById(field.id + "-error").hidden = isValid;
  field.setAttribute("aria-invalid", !isValid);
  return isValid;
}

function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

function formatDate(date) {
  const locale = language === "hi" ? "hi-IN" : "en-IN";
  return new Date(date).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}

// Fills a <tbody>. rows is a list of rows, and each row is a list of texts.
function fillTable(body, rows) {
  body.replaceChildren(...rows.map(function (cells) {
    const row = document.createElement("tr");
    row.append(...cells.map((text) => makeElement("td", text)));
    return row;
  }));
}
