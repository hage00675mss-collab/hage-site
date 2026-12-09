const galleryTemplate = document.createElement('template');
galleryTemplate.innerHTML = `
  <div class="journal-gallery-stage">
    <button type="button" class="journal-gallery-zoom"></button>
    <button type="button" class="journal-gallery-arrow journal-gallery-previous" aria-label="Previous photo" hidden>‹</button>
    <button type="button" class="journal-gallery-arrow journal-gallery-next" aria-label="Next photo" hidden>›</button>
  </div>
  <dialog class="journal-gallery-dialog" aria-label="Enlarged photo">
    <form method="dialog">
      <button class="journal-gallery-close" autofocus>Close</button>
    </form>
    <div class="journal-gallery-enlargement"></div>
    <div class="journal-gallery-dialog-navigation" role="group" aria-label="Browse enlarged photos" hidden>
      <button type="button" class="journal-gallery-dialog-previous" aria-label="Previous photo">‹</button>
      <span class="journal-gallery-dialog-count" aria-live="polite"></span>
      <button type="button" class="journal-gallery-dialog-next" aria-label="Next photo">›</button>
    </div>
  </dialog>
  <figcaption>
    <div class="journal-gallery-caption" aria-live="polite">
      <span class="journal-gallery-name"></span>
      <span class="journal-gallery-count" hidden></span>
    </div>
    <div class="journal-gallery-thumbnails" role="group" aria-label="Choose a photo" hidden></div>
  </figcaption>
`;

function setUpJournalGallery(gallery) {
  const photos = Array.from(gallery.querySelectorAll(':scope > .journal-photo'));
  if (photos.length === 0) return;

  const controls = galleryTemplate.content.cloneNode(true);
  const stage = controls.querySelector('.journal-gallery-stage');
  const zoom = controls.querySelector('.journal-gallery-zoom');
  const previous = controls.querySelector('.journal-gallery-previous');
  const next = controls.querySelector('.journal-gallery-next');
  const dialog = controls.querySelector('dialog');
  const enlargement = controls.querySelector('.journal-gallery-enlargement');
  const dialogNavigation = controls.querySelector('.journal-gallery-dialog-navigation');
  const dialogPrevious = controls.querySelector('.journal-gallery-dialog-previous');
  const dialogNext = controls.querySelector('.journal-gallery-dialog-next');
  const dialogCount = controls.querySelector('.journal-gallery-dialog-count');
  const name = controls.querySelector('.journal-gallery-name');
  const count = controls.querySelector('.journal-gallery-count');
  const rail = controls.querySelector('.journal-gallery-thumbnails');
  const captions = photos.map(photo => photo.dataset.caption || photo.alt);
  const thumbnails = [];
  let active = 0;

  function updateEnlargement() {
    const photo = photos[active];
    const image = document.createElement('img');
    image.src = photo.currentSrc || photo.src;
    image.alt = photo.alt;
    enlargement.replaceChildren(image);
    dialogCount.textContent = (active + 1) + ' / ' + photos.length;
  }

  function showPhoto(index) {
    active = (index + photos.length) % photos.length;
    zoom.replaceChildren(photos[active]);
    zoom.setAttribute('aria-label', captions[active] + ' — enlarge');
    name.textContent = captions[active];
    name.title = captions[active];
    count.textContent = (active + 1) + ' / ' + photos.length;

    if (dialog.open) updateEnlargement();

    if (thumbnails.length === 0) return;
    thumbnails.forEach((button, position) => {
      button.setAttribute('aria-pressed', position === active);
    });
    const selected = thumbnails[active];
    const left = selected.offsetLeft;
    const right = left + selected.offsetWidth;
    if (left < rail.scrollLeft) rail.scrollLeft = left;
    if (right > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = right - rail.clientWidth;
  }

  if (photos.length > 1) {
    stage.classList.add('has-navigation');
    [previous, next, count, rail, dialogNavigation].forEach(control => { control.hidden = false; });
    previous.addEventListener('click', () => showPhoto(active - 1));
    next.addEventListener('click', () => showPhoto(active + 1));
    dialogPrevious.addEventListener('click', () => showPhoto(active - 1));
    dialogNext.addEventListener('click', () => showPhoto(active + 1));
    photos.forEach((photo, index) => {
      const thumbnail = document.createElement('button');
      const image = document.createElement('img');
      thumbnail.type = 'button';
      thumbnail.setAttribute('aria-label', captions[index]);
      image.alt = '';
      image.loading = 'lazy';
      image.src = photo.dataset.thumbnail || photo.src;
      thumbnail.append(image);
      thumbnail.addEventListener('click', () => showPhoto(index));
      rail.append(thumbnail);
      thumbnails.push(thumbnail);
    });
  }

  zoom.addEventListener('click', () => {
    updateEnlargement();
    dialog.showModal();
  });
  dialog.addEventListener('keydown', event => {
    if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPhoto(active + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  gallery.replaceChildren(controls);
  showPhoto(0);
}

document.querySelectorAll('.journal-gallery').forEach(setUpJournalGallery);
