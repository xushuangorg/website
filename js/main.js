(function () {
  const cover = document.querySelector('.cover');
  const photo = cover.querySelector('.polaroid');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const skipDuration = 1100;

  function showContacts() {
    cover.classList.add('contacts-visible');
    document.documentElement.classList.add('intro-done');
    window.removeEventListener('pointerdown', skip);
    window.removeEventListener('keydown', skip);
  }

  function skip() {
    for (const animation of photo.getAnimations({ subtree: true })) {
      const remaining = animation.effect.getComputedTiming().endTime - animation.currentTime;
      if (remaining > skipDuration) animation.updatePlaybackRate(remaining / skipDuration);
    }
    document.dispatchEvent(new CustomEvent('intro-skip', { detail: skipDuration }));
    showContacts();
  }

  function finishWithoutMotion() {
    cover.classList.add('still');
    document.dispatchEvent(new Event('signature-finish'));
  }

  function start() {
    window.introStart = performance.now();
    cover.classList.add('ready');
    document.addEventListener('signature-finished', showContacts, { once: true });
    if (motion.matches) {
      finishWithoutMotion();
      return;
    }
    motion.addEventListener('change', finishWithoutMotion, { once: true });
    document.dispatchEvent(new CustomEvent('intro-start', { detail: window.introStart }));
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
  }

  const photoImage = new Image();
  photoImage.src = 'images/polaroid.jpg';
  Promise.all([
    photoImage.decode(),
    document.fonts.load('200 15px Montserrat'),
    new Promise(resolve => document.addEventListener('signature-ready', resolve, { once: true }))
  ]).then(start).catch(error => console.error('Cover assets could not load.', error));
})();
