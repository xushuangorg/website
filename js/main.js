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

  function onPhotoSettled(event) {
    if (event.target !== photo || event.animationName !== 'drop') return;
    photo.removeEventListener('animationend', onPhotoSettled);
    showContacts();
  }

  function showStillPhoto() {
    cover.classList.remove('loading', 'playing');
    photo.removeEventListener('animationend', onPhotoSettled);
    showContacts();
  }

  const image = new Image();
  image.src = 'images/polaroid.jpg';
  image.decode().then(() => {
    if (reducedMotion.matches) {
      showStillPhoto();
      return;
    }
    cover.classList.replace('loading', 'playing');
    photo.addEventListener('animationend', onPhotoSettled);
    reducedMotion.addEventListener('change', showStillPhoto, { once: true });
  }, showStillPhoto);
})();
