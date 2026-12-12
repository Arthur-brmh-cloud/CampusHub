// login.js - the login page

// If the person is already logged in, skip the login page.
const alreadyLoggedIn = getCurrentUser();
if (alreadyLoggedIn !== null) {
  window.location.href = dashboardFor(alreadyLoggedIn.role);
}

const loginForm = document.getElementById('loginForm');

// This runs when the form is submitted.
loginForm.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page from reloading

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  clearMessage('loginMessage');

  try {
    // login() is in api.js. It gives back { token, user }.
    const result = await login(email, password);
    saveLogin(result.token, result.user);
    window.location.href = dashboardFor(result.user.role);
  } catch (error) {
    showMessage('loginMessage', error.message, true);
  }
});
