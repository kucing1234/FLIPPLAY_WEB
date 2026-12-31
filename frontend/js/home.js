async function loadMedia() {
  const loading = document.querySelector('#loading');
  const status = document.querySelector('#status');
  const mediaList = document.querySelector('#media-list');

  loading.hidden = false;
  status.textContent = '';
  mediaList.replaceChildren();

  try {
    const result = await apiFetch('/media');
    const media = result.data ?? [];

    if (media.length === 0) {
      status.textContent = 'Belum ada konten.';
      status.className = 'empty-state';
      return;
    }

    const featured = media[0];
    const featuredSection = document.querySelector('#featured');
    const featuredImage = document.querySelector('#featured-image');

    featuredSection.hidden = false;
    document.querySelector('#featured-title').textContent = featured.title;
    document.querySelector('#featured-meta').textContent =
      `${featured.type}  •  ${featured.genre}  •  ${featured.year}  •  Rating ${featured.rating}`;

    document.querySelector('#featured-action').addEventListener('click', () => {
      document.querySelector('#catalog-heading')?.scrollIntoView({ behavior: 'smooth' });
    });

    if (localStorage.getItem('token')) {
      document.querySelector('#hero-register').hidden = true;
    }

    if (featured.thumbnail_url) {
      featuredImage.src = featured.thumbnail_url;
      featuredImage.alt = featured.title;
    } else {
      featuredImage.removeAttribute('src');
      featuredImage.alt = '';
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

      body.append(title, meta);
      card.append(body);
      mediaList.append(card);
    });
  } catch (error) {
    status.textContent = error.status === 401
      ? 'Sesi berakhir, silakan login kembali.'
      : error.message;
    status.className = 'status-error';
  } finally {
    loading.hidden = true;
  }
}

loadMedia();
