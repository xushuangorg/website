(() => {
  const cover = document.querySelector('.cover');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (reducedMotion.matches) return;

  cover.classList.add('loading');

  function showStillPhoto() {
    cover.classList.remove('loading', 'playing');
  }

  const image = new Image();
  image.src = 'images/polaroid.jpg';
  image.decode().then(() => {
    if (reducedMotion.matches) {
      showStillPhoto();
      return;
    }
    cover.classList.replace('loading', 'playing');
    reducedMotion.addEventListener('change', showStillPhoto, { once: true });
  }, showStillPhoto);
})();
