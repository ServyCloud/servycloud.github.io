/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Lista_Detalle_Script.html
ESPEJO GITHUB:   github/js/Lista_Detalle_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: window.ListaDetalle — la vida del DETALLE abierto
                 desde la lista: abrir y cerrar el post, el perfil
                 del vendedor y los modos de pantalla.
                 · Modo pantalla único (lista ↔ detalle ↔ partner):
                 las clases del body y el volver del encabezado. El
                 modo es de ListaDetalle; window.Lista lo consulta
                 por la puerta getModo.
                 · abrirDetalle: esqueleto con la anatomía real del
                 post, fade de entrada, historial (pushState/popstate)
                 y el post:change que despierta al post con su
                 detalle (PostFull: memoria en vivo → L2 → backend).
                 El post nace arriba en SU propia pantalla.
                 · cerrarDetalle: fade de salida, estrellas
                 re-leídas de TABLAS (el corazón y la fila quedan
                 IGUALES) y el post emitido como cerrado.
                 · R222 · SCROLL PROPIO POR PANTALLA: la grilla, el
                 post y el perfil del vendedor son pantallas apiladas
                 que cada una scrollea lo suyo. Dormir es VISIBILIDAD
                 (nunca display) — el scroll de la grilla no se
                 guarda ni se restaura porque NUNCA se pierde. El
                 save/restore (scrollListaPrevio) murió.
                 · abrirPartner / cerrarPartner: el perfil del
                 vendedor como lienzo propio, hijo del detalle (el
                 contenido lo pinta window.Partner en #partnerTrack);
                 el volver del partner REGRESA AL POST.
                 · seleccionar: abre el detalle de un post aunque
                 esté en otro chip (viaja al primer chip del post y
                 lo abre).
                 · Los cierres corren por sus propios receptores de
                 chips:change, ciudad:change, orden:change,
                 post:solicitar, #btnVolver y popstate.
VERSIÓN:         1.6
DEPENDENCIAS:    Index.html (SISTEMA, TABLAS),
                 Global_Script.html (postBackend via PostFull),
                 Lista_Script.html (window.Lista · fábrica de items),
                 Core_Memoria_Script.html (window.PostFull),
                 Chips_Script.html (window.Chips.getChipActivo),
                 Seccion_Script.html (window.Secciones, detalle),
                 Partner_Script.html (window.Partner)
════════════════════════════════════════════════════════════════════*/
  window.ListaDetalle = (function () {

    var _popstateEsperado = false;   /* popstate propio de history.back() */

    var postActivoId = null;
    var modo = 'lista';

    /* R222 · el save/restore del scroll de la lista MURIÓ: la
       grilla scrollea en SU pantalla (.lista-screen) y dormir no
       le borra el lugar — visibilidad conserva layout y scroll.
       Nada que guardar, nada que restaurar, nada que pisar. */

    var DURACION_FADE_MS = 200;

    function buscarPost(id) {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      for (var i = 0; i < posts.length; i++) {
        if (posts[i].id === id) return posts[i];
      }
      return null;
    }

    /* R203 · nombreChip/nombreGrupo/tituloGrupoDe MURIERON aquí:
       el header ya no nombra «chip : categoría» (ese texto bajó a
       la imagen del post, donde Seccion_Script lo pinta con sus
       PROPIAS búsquedas en SISTEMA — regla «Seccion no depende de
       Lista»). Lista_Script conserva las SUYAS (orden y grupos de
       la lista). */

    /* ============================================================
       Modo pantalla (lista ↔ detalle ↔ partner)
       ============================================================ */
    function setModo(nuevoModo) {
      if (modo === nuevoModo) return;
      modo = nuevoModo;
      var body = document.body;
      if (modo === 'lista') {
        body.classList.remove('modo-detalle');
        body.classList.remove('modo-partner');
        body.classList.add('modo-lista');
      } else {
        /* el modo partner conserva las reglas del detalle (filtros
           ocultos, volver visible) y añade la suya. */
        body.classList.remove('modo-lista');
        body.classList.add('modo-detalle');
        body.classList.toggle('modo-partner', modo === 'partner');
      }
    }

    function emitirCambio(post) {
      document.dispatchEvent(new CustomEvent('post:change', {
        detail: { idPost: post ? post.id : null, post: post }
      }));
    }

    /* ============================================================
       Skeleton del detalle — la ANATOMÍA REAL del post de hoy
       (R201): foto 1:1 full-bleed, título DEBAJO de la foto
       (.textoPrimario), precio, etiqueta «Artículo …» DEBAJO del
       precio, fila de botones (Más info / Horarios /
       Promoción — cajas de un tercio), CTA píldora sin flecha y
       fila del partner. Sin línea divisoria: murió con la del
       post real (R201) y su aire lo pone el margen de la fila.
       ============================================================ */
    function htmlSkeletonDetalle() {
      return '' +
        '<div class="skeleton-detalle" aria-hidden="true">' +
          '<div class="skeleton-foto"></div>' +
          '<span class="skeleton-linea skeleton-titulo"></span>' +
          '<div class="skeleton-cuerpo">' +
            '<span class="skeleton-linea skeleton-precio"></span>' +
            '<span class="skeleton-linea skeleton-etiqueta"></span>' +
            '<div class="skeleton-acciones">' +
              '<div class="skeleton-caja"></div>' +
              '<div class="skeleton-caja"></div>' +
              '<div class="skeleton-caja"></div>' +
            '</div>' +
          '</div>' +
          '<div class="skeleton-cta"></div>' +
          '<div class="skeleton-partner">' +
            '<div class="skeleton-avatar"></div>' +
            '<div class="skeleton-partner-info">' +
              '<span class="skeleton-linea skeleton-partner-nombre"></span>' +
              '<span class="skeleton-linea skeleton-partner-sub"></span>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    function mostrarSkeletonDetalle() {
      var track = document.getElementById('seccionesTrack');
      if (!track) return;
      track.innerHTML = htmlSkeletonDetalle();
    }

    /* ============================================================
       R203 · INTERCAMBIO EN EL HEADER (orden del dueño): a la
       derecha del chevron va el TÍTULO DEL POST — con la
       tipografía que ya hereda el elemento (.subtitulo, maestra
       del Core) y una sola línea con ellipsis (el CSS lo hace).
       El «chip : categoría» que vivía aquí BAJÓ a la imagen del
       post (Seccion_Script lo pinta bajo el héroe con sus dos
       puntos pegados a la palabra de la izquierda).
       DATO: el título largo del post vive en el detalle
       (meta.tituloPost); el catálogo trae el corto (post.titulo).
       La misma cadena de respaldo del lienzo (meta.tituloPost ||
       post.titulo): si el postJson ya viaja en memoria (precarga)
       el header sale CON EL TÍTULO LARGO al instante; si no, sale
       con el corto del catálogo y SUBE AL LARGO cuando llega el
       detalle (el .then de PostFull lo repinta).
       ============================================================ */
    function tituloHeaderPost(post) {
      if (!post) return '';
      var meta = (post.postJson && post.postJson.meta) || null;
      return String((meta && meta.tituloPost) || post.titulo || '').trim();
    }

    /* ============================================================
       Al cerrar el detalle, las estrellas se re-leen de TABLAS:
       si el usuario dio (o quitó) like con el corazón flotante,
       el número de la fila queda IGUAL al que dejó el corazón.
       Mismo dato, cero descuadre.
       R219 · LA VALORACIÓN VIVE EN MÁS SUPERFICIES (orden del
       dueño): la fila de la lista (.estrella-col), la fila de la
       grilla y de la minicard (.grilla-likes), el banner de la
       promo (.promo-likes) y la fila del lienzo (.mk-likes-lienzo)
       — todas llevan data-post propio, así que cada una re-lee su
       post de TABLAS y repinta número y visibilidad. Sin likes la
       fila desaparece: la prueba social nunca se muestra vacía.
       ============================================================ */
    function sincronizarEstrellas() {
      var cols = document.querySelectorAll(
        '.estrella-col, .grilla-likes, .promo-likes, .mk-likes-lienzo');
      for (var i = 0; i < cols.length; i++) {
        /* R219 · la minicard viaja en data-post-solicitado (su
           atributo de navegación, R218); las demás superficies en
           data-post. closest() acepta ambos. */
        var host = cols[i].closest('[data-post], [data-post-solicitado]');
        if (!host) continue;
        var post = buscarPost(host.getAttribute('data-post'));
        if (!post) continue;

        var like = Number(post.like) || 0;
        var num  = cols[i].querySelector(
          '.estrella-num, .grilla-likes-num, .promo-likes-num, .mk-likes-num');
        if (num) num.textContent = String(like);
        cols[i].hidden = like <= 0;
      }
    }

    /* ============================================================
       Abrir / cerrar detalle
       ============================================================ */
    function abrirDetalle(idPost) {
      var post = buscarPost(idPost);
      if (!post) return;

      /* R222 · sin guardar scroll: la grilla conserva el suyo
         mientras duerme. La pantalla de la grilla es la que se
         viste y desviste (el carril vive dentro, intacto). */
      var lista = document.getElementById('listaScreen');
      var detalle = document.getElementById('seccionesTrack');
      if (!lista || !detalle) return;

      var tituloCat = document.getElementById('tituloCategoria');
      if (tituloCat) {
        tituloCat.textContent = tituloHeaderPost(post);
        tituloCat.hidden = false;
      }

      var btnVolver = document.getElementById('btnVolver');
      if (btnVolver) btnVolver.hidden = false;

      setModo('detalle');

      /* Skeleton del detalle antes del fade. Si PostFull ya tiene
         el detalle (por la precarga), se reemplaza casi al toque. */
      mostrarSkeletonDetalle();

      /* VISTA · el post se abre: el papelito entra a la cajita
         (window.Vistas — 1 vista por post por sesión; el lote
         sale al juntar 5, al abrir la app o al irse a segundo
         plano; la pizarra del GAS baja el total a la hoja Post). */
      if (window.Vistas && typeof window.Vistas.anotar === 'function') {
        window.Vistas.anotar(idPost);
      }

      lista.classList.add('fade-out');

      setTimeout(function () {
        /* R222 · dormir por VISIBILIDAD: la grilla conserva su
           scroll dormida (display:none lo borra — la razón de
           toda la gimnasia anterior). */
        lista.classList.add('pantalla-dormida');
        lista.classList.remove('fade-out');

        detalle.classList.remove('pantalla-dormida');
        detalle.classList.add('fade-in');

        setTimeout(function () {
          detalle.classList.remove('fade-in');
        }, DURACION_FADE_MS);
      }, DURACION_FADE_MS);

      /* R222 · el post nace arriba EN SU PROPIA pantalla. El
         irAInicio del Core y del núcleo murieron con el wrap
         scrolleable: nadie vuelve a pisar el scroll ajeno. */
      if (detalle) detalle.scrollTop = 0;

      try { history.pushState({ sv: 'detalle' }, ''); } catch (e) {}

      window.PostFull.obtener(idPost)
        .then(function (det) {
          /* las últimas 2 preguntas (con respuesta) viajan dentro
             del detalle y suben con el post. */
          post.postJson = det.postJson || {};
          post.planJson = det.planJson || null;
          post.preguntas = det.preguntas || null;

          /* R203 · el título del header SUBE AL LARGO (meta.
             tituloPost) en cuanto llega el detalle — el corto del
             catálogo lo sostuvo durante el skeleton. Si ya eran el
             mismo texto (precarga/memoria), repintar es inocuo.
             Solo si el usuario sigue dentro de ESTE detalle. */
          var tituloCat = document.getElementById('tituloCategoria');
          if (tituloCat && modo === 'detalle') {
            tituloCat.textContent = tituloHeaderPost(post);
          }

          postActivoId = idPost;
          emitirCambio(post);
        })
        .catch(function (err) {
          console.warn('[Lista] No se pudo cargar el detalle:', err.message);
          postActivoId = idPost;
          emitirCambio(post);
        });
    }

    function cerrarDetalle(desdePopstate) {
      if (modo !== 'detalle') return;

      var lista = document.getElementById('listaScreen');
      var detalle = document.getElementById('seccionesTrack');
      if (!lista || !detalle) return;

      var btnVolver = document.getElementById('btnVolver');
      if (btnVolver) btnVolver.hidden = true;

      var tituloCat = document.getElementById('tituloCategoria');
      if (tituloCat) {
        tituloCat.textContent = '';
        tituloCat.hidden = true;
      }

      postActivoId = null;
      setModo('lista');
      sincronizarEstrellas();

      /* R222 · la grilla despierta con el scroll que NUNCA
         perdió: nada que restaurar. */
      emitirCambio(null);

      detalle.classList.add('fade-out');

      setTimeout(function () {
        /* si entre el cierre y este borrado (200 ms) se abrió
           OTRO detalle, el modo ya es 'detalle' de nuevo: abortar
           el borrado para no vaciar el post nuevo. */
        if (modo !== 'lista') return;

        detalle.classList.add('pantalla-dormida');
        detalle.classList.remove('fade-out');
        detalle.innerHTML = '';

        lista.classList.remove('pantalla-dormida');
        lista.classList.add('fade-in');

        setTimeout(function () {
          lista.classList.remove('fade-in');
        }, DURACION_FADE_MS);
      }, DURACION_FADE_MS);

      if (!desdePopstate) {
        _popstateEsperado = true;
        try { history.back(); } catch (e) {}
      }
    }

    /* ============================================================
       MODO PARTNER · el perfil del vendedor como lienzo propio,
       hijo del detalle. El contenido lo pinta window.Partner en
       #partnerTrack; aquí solo modo, título del header e
       historial. El volver REGRESA AL POST.
       ============================================================ */
    function abrirPartner() {
      if (!postActivoId) return;

      var tituloCat = document.getElementById('tituloCategoria');
      if (tituloCat) {
        tituloCat.textContent = 'Perfil del vendedor';
        tituloCat.hidden = false;
      }

      var btnVolver = document.getElementById('btnVolver');
      if (btnVolver) btnVolver.hidden = false;

      setModo('partner');

      try { history.pushState({ sv: 'partner' }, ''); } catch (e) {}
    }

    function cerrarPartner(desdePopstate) {
      if (modo !== 'partner') return;

      var post = postActivoId ? buscarPost(postActivoId) : null;

        var tituloCat = document.getElementById('tituloCategoria');
        if (tituloCat) {
          var t = tituloHeaderPost(post);
          tituloCat.textContent = t;
          tituloCat.hidden = !t;
        }

      setModo('detalle');

      /* El fade de vuelta al post lo hace window.Partner. */
      document.dispatchEvent(new CustomEvent('partner:ocultar'));

      if (!desdePopstate) {
        _popstateEsperado = true;
        try { history.back(); } catch (e) {}
      }
    }

    /* ============================================================
       Seleccionar un post aunque esté en otro chip: viaja al
       primer chip del post y abre su detalle.
       ============================================================ */
    function seleccionar(idPost) {
      var post = buscarPost(idPost);
      if (!post) return false;

      var chips = post.idChips || [];
      var chipActivo = (window.Chips &&
                        typeof window.Chips.getChipActivo === 'function')
        ? window.Chips.getChipActivo() : null;

      if (chipActivo && chips.indexOf(chipActivo) === -1 && chips.length) {
        if (window.Chips && typeof window.Chips.seleccionar === 'function') {
          window.Chips.seleccionar(chips[0]);
        }
        setTimeout(function () { abrirDetalle(idPost); }, 80);
        return true;
      }

      abrirDetalle(idPost);
      return true;
    }

    function getPostActivo() {
      if (!postActivoId) return null;
      return buscarPost(postActivoId);
    }

    function getModo() { return modo; }

    /* ============================================================
       Receptores de cierre
       ============================================================ */
    document.addEventListener('chips:change', function () {
      if (modo === 'partner') cerrarPartner(false);
      if (modo === 'detalle') cerrarDetalle(false);
    });

    document.addEventListener('ciudad:change', function () {
      if (modo === 'partner') cerrarPartner(false);
      if (modo === 'detalle') cerrarDetalle(false);
    });

    document.addEventListener('orden:change', function () {
      if (modo === 'partner') cerrarPartner(false);
      if (modo === 'detalle') cerrarDetalle(false);
    });

    document.addEventListener('post:solicitar', function (e) {
      var idPost = e.detail && e.detail.idPost;
      if (idPost) seleccionar(idPost);
    });

    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest && e.target.closest('#btnVolver');
      if (!btn) return;
      e.preventDefault();
      /* en el lienzo del partner el volver regresa al POST. */
      if (modo === 'partner') { cerrarPartner(false); return; }
      cerrarDetalle(false);
    });

    window.addEventListener('popstate', function () {
      if (_popstateEsperado) {
        _popstateEsperado = false;
        return;
      }
      if (modo === 'partner') { cerrarPartner(true); return; }
      if (modo === 'detalle') cerrarDetalle(true);
    });

    document.body.classList.add('modo-lista');

    return {
      abrirDetalle:  abrirDetalle,
      cerrarDetalle: cerrarDetalle,
      abrirPartner:  abrirPartner,
      cerrarPartner: cerrarPartner,
      seleccionar:   seleccionar,
      getPostActivo: getPostActivo,
      getModo:       getModo
    };

  })();
