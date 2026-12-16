// The Home page: a sample report that uses the real scoring rules.

const samplePanel = document.getElementById("sample-report");

function showSample(animate) {
  const message = t("sample_message");
  const links = findLinks(message);
  const ages = { [links[0].domain]: null }; // no lookup is made for the sample
  showReport(samplePanel, { message: message, ages: ages, ...scoreMessage(message, links, ages) }, animate);
}

document.getElementById("replay-button").addEventListener("click", () => showSample(true));

// The Check page puts a saved draft in its message box.
document.getElementById("example-link").addEventListener("click", function () {
  sessionStorage.setItem("draft", t("sample_message"));
});

document.addEventListener("language-changed", () => showSample(false));
showSample(false);

// Play the check once, when the report first scrolls into view.
const observer = new IntersectionObserver(function (entries) {
  if (entries[0].isIntersecting) {
    observer.disconnect();
    showSample(true);
  }
}, { threshold: 0.35 });
observer.observe(samplePanel);
