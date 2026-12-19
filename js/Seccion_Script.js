/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Script.html
ESPEJO GITHUB:   github/js/Seccion_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones. Pinta el lienzo del post: título en la fila
                 encima del hero (R199), hero con carrusel y
                 etiqueta de ciudad, bloque de bienvenida para
                 posts sin foto, info (promo del post y
                 descripción) con su sheet, CTA, fila del
                 partner, ubicación, Q&A, publicaciones relacionadas
                 — cada card con la MISMA anatomía de la grilla del
                 chip del post abierto (R217: imagen en cascada
                 según la vista del chip, badge del post sin
                 «Artículo», título .cita a una fila, 3 por fila),
                 In Company y bloque asesor. La sección Q&A la
                 aporta window.Pregunta.
VERSIÓN:         2.31
DEPENDENCIAS:    Global_Script.html (postBackend), Core_Script.html
                 (SISTEMA, TABLAS), Iconos.html (pintarGlifos),
                 Seccion_Imagen_Script.html, Pregunta_Script.html
                 (window.Pregunta), Social_Script.html (window.Social),
                 Partner_Script.html, Ciudad_Script (window.Ciudad),
                 Chips_Script (window.Chips), Seccion_CSS.html,
                 Pregunta_CSS.html, Core_CSS.html
