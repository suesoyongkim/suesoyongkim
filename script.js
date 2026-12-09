
(() => {
  const header = document.querySelector('body.onepage > header');
  const logo = document.querySelector('header .logo[data-page-link="home"]');
  const dialog = document.getElementById('about-modal');
  const closeButton = dialog?.querySelector('.about-modal-close');
  if (!header || !logo) return;

  function syncHeader() {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }
  syncHeader();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(header);
  else window.addEventListener('resize', syncHeader);

  function closeAbout() {
    if (dialog?.open) dialog.close();
    document.body.classList.remove('about-modal-open');
    if (location.hash === '#about') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {  }
    }
  }
  function syncLocation() {
    if (location.hash === '#about' && dialog) {
      if (!dialog.open) dialog.showModal();
      document.body.classList.add('about-modal-open');
    } else if (dialog?.open) closeAbout();
  }
  logo.addEventListener('click', event => {
    event.preventDefault();
    closeAbout();
    window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  closeButton?.addEventListener('click',closeAbout);
  dialog?.addEventListener('close', () => {
    document.body.classList.remove('about-modal-open');
    if (location.hash === '#about') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {  }
    }
  });
  window.addEventListener('hashchange',syncLocation);
  window.addEventListener('popstate',syncLocation);
  window.addEventListener('load', () => {
    if (location.hash === '#home' || location.hash === '#work') {
      try { history.replaceState(null,'',location.pathname + location.search); } catch (_) {  }
    }
    syncLocation();
    fitAsciiToScreen();
  });
})();
