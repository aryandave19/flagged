// The Login page: checks both forms, then asks Supabase to log in or sign up.

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

// Error codes from Supabase and the message we show for each.
const LOGIN_ERRORS = {
  invalid_credentials: "error_wrong_login",
  user_already_exists: "error_email_used",
  email_exists: "error_email_used",
  weak_password: "error_password_rule",
  email_address_invalid: "error_email",
  over_request_rate_limit: "error_too_many"
};

function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

// At least 8 characters, with a letter and a number.
function isGoodPassword(text) {
  return text.length >= 8 && /\p{L}/u.test(text) && /\d/.test(text);
}

function goToNextPage() {
  // Someone who came here to save a check goes back to that message.
  location.replace(sessionStorage.getItem("draft") ? "check.html" : "dashboard.html");
}

// Runs a login or signup request and shows any error in the form.
async function send(form, request) {
  const button = form.querySelector("button");
  const message = form.querySelector(".form-message");
  message.hidden = true;
  button.disabled = true;
  const { data, error } = await request();
  button.disabled = false;

  if (error) {
    showMessage(message, LOGIN_ERRORS[error.code] || "error_general");
  } else if (data.session) {
    goToNextPage();
  } else {
    // Only happens if email confirmation is turned on in Supabase.
    showMessage(message, "confirm_email");
  }
}

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const email = loginForm.elements["login-email"];
  const password = loginForm.elements["login-password"];
  const emailOk = checkField(email, isEmail(email.value.trim()));
  const passwordOk = checkField(password, password.value !== "");

  if (emailOk && passwordOk) {
    send(loginForm, () => db.auth.signInWithPassword({
      email: email.value.trim(),
      password: password.value
    }));
  }
});

signupForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = signupForm.elements["signup-name"];
  const email = signupForm.elements["signup-email"];
  const password = signupForm.elements["signup-password"];
  const nameOk = checkField(name, name.value.trim() !== "");
  const emailOk = checkField(email, isEmail(email.value.trim()));
  const passwordOk = checkField(password, isGoodPassword(password.value));

  if (nameOk && emailOk && passwordOk) {
    send(signupForm, () => db.auth.signUp({
      email: email.value.trim(),
      password: password.value,
      // The database copies this name into the profiles table.
      options: { data: { full_name: name.value.trim() } }
    }));
  }
});

// No need to log in twice.
getUser().then(function (user) {
  if (user) goToNextPage();
});
