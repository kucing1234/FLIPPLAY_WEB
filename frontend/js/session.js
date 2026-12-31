function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
}

function endSession(message) {
  clearSession();
  sessionStorage.setItem('flash', message);
  window.location.replace('login.html');
}

function requireCreator() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('userRole');

  if (!token) {
    endSession(role ? 'Sesi berakhir, silakan login kembali.' : 'Silakan login terlebih dahulu.');
    return false;
  }

  if (role !== 'creator') {
    sessionStorage.setItem('flash', 'Akun ini tidak punya akses ke Creator Studio.');
    window.location.replace('login.html');
    return false;
  }

  return true;
}

async function logout() {
  try {
    await apiFetch('/auth/logout', {
      method: 'POST',
      skipAuthRedirect: true,
    });
  } catch (error) {
    console.warn(error.message);
  } finally {
    endSession('Kamu sudah logout.');
  }
}
