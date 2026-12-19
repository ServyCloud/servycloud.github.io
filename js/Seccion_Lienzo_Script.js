/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Lienzo_Script.html
ESPEJO GITHUB:   github/js/Seccion_Lienzo_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones — cuerpo del post: hero con
                 carrusel y etiqueta de ciudad (posts sin foto → vidrio
                 con su badge y sociales; la imagen por defecto la
                 entrega el backend ORIGINAL, sin tenue), pintado de
                 las imágenes del hero por L2 propia, venta del post
                 (precio formato ML, badge, fecha es-VE), likes,
                 presentación (hero + fila grupo + likes + venta +
                 acciones), fila de acciones (Más info / Horarios /
                 Promoción), fila del partner, CTA con duda,
                 ubicación con «Ver cómo llegar» y delegación del
                 Q&A a window.Pregunta.
VERSIÓN:         1.0
DEPENDENCIAS:    Seccion_Script.html (núcleo: postActivo,
                 buscarPartner, buscarPost, escapeHtml, _urlImagen por
                 _int), Seccion_Helpers_Script.html (piezas por _int),
                 Seccion_Sheets_Script.html (planConCupos por _int),
                 Ciudad_Script (window.Ciudad), Pregunta_Script.html
                 (window.Pregunta), Seccion_CSS.html, Core_CSS.html
