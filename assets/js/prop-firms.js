// /prop-firms only: open a hero ad at full size. Each ad is a plain link to its image,
// so without JavaScript (or with a modifier-click) the image simply opens on its own.
(function () {
  const dialog = document.querySelector('.pf-zoom');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const full = dialog.querySelector('img');
  let trigger = null;

  document.querySelectorAll('[data-zoom]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      const thumb = link.querySelector('img');
      full.src = link.getAttribute('href');
      full.alt = thumb ? thumb.alt : '';
      dialog.showModal();
      document.documentElement.classList.add('video-is-open');
      dialog.querySelector('.pf-zoom-close').focus();
    });
  });

  dialog.querySelector('.pf-zoom-close').addEventListener('click', () => dialog.close());
  // a click outside the image (on the backdrop) closes it
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('video-is-open');
    trigger?.focus({ preventScroll: true });
  });
})();
