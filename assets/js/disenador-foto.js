// Diseñador con foto real: pinta cada parte de la campera sobre la foto (conserva pliegues y sombras)
// y agrega textos con el efecto de la técnica elegida (bordado, sublimado o estampado).
(function () {
  var BASE = '../../assets/img/disenador-foto/';
  // Partes del mapa: 1 cuerpo, 2 mangas, 3 cuello/puños/cintura, 4 rayas, 5 rayas blancas, 6 bolsillos, 7 botones y etiqueta
  var VISTAS = {
    frente: { textos: [{ id: 'nombre', x: 545, y: 175, max: 150, size: 34, font: 'Pacifico' }] },
    espalda: { textos: [
      { id: 'arco', x: 412, y: 150, max: 380, size: 40, font: 'Graduate', arco: 520 },
      { id: 'numero', x: 412, y: 300, max: 300, size: 150, font: 'Graduate' },
      { id: 'curso', x: 412, y: 405, max: 360, size: 34, font: 'Graduate' }
    ] }
  };
  var estado = {
    vista: 'frente', tecnica: 'bordado',
    colores: { cuerpo: '#1E3A8A', mangas: '#D9D9D9', ribs: '#D9D9D9', rayas: '#1E3A8A', texto: '#FFFFFF' },
    textos: { nombre: 'Sofi', arco: 'EGRESADOS', numero: '27', curso: '6° A' }
  };
  var cv = document.getElementById('lienzo');
  var ctx = cv.getContext('2d');
  var datos = {};

  function cargarImg(src) {
    return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = src; });
  }
  function pixeles(img) {
    var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height).data;
  }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }

  // Capa de textos: se dibuja en blanco y después se le aplica la técnica
  function capaTextos(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    VISTAS[estado.vista].textos.forEach(function (t) {
      var txt = (estado.textos[t.id] || '').trim(); if (!txt) return;
      var size = t.size; x.font = size + 'px "' + t.font + '"';
      if (t.arco) {
        while (x.measureText(txt).width > t.max * 1.15 && size > 12) { size -= 2; x.font = size + 'px "' + t.font + '"'; }
        var total = x.measureText(txt).width, ang = total / t.arco, a0 = -ang / 2;
        for (var i = 0; i < txt.length; i++) {
          var cw = x.measureText(txt[i]).width, a = a0 + (x.measureText(txt.slice(0, i)).width + cw / 2) / t.arco;
          x.save(); x.translate(t.x + Math.sin(a) * t.arco, t.y + t.arco - Math.cos(a) * t.arco); x.rotate(a); x.fillText(txt[i], 0, 0); x.restore();
        }
      } else {
        while (x.measureText(txt).width > t.max && size > 12) { size -= 2; x.font = size + 'px "' + t.font + '"'; }
        x.fillText(txt, t.x, t.y);
      }
    });
    return x.getImageData(0, 0, w, h).data;
  }

  function dibujar() {
    var d = datos[estado.vista]; if (!d) return;
    var w = d.w, h = d.h, M = d.mapa, F = d.foto;
    if (cv.width !== w) { cv.width = w; cv.height = h; }
    var out = ctx.createImageData(w, h), O = out.data;
    var C = { 1: hex(estado.colores.cuerpo), 2: hex(estado.colores.mangas), 3: hex(estado.colores.ribs), 4: hex(estado.colores.rayas), 6: hex(estado.colores.mangas) };
    var T = capaTextos(w, h), tc = hex(estado.colores.texto), tec = estado.tecnica;
    for (var i = 0, p = 0; i < w * h; i++, p += 4) {
      var lab = M[p], s = M[p + 1] / 128, a = M[p + 2];
      if (a === 0) { O[p + 3] = 0; continue; }
      var r, g, b, col = C[lab];
      if (col) {
        var k = Math.pow(s, 0.9);
        r = col[0] * k; g = col[1] * k; b = col[2] * k;
        if (k > 1) { var e = (k - 1) * 0.5; r += (255 - r) * e; g += (255 - g) * e; b += (255 - b) * e; }
      } else { r = F[p]; g = F[p + 1]; b = F[p + 2]; }
      // textos: solo sobre el cuerpo
      var ta = T[p + 3] / 255;
      if (ta > 0 && lab === 1) {
        var x = i % w, y = (i / w) | 0, tr, tg, tb, f;
        if (tec === 'sublimado') {
          // la tinta tiñe la tela: sigue los pliegues igual que la tela
          f = Math.pow(s, 0.9); tr = tc[0] * f; tg = tc[1] * f; tb = tc[2] * f;
        } else if (tec === 'estampado') {
          // capa de tinta encima: casi plana, con un leve brillo
          f = 1 + (s - 1) * 0.35; tr = tc[0] * f; tg = tc[1] * f; tb = tc[2] * f;
          var brillo = ((x + y) % 9 === 0) ? 10 : 0; tr += brillo; tg += brillo; tb += brillo;
        } else {
          // bordado: puntadas en diagonal y relieve
          var hilo = 0.82 + 0.28 * Math.abs(Math.sin((x * 0.9 + y * 0.9) * 1.4));
          var arriba = T[p + 3 - w * 8] / 255, abajo = y + 2 < h ? T[p + 3 + w * 8] / 255 : 0;
          var relieve = 1 + (ta - arriba) * 0.25 - (ta - abajo) * 0.3;
          f = (1 + (s - 1) * 0.5) * hilo * relieve; tr = tc[0] * f; tg = tc[1] * f; tb = tc[2] * f;
        }
        r = r * (1 - ta) + tr * ta; g = g * (1 - ta) + tg * ta; b = b * (1 - ta) + tb * ta;
      } else if (tec === 'bordado' && lab === 1 && ta === 0) {
        // sombra suave del relieve del bordado
        var sa = T[p + 3 - w * 8 - 8] / 255;
        if (sa > 0) { var sh = 1 - sa * 0.22; r *= sh; g *= sh; b *= sh; }
      }
      O[p] = r > 255 ? 255 : r; O[p + 1] = g > 255 ? 255 : g; O[p + 2] = b > 255 ? 255 : b; O[p + 3] = a;
    }
    ctx.putImageData(out, 0, 0);
  }

  function prender(grupo, valor) {
    document.querySelectorAll('[data-grupo="' + grupo + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-valor') === valor ? 'true' : 'false');
    });
  }
  document.querySelectorAll('[data-grupo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = b.getAttribute('data-grupo'), v = b.getAttribute('data-valor');
      if (g === 'vista' || g === 'tecnica') { estado[g] = v; prender(g, v); }
      else { estado.colores[g] = v; prender(g, v); }
      dibujar();
    });
  });
  document.querySelectorAll('[data-texto]').forEach(function (inp) {
    inp.addEventListener('input', function () { estado.textos[inp.getAttribute('data-texto')] = inp.value; dibujar(); });
  });

  Promise.all(['frente', 'espalda'].map(function (v) {
    return Promise.all([cargarImg(BASE + v + '_mapa.png'), cargarImg(BASE + v + '_foto.webp')]).then(function (r) {
      datos[v] = { w: r[0].naturalWidth, h: r[0].naturalHeight, mapa: pixeles(r[0]), foto: pixeles(r[1]) };
    });
  })).then(function () {
    var fuentes = document.fonts ? Promise.all(['40px Graduate', '34px Pacifico'].map(function (f) { return document.fonts.load(f); })) : Promise.resolve();
    return fuentes.then(dibujar, dibujar);
  });
})();
