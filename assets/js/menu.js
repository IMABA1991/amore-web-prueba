// Menú de tres rayitas para el celular: abre y cierra el menú de la página.
(function () {
  var nav = document.getElementById('menu');
  var barra = document.querySelector('.topbar');
  if (!nav || !barra) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'menu-btn';
  b.setAttribute('aria-label', 'Abrir menú');
  b.setAttribute('aria-expanded', 'false');
  b.setAttribute('aria-controls', 'menu');
  b.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  barra.appendChild(b);
  function poner(abierto) {
    nav.classList.toggle('abierto', abierto);
    b.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    b.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    b.innerHTML = abierto
      ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
      : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }
  b.addEventListener('click', function () { poner(!nav.classList.contains('abierto')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a, button')) poner(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') poner(false); });
})();
