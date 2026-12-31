async function apiFetch(endpoint, options = {}) {
  const { skipAuthRedirect = false, ...fetchOptions } = options;
  const token = localStorage.getItem('token');
  const headers = {
    Accept: 'application/json',
    ...(fetchOptions.headers ?? {}),
  };

  if (fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });
  } catch (error) {
    throw new Error('Server tidak bisa dihubungi. Cek backend dan CORS.');
  }

  const data = response.status === 204
    ? null
    : await response.json().catch(() => null);

  if (response.status === 401 && !skipAuthRedirect) {
    endSession('Sesi berakhir, silakan login kembali.');
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Terjadi kesalahan pada server.');
    error.status = response.status;
    error.errors = data?.errors ?? {};
    throw error;
  }

  return data;
}
