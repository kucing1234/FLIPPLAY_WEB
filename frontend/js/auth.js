function setupNavigation() {
  const nav = document.querySelector('#main-nav');
  if (!nav) return;

  nav.replaceChildren();

  const homeLink = document.createElement('a');
  homeLink.href = 'index.html';
  homeLink.textContent = 'Beranda';
  nav.append(homeLink);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('userRole');

  if (role === 'creator') {
    const studioLink = document.createElement('a');
    studioLink.href = 'studio.html';
    studioLink.textContent = 'Creator Studio';
    nav.append(studioLink);
  }

  if (token) {
    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.textContent = 'Logout';
    logoutButton.addEventListener('click', logout);
    nav.append(logoutButton);
  } else {
    const loginLink = document.createElement('a');
    loginLink.href = 'login.html';
    loginLink.textContent = 'Login';
    nav.append(loginLink);
  }
}

function showFlashMessage() {
  const flash = sessionStorage.getItem('flash');
  const element = document.querySelector('#flash');
  if (!flash || !element) return;

  element.textContent = flash;
  element.hidden = false;
  sessionStorage.removeItem('flash');
}

function clearFieldErrors(form) {
  form.querySelectorAll('[data-error]').forEach((element) => {
    element.textContent = '';
  });
}

function showFieldErrors(form, errors) {
  Object.entries(errors).forEach(([field, messages]) => {
    const element = form.querySelector(`[data-error="${field}"]`);
    if (element) {
      element.textContent = messages[0];
    }
  });
}

async function handleRegister(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector('#form-status');

  clearFieldErrors(form);
  button.disabled = true;
  status.textContent = 'Mendaftarkan akun...';

  try {
    const formData = new FormData(form);
    await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(formData.entries())),
      skipAuthRedirect: true,
    });

    sessionStorage.setItem('flash', 'Registrasi berhasil. Silakan login.');
    window.location.replace('login.html');
  } catch (error) {
    status.textContent = error.status === 422
      ? 'Data registrasi belum valid.'
      : error.message;
    status.className = 'status-error';
    showFieldErrors(form, error.errors);
  } finally {
    button.disabled = false;
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector('#form-status');

  clearFieldErrors(form);
  button.disabled = true;
  status.textContent = 'Masuk...';

  try {
    const formData = new FormData(form);
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(formData.entries())),
      skipAuthRedirect: true,
    });

    localStorage.setItem('token', result.token);
    localStorage.setItem('userRole', result.user.role);
    window.location.replace('index.html');
  } catch (error) {
    status.textContent = error.status === 422
      ? 'Data login belum valid.'
      : error.status === 401
        ? 'Email atau password salah.'
        : error.message;
    status.className = 'status-error';
    showFieldErrors(form, error.errors);
  } finally {
    button.disabled = false;
  }
}

const registerForm = document.querySelector('#register-form');
if (registerForm) {
  registerForm.addEventListener('submit', handleRegister);
}

const loginForm = document.querySelector('#login-form');
if (loginForm) {
  loginForm.addEventListener('submit', handleLogin);
}

setupNavigation();
showFlashMessage();
