/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Core_Script.html
ESPEJO GITHUB:   github/js/Core_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: El NÚCLEO de la página: coordinador y ciclo de
                 vida. Los empleados viven en sus propios módulos
                 (Core_Memoria la memoria, Core_Aviso el aviso,
                 Core_Post el post abierto, Core_Swipe el
                 desplazamiento).
                 · window.Puente — persistencia de preferencias vía
                 puente: pedirEstado/aplicarEstado/guardar con
                 la ventana contenedora (postMessage), ciudad y
                 vista.
                 · window.Analitica — Capa 1 GA4: eventos blancos,
                 con puente se retransmite y sin él van directos a
                 gtag de la página.
                 · window.Vistas — LA CAJITA DE AHORRO: contador de
                 vistas en el teléfono (1 por post por sesión,
                 papelitos en localStorage con su fecha) y envío
                 por lote al GAS (al juntar 5, al abrir la app o
                 al irse a segundo plano — nunca al cierre); la
                 pizarra del backend vive en 04 Pizarra.gs.
                 · DATOS: cargarTablas (L2 primero, backend
                 después, stale-while-revalidate), la VIDA del post
                 en el teléfono (_postExpiraVivo_: la ventana
                 meta.expira se filtra en vivo con el reloj local),
                 refrescar catálogo al volver la app a primer plano
                 (throttle 60 s) y revalidación muda del catálogo.
                 · LIENZO: inyección del template, esqueleto de
                 lista (en la página activa del carril), título del
                 encabezado y placeholder del buscador desde
                 ROOTJSON (re-sorteo del título al despertar — R212),
                 arranque de componentes y detección de
                 móvil (is-mobile).
                 · ARRANQUE: sesión → estado del puente → entradas
                 compartidas (post abre su ad; lista aplica ciudad
                 y chip del enlace) / ciudad pendiente / lienzo.
VERSIÓN:         1.45.6
DEPENDENCIAS:    Global_Script.html (postBackend, asegurarSesion,
                 _mostrarErrorRed),
                 Core_Memoria_Script.html (window.CacheL2,
                 window.PostFull),
                 Index.html (SISTEMA, TOKEN, URL_EXEC),
                 Lista_Script.html (window.Lista),
                 Lista_Detalle_Script.html (window.ListaDetalle),
                 Seccion_Script.html
                 (window.Secciones), Chips_Script.html,
                 Pregunta_Script.html (window.Pregunta),
                 Reserva_Script.html y hojas de reserva, Iconos.html
════════════════════════════════════════════════════════════════════*/
/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Core_Script.html
ESPEJO GITHUB:   github/js/Core_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: El NÚCLEO de la página: coordinador y ciclo de
                 vida. Los empleados viven en sus propios módulos
                 (Core_Memoria la memoria, Core_Aviso el aviso,
                 Core_Post el post abierto, Core_Swipe el
                 desplazamiento).
                 · window.Puente — persistencia de preferencias vía
                 puente: pedirEstado/aplicarEstado/guardar con
                 la ventana contenedora (postMessage), ciudad y
                 vista.
                 · window.Analitica — Capa 1 GA4: eventos blancos,
                 con puente se retransmite y sin él van directos a
                 gtag de la página.
                 · window.Vistas — LA CAJITA DE AHORRO: contador de
                 vistas en el teléfono (1 por post por sesión,
                 papelitos en localStorage con su fecha) y envío
                 por lote al GAS (al juntar 5, al abrir la app o
                 al irse a segundo plano — nunca al cierre); la
                 pizarra del backend vive en 04 Pizarra.gs.
                 · DATOS: cargarTablas (L2 primero, backend
                 después, stale-while-revalidate), la VIDA del post
                 en el teléfono (_postExpiraVivo_: la ventana
                 meta.expira se filtra en vivo con el reloj local),
                 refrescar catálogo al volver la app a primer plano
                 (throttle 60 s) y revalidación muda del catálogo.
                 · LIENZO: inyección del template, esqueleto de
                 lista (en la página activa del carril), título del
                 encabezado y placeholder del buscador desde
                 ROOTJSON (re-sorteo del título al despertar — R212),
                 arranque de componentes y detección de
                 móvil (is-mobile).
                 · ARRANQUE: sesión → estado del puente → entradas
                 compartidas (post abre su ad; lista aplica ciudad
                 y chip del enlace) / ciudad pendiente / lienzo.
VERSIÓN:         1.45.6
DEPENDENCIAS:    Global_Script.html (postBackend, asegurarSesion,
                 _mostrarErrorRed),
                 Core_Memoria_Script.html (window.CacheL2,
                 window.PostFull),
                 Index.html (SISTEMA, TOKEN, URL_EXEC),
                 Lista_Script.html (window.Lista),
                 Lista_Detalle_Script.html (window.ListaDetalle),
                 Seccion_Script.html
                 (window.Secciones), Chips_Script.html,
                 Pregunta_Script.html (window.Pregunta),
                 Reserva_Script.html y hojas de reserva, Iconos.html
