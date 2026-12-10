document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-journal-dialog]');
  if (!button) return;

  document.getElementById(button.dataset.journalDialog).showModal();
});