════════════════════════════════════════════════════════════════════*/


  window.Secciones = (function () {

    var postActivo = null;
    var ID_POST_INCOMPANY = 'EMPR-001';

    function haptic(v) { if (navigator.vibrate) { try { navigator.vibrate(v); } catch (e) {} } }

    function buscarPartner(idPartner) {
      if (!idPartner) return null;
      var partners = (window.TABLAS && window.TABLAS.partners) || [];
      for (var i = 0; i < partners.length; i++) { if (partners[i].id === idPartner) return partners[i]; }
      return null;
    }

    function buscarPost(idPost) {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      for (var i = 0; i < posts.length; i++) { if (posts[i].id === idPost) return posts[i]; }
      return null;
    }

    function escapeHtml(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
        return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m];
      });
    }

    function _urlImagen(u) {
      if (window.SeccionImagen && typeof window.SeccionImagen.urlImagenDirecta === 'function') return window.SeccionImagen.urlImagenDirecta(u);
      return String(u || '').trim();
    }

    function _buildHero(imagenes) {
      var limpias = (imagenes || []).map(function (u) { return String(u || '').trim(); }).filter(Boolean);

      var city = '';
      try {
        if (window.Ciudad && typeof window.Ciudad.getActual === 'function') {
          var c = window.Ciudad.getActual();
          if (c && c.titulo) city = c.titulo;
        }
      } catch(e) {}

      var cityBadge = city ? 
        '<div class="mk-hero-location textoPrimario" style="font-size:12px !important; font-weight:600 !important;">' +
          '<span class="mk-hero-location-icon" data-glifo="ubicacion"></span>' +
          '<span>' + escapeHtml(city) + '</span>' +
        '</div>' : '';

      var socialContainer = '<div class="app-hero-social" id="heroSocialButtons"></div>';

      /* R84: el backend entrega la imagen por defecto del Setup
         (ROOTJSON.app.imagenPostDefault) para todo post sin foto —
         se muestra ORIGINAL, sin efecto tenue (orden del dueño).
         Si aún así no llegara nada, el hero queda como vidrio
         (glass) con su badge y sus sociales. */
      if (!limpias.length) {
        return '<div class="app-hero">' + cityBadge + socialContainer + '</div>';
      }

      if (limpias.length === 1) {
        var src = escapeHtml(_urlImagen(limpias[0]));
        return '<div class="app-hero">' + cityBadge + socialContainer + '<img class="post-hero-img" alt="" loading="lazy" data-full="' + src + '"></div>';
      }

      var html = '<div class="app-hero post-hero-carrusel">' + cityBadge + socialContainer;
      html +=   '<div class="post-hero-track" id="postHeroTrack">';
      limpias.forEach(function (u) {
        var src = escapeHtml(_urlImagen(u));
        html += '<div class="post-hero-slide"><img class="post-hero-img" alt="" loading="lazy" data-full="' + src + '"></div>';
      });
      html +=   '</div>';
      html +=   '<div class="app-hero-dots" id="postHeroDots">';
      limpias.forEach(function (_, i) { html += '<span class="app-hero-dot' + (i === 0 ? ' activo' : '') + '"></span>'; });
      html +=   '</div>';
      html += '</div>';
      return html;
    }

    /* ============================================================
       R94 · PINTADO DE LAS IMÁGENES DEL HERO — cada
       .post-hero-img nace SIN src: pintarImagenesHero la
       alimenta vía window.SeccionImagen.poblarConL2 (L2 propia:
       cache hit → pinta al instante sin red; miss → descarga y
       guarda; sin Cache API → src directo). Respaldo: si algo
       falla, src con la URL de siempre. La espera del post la
       cubre el esqueleto GENERAL del detalle.
       ============================================================ */
    function pintarImagenesHero(raiz) {
      var imgs = (raiz || document).querySelectorAll('img.post-hero-img');
      Array.prototype.forEach.call(imgs, function (img) {
        var u = img.getAttribute('data-full') || '';
        if (!u) return;
        if (window.SeccionImagen && typeof window.SeccionImagen.poblarConL2 === 'function') {
          try { window.SeccionImagen.poblarConL2(img, u); return; } catch (e) {}
        }
        img.src = u; /* respaldo: comportamiento de siempre */
      });
    }

    function _renderMarkdown(md, fuente) {
      var texto = String(md || '').trim();
      if (!texto) return '';
      /* R93 · CITA CON LLAMADO (^) — configuración tipográfica del
         dueño dentro del markdown (no es markdown estándar): las
         filas que empiezan con "^" son citas de llamado, en .cita
         pero SIN línea a la izquierda. Se convierten ANTES del
         parseo en blockquotes marcados con un separador invisible
         (ZWSP) para que el decorador las reconozca después y les
         quite la línea. Las filas con ">" normales pasan intactas. */
      try {
        var filas = texto.split('\n');
        for (var i = 0; i < filas.length; i++) {
          if (/^\s*\^\s?/.test(filas[i])) {
            filas[i] = '>' + '\u200B' + filas[i].replace(/^\s*\^\s?/, '');
          }
        }
        texto = filas.join('\n');
      } catch (e) {}
      var html = '';
      try { if (typeof window.marked !== 'undefined' && typeof window.marked.parse === 'function') { html = window.marked.parse(texto); } } catch (e) {}
      if (!html) html = '<p>' + escapeHtml(texto) + '</p>';
      /* R92: el placeholder [valor bcv] del markdown se sustituye
         por la fila de la tasa (la misma que mostraba el plan
         viejo). Si no hay tasa servida, desaparece — nunca se
         pinta el texto crudo. */
      try { if (/\[valor bcv\]/i.test(html)) html = html.replace(/\[valor bcv\]/gi, _htmlTasaBCV()); } catch (e) {}
      /* R187 · PLACEHOLDERS DE LA META: "[campo]" del markdown se
         sustituye por el valor de ESE campo en la MISMA meta del
         post (p. ej. "Por solo [precioVenta][monedaVenta]" →
         "Por solo 350,00$"). Al PINTAR, nunca horneada: el precio
         nuevo de la BD se ve en cada apertura. Solo campos planos
         con datos; campo vacío = el placeholder desaparece (misma
         regla del [valor bcv]: nunca texto crudo); un corchete
         que no es campo de la meta queda intacto. Los valores van
         escapados: el HTML ya viene parseado. */
      try {
        if (fuente && typeof fuente === 'object') {
          var clavesMeta = [];
          for (var claveMeta in fuente) {
            if (!Object.prototype.hasOwnProperty.call(fuente, claveMeta)) continue;
            var valorMeta = fuente[claveMeta];
            if (typeof valorMeta === 'string' || typeof valorMeta === 'number') {
              clavesMeta.push(claveMeta);
            }
          }
          if (clavesMeta.length) {
            var reMeta = new RegExp('\\[(' + clavesMeta.map(function (c) {
              return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            }).join('|') + ')\\](?!\\()', 'g');
            html = html.replace(reMeta, function (_, campo) {
              return escapeHtml(String(fuente[campo]).trim());
            });
          }
        }
      } catch (e) {}
      return html;
    }

    /* ============================================================
       R92/R93 · TASA BCV EN EL MARKDOWN — helpers del texto antiguo
       (formatearBs: 1234.5 → 1.234,50). La fila usa SISTEMA.root.
       tasas (dolar + fechavalor), que el backend ya sirve en el
       ROOTJSON (03 BCV.gs la actualiza a diario).
       R93: limpiarFechaTasa deja la fecha COMPLETA con el año, como
       la pide el dueño ("lunes 21 de octubre 2026"): quita las
       comas, el "de" que queda colgando antes del año y baja el
       inicial ("Viernes, 17 de octubre de 2025" → "viernes 17 de
       octubre 2025").
       ============================================================ */
    function formatearBs_(n) {
      var v = Number(n);
      if (!isFinite(v)) return '';
      var s = v.toFixed(2).replace('.', ',');
      var partes = s.split(',');
      partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return partes.join(',');
    }

    function limpiarFechaTasa_(s) {
      var t = String(s || '')
        .replace(/,/g, '')
        .replace(/\s+d[ei]\s+(\d{4})\s*$/i, ' $1')
        .replace(/\s+/g, ' ')
        .trim();
      if (t) t = t.charAt(0).toLowerCase() + t.slice(1);
      return t;
    }

    function _htmlTasaBCV() {
      var tasas = {};
      try { tasas = (window.SISTEMA && window.SISTEMA.root && window.SISTEMA.root.tasas) || {}; } catch (e) {}
      var dolar = Number(tasas.dolar);
      if (!isFinite(dolar) || dolar <= 0) return '';
      var fecha = limpiarFechaTasa_(tasas.fechavalor);
      /* R93: la fila es una CITA completa — tipografía .cita en todo
         el texto, en UNA sola fila (nowrap + separador fijo de 7
         espacios duros) y en el color del post, que es la única
         diferencia con una cita normal:
         "Tasa BCV {fecha}       Bs. {valor}". El color viaja inline
         con !important para vencer al !important de .cita del Core. */
      return '<span class="mk-bcv cita" style="color:#f97316 !important;">' +
               'Tasa BCV' + (fecha ? ' ' + escapeHtml(fecha) : '') +
               '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0' +
               'Bs. ' + formatearBs_(dolar) +
             '</span>';
    }

    /* ============================================================
       R92 · DECORADOR DE TABLAS MARKDOWN — marked produce
       <table> sin clases y el navegador las pinta "de fábrica"
       (encabezado centrado, sin bordes). Aquí se visten con las
       tipografías del Core: th → .textoPrimario, td →
       .textoSecundario. Si la tabla tiene 3 columnas (el plan de
       inversión del curso), la última (precios) lleva .subtitulo
       y la tabla .mk-plan-tabla para que el CSS alinee los
       valores a la derecha.
       ============================================================ */
    function _decorarTablasMarkdown(raiz) {
      if (!raiz || !raiz.querySelectorAll) return;
      var tablas = raiz.querySelectorAll('table');
      Array.prototype.forEach.call(tablas, function (tabla) {
        var primera = tabla.rows && tabla.rows[0];
        var esPlan = primera ? (primera.cells.length === 3) : false;
        if (esPlan) tabla.classList.add('mk-plan-tabla');
        Array.prototype.forEach.call(tabla.querySelectorAll('th'), function (th) {
          th.classList.add('textoPrimario');
        });
        Array.prototype.forEach.call(tabla.querySelectorAll('td'), function (td) {
          var esPrecio = esPlan && td.parentNode && td === td.parentNode.cells[td.parentNode.cells.length - 1];
          /* R92: en el plan, la celda de precios SOLO lleva
             .subtitulo — si llevara también .textoSecundario, la
             de Core (más tarde en la hoja) pisaría el 18px. */
          td.classList.add(esPrecio ? 'subtitulo' : 'textoSecundario');
        });
      });
    }

    /* ============================================================
       R93 · DECORADOR DE CITAS MARKDOWN — el dueño pidió que las
       citas (">") lleven su línea a la izquierda y la tipografía
       .cita del Core. Los blockquotes marcados con el separador
       invisible (ZWSP) son las citas de llamado "^": misma
       tipografía, pero SIN línea. El separador se limpia del texto
       para que nunca se pinte. La línea la dibuja Seccion_CSS
       (blockquote con clase .cita); quitarla también es CSS
       (.mk-cita-llamado).
       ============================================================ */
    function _limpiarInvisibles(el) {
      var nodos = el.childNodes;
      for (var i = nodos.length - 1; i >= 0; i--) {
        var nodo = nodos[i];
        if (nodo.nodeType === 3) {
          if (nodo.nodeValue && nodo.nodeValue.indexOf('\u200B') !== -1) {
            var limpio = nodo.nodeValue.split('\u200B').join('');
            if (limpio) { nodo.nodeValue = limpio; } else { el.removeChild(nodo); }
          }
        } else if (nodo.nodeType === 1) { _limpiarInvisibles(nodo); }
      }
    }

    function _decorarCitasMarkdown(raiz) {
      if (!raiz || !raiz.querySelectorAll) return;
      var citas = raiz.querySelectorAll('blockquote');
      Array.prototype.forEach.call(citas, function (cita) {
        cita.classList.add('cita');
        var llamado = false;
        try { llamado = (cita.textContent || '').indexOf('\u200B') !== -1; } catch (e) {}
        if (llamado) {
          _limpiarInvisibles(cita);
          cita.classList.add('mk-cita-llamado');
        }
      });
    }

    function _hoyISO() {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }

    /* ══════════════════════════════════════════════════════════
       R142 · LA VENTA DEL POST EN EL LIENZO — los formateadores
       del slot de la grilla (R140 de Lista) vivos aquí: precio
       formato ML (moneda menor + centavos superíndice) y fecha
       es-VE 12h. Autocontenidos: Seccion no depende de Lista.
       ══════════════════════════════════════════════════════════ */
    var MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    function partesPrecio(valor) {
      var s = String(valor == null ? '' : valor).trim();
      if (!s || !/^[0-9][0-9.,]*$/.test(s)) return null;
      var coma = s.lastIndexOf(',');
      if (coma === -1) return { entero: s, centavos: '' };
      var entero = s.slice(0, coma);
      if (!entero) return null;
      var centavos = s.slice(coma + 1);
      if (centavos.length > 2) centavos = centavos.slice(0, 2);
      return { entero: entero, centavos: centavos };
    }

    function textoFechaEvento(valor) {
      var m = String(valor == null ? '' : valor).trim()
        .match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/);
      if (!m) return '';
      var mes = MESES_CORTOS[parseInt(m[2], 10) - 1];
      if (!mes) return '';
      var txt = parseInt(m[3], 10) + ' ' + mes;
      if (m[4]) {
        var h = parseInt(m[4], 10);
        var h12 = h % 12 || 12;
        txt += ' · ' + h12 + ':' + ('0' + m[5]).slice(-2) + ' ' + (h >= 12 ? 'pm' : 'am');
      }
      return txt;
    }

    /* BADGE DEL LIENZO: mismo contrato del overlay de la grilla
       (badgeDePost de Lista, replicado aquí por la regla «Seccion
       no depende de Lista») buscado en SISTEMA.badges. La fuente
       es meta.idBadge del POSTJSON. Apagado o sin idBadge → sin
       badge. */
    function badgeDePostLienzo(post) {
      var meta = (post && post.postJson && post.postJson.meta) || {};
      var id = String(meta.idBadge || '').trim();
      if (!id) return null;
      var badges = (window.SISTEMA && window.SISTEMA.badges) || [];
      for (var i = 0; i < badges.length; i++) {
        if (badges[i] && badges[i].idBadge === id) {
          if (badges[i].estado === false) return null;
          return badges[i];
        }
      }
      return null;
    }

    /* R203 · CHIP:CATEGORÍA DEL LIENZO — «Servicios: Piñata».
       Los nombres viven en SISTEMA (chips y grupos del Setup),
       replicados aquí por la regla «Seccion no depende de Lista»
       (los mismos que usaba el header del detalle). El chip y el
       grupo viajan en el catálogo: la línea pinta al instante.
       Los dos puntos van PEGADOS a la palabra de la izquierda
       (gramática del dueño). */
    function categoriaDePost(post) {
      if (!post) return '';
      var chips  = post.idChips || [];
      var grupos = post.idGrupo || [];
      if (!chips.length || !grupos.length) return '';

      var chipsSistema = (window.SISTEMA && window.SISTEMA.chips) || [];
      var chipStr = '';
      for (var i = 0; i < chipsSistema.length; i++) {
        if (chipsSistema[i] && chipsSistema[i].idChip === chips[0]) {
          chipStr = chipsSistema[i].titulo || '';
          break;
        }
      }

      var gruposSistema = (window.SISTEMA && window.SISTEMA.grupoJson) || [];
      var grupoStr = '';
      for (var j = 0; j < gruposSistema.length; j++) {
        if (gruposSistema[j] && gruposSistema[j].idGrupo === grupos[0]) {
          grupoStr = gruposSistema[j].titulo || '';
          break;
        }
      }

      if (chipStr && grupoStr) return chipStr + ': ' + grupoStr;
      return chipStr || grupoStr || '';
    }

    /* EL BADGE DEL POST, POR SU NOMBRE (orden del dueño): igual
       que NUEVO/USADO se muestran en el lienzo, el badge asignado
       al post (si existe y está activo) se muestra en el MISMO
       slot con SU título, SU glifo y SU maestra de color — la
       MISMA voz de las cards (el mapa se replica aquí: Seccion no
       depende de Lista). La clase la elige el ID DECLARADO
       (idBadge), NUNCA el texto; el TEXTO es SIEMPRE el que llega
       de la BD. En venta, NUEVO/USADO conservan su «Artículo »
       delante y sus maestras badgeVenta del Core, intactas. */
    function claseGlifoDeBadgeLienzo(idBadge) {
      if (idBadge === 'po')   return { clase: 'badgePopular',      glifo: 'estrellaLineal' };
      if (idBadge === 'promo') return { clase: 'badgePromocion',   glifo: 'promocion' };
      if (idBadge === 'ul')   return { clase: 'badgeUltimo',       glifo: 'reloj' };
      if (idBadge === 'pr')   return { clase: 'badgeProximamente', glifo: 'calendario' };
      if (idBadge === 'nu')   return { clase: 'badgeVentaNuevo',   glifo: 'badgeCheck' };
      if (idBadge === 'us')   return { clase: 'badgeVentaUsado',   glifo: 'reloj' };
      return null;
    }

    function badgeLienzo(badge) {
      if (!badge) return null;
      var cfg = claseGlifoDeBadgeLienzo(String(badge.idBadge || '').trim());
      if (!cfg) return null;
      var esVenta = cfg.clase === 'badgeVentaNuevo' || cfg.clase === 'badgeVentaUsado';
      var texto = esVenta ? 'Artículo ' + badge.titulo : badge.titulo;
      return '<span class="lv-etiqueta ' + cfg.clase + '">' +
               '<span class="lv-etiqueta-glifo" data-glifo="' + cfg.glifo + '" aria-hidden="true"></span>' +
               escapeHtml(texto) +
             '</span>';
    }

    function buildVentaLienzo(post) {
      /* La meta del detalle manda (fresca); la fila del catálogo
         horneada (R140) es el respaldo natural — el dato sale
         aunque el detalle llegue sin postJson. Sin etiqueta, sin
         precio y sin fecha legibles, el bloque no nace: el «A
         consultar» es de la card de la grilla, nunca del lienzo. */
      var meta     = (post && post.postJson && post.postJson.meta) || {};
      var precio   = partesPrecio(meta.precioVenta)     || partesPrecio(post && post.precioVenta);
      var fecha    = textoFechaEvento(meta.fechaEvento) || textoFechaEvento(post && post.fechaEvento);
      var etiqueta = badgeLienzo(badgeDePostLienzo(post));
      if (!etiqueta && !precio && !fecha) return '';
      var moneda = String(meta.monedaVenta || (post && post.monedaVenta) || '$');
      var html = '<div class="lienzo-venta">';
      if (precio) {
        /* R200 · el precio viste la maestra .precioPost (el doble
           de .precio: 36px · 600 · tinta, centralizada en Core). */
        html += '<div class="lv-precio precioPost">' +
                  '<span class="precio-moneda">' + escapeHtml(moneda || '$') + '</span>' +
                  '<span class="precio-entero">' + escapeHtml(precio.entero) + '</span>';
        if (precio.centavos) {
          html += '<span class="precio-centavos">' + escapeHtml(precio.centavos) + '</span>';
        }
        html += '</div>';
      }
      if (etiqueta) {
        /* R201 · el badge baja DEBAJO del precio (orden del dueño:
           título → precio → badge → fecha); sin precio, abre el
           bloque él solo — también en posts que no son de venta. */
        html += '<div class="lv-etiqueta-fila">' + etiqueta + '</div>';
      }
      if (fecha) {
        /* R200 · la fecha sigue en su sitio, ahora bajo el badge:
           misma .subtitulo y glifo calendario de siempre. */
        html += '<div class="lv-fecha subtitulo">' +
                '<span class="lv-fecha-glifo" data-glifo="calendario" aria-hidden="true"></span>' +
                escapeHtml(fecha) +
                '</div>';
      }
      html += '</div>';
      return html;
    }

    /* ============================================================
       R219 · LA VALORACIÓN SON LOS LIKES (orden del dueño): la
       estrella sólida de siempre + el contador ENTERO en la
       maestra .cita — la misma gramática métrica de la lista
       (estrella ámbar #fbbf24, contador en voz suave que no
       opaca). El dueño pidió buscarle lugar en el lienzo: la fila
       vive ENTRE la venta y las acciones — métrica en la zona de
       datos, acción en su fila, el mismo orden métrica→estado que
       la card de la grilla (precio → likes → badge). El número
       sale del post del detalle si lo trae y, si no, de la fila
       horneada del catálogo (R140) — la misma filosofía de
       buildVentaLienzo. Sin likes la fila NO nace: la prueba
       social nunca se muestra vacía. Viaja con data-post para que
       la sincronización de estrellas la repinte al cerrar.
       ============================================================ */
    function buildLikesLienzo(post) {
      var fila = buscarPost(post && post.id);
      var like = Number((post && post.like) || (fila && fila.like)) || 0;
      if (like <= 0) return '';
      return '<div class="mk-likes-lienzo" id="lienzoLikes" data-post="' +
             escapeHtml(post.id) + '">' +
               '<span class="mk-likes-glifo" data-glifo="estrella" aria-hidden="true"></span>' +
               '<span class="mk-likes-num cita">' + like + '</span>' +
             '</div>';
    }

    function buildPresentacion() {
      var post = postActivo;
      if (!post) return '';
      var pj   = post.postJson || {};
      var meta = pj.meta || {};
      var imagenes = Array.isArray(meta.imagenes) ? meta.imagenes : [];
      /* R203 · INTERCAMBIO (orden del dueño): el TÍTULO del post
         subió al HEADER (lo pinta Lista_Detallle junto al chevron,
         con la maestra .subtitulo). DEBAJO DE LA IMAGEN va el CHIP
         y la CATEGORÍA — «Servicios: Piñata», con los dos puntos
         PEGADOS a la palabra de la izquierda (gramática del
         dueño; el « : » suelto que había en el header murió con el
         intercambio) — vistiendo la maestra .textoPrimario tal
         cual, la misma letra del título de la card. La categoría
         es el primer GRUPO del post; chip y grupo viajan en el
         catálogo, así que la línea pinta AL INSTANTE (skeleton
         incluido), sin esperar el detalle. El título largo del
         post sigue vivo donde su texto importa: el sheet de la
         descripción completa. */
      var categoria = categoriaDePost(post);
      var markdown = String(meta.markdown  || '').trim();
      var html = '';

      var hero = _buildHero(imagenes);
      /* R200/R203 · la caja de imagen PRIMERO (full-bleed 1:1,
         R199) y el chip:categoría DEBAJO, vistiendo la maestra
         .textoPrimario tal cual — nada mezclado con otra
         tipografía. */
      if (hero) { html += '<div class="app-hero-wrap">' + hero + '</div>'; }
      /* R220 · EL GRUPO Y SU ESTRELLA EN LA MISMA FILA (orden del
         dueño, P6): el título/grupo (primera fila de texto bajo la
         imagen) a la izquierda y la VALORACIÓN (likes) a la
         DERECHA del mismo renglón (.mk-fila-grupo). La fila de
         likes SALIÓ de .mk-info — ya no es fila propia entre la
         venta y las acciones. Sin likes la fila no nace (R219) y
         el renglón queda como el título de siempre. */
      html += '<div class="mk-fila-grupo">';
      if (categoria) { html += '<h1 class="mk-titulo-post textoPrimario">' + escapeHtml(categoria) + '</h1>'; }
      html += buildLikesLienzo(post);
      html += '</div>';
      html += '<div class="mk-info">';
      /* R142/R200 · la venta del post (etiqueta, precio y/o fecha
         es-VE) vive debajo del título. */
      html += buildVentaLienzo(post);
      /* R200 · fila de acciones del post. La CAJA DE PROMO MURIÓ
         (orden del dueño): la promo del post no se pinta más en
         el lienzo. La línea divisoria y la fila van juntas: la
         divisora cierra la sección de arriba. */
      html += buildAccionesLienzo(post, markdown);
      html += '</div>';
      return html;
    }

    /* ============================================================
       R200 · FILA DE ACCIONES DEL POST — cajitas blancas de
       tamaño FIJO (un tercio de la fila cada una; con 1, 2 o 3
       botones SIEMPRE el mismo tamaño, como la referencia del
       dueño), icono naranja #EA580C arriba y letra .textoPrimario
       debajo. R201 · la línea divisoria que iba antes MURIÓ (no
       se veía bien, orden del dueño): el aire vertical se
       mantiene con el margen propio de la fila (26px).
       R219 · «Más info» → abre el sheet de la descripción completa
         (abrirSheetDesc): SOLO si el post trae markdown, igual
         que el enlace «Ver descripción completa» que reemplaza.
         El texto dejó de decir «Descripción» (orden del dueño):
         el botón promete el RESULTADO («más información»), no el
         tipo de contenido — el sheet puede traer más que la
         descripción cruda. El glifo y el id no cambian.
       · Horarios    → abre el sheet de HORARIOS DISPONIBLES
         (abrirSheetHorarios, R204): SOLO si el post trae
         PLANJSON con al menos una fila de cupos > 0. Filas en
         cero quedan fuera del sheet (el título dice
         «disponibles»).
         R206 · plan con filas pero TODO en cupo cero → el botón
         SE MUESTRA pero INACTIVO (disabled, sin acción): el
         espejo del CTA agotado de Core_Post_Script, que así lo
         hace con meta.ctaInactivo cuando los cupos llegan a
         cero. El tenue lo pinta la regla .mk-accion:disabled de
         Seccion_CSS (un solo look para la fila de acciones).
         Sin PLANJSON → sin botón (no hay horarios que mostrar).
       · Promoción   → abre el sheet de PROMOCIONES ACTIVAS
         (abrirSheetPromos, R205): SOLO si el POSTJSON trae el
         bloque promocion como ARRAY con al menos una entrada con
         contenido real (título o descripción). La regla R202 se
         conserva en espíritu — el blob de la plantilla del editor
         (strings vacíos) no cuenta — y el chequeo viejo del
         OBJETO único murió con la reestructuración: ahora es un
         array de {glifo, titulo, descripcion}. Un array vacío o
         todo vacío NO crea el botón (el sheet jamás abre mudo).
         Sin promocion en el JSON → sin botón, como siempre.
       Sin botones no hay fila.
       ============================================================ */
    /* R205 · FILTRO DE PROMOCIONES VÁLIDAS (compartido por el
       botón y el sheet): el bloque promocion es un ARRAY y una
       entrada cuenta solo si trae título o descripción con
       contenido. Devuelve el array de válidas o null si ninguna
       queda — la misma honestidad de planConCupos (R204). */
    function promoValidas(promocion) {
      if (!Array.isArray(promocion)) return null;
      var validas = [];
      promocion.forEach(function (p) {
        if (p && (String(p.titulo || '').trim() || String(p.descripcion || '').trim())) {
          validas.push(p);
        }
      });
      return validas.length ? validas : null;
    }
    function buildAccionesLienzo(post, markdown) {
      var pj    = (post && post.postJson) || {};
      var promos = promoValidas(pj.promocion);
      /* R206 · el plan bruto y el plan disponible viajan separados:
         el disponible abre el sheet; el bruto sin disponible
         (filas todas en cupo cero) solo enciende el botón inactivo. */
      var planBruto = (post && Array.isArray(post.planJson)) ? post.planJson : [];
      var plan  = planConCupos(planBruto);
      var planAgotado = !plan && planBruto.length > 0;

      var botones = '';
      if (markdown) {
        botones += '<button type="button" class="mk-accion" id="postVerMas">' +
                     '<span class="mk-accion-glifo" data-glifo="descripcion" aria-hidden="true"></span>' +
                     '<span class="mk-accion-texto textoPrimario">Más info</span>' +
                   '</button>';
      }
      if (plan) {
        botones += '<button type="button" class="mk-accion" id="postHorarios">' +
                     '<span class="mk-accion-glifo" data-glifo="reloj" aria-hidden="true"></span>' +
                     '<span class="mk-accion-texto textoPrimario">Horarios</span>' +
                   '</button>';
      } else if (planAgotado) {
        /* Inactivo como el CTA agotado: disabled no dispara click
           (ni toque ni teclado) — la fila no abre el sheet. */
        botones += '<button type="button" class="mk-accion" id="postHorarios" disabled aria-disabled="true">' +
                     '<span class="mk-accion-glifo" data-glifo="reloj" aria-hidden="true"></span>' +
                     '<span class="mk-accion-texto textoPrimario">Horarios</span>' +
                   '</button>';
      }
      if (promos) {
        botones += '<button type="button" class="mk-accion" id="postPromo">' +
                     '<span class="mk-accion-glifo" data-glifo="promocion" aria-hidden="true"></span>' +
                     '<span class="mk-accion-texto textoPrimario">Promoción</span>' +
                   '</button>';
      }
      if (!botones) return '';
      return '<div class="mk-acciones">' + botones + '</div>';
    }

    function buildPartner() {
      var post = postActivo;
      if (!post) return '';
      var partner = buscarPartner(post.idPartner);
      if (!partner) return '';
      var pj = partner.partnerJson || {};
      var nombre = String(partner.nombre || '').trim();
      var eslogan = String(pj.esloganPartner || '').trim();
      var avatar = String(partner.avatar || '').trim();

      var meta = (post.postJson || {}).meta || {};
      var colorArr = meta.color || [];
      var colorOficial = colorArr[0] || '#475569';
      var colorPastel = colorArr[1] || '#f1f5f9';

      /* R82: sin hairline propia — la divisora que cierra la info
         del producto queda debajo del CTA, justo antes del partner. */
      var html = '<div class="mk-partner-row" id="lienzoPartnerFila" style="--post-color:' + escapeHtml(colorOficial) + '; --post-pastel:' + escapeHtml(colorPastel) + ';">';
      html +=   '<div class="mk-partner-avatar">';
      /* AVATAR: con datos, la imagen dentro del círculo; sin
         datos, la inicial del NOMBRE del partner. */
      if (avatar) {
        html +=     '<img class="mk-partner-img" src="' + escapeHtml(avatar) + '" alt="" />';
      } else {
        var inicial = nombre ? nombre.charAt(0).toUpperCase() : 'P';
        html +=     '<span class="mk-partner-initial">' + escapeHtml(inicial) + '</span>';
      }
      html +=     '<span class="mk-partner-verified-badge" data-glifo="badgeCheck" aria-label="Verificado"></span>';
      html +=   '</div>';
      html +=   '<div class="mk-partner-info">';
      /* R88: .subtitulo (18px/300) con el color del post. */
      html +=     '<div class="subtitulo" style="color: var(--post-color) !important;">' + escapeHtml(nombre) + '</div>';
      if (eslogan) { html +=   '<div class="textoSecundario" style="font-size:12px !important;">' + escapeHtml(eslogan) + '</div>'; }
      html +=   '</div>';
      html +=   '<span class="mk-partner-chevron">›</span>';
      html += '</div>';
      return html;
    }

    function buildCTA() {
      var post = postActivo;
      if (!post) return '';
      var pj = post.postJson || {};
      var meta = pj.meta || {};
      
      /* R197 · SIN TEXTO INVENTADO: el texto del CTA es SIEMPRE el
         de la BD (meta.cta). */
      var ctaTexto = String(meta.cta || '').trim();
      var dudaTexto = String(meta.duda || '').trim();
      var hayDuda = dudaTexto.length > 0;

      var html = '<div class="mk-cta-section">';

      /* R201 · la FLECHA murió: el CTA habla solo, con su texto
         centrado — criterio ML/Yummy (ninguno usa flecha). */
      html += '<button type="button" class="cta-reservar mk-cta-button" aria-label="Reservar cupo">';
      html +=   '<span class="cta-reservar-texto botonPrimario">' + escapeHtml(ctaTexto) + '</span>';
      html += '</button>';

      /* R134 · la duda vive DEBAJO del CTA, pintada como chip del
         formulario (caja .chip-form de Reserva_CSS + letra
         .chipsFormulario del Core). La ACCIÓN quedó intacta: el
         click lo sigue delegando Core_Script por .cta-duda. */
      if (hayDuda) {
        html += '<button type="button" class="cta-duda chipsFormulario">' + escapeHtml(dudaTexto) + '</button>';
      }
      
      html += '</div>';
      /* R82: divisora debajo del CTA — aquí termina la info del
         producto o servicio y empieza la sección del partner. */
      html += '<div class="mk-hairline"></div>';
      return html;
    }

    function buildUbicacion() {
      var post = postActivo;
      if (!post) return '';
      var partner = buscarPartner(post.idPartner);
      var pj = (partner && partner.partnerJson) ? partner.partnerJson : {};
      var direccion = String(pj.direccion || '').trim();
      if (!direccion) return '';
      var ciudad = String(pj.ciudad || '').trim();
      var municipio = String(pj.municipio || '').trim();
      var estado = String(pj.estado || '').trim();
      var dirCompleta = [direccion, ciudad, municipio, estado].filter(Boolean).join(', ');
      var urlMaps = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dirCompleta);

      var html = '<div class="mk-location-section">' +
                '<div class="mk-location">' +
                  '<span class="mk-location-icon" data-glifo="ubicacion"></span>' +
                  '<div class="mk-location-content">' +
                    '<p class="textoPrimario" style="margin:0 !important;">' + escapeHtml(direccion) + '</p>' +
                    '<a href="' + urlMaps + '" target="_blank" rel="noopener" class="enlacesOpciones" style="text-decoration: none;">Ver cómo llegar</a>' +
                  '</div>' +
                '</div>' +
              '</div>';
      /* R82: divisora debajo de la dirección — aquí termina la
         sección del partner. */
      html += '<div class="mk-hairline"></div>';
      return html;
    }

    function buildQandA() {
      /* R77: la sección Q&A completa la construye window.Pregunta
         (campo en el lienzo + sheet de lectura). */
      if (window.Pregunta && typeof window.Pregunta.buildHTML === 'function') {
        return window.Pregunta.buildHTML();
      }
      return '';
    }

    /* R217 · VISTA DEL CHIP DEL POST ABIERTO — la MISMA gramática
       de vistaDeChip de Lista, replicada aquí (Seccion no depende
       de Lista): el campo vista del chip en CHIPSJSON manda; sin
       chip o desconocido → 'lista'. El chip que gobierna las
       relacionadas es EL DEL POST ABIERTO: el activo si el post
       vive en él y, si no, el primero del post — la MISMA regla
       con la que irAPost sincroniza la tira de chips. */
    function chipVistoDelPost(post) {
      var chipsPost = (post && Array.isArray(post.idChips)) ? post.idChips : [];
      if (!chipsPost.length) return '';
      var activo = (window.Chips && typeof window.Chips.getChipActivo === 'function')
        ? window.Chips.getChipActivo() : null;
      return (activo && chipsPost.indexOf(activo) !== -1) ? activo : chipsPost[0];
    }

    function vistaDelChipDelPost(post) {
      var chipVisto = chipVistoDelPost(post);
      if (!chipVisto) return 'lista';
      var chips = (window.SISTEMA && window.SISTEMA.chips) || [];
      for (var i = 0; i < chips.length; i++) {
        if (chips[i] && chips[i].idChip === chipVisto) {
          return String(chips[i].vista || '').trim().toLowerCase() === 'grilla'
            ? 'grilla'
            : 'lista';
        }
      }
      return 'lista';
    }

    /* R217 · BADGE DE LA RELACIONADA — el MISMO badge de la card de
       la grilla (maestras del Core por idBadge, glifo 12px, gap
       5px: el slot .grilla-badge-card de Lista_CSS pinta igual en
       el lienzo), pero SIN el prefijo «Artículo»: por el tamaño de
       la card, el texto va solo, orden del dueño. La fila del
       catálogo ya viaja con idBadge horneado (R205); apagado en la
       BD o sin mapa de glifo → sin badge. */
    function badgeRelacionada(p) {
      var id = String((p && p.idBadge) || '').trim();
      if (!id) return '';
      var badges = (window.SISTEMA && window.SISTEMA.badges) || [];
      for (var i = 0; i < badges.length; i++) {
        if (badges[i] && badges[i].idBadge === id) {
          if (badges[i].estado === false) return '';
          var cfg = claseGlifoDeBadgeLienzo(id);
          if (!cfg) return '';
          return '<span class="grilla-badge-card ' + cfg.clase + '">' +
                   '<span class="grilla-badge-glifo" data-glifo="' + cfg.glifo + '" aria-hidden="true"></span>' +
                   escapeHtml(badges[i].titulo) +
                 '</span>';
        }
      }
      return '';
    }

    /* ============================================================
       R218 · LA MINICARD ÚNICA — LA CARD DE LA GRILLA dentro de una
       card de 3 por fila. ÚNICA FUENTE de la anatomía: la usa el
       cross-sell del post (buildCrossSellHTML) y el PERFIL DEL
       VENDEDOR (Partner_Script la pide por window.Secciones).
       LAS 3 FILAS + badge, exactamente como la card de la grilla:
       · FILA 1 · la FOTO 1:1 con skeleton (el ancho manda: aspect-
         ratio 1/1 en el CSS) — la MISMA cascada por vista del chip
         del post (R217): LISTA → partner → imagen[0] → inicial;
         GRILLA → imagen[0] → default del Setup.
       · FILA 2 · título .cita a UNA fila (orden R217).
       · FILA 3 · LA DEL CHIP (el MISMO chip que decide la cascada):
         CURSOS Y SERVICIOS ('cu'/'se') → nombre del partner (.cita,
         solo si hay nombre — igual que la grilla, orden del dueño
         R218); el resto → slot de precio → fecha del evento → «A
         consultar» (las clases de la grilla: moneda + entero +
         centavos, glifo de calendario).
       · BADGE · el del post SIN «Artículo» (orden del dueño), con
         el -6px del clúster compacto ahora que hay fila 3 encima.
       ============================================================ */

    /* El MISMO slot de la grilla (Lista_Script.slotPrecioFecha es
       privado de su módulo): aquí viven las mismas piezas, con las
       MISMAS clases de la grilla para pintar igual. */
    function slotPrecioFechaMinicard(p) {
      var precio = partesPrecio(p.precioVenta);
      if (precio) {
        var html = '<span class="grilla-precio precio">' +
          '<span class="precio-moneda">' + escapeHtml(p.monedaVenta || '$') + '</span>' +
          '<span class="precio-entero">' + escapeHtml(precio.entero) + '</span>';
        if (precio.centavos) {
          html += '<span class="precio-centavos">' + escapeHtml(precio.centavos) + '</span>';
        }
        return html + '</span>';
      }

      var fecha = textoFechaEvento(p.fechaEvento);
      if (fecha) {
        return '<span class="grilla-fecha subtitulo">' +
               '<span class="grilla-fecha-glifo" data-glifo="calendario" aria-hidden="true"></span>' +
               escapeHtml(fecha) +
               '</span>';
      }

      return '<span class="grilla-consulta subtitulo">A consultar</span>';
    }

    /* FILA 3 según el CHIP del post: partner para CURSOS Y
       SERVICIOS (R218, orden del dueño — la misma regla que la
       grilla), slot de precio/fecha para todos los demás chips.
       Sin nombre de partner → sin fila, igual que la grilla. */
    function filaTresMinicard(p) {
      var chip = chipVistoDelPost(p);
      if (chip === 'cu' || chip === 'se') {
        var partner = buscarPartner(p.idPartner);
        var nombreP = (partner && partner.nombre) ? String(partner.nombre).trim() : '';
        return nombreP
          ? '<span class="grilla-partner cita">' + escapeHtml(nombreP) + '</span>'
          : '';
      }
      return slotPrecioFechaMinicard(p);
    }

    /* El CUERPO de la minicard (las 3 filas + badge, SIN el botón:
       el botón lo arma cada módulo con su atributo de navegación).
       Devuelve también la inicial y los colores para que el botón
       viaje con data-inicial (la red de seguridad) y las variables
       del banner tintado. */
    function minicardPost(p) {
      var esGrillaRel = vistaDelChipDelPost(p) === 'grilla';
      var titulo  = p.titulo || p.id;
      var inicial = (titulo.charAt(0) || '?').toUpperCase();
      var partner = buscarPartner(p.idPartner);
      var avatar  = (partner && partner.avatar) ? String(partner.avatar).trim() : '';
      var imgPost = (p.tieneImagen === true && p.imagen) ? String(p.imagen) : '';

      var src = '', origen = '';
      if (!esGrillaRel) {
        src = avatar || imgPost;            /* cascada LISTA */
        origen = avatar ? 'partner' : 'post';
      } else {
        var appF = (window.SISTEMA && window.SISTEMA.root && window.SISTEMA.root.app) || {};
        src = p.imagen || String(appF.imagenPostDefault || '').trim();  /* cascada GRILLA */
        origen = 'post';
      }

      var html = '<div class="mk-cross-top">';
      if (src) {
        html += '<span class="grilla-foto-skeleton" aria-hidden="true"></span>';
        html += '<img class="mk-cross-img" data-origen="' + origen + '"' +
                ((!esGrillaRel && avatar && imgPost) ? ' data-img-post="' + escapeHtml(imgPost) + '"' : '') +
                ' src="' + escapeHtml(src) + '" alt="" loading="lazy" decoding="async">';
      } else {
        html += '<div class="mk-cross-avatar">' + escapeHtml(inicial) + '</div>';
      }
      html += '</div>';
      html += '<div class="mk-cross-name cita">' + escapeHtml(titulo) + '</div>';
      html += filaTresMinicard(p);
      /* R219 · la VALORACIÓN (likes) hereda la fila de la grilla:
         la minicard es la card de la grilla en miniatura (R218) y
         ahora también en su métrica — estrella sólida + contador
         ENTERO en .cita, entre la fila del chip y el badge. Sin
         likes la fila NO nace. */
      var likeRel = Number(p.like) || 0;
      if (likeRel > 0) {
        html += '<span class="grilla-likes">' +
                  '<span class="grilla-likes-glifo" data-glifo="estrella" aria-hidden="true"></span>' +
                  '<span class="grilla-likes-num cita">' + likeRel + '</span>' +
                '</span>';
      }
      html += badgeRelacionada(p);

      return {
        inicial: inicial,
        color:   p.colorOficial || '#475569',
        claro:   p.colorClaro   || '#f1f5f9',
        pastel:  p.colorPastel  || (p.colorClaro || '#f1f5f9'),
        html:    html
      };
    }

    /* RED DE SEGURIDAD de la cascada (la MISMA de la lista y la
       grilla): la foto que llega retira el skeleton; la que falla
       cede al siguiente eslabón — partner → imagen del post →
       inicial del título (data-inicial del botón). La llaman el
       cross-sell del post y el perfil del vendedor. */
    function engancharFotosMinicard(root) {
      root.querySelectorAll('.mk-cross-img').forEach(function (img) {
        var retirar = function () {
          var top = img.parentNode; if (!top) return;
          var sk = top.querySelector('.grilla-foto-skeleton');
          if (sk && sk.parentNode) sk.parentNode.removeChild(sk);
        };
        img.addEventListener('load', retirar);
        img.addEventListener('error', function () {
          var top = img.parentNode; if (!top) return;
          var card = img.closest('.mk-cross-card');
          var inicial = card ? (card.getAttribute('data-inicial') || '?') : '?';
          if (img.getAttribute('data-origen') === 'partner' && img.getAttribute('data-img-post')) {
            img.setAttribute('data-origen', 'post');
            img.src = img.getAttribute('data-img-post');
          } else {
            retirar();
            top.innerHTML = '<div class="mk-cross-avatar">' + escapeHtml(inicial) + '</div>';
          }
        });
      });
    }

    function buildCrossSellHTML(ids) {
      if (!ids || !ids.length) return '';
      /* R83: devuelve solo la cabeza y las tarjetas — el wrapper
         de la sección pintada lo arma buildCrossSell para abrigar
         también a In Company y Servy publicidad. R217/R218 · LAS
         TARJETAS COCINAN COMO SU CHIP (el ancho NO cambia: 3 por
         fila) y el cuerpo ES LA CARD DE LA GRILLA (minicardPost:
         foto 1:1 + título .cita + fila 3 del chip + badge sin
         «Artículo»). */
      var html = '<div class="mk-section mk-rel-cabeza"><h2 class="titulo" style="margin:0;">Publicaciones relacionadas</h2></div>';
      html += '<div class="mk-cross-row">';
      ids.forEach(function (id) {
        var p = buscarPost(id);
        if (!p) return;
        var mc = minicardPost(p);
        html += '<button type="button" class="mk-cross-card" data-post-solicitado="' + escapeHtml(p.id) + '" data-inicial="' + escapeHtml(mc.inicial) + '" style="--post-color:' + escapeHtml(mc.color) + '; --post-claro:' + escapeHtml(mc.claro) + '; --post-pastel:' + escapeHtml(mc.pastel) + ';">' + mc.html + '</button>';
      });
      html += '</div>';
      return html;
    }

    function buildInCompanyButton() {
      return '<div class="mk-section" style="padding-top:10px;">' +
          '<button type="button" class="cross-incompany" data-post-incompany="' + ID_POST_INCOMPANY + '">' +
            '<div class="ci-info"><span class="ci-titulo textoSecundario">¿Buscas capacitar a todo tu equipo?</span><span class="ci-cta textoPrimario">Conoce In Company</span></div>' +
            '<span class="ci-boton"><span data-glifo="flechaVer" style="width:18px; height:18px; display:block;"></span></span>' +
          '</button></div>';
    }

    /* R141 · TEXTOS ÁGILES DEL BLOQUE ASESOR — cero texto en el
       código: la pregunta vive en CHIPSJSON.crossSell del chip del
       post (viaja en SISTEMA.chips) y el CTA en ROOTJSON.app.
       crossSellCta (viaja en SISTEMA.root.app, la misma ruta del
       color primario R140). Sin dato de BD no hay bloque y NO hay
       texto de respaldo: todo el texto lo manda el dueño. */
    function preguntaCrossSell(post) {
      var chipsPost = (post && post.idChips) || [];
      var catalogo  = (window.SISTEMA && window.SISTEMA.chips) || [];
      for (var i = 0; i < chipsPost.length; i++) {
        for (var j = 0; j < catalogo.length; j++) {
          var c = catalogo[j];
          if (c && c.idChip === chipsPost[i] && c.crossSell) return String(c.crossSell);
        }
      }
      return '';
    }

    function ctaCrossSell() {
      var app = (window.SISTEMA && window.SISTEMA.root && window.SISTEMA.root.app) || null;
      return (app && app.crossSellCta) ? String(app.crossSellCta) : '';
    }

    function buildBloqueAsesor(post) {
      /* R83: el Servy publicidad lleva el MISMO botón blanco
         redondo del In Company (.ci-boton) en vez de la flecha
         suelta. R141: los dos textos llegan de la BD (pregunta del
         chip + CTA del app) y la opción se pinta en TODOS los
         posts, no solo en Servicios. */
      var pregunta = preguntaCrossSell(post);
      var cta      = ctaCrossSell();
      if (!pregunta || !cta) return '';
      return '<div class="mk-section" style="padding-top:10px;">' +
          '<button type="button" class="bloque-asesor" id="bloqueAsesor">' +
            '<span class="bloque-asesor-icono" data-glifo="userPlus"></span>' +
            '<span class="bloque-asesor-info"><span class="bloque-asesor-titulo textoPrimario">' + escapeHtml(pregunta) + '</span><span class="bloque-asesor-sub textoSecundario">' + escapeHtml(cta) + '</span></span>' +
            '<span class="ci-boton"><span data-glifo="flechaVer" style="width:18px; height:18px; display:block;"></span></span>' +
          '</button></div>';
    }

    function buildCrossSell() {
      var post = postActivo;
      if (!post) return '';
      var pj = post.postJson || {};
      var ids       = Array.isArray(pj.crosssell) ? pj.crosssell : [];
      var inCompany = pj.inCompany === true;
      /* R141: la opción ya NO es exclusiva de Servicios — se pinta
         en TODOS los posts al final de la sección; en Cursos queda
         DEBAJO de In Company (el orden que ya pintaba: tarjetas →
         In Company → opción del chip). Sin textos en la BD, sin
         bloque (buildBloqueAsesor devuelve ''). */
      var tarjetas  = buildCrossSellHTML(ids);
      var inCo      = inCompany ? buildInCompanyButton() : '';
      var asesor    = buildBloqueAsesor(post);
      if (!tarjetas && !inCo && !asesor) return '';
      /* R83: la sección pintada abriga a las tarjetas relacionadas
         Y también a In Company y Servy publicidad. */
      var html = '<div class="mk-rel-section">';
      if (tarjetas) { html += tarjetas; }
      if (inCo)     { html += inCo; }
      if (asesor)   { html += asesor; }
      html += '</div>';
      return html;
    }

    var descSheetRoot = null;
    var descFadeEnganchado = false;

    /* R136 · DRAG DE CIERRE del sheet de descripción — misma
       mecánica EXACTA de los sheets del menú global
       (Global_Sheet_Script) y de reserva (Reserva_Sheet_Script):
       el gesto nace en la franja superior (handle) o en el
       contenido cuando está arriba del todo; mientras arrastra,
       el sheet OBEDECE al dedo frame a frame (sin transición,
       transform inline) y al soltar decide la inercia o la
       posición (umbral del 30%). */
    var descSheet        = null;
    var descContent      = null;
    var descHandleArea   = null;
    var descDragActivo   = false;
    var descDragMoved    = false;
    var descDragPointerId = null;
    var descDragStartY   = 0;
    var descDragUltimoY  = 0;
    var descDragUltimoT  = 0;
    var descDragVelocidad = 0;
    var descDragDesdeHandle = false;
    var DESC_UMBRAL_VELOCIDAD = 0.5;
    var DESC_UMBRAL_DRAG      = 6;

    /* R204 · REVISIÓN DE OVERLAYS del sheet del post, compartida
       por descripción y horarios: el fade se retira (.fin) al
       llegar al final del scroll — o de una vez si el contenido
       no desborda, caso de una lista corta de horarios — y el
       volver-arriba aparece pasado ~120px. 0 llamadas a la BD. */
    function revisarOverlaysSheetPost(content) {
      var fade = document.getElementById('postDescSheetFade');
      var top  = document.getElementById('postDescSheetTop');
      var alFinal = (content.scrollTop + content.clientHeight) >= (content.scrollHeight - 4);
      if (fade) fade.classList.toggle('fin', alFinal);
      if (top)  top.classList.toggle('visible', content.scrollTop > 120);
    }

    function _construirDescSheet() {
      if (descSheetRoot) return descSheetRoot;
      var area = document.querySelector('.area-contenido') || document.body;
      descSheetRoot = document.createElement('div');
      descSheetRoot.className = 'mk-sheet-root';
      descSheetRoot.id = 'postDescSheetRoot';
      /* R95: fade y volver-arriba son OVERLAYS del .mk-sheet
         (hermanos del content que scrollea): el degradado vive
         pegado al borde inferior visible y el botón circular
         (abajo a la derecha desde la R96). El scroll del content
         maneja a ambos. */
      descSheetRoot.innerHTML = '<div class="mk-sheet-backdrop" id="postDescSheetBackdrop"></div>' +
        '<div class="mk-sheet" id="postDescSheet"><div class="mk-sheet-handle-area"><div class="mk-sheet-handle"></div></div>' +
          '<button type="button" class="mk-sheet-close" id="postDescSheetClose" data-glifo="close"></button>' +
          '<button type="button" class="mk-sheet-top" id="postDescSheetTop" data-glifo="flechaArriba" aria-label="Volver arriba"></button>' +
          '<div class="mk-sheet-content" id="postDescSheetContent"></div>' +
          '<div class="mk-sheet-fade" id="postDescSheetFade"></div></div>';
      area.appendChild(descSheetRoot);
      if (typeof window.pintarGlifos === 'function') window.pintarGlifos(descSheetRoot);
      descSheetRoot.querySelector('#postDescSheetBackdrop').addEventListener('click', cerrarSheetDesc);
      descSheetRoot.querySelector('#postDescSheetClose').addEventListener('click', cerrarSheetDesc);

      /* R136 · ganchos del drag de cierre: franja superior y
         contenido (el content decide según su scroll, igual que
         en el sheet del menú global). */
      descSheet      = descSheetRoot.querySelector('.mk-sheet');
      descContent    = descSheetRoot.querySelector('#postDescSheetContent');
      descHandleArea = descSheetRoot.querySelector('.mk-sheet-handle-area');
      descHandleArea.addEventListener('pointerdown', descOnHandleDown);
      descContent.addEventListener('pointerdown', descOnContentDown);
      return descSheetRoot;
    }

    function abrirSheetDesc() {
      if (!postActivo) return;
      var root = _construirDescSheet(); if (!root) return;
      var pj = postActivo.postJson || {}; var meta = pj.meta || {};
      /* R186 · mismo respaldo del lienzo: el título del sheet de
         la descripción completa es el mismo que ya se pintó
         arriba en el lienzo. */
      var titulo = String(meta.tituloPost || postActivo.titulo || '').trim(); var markdown = String(meta.markdown || '').trim();
      if (!markdown) return;
      var content = root.querySelector('#postDescSheetContent');
      /* R204 · la descripción vuelve a su altura de siempre (90%):
         el modificador .ajustada es exclusivo del sheet horarios. */
      var sheetEl = root.querySelector('#postDescSheet');
      if (sheetEl) sheetEl.classList.remove('ajustada');
      var html = ''; if (titulo) html += '<h2 class="tituloPost" style="margin-bottom:16px;">' + escapeHtml(titulo) + '</h2>';
      html += '<div class="textoPrimario">' + _renderMarkdown(markdown, meta) + '</div>';
      content.innerHTML = html;

      /* R92: colores del post + tablas vestidas también en el
         sheet de la descripción completa. R93: citas del markdown
         (> con línea, ^ sin línea) vestidas con .cita. */
      try {
        var colorArrC = (pj.meta && pj.meta.color) || [];
        content.style.setProperty('--post-color',  String(colorArrC[0] || postActivo.colorOficial || '#475569'));
        content.style.setProperty('--post-pastel', String(colorArrC[1] || postActivo.colorPastel || '#f1f5f9'));
        content.style.setProperty('--post-claro',  String(colorArrC[2] || postActivo.colorClaro   || '#f1f5f9'));
      } catch (e) {}
      _decorarTablasMarkdown(content);
      _decorarCitasMarkdown(content);

      /* R77: el fade avisa que hay más texto y se retira al llegar
         al final del scroll para leer completo. Si el texto no
         desborda, el fade se retira de una vez.
         R95: el MISMO scroll del content maneja el volver-arriba
         (aparece pasados ~120px, desaparece al llegar arriba).
         Ambos son overlays locales: 0 llamadas a la BD. */
      /* R204 · la lógica vive FUERA (revisarOverlaysSheetPost, la
         usa también el sheet de horarios): el wrapper solo fija
         el content de este sheet. */
      function revisarOverlaysDesc() { revisarOverlaysSheetPost(content); }
      if (!descFadeEnganchado) {
        descFadeEnganchado = true;
        root.querySelector('#postDescSheetTop').addEventListener('click', function () {
          content.scrollTo({ top: 0, behavior: 'smooth' });
        });
        content.addEventListener('scroll', revisarOverlaysDesc, { passive: true });
      }

      content.scrollTop = 0;
      revisarOverlaysDesc();
      root.classList.add('abierto');
    }

    function cerrarSheetDesc() {
      if (!descSheetRoot) return;
      descSheetRoot.classList.remove('abierto');
      /* R136 · limpieza del drag: soltar el transform inline deja
         que la clase .abierto ausente anime el cierre desde el
         punto exacto donde quedó el sheet (0.38s del .mk-sheet).
         Si el cierre llega por el botón o el backdrop, el inline
         ya está vacío y esto es inocuo. */
      if (descSheet) {
        descSheet.classList.remove('sin-transicion');
        descSheet.style.transform = '';
      }
      descLimpiarListenersDrag();
    }

    /* ============================================================
       R204 · HORARIOS DISPONIBLES — REUSO DEL SHEET DE DESCRIPCIÓN
       Orden del dueño: «si reutilizamos el sheet de descripción
       para mostrar los horarios disponibles sería genial, así no
       creamos código nuevo». Mismo root, mismo drag (R136), mismo
       fade (R77/R95), mismo cerrarSheetDesc: SOLO cambia el
       contenido (#postDescSheetContent) y la altura.
       Altura abrazada (opción B): modificador .ajustada — el
       sheet crece hasta abrazar la lista y se detiene en el 90%;
       la descripción quita la clase al abrir.
       Datos: planJson = [{dias, horario, cupo}] — texto libre de
       la BD, se pinta tal cual. Cupo en cero NO entra (el título
       dice «disponibles»: ya no está disponible) y un plan sin
       ninguna fila con cupos no crea ni el botón
       (buildAccionesLienzo comparte el filtro planConCupos).
       Urgencia: cupo === 1 exacto — rojo del sistema #dc2626 (la
       voz de .badgeUltimo) con borde #fecaca, sobre la card blanca
       borde #eef2f7 radio 12px de la grilla.
       Voz tipográfica del dueño: título .titulo, días
       .textoPrimario, horario .textoSecundario, número .precio
       (la MISMA voz numérica del precio de la card) y label
       CUPOS/CUPO en .cita — mayúsculas por TEXTO, no por CSS.
       Las filas NO son tocables: pantalla informativa, solo
       cierra por handle, backdrop o X.
       ============================================================ */
    /* Filtrado compartido por el botón y el sheet: solo filas con
       cupos reales (cupo ausente o 0 cuenta como sin cupos, la
       misma convención de calcularTotalCupos en Core_Post). */
    function planConCupos(plan) {
      var filas = [];
      (plan || []).forEach(function (p) {
        if (p && Number(p.cupo || 0) > 0) filas.push(p);
      });
      return filas.length ? filas : null;
    }

    function abrirSheetHorarios() {
      if (!postActivo) return;
      var filas = planConCupos(postActivo.planJson);
      if (!filas) return;
      var root = _construirDescSheet(); if (!root) return;
      var sheet   = root.querySelector('#postDescSheet');
      var content = root.querySelector('#postDescSheetContent');
      if (!sheet || !content) return;
      /* Opción B: el sheet abraza su contenido (ver .ajustada en
         Seccion_CSS). */
      sheet.classList.add('ajustada');
      var html = '<h2 class="titulo horarios-titulo">Horarios disponibles</h2>' +
                 '<div class="horarios-lista">';
      filas.forEach(function (p) {
        var cupo    = Number(p.cupo || 0);
        var dias    = String(p.dias    || '').trim();
        var horario = String(p.horario || '').trim();
        var urgente = (cupo === 1);
        html += '<div class="horarios-ticket' + (urgente ? ' urgente' : '') + '">' +
                  '<div class="horarios-info">' +
                    (dias    ? '<span class="horarios-dias textoPrimario">' + escapeHtml(dias) + '</span>' : '') +
                    (horario ? '<span class="horarios-hora textoSecundario">' + escapeHtml(horario) + '</span>' : '') +
                  '</div>' +
                  '<div class="horarios-cupo">' +
                    '<span class="horarios-numero precio">' + cupo + '</span>' +
                    '<span class="horarios-label cita">' + (cupo === 1 ? 'CUPO' : 'CUPOS') + '</span>' +
                  '</div>' +
                '</div>';
      });
      html += '</div>';
      content.innerHTML = html;
      content.scrollTop = 0;
      /* Lista corta → sin desborde → el fade se retira de una vez. */
      revisarOverlaysSheetPost(content);
      root.classList.add('abierto');
    }

    /* ============================================================
       R205 · PROMOCIONES ACTIVAS — TERCER INQUILINO DEL SHEET
       Misma casa que la descripción (R77) y los horarios (R204):
       mismo root, mismo drag (R136), mismo fade, mismo cerrar —
       SOLO cambia el contenido y el vestido del ticket, que es
       EL DEL POST: meta.color es obligatorio ([0] primario tiñe
       el glifo y el strong, [1] el borde del ticket, [2] el fondo
       del círculo del ícono — el reparto 1:1 del modelo aprobado).
       El glifo lo declara cada promo en su campo «glifo» (clave
       del catálogo de Iconos.js; nombre no registrado → el regalo
       del botón, decisión del dueño). El *texto* del título es
       negrita estilo WhatsApp: strong 700 con el color del post.
       Altura abrazada (.ajustada, opción B). Filas informativas.
       ============================================================ */
    /* Conversión del título: escape primero, asteriscos estilo
       WhatsApp después — *palabra* → <strong>palabra</strong>. */
    function promoTituloHtml(titulo) {
      return escapeHtml(String(titulo || '')).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
    }

    function abrirSheetPromos() {
      if (!postActivo) return;
      var promos = promoValidas(postActivo.postJson && postActivo.postJson.promocion);
      if (!promos) return;
      var root = _construirDescSheet(); if (!root) return;
      var sheet   = root.querySelector('#postDescSheet');
      var content = root.querySelector('#postDescSheetContent');
      if (!sheet || !content) return;
      /* Opción B (R204): el sheet abraza su contenido. */
      sheet.classList.add('ajustada');
      /* Los colores del post mandan en el ticket (campo
         obligatorio del POSTJSON): [0] primario, [1] intermedio
         (borde), [2] claro (fondo del círculo). La descripción ya
         pinta estas variables (R92); promos las repone en SU
         apertura para su propio post. */
      var meta = (postActivo.postJson && postActivo.postJson.meta) || {};
      var colorArr = Array.isArray(meta.color) ? meta.color : [];
      content.style.setProperty('--post-color',  String(colorArr[0] || ''));
      content.style.setProperty('--post-pastel', String(colorArr[1] || ''));
      content.style.setProperty('--post-claro',  String(colorArr[2] || ''));
      var html = '<h2 class="titulo promos-titulo">Promociones</h2>' +
                 '<div class="promos-lista">';
      promos.forEach(function (p) {
        /* Resolución del glifo: clave registrada o el regalo del
           botón (window.claveDeGlifo, Iconos.js). */
        var clave = (typeof window.claveDeGlifo === 'function')
          ? window.claveDeGlifo(String(p.glifo || '').trim(), 'promocion')
          : 'promocion';
        html += '<div class="promos-ticket">' +
                  '<span class="promos-icono" data-glifo="' + clave + '" aria-hidden="true"></span>' +
                  '<div class="promos-info">' +
                    (String(p.titulo || '').trim()
                      ? '<span class="promos-asunto subtitulo">' + promoTituloHtml(p.titulo) + '</span>' : '') +
                    (String(p.descripcion || '').trim()
                      ? '<span class="promos-desc cita">' + escapeHtml(p.descripcion) + '</span>' : '') +
                  '</div>' +
                '</div>';
      });
      html += '</div>';
      content.innerHTML = html;
      /* Los data-glifo del contenido se pintan scoped al content. */
      window.pintarGlifos(content);
      content.scrollTop = 0;
      /* Lista corta → sin desborde → el fade se retira de una vez. */
      revisarOverlaysSheetPost(content);
      root.classList.add('abierto');
    }

    /* ============================================================
       R136 · DRAG DE CIERRE — misma gramática de Global_Sheet
       (umbral 6px de arranque, inercia 0.5 px/ms, umbral 30%).
       ============================================================ */
    function descOnHandleDown(e) { descIniciarDrag(e, true); }
    function descOnContentDown(e) {
      if (descContent && descContent.scrollTop > 0) return;
      descIniciarDrag(e, false);
    }

    function descIniciarDrag(e, desdeHandle) {
      if (!descSheetRoot || !descSheetRoot.classList.contains('abierto')) return;
      if (e.button !== undefined && e.button !== 0) return;

      descDragActivo = true;
      descDragMoved = false;
      descDragDesdeHandle = desdeHandle;
      descDragPointerId = e.pointerId;
      descDragStartY = e.clientY;
      descDragUltimoY = e.clientY;
      descDragUltimoT = performance.now();
      descDragVelocidad = 0;

      if (desdeHandle) {
        descHandleArea.addEventListener('pointermove', descOnDragMove);
        descHandleArea.addEventListener('pointerup', descOnDragEnd);
        descHandleArea.addEventListener('pointercancel', descOnDragEnd);
      } else {
        descContent.addEventListener('pointermove', descOnDragMove);
        descContent.addEventListener('pointerup', descOnDragEnd);
        descContent.addEventListener('pointercancel', descOnDragEnd);
      }
    }

    function descOnDragMove(e) {
      if (!descDragActivo) return;
      if (e.pointerId !== descDragPointerId) return;
      if (!descSheetRoot || !descSheetRoot.classList.contains('abierto')) { descCancelarDrag(); return; }

      var dy = e.clientY - descDragStartY;

      if (!descDragMoved) {
        if (Math.abs(dy) < DESC_UMBRAL_DRAG) return;
        descDragMoved = true;
        descSheet.classList.add('sin-transicion');
        if (descDragDesdeHandle) {
          try { descHandleArea.setPointerCapture(e.pointerId); } catch (err) {}
        } else {
          if (dy < 0) { descCancelarDrag(); return; }
          try { descContent.setPointerCapture(e.pointerId); } catch (err) {}
        }
      }

      var alturaSheet = descSheet.offsetHeight;
      var pct = (dy / alturaSheet) * 100;
      if (pct < 0) pct = 0;
      if (pct > 100) pct = 100;

      e.preventDefault();
      descSheet.style.transform = 'translateY(' + pct + '%)';

      var ahora = performance.now();
      var dt = ahora - descDragUltimoT;
      if (dt > 0) {
        var v = (e.clientY - descDragUltimoY) / dt;
        descDragVelocidad = descDragVelocidad * 0.7 + v * 0.3;
        descDragUltimoY = e.clientY;
        descDragUltimoT = ahora;
      }
    }

    function descOnDragEnd(e) {
      if (!descDragActivo) return;
      if (e.pointerId !== descDragPointerId) return;

      descDragActivo = false;
      descDragPointerId = null;

      if (!descDragMoved) { descLimpiarListenersDrag(); return; }

      descDragMoved = false;
      descSheet.classList.remove('sin-transicion');

      var transform = descSheet.style.transform || '';
      var match = transform.match(/translateY\(([\d.]+)%\)/);
      var pct = match ? parseFloat(match[1]) : 0;

      /* El settle lo gobiernan las CLASES (misma gramática del
         .mk-sheet): soltar el transform inline deja que
         .abierto —o su ausencia— anime el regreso o el cierre
         desde el punto exacto donde quedó el dedo. */
      descSheet.style.transform = '';

      if (descDecidirDestino(pct) === 'cerrado') cerrarSheetDesc();

      descLimpiarListenersDrag();
    }

    function descCancelarDrag() {
      descDragActivo = false;
      descDragMoved = false;
      descDragPointerId = null;
      if (descSheet) {
        descSheet.classList.remove('sin-transicion');
        descSheet.style.transform = '';
      }
      descLimpiarListenersDrag();
    }

    function descLimpiarListenersDrag() {
      if (!descHandleArea || !descContent) return;
      descHandleArea.removeEventListener('pointermove', descOnDragMove);
      descHandleArea.removeEventListener('pointerup', descOnDragEnd);
      descHandleArea.removeEventListener('pointercancel', descOnDragEnd);
      descContent.removeEventListener('pointermove', descOnDragMove);
      descContent.removeEventListener('pointerup', descOnDragEnd);
      descContent.removeEventListener('pointercancel', descOnDragEnd);
    }

    function descDecidirDestino(pct) {
      if (descDragVelocidad > DESC_UMBRAL_VELOCIDAD) return 'cerrado';
      if (descDragVelocidad < -DESC_UMBRAL_VELOCIDAD) return 'abierto';
      if (pct > 30) return 'cerrado';
      return 'abierto';
    }

    function pintarVistas() {
      var track = document.getElementById('seccionesTrack');
      if (!track) return;
      if (!postActivo) { track.innerHTML = ''; return; }

      track.innerHTML = '';
      var fragment = document.createDocumentFragment();

      /* R82: el CTA es de la publicación, no del partner — va
         arriba del partner y cierra la info del producto con su
         divisora. */
      var htmlPresentacion = buildPresentacion(); if (htmlPresentacion) { var sec = document.createElement('div'); sec.innerHTML = htmlPresentacion; fragment.appendChild(sec); }
      var htmlCTA = buildCTA(); if (htmlCTA) { var sec = document.createElement('div'); sec.innerHTML = htmlCTA; fragment.appendChild(sec); }
      var htmlPartner = buildPartner(); if (htmlPartner) { var sec = document.createElement('div'); sec.innerHTML = htmlPartner; fragment.appendChild(sec); }
      var htmlUbi = buildUbicacion(); if (htmlUbi) { var sec = document.createElement('div'); sec.innerHTML = htmlUbi; fragment.appendChild(sec); }
      
      var htmlQandA = buildQandA(); if (htmlQandA) { var sec = document.createElement('div'); sec.innerHTML = htmlQandA; fragment.appendChild(sec); }

      var htmlCross = buildCrossSell(); if (htmlCross) { var sec = document.createElement('div'); sec.innerHTML = htmlCross; fragment.appendChild(sec); }

      track.appendChild(fragment);

      /* R94: las imágenes del hero se pintan vía la L2 propia
         (poblarConL2); sin esqueleto individual. */
      pintarImagenesHero(track);

      /* R92: vestir las tablas del markdown con las tipografías
         del Core (th textoPrimario, td textoSecundario, precios
         del plan con subtitulo). R93: citas del markdown (> con
         línea y .cita, ^ llamado sin línea). */
      _decorarTablasMarkdown(track);
      _decorarCitasMarkdown(track);

      if (typeof window.pintarGlifos === 'function') window.pintarGlifos(track);
      if (window.SeccionImagen && typeof window.SeccionImagen.enganchar === 'function') window.SeccionImagen.enganchar(track);
      
      if (window.Social && typeof window.Social.pintar === 'function') {
        window.Social.pintar();
      }

      engacharPresentacion(track);
      engacharPartner(track);
      engacharCrossSell(track);
      engacharInCompany(track);
      engacharBloqueAsesor(track);

      /* R77: el Q&A vive en window.Pregunta (campo + sheet de
         lectura). R84: las últimas 2 preguntas llegan DENTRO del
         post (igual que la imagen) y se pintan con poner() sin
         pedir nada aparte; cargar() queda de respaldo.
         R86: el nombre del partner viaja con ellas para la firma
         "Respuesta de <partner>" de cada respuesta. */
      if (window.Pregunta && typeof window.Pregunta.enganchar === 'function') {
        window.Pregunta.enganchar(track);
        if (postActivo.preguntas && typeof window.Pregunta.poner === 'function') {
          var partnerQ = buscarPartner(postActivo.idPartner);
          var nombreQ  = partnerQ ? String(partnerQ.nombre || '').trim() : '';
          window.Pregunta.poner(postActivo.id, postActivo.preguntas, nombreQ);
        } else {
          window.Pregunta.cargar(postActivo.id);
        }
      }
    }

    function engacharPresentacion(track) {
      var heroTrack = track.querySelector('#postHeroTrack');
      var dots      = track.querySelectorAll('#postHeroDots .app-hero-dot');
      if (heroTrack && dots.length) {
        /* R96 · DOTS AL INSTANTE — el retardo de 100ms (setTimeout
           tras el scroll) hacía que el punto cambiara tarde y se
           "pegara" al cambio de imagen. rAF pinta el punto activo
           en el MISMO frame del desplazamiento: sin retardo, sin
           temporizadores. iOS: scrollLeft del track puede llegar
           con un frame de retraso, pero nunca se acumula. */
        var rafDots = null;
        heroTrack.addEventListener('scroll', function () {
          if (rafDots) return;
          rafDots = requestAnimationFrame(function () {
            rafDots = null;
            var w = heroTrack.clientWidth; if (!w) return;
            var idx = Math.round(heroTrack.scrollLeft / w);
            if (idx < 0) idx = 0; if (idx >= dots.length) idx = dots.length - 1;
            dots.forEach(function (d, i) { d.classList.toggle('activo', i === idx); });
          });
        }, { passive: true });
      }
      var btnVerMas = track.querySelector('#postVerMas');
      if (btnVerMas) { btnVerMas.addEventListener('click', function (e) { e.preventDefault(); haptic(10); abrirSheetDesc(); }); }
      /* R204 · Horarios: mismo gesto que Descripción, su propio
         contenido (ver abrirSheetHorarios). */
      var btnHorarios = track.querySelector('#postHorarios');
      if (btnHorarios) { btnHorarios.addEventListener('click', function (e) { e.preventDefault(); haptic(10); abrirSheetHorarios(); }); }
      /* R205 · Promoción: tercer inquilino del mismo sheet
         (ver abrirSheetPromos). */
      var btnPromo = track.querySelector('#postPromo');
      if (btnPromo) { btnPromo.addEventListener('click', function (e) { e.preventDefault(); haptic(10); abrirSheetPromos(); }); }
    }

    /* R87: el partner abre su LIENZO propio (#partnerTrack);
       el bottom sheet quedó retirado. */
    function engacharPartner(track) {
      var fila = track.querySelector('#lienzoPartnerFila');
      if (!fila) return;
      fila.addEventListener('click', function() {
        haptic(10);
        if (window.Partner && typeof window.Partner.abrir === 'function') { window.Partner.abrir(postActivo); }
      });
    }

    function irAPost(idPost) {
      var post = buscarPost(idPost);
      if (!post) return;
      var chips = post.idChips || [];
      if (chips.length === 0) return;

      var cambioCiudad = false;
      try {
        if (window.Ciudad && typeof window.Ciudad.getActual === 'function') {
          var ciudadActual = window.Ciudad.getActual();
          var idCiudadActual = ciudadActual ? ciudadActual.idCiudad : null;
          var ciudadesPost = post.idCiudad || [];
          var yaPertenece = !!idCiudadActual && ciudadesPost.indexOf(idCiudadActual) !== -1;
          if (!yaPertenece) {
            var disponibles = window.Ciudad.getLista();
            for (var ci = 0; ci < ciudadesPost.length && !cambioCiudad; ci++) {
              for (var cd = 0; cd < disponibles.length; cd++) {
                if (disponibles[cd].idCiudad === ciudadesPost[ci]) { window.Ciudad.aplicarGuardada(disponibles[cd]); cambioCiudad = true; break; }
              }
            }
          }
        }
      } catch (e) {}

      var chipActivo = (window.Chips && typeof window.Chips.getChipActivo === 'function') ? window.Chips.getChipActivo() : null;
      var enMismoChip = (chipActivo && chips.indexOf(chipActivo) !== -1);

      if (enMismoChip && !cambioCiudad) { document.dispatchEvent(new CustomEvent('post:solicitar', { detail: { idPost: idPost } })); return; }
      if (!enMismoChip && window.Chips && typeof window.Chips.seleccionar === 'function') { window.Chips.seleccionar(chips[0]); }
      setTimeout(function () { document.dispatchEvent(new CustomEvent('post:solicitar', { detail: { idPost: idPost } })); }, 80);
    }

    function engacharCrossSell(root) {
      root.querySelectorAll('.mk-cross-card[data-post-solicitado]').forEach(function (btn) { btn.addEventListener('click', function () { var id = this.getAttribute('data-post-solicitado'); if (id) irAPost(id); }); });
      /* R218 · la RED DE SEGURIDAD de la cascada vive compartida en
         engancharFotosMinicard (skeleton + ceder eslabón); el
         PERFIL DEL VENDEDOR la llama igual para sus cards. */
      engancharFotosMinicard(root);
    }
    function engacharInCompany(root) { root.querySelectorAll('.cross-incompany[data-post-incompany]').forEach(function (btn) { btn.addEventListener('click', function () { var id = this.getAttribute('data-post-incompany'); if (id) irAPost(id); }); }); }
    function engacharBloqueAsesor(root) {
      var btn = root.querySelector('#bloqueAsesor'); if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault(); haptic(10);
        var root_  = (window.SISTEMA && window.SISTEMA.root) || {}; var admin_ = root_.admin || {};
        if (typeof window.abrirWhatsapp === 'function') { window.abrirWhatsapp(admin_.whatsapp, admin_.mensajeWhatsapp); }
      });
    }

    function irAInicio() { var wrap = document.querySelector('.secciones-wrap'); if (wrap) wrap.scrollTo({ top: 0, behavior: 'smooth' }); }
    function pintar() { pintarVistas(); }

    document.addEventListener('post:change', function (e) {
      postActivo = e.detail ? e.detail.post : null;
      pintarVistas();
      irAInicio();
    });

    return { pintar: pintar, irAInicio: irAInicio, irAPost: irAPost,
             minicardPost: minicardPost, engancharFotosMinicard: engancharFotosMinicard };
  })();
