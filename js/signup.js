document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signup-form');
  const errorMsg = document.getElementById('signup-error');

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.textContent = '';
    
    // Get form values
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    // Validate email
    if (!validateEmail(email)) {
      errorMsg.textContent = 'Please enter a valid email address.';
      return;
    }

    // Validate password
    function isValidPassword(pw) {
      return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/.test(pw);
    }

    if (!isValidPassword(password)) {
      errorMsg.textContent = 'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character, and be at least 6 characters.';
      return;
    }

    // Check if passwords match
    if (password !== confirm) {
      errorMsg.textContent = 'Passwords do not match.';
      return;
    }

    // Check if email already exists
    const users = getUsers();
    if (users.some((u) => u.email === email)) {
      errorMsg.textContent = 'An account with this email already exists.';
      return;
    }

    // Create new user
    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);
    
    alert('Account created successfully. Please log in.');
    window.location.href = 'index.html';
  });
});