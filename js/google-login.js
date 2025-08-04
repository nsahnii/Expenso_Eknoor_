
// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDi-Cv5k7ZpqRweiVntMX_m3-8ly4LQ34s",
  authDomain: "689847190268.firebaseapp.com",
  projectId: "689847190268",
  appId: "1:689847190268:web:37035750f8ac608a024d79"
};


// Load Firebase SDKs after DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  const script = document.createElement('script');
  script.src = "https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js";
  script.onload = function() {
    const authScript = document.createElement('script');
    authScript.src = "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js";
    authScript.onload = initFirebaseGoogleLogin;
    document.head.appendChild(authScript);
  };
  document.head.appendChild(script);
});

function initFirebaseGoogleLogin() {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  const auth = firebase.auth();
  const provider = new firebase.auth.GoogleAuthProvider();

  // Render Google button and error div
  const container = document.getElementById('google-signin');
  if (container && !container.hasChildNodes()) {
    const googleBtn = document.createElement('button');
    googleBtn.innerText = 'Sign in with Google';
    googleBtn.className = 'btn-primary';

    // Error message div
    const errorDiv = document.createElement('div');
    errorDiv.id = 'google-signin-error';
    errorDiv.style.color = 'red';
    errorDiv.style.marginTop = '10px';
    container.appendChild(googleBtn);
    container.appendChild(errorDiv);

    googleBtn.onclick = function() {
      errorDiv.textContent = '';
      auth.signInWithPopup(provider)
        .then((result) => {
          const user = result.user;
          console.log('Google user:', user);
          errorDiv.textContent = 'Login successful!';
          // TODO: Add your login/session logic here
        })
        .catch((error) => {
          console.error('Google sign-in error:', error);
          errorDiv.textContent = 'Google sign-in error: ' + (error.message || error);
        });
    };
  }
}