════════════════════════════════════════════════════════════════════*/
/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Core_Script.html
ESPEJO GITHUB:   github/js/Core_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: El NÚCLEO de la página: coordinador y ciclo de
                 vida. Los empleados viven en sus propios módulos
                 (Core_Memoria la memoria, Core_Aviso el aviso,
                 Core_Post el post abierto, Core_Swipe el
                 desplazamiento).
                 · window.Puente — persistencia de preferencias vía
                 puente: pedirEstado/aplicarEstado/guardar con
                 la ventana contenedora (postMessage), ciudad y
                 vista.
                 · window.Analitica — Capa 1 GA4: eventos blancos,
                 con puente se retransmite y sin él van directos a
                 gtag de la página.
                 · window.Vistas — LA CAJITA DE AHORRO: contador de
                 vistas en el teléfono (1 por post por sesión,
                 papelitos en localStorage con su fecha) y envío
                 por lote al GAS (al juntar 5, al abrir la app o
                 al irse a segundo plano — nunca al cierre); la
                 pizarra del backend vive en 04 Pizarra.gs.
                 · DATOS: cargarTablas (L2 primero, backend
                 después, stale-while-revalidate), la VIDA del post
                 en el teléfono (_postExpiraVivo_: la ventana
                 meta.expira se filtra en vivo con el reloj local),
                 refrescar catálogo al volver la app a primer plano
                 (throttle 60 s) y revalidación muda del catálogo.
                 · LIENZO: inyección del template, esqueleto de
                 lista (en la página activa del carril), título del
                 encabezado y placeholder del buscador desde
                 ROOTJSON (re-sorteo del título al despertar — R212),
                 arranque de componentes y detección de
                 móvil (is-mobile).
                 · ARRANQUE: sesión → estado del puente → entradas
                 compartidas (post abre su ad; lista aplica ciudad
                 y chip del enlace) / ciudad pendiente / lienzo.
VERSIÓN:         1.45.6
DEPENDENCIAS:    Global_Script.html (postBackend, asegurarSesion,
                 _mostrarErrorRed),
                 Core_Memoria_Script.html (window.CacheL2,
                 window.PostFull),
                 Index.html (SISTEMA, TOKEN, URL_EXEC),
                 Lista_Script.html (window.Lista),
                 Lista_Detalle_Script.html (window.ListaDetalle),
                 Seccion_Script.html
                 (window.Secciones), Chips_Script.html,
                 Pregunta_Script.html (window.Pregunta),
                 Reserva_Script.html y hojas de reserva, Iconos.html
