/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Script.html
ESPEJO GITHUB:   github/js/Seccion_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones — NÚCLEO. Estado del módulo,
                 utilidades mínimas (haptic, búsqueda en TABLAS,
                 escapeHtml, url de imagen), canal interno _int que
                 comunica los barrios, orquestación del lienzo
                 (pintarVistas), enganches de presentación y partner,
                 navegación entre posts (irAPost), irAInicio, listener
                 post:change y API pública. Barrios que se anexan por
                 _int: Seccion_Helpers_Script (piezas compartidas),
                 Seccion_Lienzo_Script (cuerpo del post),
                 Seccion_Relacion_Script (relacionadas y bloque
                 asesor; anexa minicardPost y engancharFotosMinicard
                 al contrato) y Seccion_Sheets_Script (sheets y drag).
VERSIÓN:         2.32
DEPENDENCIAS:    Seccion_Helpers_Script.html, Seccion_Lienzo_Script.html,
                 Seccion_Relacion_Script.html, Seccion_Sheets_Script.html
                 (barrios por _int), Iconos.html (pintarGlifos),
                 Seccion_Imagen_Script.html (window.SeccionImagen),
                 Pregunta_Script.html (window.Pregunta),
                 Social_Script.html (window.Social), Partner_Script.html
                 (window.Partner), Ciudad_Script (window.Ciudad),
                 Chips_Script (window.Chips), Seccion_CSS.html,
                 Pregunta_CSS.html, Core_CSS.html
════════════════════════════════════════════════════════════════════*/
  window.Secciones = (function () {

    var postActivo = null;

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

    /* ══════════════════════════════════════════════════════════
       CANAL INTERNO (_int) — comunica el núcleo con los barrios
       (Seccion_Helpers_Script, Seccion_Lienzo_Script,
       Seccion_Relacion_Script, Seccion_Sheets_Script: cargan
       DESPUÉS del núcleo en el Index). NO es contrato público:
       la API viva del módulo es el return del final.
       ══════════════════════════════════════════════════════════ */
    var INT = {};
    INT.haptic = haptic;
    INT.buscarPartner = buscarPartner;
    INT.buscarPost = buscarPost;
    INT.escapeHtml = escapeHtml;
    INT._urlImagen = _urlImagen;
    INT.postActivo = function () { return postActivo; };

    function pintarVistas() {
      var track = document.getElementById('seccionesTrack');
      if (!track) return;
      if (!postActivo) { track.innerHTML = ''; return; }

      track.innerHTML = '';
      var fragment = document.createDocumentFragment();

      /* R82: el CTA es de la publicación, no del partner — va
         arriba del partner y cierra la info del producto con su
         divisora. */
      var htmlPresentacion = INT.lienzo.buildPresentacion(); if (htmlPresentacion) { var sec = document.createElement('div'); sec.innerHTML = htmlPresentacion; fragment.appendChild(sec); }
      var htmlCTA = INT.lienzo.buildCTA(); if (htmlCTA) { var sec = document.createElement('div'); sec.innerHTML = htmlCTA; fragment.appendChild(sec); }
      var htmlPartner = INT.lienzo.buildPartner(); if (htmlPartner) { var sec = document.createElement('div'); sec.innerHTML = htmlPartner; fragment.appendChild(sec); }
      var htmlUbi = INT.lienzo.buildUbicacion(); if (htmlUbi) { var sec = document.createElement('div'); sec.innerHTML = htmlUbi; fragment.appendChild(sec); }
      
      var htmlQandA = INT.lienzo.buildQandA(); if (htmlQandA) { var sec = document.createElement('div'); sec.innerHTML = htmlQandA; fragment.appendChild(sec); }

      var htmlCross = INT.relacion.buildCrossSell(); if (htmlCross) { var sec = document.createElement('div'); sec.innerHTML = htmlCross; fragment.appendChild(sec); }

      track.appendChild(fragment);

      /* R94: las imágenes del hero se pintan vía la L2 propia
         (poblarConL2); sin esqueleto individual. */
      INT.lienzo.pintarImagenesHero(track);

      /* R92: vestir las tablas del markdown con las tipografías
         del Core (th textoPrimario, td textoSecundario, precios
         del plan con subtitulo). R93: citas del markdown (> con
         línea y .cita, ^ llamado sin línea). */
      INT.helpers._decorarTablasMarkdown(track);
      INT.helpers._decorarCitasMarkdown(track);

      if (typeof window.pintarGlifos === 'function') window.pintarGlifos(track);
      if (window.SeccionImagen && typeof window.SeccionImagen.enganchar === 'function') window.SeccionImagen.enganchar(track);
      
      if (window.Social && typeof window.Social.pintar === 'function') {
        window.Social.pintar();
      }

      engacharPresentacion(track);
      engacharPartner(track);
      INT.relacion.engacharCrossSell(track);
      INT.relacion.engacharBloqueAsesor(track);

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
      if (btnVerMas) { btnVerMas.addEventListener('click', function (e) { e.preventDefault(); haptic(10); INT.sheets.abrirSheetDesc(); }); }
      /* R204 · Horarios: mismo gesto que Descripción, su propio
         contenido (ver INT.sheets.abrirSheetHorarios). */
      var btnHorarios = track.querySelector('#postHorarios');
      if (btnHorarios) { btnHorarios.addEventListener('click', function (e) { e.preventDefault(); haptic(10); INT.sheets.abrirSheetHorarios(); }); }
      /* R205 · Promoción: tercer inquilino del mismo sheet
         (ver INT.sheets.abrirSheetPromos). */
      var btnPromo = track.querySelector('#postPromo');
      if (btnPromo) { btnPromo.addEventListener('click', function (e) { e.preventDefault(); haptic(10); INT.sheets.abrirSheetPromos(); }); }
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


    /* R222 · irAInicio MURIÓ: el post nace arriba EN SU PROPIA
       pantalla (lo hace ListaDetalle al abrir) y al cerrar la
       grilla despierta con el scroll que nunca perdió — el wrap
       es el marco y ya no scrollea, así que nadie vuelve a
       pisar el scroll ajeno. */
    function pintar() { pintarVistas(); }

    document.addEventListener('post:change', function (e) {
      postActivo = e.detail ? e.detail.post : null;
      pintarVistas();
    });

    /* El canal expone la navegación para los enganches de los
       barrios (engacharCrossSell viaja en Seccion_Relacion_Script). */
    INT.irAPost = irAPost;

    /* API pública. minicardPost y engancharFotosMinicard las anexa
       Seccion_Relacion_Script al objeto window.Secciones (las pide
       Partner_Script por su nombre exacto). */
    return { pintar: pintar, irAPost: irAPost, _int: INT };
  })();
