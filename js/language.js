// Switches the page between English and Hindi.
// Needs settings.js (readSetting, saveSetting) and translations.js.

let language = readSetting("language") === "hi" ? "hi" : "en";

// Returns the text for a key in the current language.
function t(key) {
  return translations[language][key];
}

function applyLanguage() {
  // Screen readers use this to choose the right voice.
  document.documentElement.lang = language;

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }

  // Some text is in attributes: image descriptions and button labels.
  for (const image of document.querySelectorAll("[data-i18n-alt]")) {
    image.alt = t(image.dataset.i18nAlt);
  }
  for (const element of document.querySelectorAll("[data-i18n-label]")) {
    element.setAttribute("aria-label", t(element.dataset.i18nLabel));
  }

  // The browser tab shows the page's main heading.
  document.title = document.querySelector("h1").textContent + " | Flagged";

  // The button names the other language, written in that language.
  const button = document.getElementById("language-button");
  button.textContent = language === "en" ? "हिन्दी" : "English";
  button.lang = language === "en" ? "hi" : "en";

  // Pages with text made by JavaScript listen for this and redraw it.
  document.dispatchEvent(new Event("language-changed"));
}

document.getElementById("language-button").addEventListener("click", function () {
  language = language === "en" ? "hi" : "en";
  saveSetting("language", language);
  applyLanguage();
});

applyLanguage();
