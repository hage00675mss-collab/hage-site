(() => {
  const section = document.querySelector('.atlas');
  const list = document.querySelector('.journal-list');
  const language = document.documentElement.lang === 'en' ? '/en' : '';
  const link = document.querySelector('.language-switch');
  const other = link.getAttribute('href');
  let view;
  async function openMap() {
    try {
      view ??= import(language + '/journal/map.js').then(m => m.mount(section));
      (await view)(location.hash.slice(5));
    } catch (error) {
      console.error(error);
      view = null;
      section.querySelector('[role=status]')?.remove();
      const notice = document.createElement('p');
      notice.role = 'status';
      notice.textContent = 'Map unavailable. Please reload.';
      section.prepend(notice);
    }
  }
  if (!list) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        openMap();
      }
    }, { rootMargin: '200px' });
    observer.observe(section);
    return;
  }
  const bar = document.querySelector('.view-switch');
  const [rows, map] = bar.children;
  bar.hidden = false;
  rows.onclick = () => { location.hash = 'list'; };
  map.onclick = () => { location.hash = 'map'; };
  function update() {
    const active = /^#map(-|$)/.test(location.hash);
    link.href = other + (active ? location.hash : '');
    rows.setAttribute('aria-pressed', !active);
    map.setAttribute('aria-pressed', active);
    list.hidden = active;
    section.hidden = !active;
    if (active) openMap();
  }
  window.addEventListener('hashchange', update);
  update();
})();
