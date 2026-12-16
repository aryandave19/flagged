// The five scoring rules. Needs scam-data.js and links.js.

// The points add up to exactly 100.
const POINTS = { brand: 35, otp: 30, new: 15, urgent: 10, short: 10 };
const HIGH_RISK_SCORE = 35;
const NEW_DOMAIN_DAYS = 30;

// ---------- Word rules ----------

// Makes different ways of typing the same word match each other.
function cleanText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/़/g, "")       // Hindi dot below a letter
    .replace(/ँ/g, "ं") // chandrabindu to anusvara
    .replace(/’/g, "'")
    .replace(/[^\S\n]+/g, " ");
}

// Builds a pattern for whole words, so "pin" does not match "shopping".
function wordPattern(words) {
  return "(?<![\\p{L}\\p{M}\\p{N}])(?:" + words.map(cleanText).join("|") + ")(?![\\p{L}\\p{M}\\p{N}])";
}

const secretPattern = new RegExp(wordPattern(SECRET_WORDS), "u");
const askingPattern = new RegExp(wordPattern(ASKING_WORDS), "u");
const urgentPattern = new RegExp(wordPattern(URGENT_WORDS), "u");

// "never share", "do not ever share" (up to 3 words between), or "share na karein".
const adviceBefore = new RegExp(wordPattern(NEGATIVE_WORDS) + " (?:[^\\s,]+ ){0,3}" + wordPattern(ASKING_WORDS), "u");
const adviceAfter = new RegExp(wordPattern(ASKING_WORDS) + " " + wordPattern(NEGATIVE_WORDS), "u");

function asksForSecret(text) {
  const sentences = text.replace(/pin ?code/g, "").split(/[.!?।\n]+/);
  return sentences.some(function (sentence) {
    const isAdvice = adviceBefore.test(sentence) || adviceAfter.test(sentence);
    return secretPattern.test(sentence) && askingPattern.test(sentence) && !isAdvice;
  });
}

// ---------- Link rules ----------

function isOfficial(domain) {
  return OFFICIAL_ENDINGS.some((ending) => domain.endsWith(ending)) ||
    BRANDS.some((brand) => brand.official.includes(domain));
}

// True if one added, missing or changed letter turns word a into word b.
function isOneLetterApart(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) {
    return false;
  }
  let i = 0;
  while (i < a.length && a[i] === b[i]) {
    i++;
  }
  return a.slice(i + 1) === b.slice(i + 1) || // changed letter
    a.slice(i + 1) === b.slice(i) ||          // extra letter in a
    a.slice(i) === b.slice(i + 1);            // extra letter in b
}

function looksLikeBrand(part, word) {
  if (part === word) {
    return true;
  }
  if (word.length < 5) {
    // Short names appear inside normal words, so they need a bait word beside them.
    return BAIT_WORDS.some((bait) => part === word + bait || part === bait + word);
  }
  return part.includes(word) || (word.length >= 7 && isOneLetterApart(part, word));
}

function imitatesBrand(link) {
  if (isOfficial(link.domain)) {
    return false;
  }
  // Undo number tricks such as amaz0n and paytm-1ogin.
  const host = link.host.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s");
  const labels = host.split(".").slice(0, -1);
  // Check "hdfc-bank" as "hdfc", "bank" and "hdfcbank".
  const parts = labels.flatMap((label) => [...label.split("-"), label.replace(/-/g, "")]);
  return BRANDS.some((brand) =>
    brand.words.some((word) => parts.some((part) => looksLikeBrand(part, word)))
  );
}

function isShortened(link) {
  return SHORTENERS.includes(link.domain);
}

// ---------- Score ----------

// ages holds each domain's age in days, for example { "evil.xyz": 4 }.
// A missing or null age means "unknown" and adds no points.
function scoreMessage(message, links, ages) {
  const words = cleanText(message.replace(LINK_PATTERN, " "));
  const reasons = [];

  function addReason(rule, domain) {
    reasons.push({ rule: rule, points: POINTS[rule], domain: domain || null });
  }

  const fakeLink = links.find(imitatesBrand);
  const newLink = links.find((link) => typeof ages[link.domain] === "number" && ages[link.domain] < NEW_DOMAIN_DAYS);
  const shortLink = links.find(isShortened);

  if (fakeLink) addReason("brand", fakeLink.domain);
  if (asksForSecret(words)) addReason("otp");
  if (newLink) addReason("new", newLink.domain);
  if (urgentPattern.test(words)) addReason("urgent");
  if (shortLink) addReason("short", shortLink.domain);

  const score = reasons.reduce((total, reason) => total + reason.points, 0);
  let result = "none";
  if (score >= HIGH_RISK_SCORE) {
    result = "high";
  } else if (score > 0) {
    result = "careful";
  }
  return { score: score, result: result, reasons: reasons };
}
