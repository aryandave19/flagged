// Each test: message, expected rules, and (optional) made-up domain ages.
const TESTS = [
  ["Dear customer, your SBI account will be blocked today. Enter your OTP at https://sbi-kyc.xyz/login", "brand otp urgent"],
  ["Never share your OTP with anyone.", ""],
  ["Please do not share your PIN or password with bank staff.", ""],
  ["Bank never asks you to share your OTP.", ""],
  ["OTP kisi ko mat batao", ""],
  ["अपना ओटीपी किसी को न बताएँ।", ""],
  ["Apna OTP jaldi batao", "otp urgent"],
  ["अपना ओटीपी तुरंत बताएँ", "otp urgent"],
  ["Please share the shopping list. Enter your PIN code for delivery.", ""],
  ["Win a prize: bit.ly/abc123", "short"],
  ["https://sbi.co.in@evil.xyz/login", ""],
  ["https://sbi.co.in.evil.xyz", "brand"],
  ["https://www.onlinesbi.sbi and https://sbi.bank.in", ""],
  ["https://www.amazon.in/deal", ""],
  ["amaz0n-offers.shop", "brand"],
  ["flipkrat.com flipkartt.com", "brand"],
  ["sbikyc.in", "brand"],
  ["HDFC-BANK.XYZ", "brand"],
  ["pineapple.com kodak.com canada.com busbiz.com", ""],
  ["Write to help@evil.xyz. See you at 5.30 tomorrow.", ""],
  ["See example.xyz", "new", { "example.xyz": 4 }],
  ["See example.xyz", "new", { "example.xyz": 29 }],
  ["See example.xyz", "", { "example.xyz": 30 }],
  ["See example.xyz", "", { "example.xyz": null }],
  ["Blocked! Send OTP: sbi-kyc.xyz or bit.ly/x", "brand otp new urgent short", { "sbi-kyc.xyz": 1 }],
  ["Hi, are we still meeting for lunch?", ""]
];

let passed = 0;

function showTest(name, isCorrect) {
  const item = document.createElement("li");
  item.textContent = (isCorrect ? "Pass: " : "FAIL: ") + name;
  document.getElementById("results").append(item);
  if (isCorrect) passed++;
}

for (const [message, expected, ages] of TESTS) {
  const outcome = scoreMessage(message, findLinks(message), ages || {});
  const found = outcome.reasons.map((reason) => reason.rule).join(" ");
  showTest(message + " → " + outcome.score + " [" + found + "]", found === expected);
}

const allPoints = Object.values(POINTS).reduce((total, points) => total + points, 0);
showTest("All points add up to 100", allPoints === 100);
showTest("The real site in sbi.co.in@evil.xyz is evil.xyz", findLinks("https://sbi.co.in@evil.xyz")[0].domain === "evil.xyz");

// Marked parts of a message, written as "rule:text".
const MARK_TESTS = [
  ["Account blocked. Enter your OTP at https://sbi-kyc.xyz/pin now", "urgent:blocked|otp:Enter your OTP|brand:https://sbi-kyc.xyz/pin"],
  ["अपना ओटीपी तुरंत बताएँ", "otp:ओटीपी |urgent,otp:तुरंत|otp: बताएँ"],
  ["Never share your OTP. See bit.ly/a", "short:bit.ly/a"],
  ["<b>Hello</b>", ""]
];

for (const [message, expected] of MARK_TESTS) {
  const pieces = splitByEvidence(message, {});
  const found = pieces.filter((piece) => piece.rules.length > 0)
    .map((piece) => piece.rules.join() + ":" + piece.text).join("|");
  const isComplete = pieces.map((piece) => piece.text).join("") === message;
  showTest("Marks in: " + message + " → [" + found + "]", found === expected && isComplete);
}

document.getElementById("summary").textContent = passed + " of " + (TESTS.length + MARK_TESTS.length + 2) + " tests passed";
