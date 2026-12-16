// Finds which words and links in a message caused each warning sign,
// so the report can mark them. It never changes the score.
// Needs scam-data.js, links.js and score.js.

// Cleans the message like score.js does, but remembers where each cleaned
// letter came from, because cleaning can make the text shorter.
function cleanWithPositions(text) {
  let cleaned = "";
  const positions = [];
  for (let i = 0; i < text.length; i++) {
    for (const letter of cleanText(text[i])) {
      cleaned += letter;
      positions.push(i);
    }
  }
  return { cleaned: cleaned, positions: positions };
}

// Cuts the message into pieces: [{ text: "Enter your OTP", rules: ["otp"] }, ...].
// Pieces with no rules are ordinary text.
function splitByEvidence(message, ages) {
  // One list of rules for every letter of the message.
  const letterRules = Array.from({ length: message.length }, () => []);

  function mark(start, end, rule) {
    for (let i = start; i < end; i++) {
      if (!letterRules[i].includes(rule)) letterRules[i].push(rule);
    }
  }

  // 1. Links. Each one is also blanked out, so its letters are not read as words.
  const withoutLinks = message.replace(LINK_PATTERN, function (match, position) {
    const link = findLinks(match)[0];
    if (link) {
      const end = position + match.length;
      const age = ages[link.domain];
      if (imitatesBrand(link)) mark(position, end, "brand");
      if (typeof age === "number" && age < NEW_DOMAIN_DAYS) mark(position, end, "new");
      if (isShortened(link)) mark(position, end, "short");
    }
    return " ".repeat(match.length);
  });

  const { cleaned, positions } = cleanWithPositions(withoutLinks);

  // Marks part of the cleaned text at its place in the original message.
  function markCleaned(start, end, rule) {
    mark(positions[start], positions[end - 1] + 1, rule);
  }

  // 2. Urgent words.
  for (const match of cleaned.matchAll(new RegExp(urgentPattern.source, "gu"))) {
    markCleaned(match.index, match.index + match[0].length, "urgent");
  }

  // 3. Requests for a secret: from the first asking or secret word to the last.
  for (const sentence of cleaned.matchAll(/[^.!?।\n]+/g)) {
    if (!asksForSecret(sentence[0])) continue;
    const asking = askingPattern.exec(sentence[0]);
    const secret = secretPattern.exec(sentence[0]);
    const start = Math.min(asking.index, secret.index);
    const end = Math.max(asking.index + asking[0].length, secret.index + secret[0].length);
    markCleaned(sentence.index + start, sentence.index + end, "otp");
  }

  // Join neighbouring letters that have the same rules.
  const pieces = [];
  for (let i = 0; i < message.length; i++) {
    const last = pieces[pieces.length - 1];
    if (last && last.rules.join() === letterRules[i].join()) {
      last.text += message[i];
    } else {
      pieces.push({ text: message[i], rules: letterRules[i] });
    }
  }
  return pieces;
}
