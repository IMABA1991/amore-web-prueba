// Botón "volver arriba": aparece al bajar un poco y lleva al inicio de la página.
(function () {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'arriba';
  b.setAttribute('aria-label', 'Volver arriba');
  b.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  function revisar() { b.classList.toggle('visible', window.scrollY > 600); }
  window.addEventListener('scroll', revisar, { passive: true });
  revisar();
})();
