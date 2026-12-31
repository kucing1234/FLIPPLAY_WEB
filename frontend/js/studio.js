if (!requireCreator()) {
  throw new Error('Creator Studio tidak dapat diakses.');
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

async function loadStudioMedia() {
  const loading = document.querySelector('#loading');
  const list = document.querySelector('#studio-list');
  const status = document.querySelector('#form-status');

  loading.hidden = false;
  status.textContent = '';
  status.className = '';
  list.replaceChildren();

  try {
    const result = await apiFetch('/creator/media');
    const media = result.data ?? [];

    if (media.length === 0) {
      status.textContent = 'Belum ada konten.';
      return;
    }

    media.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'card media-card';

      if (item.thumbnail_url) {
        const image = document.createElement('img');
        image.className = 'media-cover';
        image.src = item.thumbnail_url;
        image.alt = item.title;
        card.append(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'media-cover-placeholder';
        placeholder.textContent = item.type;
        card.append(placeholder);
      }

      const body = document.createElement('div');
      body.className = 'media-card-body';

      const title = document.createElement('h2');
      title.textContent = item.title;

      const meta = document.createElement('p');
      meta.className = 'media-meta';

      [item.type, item.genre, String(item.year), `Rating ${item.rating}`].forEach((value) => {
        const pill = document.createElement('span');
        pill.className = 'media-pill';
        pill.textContent = value;
        meta.append(pill);
      });

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'danger-button';
      deleteButton.textContent = 'Hapus';
      deleteButton.style.marginTop = '14px';
      deleteButton.addEventListener('click', () => deleteMedia(item.id, deleteButton));

      body.append(title, meta, deleteButton);
      card.append(body);
      list.append(card);
    });
  } catch (error) {
    status.textContent = error.status === 403
      ? 'Kamu tidak punya izin untuk membuka Creator Studio.'
      : error.message;
    status.className = 'status-error';
  } finally {
    loading.hidden = true;
  }
}

async function deleteMedia(id, button) {
  if (!window.confirm('Hapus konten ini?')) return;

  const status = document.querySelector('#form-status');
  button.disabled = true;
  status.textContent = 'Menghapus konten...';

  try {
    await apiFetch(`/creator/media/${id}`, { method: 'DELETE' });
    status.textContent = 'Konten berhasil dihapus.';
    await loadStudioMedia();
  } catch (error) {
    status.textContent = error.status === 403
      ? 'Kamu tidak punya izin untuk aksi ini.'
      : error.message;
    status.className = 'status-error';
  }
}

async function handleMediaSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  const status = document.querySelector('#form-status');

  clearFieldErrors(form);
  button.disabled = true;
  status.textContent = 'Menyimpan konten...';
  status.className = '';

  try {
    const formData = new FormData(form);

    Array.from(formData.entries()).forEach(([field, value]) => {
      if (typeof value === 'string' && value.trim() === '') {
        formData.delete(field);
      }
    });

    await apiFetch('/creator/media', {
      method: 'POST',
      body: formData,
    });

    form.reset();
    status.textContent = 'Konten berhasil disimpan.';
    await loadStudioMedia();
  } catch (error) {
    status.textContent = error.status === 403
      ? 'Kamu tidak punya izin untuk aksi ini.'
      : error.status === 422
        ? 'Data konten belum valid.'
        : error.message;
    status.className = 'status-error';
    showFieldErrors(form, error.errors);
  } finally {
    button.disabled = false;
  }
}

const mediaForm = document.querySelector('#media-form');
if (mediaForm) {
  mediaForm.addEventListener('submit', handleMediaSubmit);
}

loadStudioMedia();
