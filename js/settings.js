// Dark mode, font size and the mobile menu.
// This file loads in the <head>, before the page is drawn, so a saved
// dark theme appears straight away without a white flash.

const FONT_SIZES = [100, 112.5, 125, 150]; // percent of the normal size

// Some browsers block localStorage (private mode, for example).
// These two helpers keep the page working when that happens.
function readSetting(name) {
  try {
    return localStorage.getItem(name);
  } catch (error) {
    return null;
  }
}

function saveSetting(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch (error) {
    // The setting still works on this page. It just is not remembered.
  }
}

// ---------- Theme ----------

function getStartingTheme() {
  const saved = readSetting("theme");
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  // No choice saved yet, so follow the phone or computer's own setting.
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

let theme = getStartingTheme();

function applyTheme() {
  document.documentElement.dataset.theme = theme;
}

// ---------- Font size ----------

// fontStep is a position in the FONT_SIZES list.
let fontStep = Number(readSetting("fontStep"));
if (FONT_SIZES[fontStep] === undefined) {
  fontStep = 0;
}

function applyFontSize() {
  document.documentElement.style.fontSize = FONT_SIZES[fontStep] + "%";
}

applyTheme();
applyFontSize();

// ---------- Buttons ----------

// The buttons do not exist until the page has been read, so wait for that.
document.addEventListener("DOMContentLoaded", function () {
  const themeButton = document.getElementById("theme-button");
  const smallerButton = document.getElementById("font-smaller");
  const largerButton = document.getElementById("font-larger");
  const menuButton = document.getElementById("menu-button");
  const menu = document.getElementById("menu");

  function updateButtons() {
    // aria-pressed tells screen readers whether dark mode is on.
    themeButton.setAttribute("aria-pressed", theme === "dark");
    smallerButton.disabled = fontStep === 0;
    largerButton.disabled = fontStep === FONT_SIZES.length - 1;
  }

  themeButton.addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    saveSetting("theme", theme);
    applyTheme();
    updateButtons();
  });

  function changeFontSize(change) {
    fontStep = fontStep + change;
    saveSetting("fontStep", fontStep);
    applyFontSize();
    updateButtons();
  }

  smallerButton.addEventListener("click", function () {
    changeFontSize(-1);
  });

  largerButton.addEventListener("click", function () {
    changeFontSize(1);
  });

  menuButton.addEventListener("click", function () {
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", isOpen);
  });

  updateButtons();
});