════════════════════════════════════════════════════════════════════*/

  /* ============================================================
     PUENTE · persistencia de preferencias
     ============================================================ */
  window.Puente = (function () {
    var ORIGEN_PADRE  = null;
    var SINCRONIZADO  = false;
    var DISPOSITIVO_PADRE = null;

    try {
      var m = (location.hash || '').match(/puente=([^&]+)/);
      if (m) ORIGEN_PADRE = decodeURIComponent(m[1]);
    } catch (_) {}

    if (ORIGEN_PADRE && !/^https:\/\//.test(ORIGEN_PADRE)) {
      ORIGEN_PADRE = null;
    }

    function hayPadre() {
      try { return window.parent && window.parent !== window; } catch (_) { return false; }
    }

    function enviar(msg) {
      if (!hayPadre()) return;
      try { window.parent.postMessage(msg, ORIGEN_PADRE || '*'); } catch (_) {}
    }

    function pedirEstado() {
      return new Promise(function (resolve) {
        if (!hayPadre()) { SINCRONIZADO = true; resolve(null); return; }

        var resuelto = false;

        function cerrar(valor) {
          if (resuelto) return;
          resuelto = true;
          SINCRONIZADO = true;
          window.removeEventListener('message', onMensaje);
          resolve(valor);
        }

        function onMensaje(e) {
          if (e.source !== window.parent) return;
          if (!e.data || e.data.tipo !== 'estado-aplicar') return;

          if (e.data.deviceid && typeof e.data.deviceid === 'string' &&
              e.data.deviceid.length <= 64) {
            DISPOSITIVO_PADRE = e.data.deviceid.replace(/[^A-Za-z0-9_.\-]/g, '');
          }

          var est = e.data.estado;
          if (est && typeof est === 'object') {
            cerrar({ ciudad: est.ciudad || null, vista: est.vista || null });
          } else {
            cerrar(null);
          }
        }

        window.addEventListener('message', onMensaje);
        enviar({ tipo: 'estado-pedir' });
        setTimeout(function () { cerrar(null); }, 1500);
      });
    }

    function aplicarEstado(est) {
      if (!est) return;

      if (est.ciudad) {
        var ciudades = (window.SISTEMA && window.SISTEMA.ciudades) || [];
        for (var i = 0; i < ciudades.length; i++) {
          var c = ciudades[i];
          if (c && c.idCiudad === est.ciudad && c.estado !== false) {
            if (window.Ciudad &&
                typeof window.Ciudad.aplicarGuardada === 'function') {
              window.Ciudad.aplicarGuardada(c);
            } else {
              try {
                localStorage.setItem('app_ciudad', JSON.stringify({
                  idCiudad: c.idCiudad,
                  titulo:   c.titulo
                }));
              } catch (_) {}
            }
            break;
          }
        }
      }

      if (est.vista) {
        var chips = (window.SISTEMA && window.SISTEMA.chips) || [];
        for (var j = 0; j < chips.length; j++) {
          if (chips[j] && chips[j].idChip === est.vista && chips[j].estado !== false) {
            try {
              localStorage.setItem('app_vista', JSON.stringify({ idChip: est.vista }));
            } catch (_) {}
            break;
          }
        }
      }
    }

    function guardar() {
      if (!SINCRONIZADO) return;

      var actualCiudad = null;
      if (window.Ciudad && typeof window.Ciudad.getActual === 'function') {
        var ca = window.Ciudad.getActual();
        if (ca && ca.idCiudad) actualCiudad = ca.idCiudad;
      }

      var vista = null;
      if (window.Chips && typeof window.Chips.getChipActivo === 'function') {
        vista = window.Chips.getChipActivo();
      }

      if (!vista) {
        try {
          var v = JSON.parse(localStorage.getItem('app_vista') || 'null');
          if (v && v.idChip) vista = v.idChip;
        } catch (_) {}
      }

      enviar({ tipo: 'estado-guardar', estado: { ciudad: actualCiudad, vista: vista } });
    }

    return {
      pedirEstado:   pedirEstado,
      aplicarEstado: aplicarEstado,
      guardar:       guardar,
      hayPuente: function () { return !!(hayPadre() && ORIGEN_PADRE); },
      getDispositivo: function () { return DISPOSITIVO_PADRE || null; },
      retransmitir: enviar
    };
  })();

  /* ============================================================
     ANALITICA · Capa 1 GA4
     ============================================================ */
  window.Analitica = (function () {
    var EVENTOS_OK = {
      app_ready: 1, city_change: 1, chip_change: 1,
      post_open: 1, post_close: 1, search: 1,
      like: 1, whatsapp_click: 1,
      promo_click: 1, promo_swipe: 1,
      intersticial_view: 1, intersticial_click: 1,
      reserva_start: 1, otp_request: 1
    };

    function enviar(evento, params) {
      try {
        if (!EVENTOS_OK[evento]) return;

        var p = {};
        if (params && typeof params === 'object') {
          for (var k in params) {
            if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
            var v = params[k];
            if (typeof v === 'string')      p[k] = v.slice(0, 64);
            else if (typeof v === 'number' && isFinite(v)) p[k] = v;
          }
        }

        /* los eventos NO mueren si no hay puente: en la app única
           window.Puente puede no existir y el return viejo mataba
           TODA la Capa 1 GA4. Ahora: con puente se retransmite
           (legado); sin puente el evento va DIRECTO a gtag de la
           página (index.html lo carga); si gtag no está (DNT o
           bloqueo), queda en nada. */
        if (window.Puente && window.Puente.hayPuente()) {
          window.Puente.retransmitir({
            tipo: 'ga-event',
            evento: String(evento),
            params: p
          });
          return;
        }

        if (typeof window.gtag === 'function') {
          window.gtag('event', String(evento), p);
        }
      } catch (_) {}
    }

    function idCiudadActual() {
      try {
        var c = (window.Ciudad && typeof window.Ciudad.getActual === 'function')
          ? window.Ciudad.getActual() : null;
        return (c && c.idCiudad) ? String(c.idCiudad) : '';
      } catch (_) { return ''; }
    }

    function idPostActivo() {
      try {
        var p = (window.Lista && typeof window.Lista.getPostActivo === 'function')
          ? window.Lista.getPostActivo() : null;
        return (p && p.id) ? String(p.id) : '';
      } catch (_) { return ''; }
    }

    return {
      enviar: enviar,
      idCiudadActual: idCiudadActual,
      idPostActivo: idPostActivo
    };
  })();

  /* ============================================================
     NÚCLEO · datos, lienzo y ciclo de vida
     ============================================================ */
  (function () {
    var promesaCarga = null;
    var datosListos = false;
    var _ultimoPost = null;   /* el post del último post:change (post_close con el ANTERIOR, como siempre) */

    /* VIDA DEL POST en el teléfono: filtra los posts cuya ventana
       meta.expira ya pasó (reloj local, la misma gramática del
       backend). Cubre el hueco TTL: catálogo cargado a las 22:00,
       post muerto a las 23:00 → el teléfono lo excluye en vivo
       sin esperar la próxima descarga. Sin expira, fecha ilegible
       o entrada rara = pasa intacta (NUNCA tumba el catálogo por
       datos malos). */
    function _postExpiraVivo_(posts) {
      if (!Array.isArray(posts)) return posts;

      function _dos_(n) { return (n < 10 ? '0' : '') + n; }

      var ahora = new Date();
      var ahoraTxt = ahora.getFullYear() + '-'
        + _dos_(ahora.getMonth() + 1) + '-' + _dos_(ahora.getDate())
        + ' ' + _dos_(ahora.getHours()) + ':' + _dos_(ahora.getMinutes());

      return posts.filter(function (p) {
        if (!p || typeof p !== 'object') return true;
        var m = String(p.expira || '').trim()
          .match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
        if (!m) return true;   /* sin expira o ilegible: viaja */

        var limite = m[1] + '-' + m[2] + '-' + m[3] + ' '
          + (m[4] ? (_dos_(Number(m[4])) + ':' + m[5]) : '23:59');
        return ahoraTxt <= limite;
      });
    }

    /* ============================================================
       DATOS · L2 primero, backend después (stale-while-revalidate)
       ============================================================ */
    function cargarTablas() {
      var l2 = window.CacheL2.leerCatalogo();
      if (l2) {
        window.TABLAS.posts    = _postExpiraVivo_(l2.data.posts);
        if (window.LikesCajita) window.LikesCajita.aplicarPendientes();   /* R220 */
        window.TABLAS.partners = l2.data.partners;
        datosListos = true;
        _revalidarCatalogo(l2.raw);
        return Promise.resolve();
      }

      return postBackend('catalogo')
        .then(function (data) {
          window.TABLAS.posts    = _postExpiraVivo_((data && Array.isArray(data.posts)) ? data.posts : []);
          if (window.LikesCajita) window.LikesCajita.aplicarPendientes();   /* R220 */
          window.TABLAS.partners = (data && Array.isArray(data.partners)) ? data.partners : [];
          datosListos = true;
          window.CacheL2.guardarCatalogo(data);
        })
        .catch(function (err) {
          console.warn('[Core] No se pudo cargar catálogo:', err.message);
          window.TABLAS.posts    = [];
          window.TABLAS.partners = [];
          datosListos = true;
        });
    }

    function _revalidarCatalogo(rawAnterior) {
      postBackend('catalogo', null, { mudo: true })
        .then(function (data) {
          if (!data || !Array.isArray(data.posts) ||
              !Array.isArray(data.partners)) return;

          window.TABLAS.posts    = _postExpiraVivo_(data.posts);
          if (window.LikesCajita) window.LikesCajita.aplicarPendientes();   /* R220 */
          window.TABLAS.partners = data.partners;
          var rawNuevo = window.CacheL2.guardarCatalogo(data);

          if (rawAnterior && rawNuevo === rawAnterior) return;

          if (window.Lista && typeof window.Lista.getModo === 'function' &&
              window.Lista.getModo() === 'lista') {
            if (window.Promo && typeof window.Promo.construir === 'function') {
              window.Promo.construir();
            }
            if (typeof window.Lista.pintarTodo === 'function') {
              /* R173 · el término de búsqueda es ESTADO de Lista:
                 pintarTodo repinta la TIRA COMPLETA y postsDeChip
                 aplica el filtro en cada chip. Un repintado de
                 fondo (catálogo L2 distinto) jamás devuelve la
                 lista general mientras la palabra está — ni el
                 receptor de una lista compartida la pierde. */
              window.Lista.pintarTodo(null);
            }
          }
        })
        .catch(function () {});
    }

    /* ============================================================
       TÍTULO INICIAL · vector aleatorio desde ROOTJSON
       ============================================================ */
    function fraseAleatoria(vector) {
      var limpias = [];
      for (var i = 0; i < vector.length; i++) {
        var v = String(vector[i] || '').trim();
        if (v) limpias.push(v);
      }
      if (!limpias.length) return '';
      return limpias[Math.floor(Math.random() * limpias.length)];
    }

    function pintarTituloHeader() {
      var el = document.getElementById('tituloHeader');
      if (!el) return;

      var root = (window.SISTEMA && window.SISTEMA.root) || {};
      var app  = root.app || {};
      var t    = app.tituloHeader;

      if (Object.prototype.toString.call(t) === '[object Array]') {
        t = fraseAleatoria(t);
      } else {
        t = String(t || '').trim();

        if (t.charAt(0) === '[' && t.charAt(t.length - 1) === ']') {
          try {
            var v = JSON.parse(t);
            if (Object.prototype.toString.call(v) === '[object Array]') {
              t = fraseAleatoria(v);
            }
          } catch (_) {}
        }
      }

      if (t) {
        el.textContent = t;
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    }

    function pintarPlaceholderBuscar() {
      var input = document.getElementById('buscarInput');
      if (!input) return;

      var root = (window.SISTEMA && window.SISTEMA.root) || {};
      var app  = root.app || {};
      var t = String(app.placeholderBuscar || '').trim();

      input.setAttribute('placeholder',
        t || 'Buscar servicio, curso o palabra clave');
    }

    function inyectarLienzo() {
      var lienzo = document.getElementById('lienzo');
      var plantilla = document.getElementById('canvas-content');
      if (!lienzo || !plantilla) return;

      if (lienzo.dataset.pintado === '1') return;

      var fragmento = plantilla.content.cloneNode(true);
      lienzo.appendChild(fragmento);
      lienzo.dataset.pintado = '1';

      if (typeof window.pintarGlifos === 'function') {
        window.pintarGlifos(lienzo);
      }

      arrancarComponentes();

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          avisarAlPadre();

          if (window.Analitica) {
            window.Analitica.enviar('app_ready', {
              ciudad: window.Analitica.idCiudadActual()
            });
          }
        });
      });
    }

    /* SKELETON DE LISTA · en la página ACTIVA del carril (el
       carril vive en #listaWrap; sin carril aún, el contenedor
       directo). */
    function mostrarSkeletonLista() {
      var wrap = document.getElementById('listaWrap');
      if (!wrap) return;

      var activo = (window.Chips && typeof window.Chips.getChipActivo === 'function')
        ? window.Chips.getChipActivo() : null;
      var pag = (wrap.classList.contains('carril') && activo)
        ? wrap.querySelector('.carril-pagina[data-chip="' + activo + '"] .carril-items')
        : null;
      var destino = pag || wrap;
      if (!destino) return;

      var html = '<div class="lista-skeleton">';
      for (var i = 0; i < 5; i++) {
        html +=
          '<div class="lista-skeleton-item">' +
            '<div class="lista-skeleton-avatar"></div>' +
            '<div class="lista-skeleton-body">' +
              '<div class="lista-skeleton-line short"></div>' +
              '<div class="lista-skeleton-line long"></div>' +
              '<div class="lista-skeleton-pie">' +
                '<div class="lista-skeleton-line nombre"></div>' +
                '<div class="lista-skeleton-line ver"></div>' +
              '</div>' +
            '</div>' +
            '<div class="lista-skeleton-estrella" aria-hidden="true">' +
              '<div class="punto"></div>' +
              '<div class="barra"></div>' +
            '</div>' +
          '</div>';
      }
      html += '</div>';

      destino.innerHTML = html;
    }

    function repintar() {
      if (window.Chips && typeof window.Chips.pintar === 'function') {
        window.Chips.pintar();
      }
      if (window.Promo && typeof window.Promo.construir === 'function') {
        window.Promo.construir();
      }
    }

    function repintarCuandoHayaDatos() {
      if (datosListos) {
        repintar();
        return;
      }

      mostrarSkeletonLista();

      if (promesaCarga) {
        promesaCarga.then(repintar);
      } else {
        repintar();
      }
    }

    function arrancarComponentes() {
      if (window.Ciudad && typeof window.Ciudad.engancharBoton === 'function') {
        window.Ciudad.engancharBoton();
      }

      if (window.Ordenar && typeof window.Ordenar.engancharBoton === 'function') {
        window.Ordenar.engancharBoton();
      }

      if (window.Chips && typeof window.Chips.pintar === 'function') {
        window.Chips.pintar();
      }
      if (window.Buscar && typeof window.Buscar.pintar === 'function') {
        window.Buscar.pintar();
      }
      if (window.Promo && typeof window.Promo.construir === 'function') {
        window.Promo.construir();
      }
      if (window.Social && typeof window.Social.pintar === 'function') {
        window.Social.pintar();
      }
      if (window.Global && typeof window.Global.pintar === 'function') {
        window.Global.pintar();
      }
      if (window.Compartir && typeof window.Compartir.pintar === 'function') {
        window.Compartir.pintar();
      }

      /* el área y el CTA del post los pinta Core_Post con el
         evento app-lista; aquí solo el encabezado y el buscador. */
      pintarTituloHeader();
      pintarPlaceholderBuscar();
    }

    /* ============================================================
       Receptores del núcleo
       ============================================================ */
    document.addEventListener('post:change', function (e) {
      var post = e.detail ? e.detail.post : null;

      if (window.Analitica) {
        if (post && post.id) {
          window.Analitica.enviar('post_open', {
            post_id: post.id,
            city_id: window.Analitica.idCiudadActual()
          });
        } else if (!post && _ultimoPost && _ultimoPost.id) {
          window.Analitica.enviar('post_close', {
            post_id: _ultimoPost.id
          });
        }
      }

      _ultimoPost = post;

      /* R222 · el irAInicio MURIÓ aquí: el post nace arriba en SU
         propia pantalla (lo hace ListaDetalle al abrir) y al
         cerrar, la grilla despierta con el scroll que NUNCA
         perdió — nadie vuelve a pisar el scroll ajeno. */
    });

    document.addEventListener('chips:change', function (e) {
      if (window.Puente) window.Puente.guardar();

      if (window.Analitica && e.detail && e.detail.idChip) {
        window.Analitica.enviar('chip_change', {
          chip_id: e.detail.idChip,
          city_id: window.Analitica.idCiudadActual()
        });
      }
    });

    var _busquedaTimer = null;
    document.addEventListener('buscar:change', function (e) {
      if (!window.Analitica) return;
      var termino = e.detail && e.detail.termino ? String(e.detail.termino) : '';
      if (_busquedaTimer) clearTimeout(_busquedaTimer);
      _busquedaTimer = setTimeout(function () {
        if (termino) window.Analitica.enviar('search', { termino: termino });
      }, 1500);
    });

    document.addEventListener('post:solicitar', function (e) {
      var idPost = e.detail && e.detail.idPost;
      if (!idPost) return;
      if (window.Lista && typeof window.Lista.seleccionar === 'function') {
        window.Lista.seleccionar(idPost);
      }
    });

    document.addEventListener('chips:solicitar', function (e) {
      var idChip = e.detail && e.detail.idChip;
      if (!idChip) return;
      if (window.Chips && typeof window.Chips.seleccionar === 'function') {
        window.Chips.seleccionar(idChip);
      }
    });

    document.addEventListener('ciudad:change', function (e) {
      if (window.Lista && typeof window.Lista.getModo === 'function' &&
          window.Lista.getModo() === 'detalle') {
        window.Lista.cerrarDetalle(true);
      }

      if (window.Chips &&
          typeof window.Chips.resetearVista === 'function') {
        window.Chips.resetearVista();
      } else {
        try { localStorage.removeItem('app_vista'); } catch (_) {}
      }

      repintarCuandoHayaDatos();

      if (window.Puente) window.Puente.guardar();

      if (window.Analitica && e.detail && e.detail.idCiudad) {
        window.Analitica.enviar('city_change', {
          city_id:   e.detail.idCiudad,
          city_name: (e.detail.titulo ? String(e.detail.titulo) : '')
        });
      }
    });

    /* ============================================================
       MÓVIL · detección temprana + resize
       ============================================================ */
    var ua = navigator.userAgent || '';
    var esMovilUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
    var esPantallaPequena = window.matchMedia('(max-width: 768px)').matches;

    if (esMovilUA || esPantallaPequena) {
      document.body.classList.add('is-mobile');
    }

    function avisarAlPadre() {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ tipo: 'app-lista' }, '*');
        }
      } catch (_) {}
      try { document.dispatchEvent(new Event('app-lista')); } catch (_) {}
    }

    /* ============================================================
       ARRANQUE
       ============================================================ */
    function arranque() {
      var pre = (typeof window.asegurarSesion === 'function')
        ? window.asegurarSesion()
        : Promise.resolve();

      promesaCarga = pre.then(function () {
        return cargarTablas();
      });

      pre.then(function () {
        window.Puente.pedirEstado().then(function (estado) {
          window.Puente.aplicarEstado(estado);

          /* R179 · CARGA DE PRIMERA VEZ (orden del dueño): el
             enlace compartido NO precarga nada — ciudad, chip y
             palabra viajan DORMIDOS (su código de precarga fue
             eliminado). El veredicto (puerta LOCAL de siempre,
             cero cuotas) separa los dos únicos caminos:
             'post' → el enlace de UN POST abre el post compartido
             DIRECTO (R198: sin ad intermedio); 'lista'/null → el
             arranque NORMAL completo
             de primera vez: ciudad pendiente → elección
             obligatoria; si no, lienzo tras la carga. */
          var entrante = (window.Compartir &&
                          typeof window.Compartir.veredictoEntrante === 'function')
            ? window.Compartir.veredictoEntrante()
            : Promise.resolve(null);

          entrante.then(function (veredicto) {
            if (veredicto === 'post') {
              promesaCarga.then(function () {
                inyectarLienzo();
                try {
                  window.Compartir.recibir();
                } catch (e2) {
                  console.warn('[Core] Compartir.recibir:', e2 && e2.message);
                }
              });
              return;
            }

            /* R180 · ORDEN DEL DUEÑO — EL VERDADERO FILTRO: la
               lista compartida despierta SOLO ciudad y chip, y
               ANTES del chequeo de ciudad pendiente: el enlace
               trae ciudad → no hay elección obligatoria. Misma
               mecánica nativa de Puente.aplicarEstado
               (aplicarGuardada + app_vista): el lienzo NACE con
               la ciudad y el chip del enlace y la lista sale
               filtrada en la única pintada del ciclo de siempre.
               La palabra sigue dormida. Cero cuotas. */
            if (veredicto === 'lista') {
              try {
                if (window.Compartir &&
                    typeof window.Compartir.recibirLista === 'function') {
                  window.Compartir.recibirLista();
                }
              } catch (e3) {
                console.warn('[Core] Compartir.recibirLista:',
                             e3 && e3.message);
              }
            }

            var hayPendiente = window.Ciudad &&
                               typeof window.Ciudad.hayPendiente === 'function' &&
                               window.Ciudad.hayPendiente();

            if (hayPendiente) {
              inyectarLienzo();
              setTimeout(function () {
                window.Ciudad.abrirObligatorio();
              }, 80);
              return;
            }

            promesaCarga.then(function () {
              inyectarLienzo();
            });
          });
        });
      });

      pre.catch(function (err) {
        console.warn('[Core] Sesión inicial falló:', err && err.message);
        if (typeof _mostrarErrorRed === 'function') _mostrarErrorRed();
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', arranque);
    } else {
      arranque();
    }

    window.addEventListener('resize', function () {
      var peque = window.matchMedia('(max-width: 768px)').matches;
      if (esMovilUA || peque) {
        document.body.classList.add('is-mobile');
      } else if (!esMovilUA) {
        document.body.classList.remove('is-mobile');
      }
    });

    var ULTIMO_REFRESH_MS   = 0;
    var THROTTLE_REFRESH_MS = 60 * 1000;

    function refrescarCatalogo() {
      return postBackend('catalogo', null, { mudo: true })
        .then(function (data) {
          if (data && Array.isArray(data.posts))     window.TABLAS.posts    = _postExpiraVivo_(data.posts);
          if (window.LikesCajita) window.LikesCajita.aplicarPendientes();   /* R220 */
          if (data && Array.isArray(data.partners))  window.TABLAS.partners = data.partners;
          window.CacheL2.guardarCatalogo(data);
        })
        .catch(function (err) {
          console.warn('[Core] No se pudo refrescar catálogo:', err.message);
        });
    }

    function refrescarPreguntasSiAplican() {
      if (window.Pregunta &&
          typeof window.Pregunta.estaAbierto === 'function' &&
          window.Pregunta.estaAbierto() &&
          typeof window.Pregunta.refrescar === 'function') {
        window.Pregunta.refrescar();
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState !== 'visible') return;

      /* R212 · «FRASE NUEVA EN CADA REAPERTURA» (orden del dueño):
         el título del header se sorteaba UNA vez al arrancar y
         quedaba clavado si la app se reanudaba sin recargar — el
         caso normal al «cerrar y volver a abrir» en móvil. El
         despertar (oculto→visible) RE-SORTEA del vector ROOTJSON;
         mientras la app sigue abierta NO cambia (el evento solo
         dispara en transiciones reales). Con guardia: sin SISTEMA
         cargado no se toca — el arranque aún no pintó y llamarlo
         ocultaría el h1. El throttle de 60 s es SOLO del catálogo:
         la frase se re-sortea en TODA reapertura. */
      if (window.SISTEMA && window.SISTEMA.root) {
        pintarTituloHeader();
      }

      var ahora = Date.now();
      if (ahora - ULTIMO_REFRESH_MS < THROTTLE_REFRESH_MS) return;
      ULTIMO_REFRESH_MS = ahora;

      refrescarCatalogo();
      refrescarPreguntasSiAplican();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);

  })();

  /* ============================================================
     VISTAS · LA CAJITA DE AHORRO
     Contador de vistas en el TELÉFONO, nunca en el servidor en
     vivo: 1 vista por post por sesión (papelito con su fecha),
     papelitos en localStorage — disco: sobreviven al cierre,
     offline incluido — y envío POR LOTE al juntar 5, al abrir
     la app o al irse a segundo plano. NUNCA al cierre. En el
     GAS, la pizarra (04 Pizarra.gs) acumula en Script
     Properties y la consolidación nocturna (3am) baja el total
     a la columna VISTA de la hoja Post. El detalle de
     fecha/hora/sesión lo cubre GOOGLE ANALYTICS (el diario):
     el Sheet no duplica lo que GA ya hace.
     ============================================================ */
  window.Vistas = (function () {

    var KEY_PAPELITOS = 'vistas_papelitos';
    var KEY_SESION    = 'vistas_sesion';
    var LOTE_PAPELITOS = 5;    /* al juntar 5, sale el lote */
    var enviando       = false;

    /* ---- papelitos en el disco ------------------------------ */
    function leerPapelitos() {
      try {
        var crudo = localStorage.getItem(KEY_PAPELITOS);
        var arr = crudo ? JSON.parse(crudo) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function guardarPapelitos(arr) {
      try {
        localStorage.setItem(KEY_PAPELITOS, JSON.stringify(arr));
      } catch (_) { /* sin espacio: la vista se pierde, la app sigue */ }
    }

    /* ---- sesión: 1 vista por post por sesión ----------------- */
    function yaContada(idPost) {
      try {
        var arr = JSON.parse(sessionStorage.getItem(KEY_SESION) || '[]');
        return Array.isArray(arr) && arr.indexOf(idPost) !== -1;
      } catch (_) {
        return false;
      }
    }

    function marcarSesion(idPost) {
      try {
        var arr = JSON.parse(sessionStorage.getItem(KEY_SESION) || '[]');
        if (Array.isArray(arr) && arr.indexOf(idPost) === -1) {
          arr.push(idPost);
          if (arr.length > 500) arr = arr.slice(-500);   /* tope defensivo */
          sessionStorage.setItem(KEY_SESION, JSON.stringify(arr));
        }
      } catch (_) { /* modo privado: la vista se cuenta igual */ }
    }

    /* ---- envío del lote -------------------------------------- */
    function enviar() {
      if (enviando) return;
      var papelitos = leerPapelitos();
      if (!papelitos.length) return;
      if (typeof window.postBackend !== 'function') return;

      var lote = [];
      for (var i = 0; i < papelitos.length; i++) {
        if (papelitos[i] && papelitos[i].p) lote.push(papelitos[i].p);
      }
      if (!lote.length) return;

      enviando = true;
      postBackend('vista', { lote: lote })
        .then(function (r) {
          enviando = false;
          if (r && r.ok) {
            /* fuera SOLO los papelitos que viajaron en ESTE
               lote — los anotados mientras volaba siguen. */
            var enviados = {};
            for (var j = 0; j < lote.length; j++) enviados[lote[j]] = true;
            guardarPapelitos(leerPapelitos().filter(function (p) {
              return !(p && enviados[p.p]);
            }));
          }
        })
        .catch(function () {
          enviando = false;   /* los papelitos quedan: reintenta al abrir o al irse a segundo plano */
        });
    }

    /* ---- anotar una vista ------------------------------------ */
    function anotar(idPost) {
      var id = String(idPost || '').trim();
      if (!id) return;
      if (yaContada(id)) return;

      marcarSesion(id);

      var papelitos = leerPapelitos();
      papelitos.push({
        p: id,
        f: new Date().toISOString()   /* el papelito lleva su fecha */
      });
      guardarPapelitos(papelitos);

      if (papelitos.length >= LOTE_PAPELITOS) enviar();
    }

    /* ---- arranque + segundo plano ---------------------------- */
    /* Anclado a la entrada y al uso, NUNCA al cierre: el
       arranque drena los papelitos pendientes — de una sesión
       anterior o de un teléfono que estuvo offline — y el pase
       a segundo plano drena lo acumulado hasta ese momento. */
    function arranque() {
      enviar();
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') enviar();
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', arranque);
    } else {
      arranque();
    }

    return {
      anotar: anotar,
      enviar: enviar
    };
  })();

  /* ============================================================
     R220 · LIKES · LA CAJITA DE LOS LIKES
     El corazón de Social pinta y anota LOCAL, y el papelito
     {p, d} cae aquí. NADA de llamadas por toque (antes cada
     like hacía lectura completa de la hoja + setValue en el
     GAS): papelitos en localStorage — disco, offline incluido —
     y envío POR LOTE al juntar 5, al abrir la app o al irse a
     segundo plano (NUNCA al cierre), la misma disciplina de
     window.Vistas. El GAS los deja en like_pizarra (04
     Pizarra.gs) y la consolidación nocturna (3am) baja el neto
     a la columna LIKE en UN pase.

     EL CONTADOR DEL TELÉFONO = horneado (TABLAS) + pendientes
     (likes aceptados que la hoja todavía no refleja porque se
     consolidan de noche). Los pendientes viven en localStorage
     {id: {d, base, t}} — d = neto pendiente, base = horneado al
     crearlos, t = fecha — y se aplican sobre posts.like al
     cargar TABLAS: una sola voz para la grilla, la minicard, la
     promo, el lienzo y el corazón. Un pendiente se desahucia
     cuando el horneado ya NO coincide con su base (la
     consolidación corrió y lo horneó) o a las 26 h — red de
     seguridad de la consolidación diaria más la descarga
     defensiva de la pizarra.

     La respuesta del lote trae el NETO aceptado por post: si el
     servidor descartó un +1 por dedup (marca persistente), el
     contador pintado se corrige al instante, sin consultas.
     ============================================================ */
  window.LikesCajita = (function () {

    var KEY_COLA     = 'likes_cola';
    var KEY_PEND     = 'likes_pendientes';
    var LOTE_LIKES   = 5;
    var EDAD_TOPE_MS = 26 * 60 * 60 * 1000;
    var enviando     = false;

    function _leer(clave, porDefecto) {
      try { var c = localStorage.getItem(clave); return c ? JSON.parse(c) : porDefecto; }
      catch (_) { return porDefecto; }
    }
    function _guardar(clave, valor) {
      try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (_) {}
    }

    /* ---- cola de papelitos {p, d, f} ------------------------- */
    function leerCola() { var a = _leer(KEY_COLA, []); return Array.isArray(a) ? a : []; }
    function guardarCola(a) { _guardar(KEY_COLA, a); }

    /* ---- pendientes {id: {d, base, t}} ----------------------- */
    function leerPendientes() {
      var o = _leer(KEY_PEND, {});
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    }
    function guardarPendientes(o) { _guardar(KEY_PEND, o); }

    /* Aplica los pendientes sobre el horneado recién llegado (se
       llama SOLO tras asignar TABLAS, cuando posts.like es el
       valor limpio de la hoja). */
    function aplicarPendientes() {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      if (!posts.length) return;
      var pend = leerPendientes();
      var ids  = Object.keys(pend);
      if (!ids.length) return;
      var tocados = [];
      var ahora   = Date.now();

      for (var i = 0; i < posts.length; i++) {
        var p = pend[posts[i].id];
        if (!p) continue;
        var horneado = Number(posts[i].like) || 0;
        if (p.base !== null && p.base !== undefined && horneado !== p.base) {
          /* La consolidación ya lo horneó (el horneado se movió
             de su base): fuera — el número del post ya trae todo. */
          delete pend[posts[i].id];
          continue;
        }
        if (p.t && ahora - p.t > EDAD_TOPE_MS) {
          delete pend[posts[i].id];   /* red de seguridad de las 26 h */
          continue;
        }
        posts[i].like = horneado + (Number(p.d) || 0);
        tocados.push(posts[i].id);
      }
      guardarPendientes(pend);
      avisar(tocados);
    }

    function avisar(ids) {
      if (ids.length && typeof CustomEvent === 'function') {
        try {
          document.dispatchEvent(new CustomEvent('likes-actualizados',
            { detail: { ids: ids } }));
        } catch (_) {}
      }
    }

    /* ---- anotar un toque (lo llama Social tras pintar) ------- */
    function anotar(idPost, delta) {
      var id = String(idPost || '').trim();
      if (!id || (delta !== 1 && delta !== -1)) return;

      var pend = leerPendientes();
      if (pend[id]) {
        pend[id].d = (Number(pend[id].d) || 0) + delta;
        pend[id].t = Date.now();          /* el uso mantiene vivo el papelito */
      } else {
        /* base = horneado ANTES del toque: Social ya repintó el
           post (TABLAS = horneado + delta), así que a este valor
           se le resta el delta de este toque. Si el post no está
           en TABLAS (aún carga), base queda nula y aplicar-
           Pendientes le pone el número cuando aparezca. */
        var base  = null;
        var posts = (window.TABLAS && window.TABLAS.posts) || [];
        for (var i = 0; i < posts.length; i++) {
          if (posts[i].id === id) { base = (Number(posts[i].like) || 0) - delta; break; }
        }
        pend[id] = { d: delta, base: base, t: Date.now() };
      }
      guardarPendientes(pend);

      var cola = leerCola();
      cola.push({ p: id, d: delta, f: new Date().toISOString() });
      guardarCola(cola);

      if (cola.length >= LOTE_LIKES) enviar();
    }

    /* ---- envío del lote -------------------------------------- */
    function enviar() {
      if (enviando) return;
      var cola = leerCola();
      if (!cola.length) return;
      if (typeof window.postBackend !== 'function') return;

      var lote  = [];
      var porId = {};   /* delta local enviado por post, para calzar el neto */
      for (var i = 0; i < cola.length; i++) {
        if (cola[i] && cola[i].p) {
          var d = Number(cola[i].d) || 0;
          lote.push({ p: cola[i].p, d: d });
          porId[cola[i].p] = (Number(porId[cola[i].p]) || 0) + d;
        }
      }
      if (!lote.length) return;

      enviando = true;
      postBackend('likeLote', { lote: lote })
        .then(function (r) {
          enviando = false;
          if (r && r.ok) {
            var enviados = {};
            for (var j = 0; j < lote.length; j++) enviados[lote[j].p] = true;

            /* fuera SOLO los papelitos que viajaron en ESTE
               lote — los anotados mientras volaba siguen. */
            guardarCola(leerCola().filter(function (x) {
              return !(x && enviados[x.p]);
            }));

            /* neto aceptado por post → el pendiente se calza al
               valor REAL (un +1 descartado por dedup baja el
               contador pintado al instante) y TABLAS se repinta
               desde la base del pendiente, sin leer la hoja. */
            var pend    = leerPendientes();
            var tocados = [];
            var neto    = (r.neto && typeof r.neto === 'object') ? r.neto : {};
            Object.keys(porId).forEach(function (id) {
              if (!(id in neto)) return;
              if (pend[id]) {
                pend[id].d = (Number(pend[id].d) || 0) - porId[id] + (Number(neto[id]) || 0);
              } else {
                pend[id] = { d: Number(neto[id]) || 0, base: null, t: Date.now() };
              }
              tocados.push(id);
            });
            guardarPendientes(pend);
            repintarTocados(tocados, pend);
          }
        })
        .catch(function () {
          enviando = false;   /* los papelitos quedan: reintenta al abrir o al irse a segundo plano */
        });
    }

    /* Repinte directo (sin pasar por aplicarPendientes: TABLAS
       quedó tocada por los toques optimistas y el horneado real
       no es legible aquí — la base del pendiente lo sabe). */
    function repintarTocados(ids, pend) {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      for (var i = 0; i < posts.length; i++) {
        var p = pend[posts[i].id];
        if (ids.indexOf(posts[i].id) !== -1 && p &&
            p.base !== null && p.base !== undefined) {
          posts[i].like = (Number(p.base) || 0) + (Number(p.d) || 0);
        }
      }
      avisar(ids);
    }

    /* ---- marcas del servidor → el corazón vuelve a pintarse -- */
    function pedirMarcas() {
      if (typeof window.postBackend !== 'function') return;
      postBackend('misLikes')
        .then(function (r) {
          var ids = (r && Array.isArray(r.ids)) ? r.ids : [];
          if (!ids.length) return;
          /* La lista local ('post_likes', Social_Script) es la
             memoria del corazón; si el teléfono la perdió (borrado
             del iOS, limpieza del sistema) el servidor la repone
             de SUS marcas persistentes: unión, nunca resta —
             quitar el like sigue siendo decisión local. */
          var locales = _leer('post_likes', []);
          if (!Array.isArray(locales)) locales = [];
          var faltan = [];
          for (var i = 0; i < ids.length; i++) {
            if (locales.indexOf(ids[i]) === -1) { locales.push(ids[i]); faltan.push(ids[i]); }
          }
          if (faltan.length) {
            _guardar('post_likes', locales);
            avisar(faltan);
          }
        })
        .catch(function () { /* sin marcas: la app sigue */ });
    }

    /* ---- arranque + segundo plano ---------------------------- */
    /* Igual que las vistas: el arranque drena la cola y pide las
       marcas (1 llamada de properties, gratis); el pase a
       segundo plano drena lo acumulado. */
    function arranque() {
      enviar();
      pedirMarcas();
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') enviar();
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', arranque);
    } else {
      arranque();
    }

    return {
      anotar: anotar,
      enviar: enviar,
      aplicarPendientes: aplicarPendientes
    };
  })();

