// The lists that the scoring rules use. To improve Flagged, add to these lists.

// Words for something nobody should ask you for.
const SECRET_WORDS = [
  "otp", "pin", "mpin", "password", "passcode", "cvv",
  "ओटीपी", "पिन", "पासवर्ड", "सीवीवी"
];

// Words that ask you to hand something over: English, Hinglish, Hindi.
const ASKING_WORDS = [
  "share", "send", "enter", "tell", "give", "provide", "submit", "forward", "reply with", "type",
  "batao", "bataye", "bataiye", "batayein", "batayen", "bhejo", "bheje", "bhejein", "bhejiye", "dalo", "dalein",
  "बताएं", "बताइए", "बताओ", "भेजें", "भेजो", "भेजिए", "साझा करें", "शेयर करें", "दर्ज करें", "डालें"
];

// "Never share your OTP" is good advice, so these words cancel an asking word.
const NEGATIVE_WORDS = ["never", "not", "don't", "dont", "na", "mat", "nahi", "न", "ना", "मत", "नहीं"];

const URGENT_WORDS = [
  "urgent", "urgently", "immediately", "act now", "last warning", "final notice", "final warning",
  "within 24 hours", "within 12 hours", "within 2 hours", "expires today", "expire today",
  "blocked", "suspended", "deactivated", "disconnected", "legal action", "arrest", "arrested",
  "turant", "jaldi", "band ho jayega", "band ho jaega", "block ho jayega",
  "तुरंत", "जल्दी", "बंद हो जाएगा", "बंद कर दिया जाएगा", "ब्लॉक", "गिरफ्तार", "कानूनी कार्रवाई"
];

const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "v.gd", "ow.ly", "cutt.ly", "rb.gy",
  "shorturl.at", "tiny.cc", "t.ly", "rebrand.ly", "bl.ink", "s.id", "buff.ly", "shorturl.asia"
];

// Only approved organisations can register names with these endings.
const OFFICIAL_ENDINGS = [".bank.in", ".gov.in", ".nic.in", ".sbi"];

// words: how the brand appears in a web address. official: its real domains.
const BRANDS = [
  { words: ["sbi", "onlinesbi", "statebankofindia"], official: ["sbi.co.in", "onlinesbi.com", "sbicard.com", "sbilife.co.in", "sbimf.com", "sbigeneral.in"] },
  { words: ["hdfc", "hdfcbank"], official: ["hdfcbank.com", "hdfcbank.net", "hdfc.com", "hdfclife.com", "hdfcfund.com", "hdfcergo.com", "hdfcsec.com"] },
  { words: ["icici", "icicibank"], official: ["icicibank.com", "icicidirect.com", "iciciprulife.com", "icicilombard.com", "icicipruamc.com"] },
  { words: ["axisbank"], official: ["axisbank.com", "axisbank.co.in"] },
  { words: ["kotak"], official: ["kotak.com", "kotakbank.com", "kotaksecurities.com", "kotakmf.com"] },
  { words: ["pnb", "netpnb", "pnbindia"], official: ["pnbindia.in", "netpnb.com", "pnbhousing.com", "pnbmetlife.com"] },
  { words: ["bankofbaroda"], official: ["bankofbaroda.in", "bankofbaroda.com"] },
  { words: ["canarabank"], official: ["canarabank.com", "canarabank.in"] },
  { words: ["bankofindia"], official: ["bankofindia.co.in", "unionbankofindia.co.in"] },
  { words: ["paytm"], official: ["paytm.com", "paytm.in", "paytmbank.com", "paytmmall.com", "paytmmoney.com"] },
  { words: ["phonepe"], official: ["phonepe.com"] },
  { words: ["google"], official: ["google.com", "google.co.in", "google.co.uk", "googleapis.com", "googleusercontent.com", "withgoogle.com", "googleblog.com"] },
  { words: ["amazon"], official: ["amazon.in", "amazon.com", "amazon.co.uk", "amazonpay.in", "amazonaws.com"] },
  { words: ["flipkart"], official: ["flipkart.com", "flipkart.net"] },
  { words: ["myntra"], official: ["myntra.com"] },
  { words: ["whatsapp"], official: ["whatsapp.com", "whatsapp.net"] },
  { words: ["facebook"], official: ["facebook.com", "facebook.net", "facebookmail.com"] },
  { words: ["instagram"], official: ["instagram.com"] },
  { words: ["netflix"], official: ["netflix.com"] },
  { words: ["irctc"], official: ["irctc.co.in", "irctc.com", "irctctourism.com"] },
  { words: ["lic", "licindia"], official: ["licindia.in", "licindia.com"] },
  { words: ["jio"], official: ["jio.com"] },
  { words: ["airtel"], official: ["airtel.in", "airtel.com"] },
  { words: ["indiapost"], official: [] },
  { words: ["uidai", "aadhaar"], official: [] }
];

// Scammers join these to a short brand name, as in "sbikyc".
const BAIT_WORDS = [
  "kyc", "login", "bank", "verify", "update", "reward", "rewards", "card", "netbanking",
  "online", "secure", "help", "support", "care", "offer", "pay", "india", "yono"
];
