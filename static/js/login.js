// ================================
//   LOGIN PAGE — login.js
//   VitaFlow Health Tracker
// ================================

// ---- TAB SWITCHER ----
function switchTab(tab) {
  const isLogin = tab === 'login';

  // Toggle active class on tab buttons
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', isLogin ? i === 0 : i === 1);
  });

  // Show/hide form panels
  document.getElementById('loginPanel').classList.toggle('active', isLogin);
  document.getElementById('registerPanel').classList.toggle('active', !isLogin);

  // Update title & subtitle
  document.getElementById('formTitle').textContent    = isLogin ? 'Welcome Back 👋'              : 'Create Account 🚀';
  document.getElementById('formSubtitle').textContent = isLogin ? 'Login to your FitCheck account' : 'Join VitaFlow for free today';

  // Clear all errors on tab switch
  clearErrors();
}

// ---- TOGGLE PASSWORD VISIBILITY ----
function togglePw(inputId, icon) {
  const input = document.getElementById(inputId);
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  icon.classList.toggle('fa-eye', !isPassword);
  icon.classList.toggle('fa-eye-slash', isPassword);
}

// ---- SHOW / HIDE ERROR ----
function showErr(id, show) {
  const el = document.getElementById(id);
  if (el) el.style.display = show ? 'block' : 'none';
}

// ---- MARK INPUT AS ERROR ----
function markError(id, hasError) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('error', hasError);
}

// ---- CLEAR ALL ERRORS ----
function clearErrors() {
  document.querySelectorAll('.error-msg').forEach(e  => e.style.display = 'none');
  document.querySelectorAll('.field-input').forEach(e => e.classList.remove('error'));
  document.querySelectorAll('.toast-msg').forEach(e  => e.style.display = 'none');
}

// ---- VALIDATE EMAIL FORMAT ----
function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

// ---- LOGIN HANDLER ----
function handleLogin() {
  clearErrors();

  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  let valid = true;

  // Validate email
  if (!email || !isValidEmail(email)) {
    showErr('loginEmailErr', true);
    markError('loginEmail', true);
    valid = false;
  }

  // Validate password
  if (password.length < 6) {
    showErr('loginPwErr', true);
    markError('loginPassword', true);
    valid = false;
  }

  // If all valid — show success toast
  if (valid) {
    document.getElementById('loginSuccess').style.display = 'block';

    // TODO: Connect to Flask backend
    // fetch('/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    // .then(res => res.json()).then(data => { window.location.href = '/dashboard'; });

    setTimeout(() => {
      alert('✅ Connect Flask backend to redirect to /dashboard');
    }, 1500);
  }
}

// ---- REGISTER HANDLER ----
function handleRegister() {
  clearErrors();

  const name     = document.getElementById('regName').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm  = document.getElementById('regConfirm').value;
  let valid = true;

  // Validate name
  if (!name) {
    showErr('regNameErr', true);
    markError('regName', true);
    valid = false;
  }

  // Validate email
  if (!email || !isValidEmail(email)) {
    showErr('regEmailErr', true);
    markError('regEmail', true);
    valid = false;
  }

  // Validate passwords match & length
  if (password.length < 6 || password !== confirm) {
    showErr('regConfirmErr', true);
    markError('regConfirm', true);
    valid = false;
  }

  // If all valid — show success toast & switch to login
  if (valid) {
    document.getElementById('registerSuccess').style.display = 'block';

    // TODO: Connect to Flask backend
    // fetch('/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })
    // .then(res => res.json()).then(data => { switchTab('login'); });

    setTimeout(() => switchTab('login'), 2000);
  }
}

// ---- PASSWORD STRENGTH CHECKER ----
function checkStrength(password) {
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');

  let score = 0;
  if (password.length >= 6)          score++; // minimum length
  if (password.length >= 10)         score++; // longer password
  if (/[A-Z]/.test(password))        score++; // uppercase letter
  if (/[0-9]/.test(password))        score++; // number
  if (/[^A-Za-z0-9]/.test(password)) score++; // special character

  const levels = [
    { pct: '0%',   color: 'transparent', label: 'Password strength' },
    { pct: '25%',  color: '#f87171',     label: '😟 Weak'   },
    { pct: '50%',  color: '#fbbf24',     label: '😐 Fair'   },
    { pct: '75%',  color: '#60a5fa',     label: '🙂 Good'   },
    { pct: '100%', color: '#1a6fff',     label: '💪 Strong' },
  ];

  const level = levels[Math.min(score, 4)];
  fill.style.width      = level.pct;
  fill.style.background = level.color;
  text.textContent      = level.label;
  text.style.color      = level.color;
}