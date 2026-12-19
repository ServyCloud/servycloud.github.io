/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Helpers_Script.html
ESPEJO GITHUB:   github/js/Seccion_Helpers_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones — piezas compartidas del
                 lienzo (sirven a DOS o más barrios): markdown a HTML
                 con placeholders ([valor bcv] y campos de la meta),
                 fila de la tasa BCV, decoradores de tablas y citas
                 del markdown, formateadores del precio (formato ML)
                 y de la fecha es-VE, badge y categoría del lienzo y
                 el filtro de promociones válidas (promoValidas).
                 Se anexa al núcleo por el canal _int.
VERSIÓN:         1.0
DEPENDENCIAS:    Seccion_Script.html (núcleo: escapeHtml por _int),
                 Core_Script.html (window.SISTEMA), window.marked
                 (librería del Index), Seccion_CSS.html, Core_CSS.html
════════════════════════════════════════════════════════════════════*/


  /* BARRIO del módulo window.Secciones — se anexa al núcleo.
     El núcleo (Seccion_Script.html) debe cargar ANTES en el Index. */
  (function () {
    var S = window.Secciones;
    if (!S || !S._int) { console.warn('[Secciones][Helpers] cargó sin núcleo: Seccion_Script.html debe ir antes en el Index.'); return; }
    var INT = S._int;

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
      if (!html) html = '<p>' + INT.escapeHtml(texto) + '</p>';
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
              return INT.escapeHtml(String(fuente[campo]).trim());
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
               'Tasa BCV' + (fecha ? ' ' + INT.escapeHtml(fecha) : '') +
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
               INT.escapeHtml(texto) +
             '</span>';
    }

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

    INT.helpers = {
      _renderMarkdown:         _renderMarkdown,
      _decorarTablasMarkdown:  _decorarTablasMarkdown,
      _decorarCitasMarkdown:   _decorarCitasMarkdown,
      partesPrecio:            partesPrecio,
      textoFechaEvento:        textoFechaEvento,
      badgeDePostLienzo:       badgeDePostLienzo,
      categoriaDePost:         categoriaDePost,
      claseGlifoDeBadgeLienzo: claseGlifoDeBadgeLienzo,
      badgeLienzo:             badgeLienzo,
      promoValidas:            promoValidas
    };
  })();
