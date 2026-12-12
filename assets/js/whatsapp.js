// Botón de WhatsApp con filtro: antes de abrir el chat pregunta qué busca la persona.
(function () {
  var NUMERO = '5491155631332';
  var OPCIONES = ['Egresados', 'Regalos', 'Deportes', 'Empresas', 'Otra consulta'];

  var fondo = document.createElement('div');
  fondo.className = 'wa-fondo';
  fondo.innerHTML =
    '<div class="wa-caja" role="dialog" aria-modal="true" aria-labelledby="wa-titulo">' +
    '<div class="wa-cab"><p id="wa-titulo">¿Qué estás buscando?</p>' +
    '<button type="button" class="wa-cerrar" aria-label="Cerrar">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
    '</button></div></div>';
  var caja = fondo.querySelector('.wa-caja');

  OPCIONES.forEach(function (op) {
    var texto = op === 'Otra consulta' ? 'Hola, tengo una consulta.' : 'Hola, quiero consultar por ' + op + '.';
    var a = document.createElement('a');
    a.className = 'wa-opcion';
    a.href = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(texto);
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = op + '<span aria-hidden="true">→</span>';
    caja.appendChild(a);
  });
  document.body.appendChild(fondo);

  function abrir() { fondo.classList.add('abierto'); }
  function cerrar() { fondo.classList.remove('abierto'); }

  document.querySelectorAll('[data-whatsapp]').forEach(function (b) { b.addEventListener('click', abrir); });
  fondo.querySelector('.wa-cerrar').addEventListener('click', cerrar);
  fondo.addEventListener('click', function (e) { if (e.target === fondo) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
})();