════════════════════════════════════════════════════════════════════*/


  /* BARRIO del módulo window.Secciones — se anexa al núcleo.
     El núcleo (Seccion_Script.html) debe cargar ANTES en el Index. */
  (function () {
    var S = window.Secciones;
    if (!S || !S._int) { console.warn('[Secciones][Lienzo] cargó sin núcleo: Seccion_Script.html debe ir antes en el Index.'); return; }
    var INT = S._int;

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
          '<span>' + INT.escapeHtml(city) + '</span>' +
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
        var src = INT.escapeHtml(INT._urlImagen(limpias[0]));
        return '<div class="app-hero">' + cityBadge + socialContainer + '<img class="post-hero-img" alt="" loading="lazy" data-full="' + src + '"></div>';
      }

      var html = '<div class="app-hero post-hero-carrusel">' + cityBadge + socialContainer;
      html +=   '<div class="post-hero-track" id="postHeroTrack">';
      limpias.forEach(function (u) {
        var src = INT.escapeHtml(INT._urlImagen(u));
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

    function buildVentaLienzo(post) {
      /* La meta del detalle manda (fresca); la fila del catálogo
         horneada (R140) es el respaldo natural — el dato sale
         aunque el detalle llegue sin postJson. Sin etiqueta, sin
         precio y sin fecha legibles, el bloque no nace: el «A
         consultar» es de la card de la grilla, nunca del lienzo. */
      var meta     = (post && post.postJson && post.postJson.meta) || {};
      var precio   = INT.helpers.partesPrecio(meta.precioVenta)     || INT.helpers.partesPrecio(post && post.precioVenta);
      var fecha    = INT.helpers.textoFechaEvento(meta.fechaEvento) || INT.helpers.textoFechaEvento(post && post.fechaEvento);
      var etiqueta = INT.helpers.badgeLienzo(INT.helpers.badgeDePostLienzo(post));
      if (!etiqueta && !precio && !fecha) return '';
      var moneda = String(meta.monedaVenta || (post && post.monedaVenta) || '$');
      var html = '<div class="lienzo-venta">';
      if (precio) {
        /* R200 · el precio viste la maestra .precioPost (el doble
           de .precio: 36px · 600 · tinta, centralizada en Core). */
        html += '<div class="lv-precio precioPost">' +
                  '<span class="precio-moneda">' + INT.escapeHtml(moneda || '$') + '</span>' +
                  '<span class="precio-entero">' + INT.escapeHtml(precio.entero) + '</span>';
        if (precio.centavos) {
          html += '<span class="precio-centavos">' + INT.escapeHtml(precio.centavos) + '</span>';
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
                INT.escapeHtml(fecha) +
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
      var fila = INT.buscarPost(post && post.id);
      var like = Number((post && post.like) || (fila && fila.like)) || 0;
      if (like <= 0) return '';
      return '<div class="mk-likes-lienzo" id="lienzoLikes" data-post="' +
             INT.escapeHtml(post.id) + '">' +
               '<span class="mk-likes-glifo" data-glifo="estrella" aria-hidden="true"></span>' +
               '<span class="mk-likes-num cita">' + like + '</span>' +
             '</div>';
    }

    function buildPresentacion() {
      var post = INT.postActivo();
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
      var categoria = INT.helpers.categoriaDePost(post);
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
      if (categoria) { html += '<h1 class="mk-titulo-post textoPrimario">' + INT.escapeHtml(categoria) + '</h1>'; }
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

    function buildAccionesLienzo(post, markdown) {
      var pj    = (post && post.postJson) || {};
      var promos = INT.helpers.promoValidas(pj.promocion);
      /* R206 · el plan bruto y el plan disponible viajan separados:
         el disponible abre el sheet; el bruto sin disponible
         (filas todas en cupo cero) solo enciende el botón inactivo. */
      var planBruto = (post && Array.isArray(post.planJson)) ? post.planJson : [];
      var plan  = INT.sheets.planConCupos(planBruto);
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
      var post = INT.postActivo();
      if (!post) return '';
      var partner = INT.buscarPartner(post.idPartner);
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
      var html = '<div class="mk-partner-row" id="lienzoPartnerFila" style="--post-color:' + INT.escapeHtml(colorOficial) + '; --post-pastel:' + INT.escapeHtml(colorPastel) + ';">';
      html +=   '<div class="mk-partner-avatar">';
      /* AVATAR: con datos, la imagen dentro del círculo; sin
         datos, la inicial del NOMBRE del partner. */
      if (avatar) {
        html +=     '<img class="mk-partner-img" src="' + INT.escapeHtml(avatar) + '" alt="" />';
      } else {
        var inicial = nombre ? nombre.charAt(0).toUpperCase() : 'P';
        html +=     '<span class="mk-partner-initial">' + INT.escapeHtml(inicial) + '</span>';
      }
      html +=     '<span class="mk-partner-verified-badge" data-glifo="badgeCheck" aria-label="Verificado"></span>';
      html +=   '</div>';
      html +=   '<div class="mk-partner-info">';
      /* R88: .subtitulo (18px/300) con el color del post. */
      html +=     '<div class="subtitulo" style="color: var(--post-color) !important;">' + INT.escapeHtml(nombre) + '</div>';
      if (eslogan) { html +=   '<div class="textoSecundario" style="font-size:12px !important;">' + INT.escapeHtml(eslogan) + '</div>'; }
      html +=   '</div>';
      html +=   '<span class="mk-partner-chevron">›</span>';
      html += '</div>';
      return html;
    }

    function buildCTA() {
      var post = INT.postActivo();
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
      html +=   '<span class="cta-reservar-texto botonPrimario">' + INT.escapeHtml(ctaTexto) + '</span>';
      html += '</button>';

      /* R134 · la duda vive DEBAJO del CTA, pintada como chip del
         formulario (caja .chip-form de Reserva_CSS + letra
         .chipsFormulario del Core). La ACCIÓN quedó intacta: el
         click lo sigue delegando Core_Script por .cta-duda. */
      if (hayDuda) {
        html += '<button type="button" class="cta-duda chipsFormulario">' + INT.escapeHtml(dudaTexto) + '</button>';
      }
      
      html += '</div>';
      /* R82: divisora debajo del CTA — aquí termina la info del
         producto o servicio y empieza la sección del partner. */
      html += '<div class="mk-hairline"></div>';
      return html;
    }

    function buildUbicacion() {
      var post = INT.postActivo();
      if (!post) return '';
      var partner = INT.buscarPartner(post.idPartner);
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
                    '<p class="textoPrimario" style="margin:0 !important;">' + INT.escapeHtml(direccion) + '</p>' +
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

    INT.lienzo = {
      buildPresentacion:  buildPresentacion,
      buildCTA:           buildCTA,
      buildPartner:       buildPartner,
      buildUbicacion:     buildUbicacion,
      buildQandA:         buildQandA,
      pintarImagenesHero: pintarImagenesHero
    };
  })();
