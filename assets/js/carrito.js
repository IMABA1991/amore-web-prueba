// Carrito de Regalos: no cobra online. Arma el pedido y lo manda listo al WhatsApp de AMORE.
// Preparado para "diseños": un producto base (con su precio) puede tener diseños con fotos por corte
// (recta, entallada, infantil). El precio siempre sale del producto base.
(function () {
  var NUMERO = '5491155631332';
  var CLAVE = 'amore-carrito-v1';
  var TALLES_REMERA = {
    'Recta': ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'],
    'Entallada': ['S', 'M', 'L', 'XL', 'XXL'],
    'Infantil': ['2', '4', '6', '8', '10', '12', '14', '16']
  };
  var carrito = [];
  try { carrito = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { carrito = []; }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(carrito)); } catch (e) {} pintarBoton(); }
  function precioNum(p) { return parseInt(String(p).replace(/[^0-9]/g, ''), 10) || 0; }
  function plata(n) { return '$' + n.toLocaleString('es-AR'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Talles según el producto. Cada remera del catálogo ya tiene su corte en el nombre.
  // Cuando un diseño use un producto base con varios cortes (prod.cortes), se elige corte y talle.
  // Talles reales de cada producto (tabla de talles de amoresublimacion.com.ar/talles.html).
  var T = function (a) { return a.map(function (x) { return 'T' + x; }); };
  var TALLES = [
    [/modal.*talle especial/i, T([6, 8, 10])],
    [/24\.1.*talle especial/i, T([6, 8, 10])],
    [/modal.*(recto|ranglan unisex)/i, T([1, 2, 3, 4, 5, 6, 8, 10])],
    [/(modal|spum).*entallad/i, T([1, 2, 3, 4, 5, 6, 8])],
    [/24\.1 corte recto/i, T([1, 2, 3, 4, 5, 6, 8])],
    [/24\.1 corte entallad/i, T([1, 2, 3, 4, 5])],
    [/niño algodón 24\.1/i, T([4, 6, 8, 10, 12, 14, 16])],
    [/niño (borde|ranglan)|ranglan niño/i, T([2, 4, 6, 8, 10, 12, 14])],
    [/modal niño/i, T([2, 4, 6, 8, 10, 12, 14, 16])],
    [/embarazada/i, T([1, 2, 3])],
    [/body/i, T([0, 1, 2, 3, 4])]
  ];
  function tallesDe(nombre) {
    for (var i = 0; i < TALLES.length; i++) if (TALLES[i][0].test(nombre)) return TALLES[i][1];
    return null;
  }
  // Cortes del producto: lista (usa TALLES_REMERA) o un objeto { corte: [talles] } con los talles reales.
  function tallesCorte(prod, corte) {
    if (prod.cortes && !Array.isArray(prod.cortes)) return prod.cortes[corte] || [];
    return TALLES_REMERA[corte] || [];
  }
  function listaCortes(prod) { return Array.isArray(prod.cortes) ? prod.cortes : Object.keys(prod.cortes); }
  function tipoTalle(nombre, prod) {
    if (prod && prod.cortes) return 'cortes';
    if (tallesDe(nombre)) return 'lista';
    return '';
  }

  // ---------- Botón flotante del carrito ----------
  var boton = document.createElement('button');
  boton.type = 'button'; boton.className = 'carrito-btn'; boton.setAttribute('aria-label', 'Ver carrito');
  boton.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.5L20 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span class="carrito-n">0</span>';
  document.body.appendChild(boton);
  function pintarBoton() {
    var n = carrito.reduce(function (a, i) { return a + i.c; }, 0);
    boton.querySelector('.carrito-n').textContent = n;
    boton.classList.toggle('visible', n > 0);
  }

  // ---------- Ventana para elegir corte, talle y cantidad ----------
  var fondo = document.createElement('div'); fondo.className = 'wa-fondo carrito-fondo';
  document.body.appendChild(fondo);
  function cerrar() { fondo.classList.remove('abierto'); }
  fondo.addEventListener('click', function (e) { if (e.target === fondo) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

  window.agregarAlCarrito = function (prod) {
    var tipo = tipoTalle(prod.n, prod);
    var html = '<div class="wa-caja carrito-caja" role="dialog" aria-modal="true" aria-labelledby="c-tit">' +
      '<div class="wa-cab"><p id="c-tit">' + esc(prod.n) + '</p><button type="button" class="wa-cerrar" aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<p class="c-precio">' + (prod.cotizar ? 'A cotizar' : esc(prod.p)) + '</p>' +
      (prod.cotizar ? '<p class="c-ayuda">Este producto no tiene precio fijo: depende del trabajo. Lo agregás al carrito y te pasamos el presupuesto por WhatsApp.</p>' : '');
    if (tipo === 'cortes') {
      html += '<label class="c-lab" for="c-corte">Corte</label><select id="c-corte" class="c-sel">' +
        listaCortes(prod).map(function (k) { return '<option>' + k + '</option>'; }).join('') + '</select>' +
        '<label class="c-lab" for="c-talle">Talle</label><select id="c-talle" class="c-sel"></select>';
    } else if (tipo === 'lista') {
      html += '<label class="c-lab" for="c-talle">Talle</label><select id="c-talle" class="c-sel">' +
        tallesDe(prod.n).map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select>' +
        '<a class="c-medidas" href="https://amoresublimacion.com.ar/talles.html" target="_blank" rel="noopener">Ver tabla de medidas</a>';
    } else if (tipo === 'bebe') {
      html += '<label class="c-lab" for="c-talle">Talle o edad</label><input id="c-talle" class="c-sel" placeholder="Ej.: 6 a 9 meses">';
    }
    html += '<label class="c-lab" for="c-cant">Cantidad</label><div class="c-cant"><button type="button" data-d="-1" aria-label="Menos">−</button><input id="c-cant" type="number" min="1" value="1" inputmode="numeric"><button type="button" data-d="1" aria-label="Más">+</button></div>' +
      (prod.cotizar
        ? '<label class="c-lab" for="c-nota">Contanos qué querés estampar</label><textarea id="c-nota" class="c-sel c-area" rows="3" placeholder="Ej.: logo de mi negocio en el pecho y frase en la espalda"></textarea>'
        : '<label class="c-lab" for="c-nota">Texto o idea para personalizar (opcional)</label><input id="c-nota" class="c-sel" placeholder="Ej.: nombre, frase o fecha">') +
      '<p class="c-ayuda">La foto o el diseño nos lo mandás por WhatsApp al confirmar el pedido.</p>' +
      '<button type="button" class="btn c-agregar">Agregar al carrito</button></div>';
    fondo.innerHTML = html; fondo.classList.add('abierto');
    var corte = fondo.querySelector('#c-corte'), talle = fondo.querySelector('#c-talle'), cant = fondo.querySelector('#c-cant');
    function llenarTalles() { talle.innerHTML = tallesCorte(prod, corte.value).map(function (t) { return '<option>' + t + '</option>'; }).join(''); }
    if (corte) { corte.addEventListener('change', llenarTalles); llenarTalles(); }
    fondo.querySelector('.wa-cerrar').addEventListener('click', cerrar);
    fondo.querySelectorAll('.c-cant button').forEach(function (b) {
      b.addEventListener('click', function () { cant.value = Math.max(1, (parseInt(cant.value, 10) || 1) + parseInt(b.getAttribute('data-d'), 10)); });
    });
    fondo.querySelector('.c-agregar').addEventListener('click', function () {
      var it = { n: prod.n, p: prod.cotizar ? 0 : precioNum(prod.p), q: !!prod.cotizar, c: Math.max(1, parseInt(cant.value, 10) || 1),
        corte: corte ? corte.value : '', talle: talle ? talle.value.trim() : '', nota: fondo.querySelector('#c-nota').value.trim(), d: prod.d || '' };
      var igual = carrito.filter(function (x) { return x.n === it.n && x.corte === it.corte && x.talle === it.talle && x.nota === it.nota && x.d === it.d; })[0];
      if (igual) igual.c += it.c; else carrito.push(it);
      guardar(); verCarrito();
    });
  };

  // ---------- Carrito ----------
  function verCarrito() {
    var total = carrito.reduce(function (a, i) { return a + (i.q ? 0 : i.p * i.c); }, 0);
    var aCotizar = carrito.filter(function (i) { return i.q; }).length;
    var conPrecio = carrito.length - aCotizar;
    var filas = carrito.map(function (i, k) {
      var det = [i.d && ('Diseño: ' + i.d), i.corte && ('Corte ' + i.corte), i.talle && ('Talle ' + i.talle), i.nota && ('“' + i.nota + '”')].filter(Boolean).join(' · ');
      return '<div class="c-fila"><div><b>' + esc(i.n) + '</b>' + (det ? '<small>' + esc(det) + '</small>' : '') + '<span>' + (i.q ? 'A cotizar' : plata(i.p) + ' c/u') + '</span></div>' +
        '<div class="c-cant c-mini"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Menos">−</button><output>' + i.c + '</output><button type="button" data-k="' + k + '" data-d="1" aria-label="Más">+</button></div></div>';
    }).join('');
    fondo.innerHTML = '<div class="wa-caja carrito-caja" role="dialog" aria-modal="true" aria-labelledby="c-tit">' +
      '<div class="wa-cab"><p id="c-tit">Tu carrito</p><button type="button" class="wa-cerrar" aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      (carrito.length ? filas +
        (conPrecio ? '<div class="c-total"><span>' + (aCotizar ? 'Total sin lo que va a cotizar' : 'Total') + '</span><b>' + plata(total) + '</b></div>' : '') +
        (aCotizar ? '<p class="c-ayuda c-cotiza">' + (aCotizar === 1 ? 'Un producto va' : aCotizar + ' productos van') + ' a cotizar: te pasamos el precio por WhatsApp.</p>' : '') +
        '<p class="c-ayuda">No se cobra nada acá: el pedido te llega por WhatsApp y coordinamos el pago, el diseño y la entrega.</p>' +
        '<button type="button" class="btn c-enviar">Enviar pedido por WhatsApp</button><button type="button" class="c-seguir">Seguir comprando</button>'
        : '<p class="c-ayuda">Todavía no agregaste productos.</p>') + '</div>';
    fondo.classList.add('abierto');
    fondo.querySelector('.wa-cerrar').addEventListener('click', cerrar);
    var seguir = fondo.querySelector('.c-seguir'); if (seguir) seguir.addEventListener('click', cerrar);
    fondo.querySelectorAll('.c-mini button').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = +b.getAttribute('data-k'); carrito[k].c += +b.getAttribute('data-d');
        if (carrito[k].c <= 0) carrito.splice(k, 1);
        guardar(); verCarrito();
      });
    });
    var env = fondo.querySelector('.c-enviar');
    if (env) env.addEventListener('click', function () {
      var lineas = carrito.map(function (i) {
        var det = [i.d && ('diseño "' + i.d + '"'), i.corte && ('corte ' + i.corte.toLowerCase()), i.talle && ('talle ' + i.talle), i.nota && ('texto: ' + i.nota)].filter(Boolean).join(', ');
        return '• ' + i.c + ' x ' + i.n + (det ? ' (' + det + ')' : '') + ' — ' + (i.q ? 'A COTIZAR' : plata(i.p * i.c));
      });
      var msg = 'Hola, tengo este carrito listo para comprar:\n' + lineas.join('\n') +
        (conPrecio ? '\n' + (aCotizar ? 'Total sin lo que va a cotizar: ' : 'Total: ') + plata(total) : '') +
        (aCotizar ? '\nNecesito presupuesto para lo que dice A COTIZAR.' : '');
      window.open('https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
  boton.addEventListener('click', verCarrito);
  pintarBoton();
})();
