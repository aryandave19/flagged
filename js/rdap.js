// Looks up how old a domain is, using RDAP: the public record of domain names.
// Only the domain name is sent, never the message or the full link.

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function getRdapAddress(domain) {
  const ending = domain.split(".").pop();
  if (ending === "com" || ending === "net") {
    return "https://rdap.verisign.com/" + ending + "/v1/domain/" + domain;
  }
  if (ending === "in") {
    return "https://rdap.nixiregistry.in/rdap/domain/" + domain;
  }
  // rdap.org knows which registry looks after each of the other endings.
  return "https://rdap.org/domain/" + domain;
}

// Returns the age in days, or null when it cannot be found.
async function getDomainAge(domain) {
  try {
    const response = await fetch(getRdapAddress(domain), {
      signal: AbortSignal.timeout(5000), // give up after 5 seconds
      referrerPolicy: "no-referrer"
    });
    if (!response.ok) {
      return null;
    }
    const record = await response.json();
    const event = record.events.find((item) => item.eventAction === "registration");
    const age = Math.floor((Date.now() - new Date(event.eventDate)) / DAY_IN_MS);
    return Number.isNaN(age) ? null : age;
  } catch (error) {
    return null; // no internet, too slow, or an unexpected reply
  }
}
