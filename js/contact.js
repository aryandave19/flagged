// The Contact page: checks the form and saves the message in Supabase.
// Visitors can send messages, but nobody can read them through the website.

const contactForm = document.getElementById("contact-form");
const contactMessage = document.getElementById("contact-message");

contactForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  contactMessage.hidden = true;
  const name = contactForm.elements["contact-name"];
  const email = contactForm.elements["contact-email"];
  const text = contactForm.elements["contact-text"];
  const nameOk = checkField(name, name.value.trim() !== "");
  const emailOk = checkField(email, isEmail(email.value.trim()));
  const textOk = checkField(text, text.value.trim() !== "");
  if (!nameOk || !emailOk || !textOk) return;

  const button = contactForm.querySelector("button");
  button.disabled = true;
  const { error } = await db.from("contact_messages").insert({
    name: name.value.trim(),
    email: email.value.trim(),
    message: text.value.trim()
  });
  button.disabled = false;

  if (!error) contactForm.reset();
  showMessage(contactMessage, error ? "error_general" : "contact_sent");
});
