document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const errorMsg = document.getElementById('login-error');
  const googleBtn = document.getElementById('google-btn');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.textContent = '';
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    // Password requirements: at least one uppercase, one lowercase, one number, one special character, min 6 chars
    function isValidPassword(pw) {
      return /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw) && pw.length >= 6;
    }
    if (!isValidPassword(password)) {
      errorMsg.textContent = 'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character, and be at least 6 characters.';
      return;
    }
    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      window.location.href = 'expenses.html';
    } else {
      errorMsg.textContent = 'Invalid email or password';
    }
  });

  // If a Google button exists (future integration), attach a placeholder click handler
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      alert('Google sign-in is not available in this demo. Please login using email and password.');
    });
  }
});