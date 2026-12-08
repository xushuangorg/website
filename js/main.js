(() => {
  const cover = document.querySelector('.cover');
  const photo = cover.querySelector('.polaroid');
  const contacts = cover.querySelector('.social');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (reducedMotion.matches) return;

  const links = document.createDocumentFragment();
  links.append(...contacts.children);
  cover.classList.add('loading');

  function showContacts() {
    contacts.append(links);
    contacts.classList.add('visible');
  }

  function stopListening() {
    photo.removeEventListener('animationend', onAnimationEnd);
    window.removeEventListener('pointerdown', fastForward);
    window.removeEventListener('keydown', fastForward);
  }

  function showStillPhoto() {
    cover.classList.remove('loading', 'playing');
    showContacts();
    stopListening();
  }

  function onAnimationEnd(event) {
    if (event.animationName === 'drop') showContacts();
    if (event.target.classList.contains('developed')) stopListening();
  }

  function fastForward(event) {
    const activatingLink = event.type === 'pointerdown' || event.key === 'Enter';
    if (activatingLink && event.target instanceof Element && event.target.closest('.social a')) return;

    const duration = 1100;
    for (const animation of photo.getAnimations({ subtree: true })) {
      const remaining = animation.effect.getComputedTiming().endTime - animation.currentTime;
      if (remaining > duration) animation.updatePlaybackRate(remaining / duration);
    }
    showContacts();
    stopListening();
  }

  const image = new Image();
  image.src = 'images/polaroid.jpg';
  image.decode().then(() => {
    if (reducedMotion.matches) {
      showStillPhoto();
      return;
    }
    cover.classList.replace('loading', 'playing');
    photo.addEventListener('animationend', onAnimationEnd);
    window.addEventListener('pointerdown', fastForward);
    window.addEventListener('keydown', fastForward);
    reducedMotion.addEventListener('change', showStillPhoto, { once: true });
  }, showStillPhoto);
})();
