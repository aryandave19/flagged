// Finds the links in a message. It only reads the text: no link is ever opened.

// Endings with two parts. In "sbi.co.in" the registered name is all three parts.
const TWO_PART_ENDINGS = [
  "co.in", "net.in", "org.in", "gov.in", "nic.in", "ac.in", "edu.in", "res.in", "firm.in", "gen.in", "ind.in", "bank.in", "fin.in",
  "co.uk", "org.uk", "com.au", "com.sg"
];

// Links without https:// are only recognised when they end in one of these.
const COMMON_ENDINGS = [
  "com", "in", "org", "net", "co", "info", "biz", "xyz", "top", "online", "site", "shop", "store", "live",
  "club", "click", "link", "icu", "vip", "app", "dev", "io", "me", "ly", "gl", "gd", "gy", "cc", "at", "to",
  "ink", "id", "asia", "cn", "ru", "tk", "ml", "ga", "cf", "gq", "uk", "us", "sbi", "support", "website",
  "space", "fun", "pw", "ws", "buzz", "loan", "win", "bid"
];

const endings = COMMON_ENDINGS.join("|") + "|" + COMMON_ENDINGS.join("|").toUpperCase();

// Part 1 matches links that start with http:// or https://.
// Part 2 matches bare links such as sbi-kyc.xyz/login, but not email addresses.
const LINK_PATTERN = new RegExp(
  "[hH][tT][tT][pP][sS]?://[^\\s<>\"']+" +
  "|(?<![@\\w.-])(?:[A-Za-z0-9-]+\\.)+(?:" + endings + ")(?![\\w@-]|\\.\\w)(?:[/:?#][^\\s<>\"']*)?",
  "g"
);

function isIpAddress(host) {
  return /^[\d.]+$/.test(host) || host.startsWith("[");
}

// "login.sbi.co.in.evil.xyz" becomes "evil.xyz", the part somebody registered.
function getMainDomain(host) {
  if (isIpAddress(host)) {
    return host;
  }
  const parts = host.split(".");
  const hasTwoPartEnding = TWO_PART_ENDINGS.includes(parts.slice(-2).join("."));
  return parts.slice(hasTwoPartEnding ? -3 : -2).join(".");
}

// Returns a list such as [{ host: "www.evil.xyz", domain: "evil.xyz" }].
function findLinks(text) {
  const links = [];
  for (const match of text.match(LINK_PATTERN) || []) {
    const address = /^https?:/i.test(match) ? match : "https://" + match;
    try {
      // URL only splits the address into parts. It does not visit it.
      const host = new URL(address).hostname.replace(/\.$/, "");
      const isNew = !links.some((link) => link.host === host);
      if (host.includes(".") && isNew) {
        links.push({ host: host, domain: getMainDomain(host) });
      }
    } catch (error) {
      // Not a real web address, so skip it.
    }
  }
  return links;
}
