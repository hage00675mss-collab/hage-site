const diary = document.querySelector('.journal-diary');
const zoom = diary.querySelector('.journal-diary-zoom');
const enlargedPhoto = zoom.querySelector('img');

diary.addEventListener('click', (event) => {
  const link = event.target.closest('.journal-diary-photo a');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (typeof zoom.showModal !== 'function') return;

  event.preventDefault();
  enlargedPhoto.src = link.href;
  enlargedPhoto.alt = link.querySelector('img').alt;
  zoom.showModal();
});
