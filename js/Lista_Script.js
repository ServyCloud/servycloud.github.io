/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Lista_Script.html
ESPEJO GITHUB:   github/js/Lista_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: window.Lista — la fábrica de la vidriera de items
                 (modos LISTA y GRILLA) y el pintado de las páginas
                 del carril (una por chip, las crea Core_Swipe):
                 · La FIRMA de cada página (chip, orden, ciudad,
                 modo y datos visibles de cada post) evita remontar
                 lo que ya está al día — cero parpadeos al deslizar
                 o al revalidar el catálogo.
                 · LISTA = avatar CUADRADO (esquinas 12px, borde 1px
                 pastel del post) en cascada: imagen del partner →
                 primera imagen del post con foto propia (flag
                 tieneImagen, carril L2 de la memoria de fotos) →
                 INICIAL DEL TÍTULO del post (R217). Título +
                 estrella métrica pasiva + «Ver publicación».
                 · GRILLA = la define el campo vista del chip en
                 CHIPSJSON: tarjetas 2 por fila estilo Mercado
                 Libre — imagen 1:1 montada SIN src (data-l2: cada
                 foto baja UNA vez y repinta desde disco, sin red),
                 badge del post, título a 2 líneas y slot
                 precio/fecha («A consultar» si no hay). Datos
                 horneados en el catálogo. La búsqueda filtra
                 DENTRO de cada chip (R173) y SIEMPRE lista.
                 · ORDEN (R217 · universal para todos los chips y
                 para la búsqueda): 'recomendado' = 3 NIVELES
                 computados EN EL TELÉFONO con reloj fresco por
                 render — 1º los NUEVOS (FECHAINICIO + 5 días, los
                 más recientes primero), 2º los que tengan más
                 likes, 3º los que tengan más imágenes; desempate
                 final, el orden de la hoja. Menú 'orden:change':
                 recomendado, nombre, categoría (con cabecera de
                 grupo), más compartidos y mejor valorados.
                 · EL CARRIL MANDA EL RITMO: en vuelo no se pinta ni
                 se resetea (SwipeChips.enViaje); al reposo,
                 'carril:asentado' repinta SOLO lo vencido (la FIRMA
                 barre lo al día) y prepara los vecinos (solo
                 texto: las fotos siguen a demanda). Cambiar de chip
                 con un toque vuelve arriba; deslizar, jamás.
                 Escucha 'chips:change', 'carril:asentado',
                 'buscar:change', 'ciudad:change' y 'orden:change'.
                 · La PRECARGA del primer post (PostFull) solo corre
                 en la página VISIBLE: la cuota no paga por páginas
                 que nadie mira.
                 · Compartir lista con cantidad de items. El detalle
                 vive en window.ListaDetalle; las puertas clásicas
                 (abrirDetalle, cerrarDetalle, partner, seleccionar,
                 getModo, getPostActivo) delegan ahí.
VERSIÓN:         2.47
DEPENDENCIAS:    Index.html (SISTEMA, TABLAS),
                 Global_Script.html (postBackend),
                 Core_Swipe_Script.html (window.SwipeChips · carril),
                 Core_Memoria_Script.html (window.PostFull),
                 Lista_Detalle_Script.html
                 (window.ListaDetalle · detalle),
                 Seccion_Imagen_Script.html (window.SeccionImagen),
                 Iconos.html (pintarGlifos),
                 Chips_Script.html, Buscar_Script.html,
                 Ciudad_Script (window.Ciudad), Compartir_Script.html
                 (window.Compartir), Orden_Sheet_Script.html,
                 Core_CSS.html, Lista_CSS.html, Promo_CSS.html
════════════════════════════════════════════════════════════════════*/
/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Lista_Script.html
ESPEJO GITHUB:   github/js/Lista_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: window.Lista — la fábrica de la vidriera de items
                 (modos LISTA y GRILLA) y el pintado de las páginas
                 del carril (una por chip, las crea Core_Swipe):
                 · La FIRMA de cada página (chip, orden, ciudad,
                 modo y datos visibles de cada post) evita remontar
                 lo que ya está al día — cero parpadeos al deslizar
                 o al revalidar el catálogo.
                 · LISTA = avatar CUADRADO (esquinas 12px, borde 1px
                 pastel del post) en cascada: imagen del partner →
                 primera imagen del post con foto propia (flag
                 tieneImagen, carril L2 de la memoria de fotos) →
                 INICIAL DEL TÍTULO del post (R217). Título +
                 estrella métrica pasiva + «Ver publicación».
                 · GRILLA = la define el campo vista del chip en
                 CHIPSJSON: tarjetas 2 por fila estilo Mercado
                 Libre — imagen 1:1 montada SIN src (data-l2: cada
                 foto baja UNA vez y repinta desde disco, sin red),
                 badge del post, título a 2 líneas y slot
                 precio/fecha («A consultar» si no hay). Datos
                 horneados en el catálogo. La búsqueda filtra
                 DENTRO de cada chip (R173) y SIEMPRE lista.
                 · ORDEN (R217 · universal para todos los chips y
                 para la búsqueda): 'recomendado' = 3 NIVELES
                 computados EN EL TELÉFONO con reloj fresco por
                 render — 1º los NUEVOS (FECHAINICIO + 5 días, los
                 más recientes primero), 2º los que tengan más
                 likes, 3º los que tengan más imágenes; desempate
                 final, el orden de la hoja. Menú 'orden:change':
                 recomendado, nombre, categoría (con cabecera de
                 grupo), más compartidos y mejor valorados.
                 · EL CARRIL MANDA EL RITMO: en vuelo no se pinta ni
                 se resetea (SwipeChips.enViaje); al reposo,
                 'carril:asentado' repinta SOLO lo vencido (la FIRMA
                 barre lo al día) y prepara los vecinos (solo
                 texto: las fotos siguen a demanda). Cambiar de chip
                 con un toque vuelve arriba; deslizar, jamás.
                 Escucha 'chips:change', 'carril:asentado',
                 'buscar:change', 'ciudad:change' y 'orden:change'.
                 · La PRECARGA del primer post (PostFull) solo corre
                 en la página VISIBLE: la cuota no paga por páginas
                 que nadie mira.
                 · Compartir lista con cantidad de items. El detalle
                 vive en window.ListaDetalle; las puertas clásicas
                 (abrirDetalle, cerrarDetalle, partner, seleccionar,
                 getModo, getPostActivo) delegan ahí.
VERSIÓN:         2.47
DEPENDENCIAS:    Index.html (SISTEMA, TABLAS),
                 Global_Script.html (postBackend),
                 Core_Swipe_Script.html (window.SwipeChips · carril),
                 Core_Memoria_Script.html (window.PostFull),
                 Lista_Detalle_Script.html
                 (window.ListaDetalle · detalle),
                 Seccion_Imagen_Script.html (window.SeccionImagen),
                 Iconos.html (pintarGlifos),
                 Chips_Script.html, Buscar_Script.html,
                 Ciudad_Script (window.Ciudad), Compartir_Script.html
                 (window.Compartir), Orden_Sheet_Script.html,
                 Core_CSS.html, Lista_CSS.html, Promo_CSS.html
════════════════════════════════════════════════════════════════════*/


  window.Lista = (function () {

    var chipActivoActual = null;

    /* ORDEN ACTIVO de la vidriera ('recomendado' = el orden de la
       hoja). Lo fija el sheet de ordenamiento vía 'orden:change'.
       Es de SESIÓN: al recargar vuelve al recomendado. */
    var ordenActual = 'recomendado';

    /* BÚSQUEDA ACTIVA (R173): la palabra del campo buscar como
       ESTADO de Lista, normalizada (minúscula, sin acentos).
       '' = sin búsqueda. postsDeChip la aplica en CADA chip:
       cada página muestra solo SUS items que concuerdan y el
       filtro sobrevive a cambios de chip y repintados de fondo. */
    var busquedaActual = '';

    /* Aviso secundario del límite de 40 chars: viaja en
       'buscar:change' y solo viste la página visible. */
    var limiteBusqueda = false;

    function delegado(nombre, fallback) {
      return function () {
        var lp = window.ListaDetalle;
        if (lp && typeof lp[nombre] === 'function') return lp[nombre]();
        return fallback;
      };
    }

    /* Puerta del detalle para los items de la fábrica: vive en
       ListaDetalle — los clicks de items y tarjetas la invocan
       por el mismo camino de siempre. */
    function abrirDetalle(idPost) {
      if (window.ListaDetalle) window.ListaDetalle.abrirDetalle(idPost);
    }

    function normalizar(s) {
      return String(s == null ? '' : s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function buscarPost(id) {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      for (var i = 0; i < posts.length; i++) {
        if (posts[i].id === id) return posts[i];
      }
      return null;
    }

    function buscarPartner(idPartner) {
      if (!idPartner) return null;
      var partners = (window.TABLAS && window.TABLAS.partners) || [];
      for (var i = 0; i < partners.length; i++) {
        if (partners[i].id === idPartner) return partners[i];
      }
      return null;
    }

    function nombreChip(idChip) {
      if (!idChip) return '';
      var chips = (window.SISTEMA && window.SISTEMA.chips) || [];
      for (var i = 0; i < chips.length; i++) {
        if (chips[i].idChip === idChip) return chips[i].titulo || '';
      }
      return '';
    }

    function nombreGrupo(idGrupo) {
      if (!idGrupo) return '';
      var grupos = (window.SISTEMA && window.SISTEMA.grupoJson) || [];
      for (var i = 0; i < grupos.length; i++) {
        if (grupos[i].idGrupo === idGrupo) return grupos[i].titulo || '';
      }
      return '';
    }

    /* Título del PRIMER grupo del post ('' si no tiene) — la
       clave del orden por categoría. */
    function tituloGrupoDe(post) {
      var grupos = post && post.idGrupo;
      if (!grupos || !grupos.length) return '';
      return nombreGrupo(grupos[0]);
    }

    /* ============================================================
       GRILLA (vista 'grilla' del chip) · HELPERS
       La vista la define el CHIP en CHIPSJSON (campo vista):
       'grilla' → tarjetas 2 por fila al estilo Mercado Libre;
       todo lo demás → la lista de siempre. La BÚSQUEDA sigue
       SIEMPRE en lista. Los datos del slot (precio/fecha) y la
       imagen viajan HORNEADOS en el catálogo (02 Cache.gs): la
       grilla NUNCA llama postDetalle por post.
       ============================================================ */

    /* Vista del chip: solo 'grilla' cambia la vidriera. Sin
       campo, con otro valor o chip desconocido → 'lista'. */
    function vistaDeChip(idChip) {
      if (!idChip) return 'lista';
      var chips = (window.SISTEMA && window.SISTEMA.chips) || [];
      for (var i = 0; i < chips.length; i++) {
        if (chips[i] && chips[i].idChip === idChip) {
          return String(chips[i].vista || '').trim().toLowerCase() === 'grilla'
            ? 'grilla'
            : 'lista';
        }
      }
      return 'lista';
    }

    var MESES_CORTOS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

    /* PRECIO FORMATO ML: "250,00" → entero "250" + centavos "00"
       (el superíndice lo pinta el CSS). El entero viaja tal cual
       (respeta miles con punto si el dueño los escribe). Sin coma
       → sin centavos. Solo dígitos y separadores: cualquier otra
       cosa → null y la card cae al slot de fecha. */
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

    /* FECHA DEL EVENTO es-VE: "2026-12-25 20:00" →
       "25 Dic · 8:00 pm" (12h, am/pm en minúscula). Sin hora →
       "25 Dic". Ilegible → ''. */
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

    /* BADGE OVERLAY: mismo contrato del banner — idBadge buscado
       en SISTEMA.badges. Apagado o sin título → sin overlay. La
       píldora viste .badgeUsado si el titulo de la BD es «Usado»;
       cualquier otro título viste .badgeNuevo.
       R205 · la fuente es el campo HORNEADO de la fila del
       catálogo (Cache.gs lo saca de meta.idBadge del POSTJSON):
       corte limpio — la variable vieja que venía del bloque
       promocion murió; el badge no era de la promo, era del post. */
    function badgeDePost(post) {
      var id = post ? String(post.idBadge || '').trim() : '';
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

    /* SLOT FIJO de la card: precio → fecha → "A consultar".
       Nunca queda muda. El precio manda (Ventas); la fecha es el
       respaldo natural de Eventos. Tipografía del dueño: el
       precio viste la maestra .precio (R199 — letra, peso y
       color centralizados en Core_CSS); fecha y "A consultar"
       siguen con .subtitulo para no distorsionar entre cards. */
    function slotPrecioFecha(post) {
      var precio = partesPrecio(post.precioVenta);
      if (precio) {
        var html = '<span class="grilla-precio precio">' +
          '<span class="precio-moneda">' + escapeHtml(post.monedaVenta || '$') + '</span>' +
          '<span class="precio-entero">' + escapeHtml(precio.entero) + '</span>';
        if (precio.centavos) {
          html += '<span class="precio-centavos">' + escapeHtml(precio.centavos) + '</span>';
        }
        return html + '</span>';
      }

      var fecha = textoFechaEvento(post.fechaEvento);
      if (fecha) {
        return '<span class="grilla-fecha subtitulo">' +
               '<span class="grilla-fecha-glifo" data-glifo="calendario" aria-hidden="true"></span>' +
               escapeHtml(fecha) +
               '</span>';
      }

      return '<span class="grilla-consulta subtitulo">A consultar</span>';
    }

    /* R203 · BADGE DE LA CARD por idBadge (una sola voz): la clase
       maestra y su glifo los elige el ID DECLARADO (la misma regla
       del post — Seccion no depende de Lista). En venta (chip 've')
       el par nu/us lleva «Artículo » delante; en cualquier otro
       chip la palabra muere (orden del dueño). Glifos: Popular =
       estrella lineal (la sólida queda para likes y Ordenar),
       Promoción = el MISMO glifo lineal del botón Promoción del
       post, Último = el reloj lineal (el mismo de USADO),
       Próximamente = calendario, NUEVO = badgeCheck, USADO = reloj. */
    function claseGlifoDeBadge(idBadge) {
      if (idBadge === 'po')   return { clase: 'badgePopular',      glifo: 'estrellaLineal' };
      if (idBadge === 'promo') return { clase: 'badgePromocion',   glifo: 'promocion' };
      if (idBadge === 'ul')   return { clase: 'badgeUltimo',       glifo: 'reloj' };
      if (idBadge === 'pr')   return { clase: 'badgeProximamente', glifo: 'calendario' };
      if (idBadge === 'nu')   return { clase: 'badgeVentaNuevo',   glifo: 'badgeCheck' };
      if (idBadge === 'us')   return { clase: 'badgeVentaUsado',   glifo: 'reloj' };
      return null;
    }

    function htmlBadgeCard(badge, esVentaChip) {
      var cfg = claseGlifoDeBadge(badge.idBadge);
      if (!cfg) return '';
      var texto = (esVentaChip && (badge.idBadge === 'nu' || badge.idBadge === 'us'))
        ? 'Artículo ' + badge.titulo
        : badge.titulo;
      var slot = esVentaChip ? 'grilla-badge-venta' : 'grilla-badge-card';
      return '<span class="' + slot + ' ' + cfg.clase + '">' +
               '<span class="grilla-badge-glifo" data-glifo="' + cfg.glifo + '" aria-hidden="true"></span>' +
               escapeHtml(texto) +
             '</span>';
    }

    /* CARD DE LA GRILLA (patrón Mercado Libre): la CARD ENTERA
       es el botón. La imagen 1:1 se monta SIN src cuando la
       memoria de fotos está disponible (data-l2 guarda la URL y
       el carril la cobra cuando la página se ve): cero red en
       páginas que nadie mira y cero recarga al volver. Con la
       foto en pantalla el skeleton individual se retira; si
       falla, cae a la inicial del título. Sin memoria
       disponible: URL directa de siempre. Sin likes ni "Ver
       publicación": la grilla invita con el precio.
       R203 · TÍTULO en UNA línea con ellipsis (criterio ML/Yummy,
       igual en lista). SIN IMAGEN → la IMAGEN POR DEFECTO del
       Setup (la MISMA que pinta el post: imagenPostDefault de
       SISTEMA.root.app) — la card nunca queda muda; sin default
       configurado, la inicial de siempre. El BADGE (por idBadge)
       NO va sobre la foto: cierra la card en el cuerpo. Y la
       anatomía la manda el CHIP: Cursos ('cu', la misma clave del
       filtro del perfil del vendedor) NO lleva slot de precio/
       fecha (por ahora sin fecha) — título + QUIÉN DA EL CURSO
       (maestra .cita, el mismo nombre del modo lista) + badge;
       las demás cards: título + slot precio/fecha + badge. */
    function montarTarjetaGrilla(post, idChip) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grilla-item';
      btn.setAttribute('data-post', post.id);

      var conMemoria = !!(window.SeccionImagen &&
        typeof window.SeccionImagen.poblarConL2 === 'function');

      var badge   = badgeDePost(post);
      var titulo  = post.titulo || post.id;
      var inicial = String(titulo).charAt(0).toUpperCase() || 'S';
      /* R218 · PARTNER EN CURSOS Y SERVICIOS (orden del dueño): la
         fila de «quién lo da» ya no es exclusiva de cursos. */
      var esChipPartner = (idChip === 'cu' || idChip === 'se');
      var esChipVenta = idChip === 've';   /* «Artículo» solo en venta */
      var nombreP = '';
      var partner = buscarPartner(post.idPartner);
      if (partner && partner.nombre) nombreP = String(partner.nombre).trim();

      var imgDef = '';
      try {
        /* IMAGEN POR DEFECTO del Setup (la MISMA que pinta el post:
           imagenPostDefault de SISTEMA.root.app) — respaldo natural por
           si una fila llega sin imagen; sin default configurado,
           la inicial de siempre. La de compartir es del OG del
           compartir — otra función, no se lee aquí. */
        var appF = (window.SISTEMA && window.SISTEMA.root && window.SISTEMA.root.app) || {};
        imgDef = String(appF.imagenPostDefault || '').trim();
      } catch (e) {}

      var html = '<span class="grilla-foto" aria-hidden="true">';
      html +=   '<span class="grilla-foto-skeleton"></span>';
      var srcFoto = post.imagen || imgDef;
      if (srcFoto) {
        html += (conMemoria && post.imagen)
          ? '<img class="grilla-img" data-l2="' + escapeHtml(post.imagen) + '" alt="" decoding="async">'
          : '<img class="grilla-img" src="' + escapeHtml(srcFoto) + '" alt="" loading="lazy" decoding="async">';
      } else {
        html += '<span class="grilla-inicial">' + escapeHtml(inicial) + '</span>';
      }
      html += '</span>';
      html += '<span class="grilla-titulo textoPrimario">' + escapeHtml(titulo) + '</span>';

      if (esChipPartner) {
        /* CURSOS Y SERVICIOS · título + quién lo da + badge; sin
           slot de precio/fecha (orden del dueño: por ahora no
           muestra fecha). La línea viste la maestra .cita (HTML). */
        if (nombreP) {
          html += '<span class="grilla-partner cita">' + escapeHtml(nombreP) + '</span>';
        }
      } else {
        html += slotPrecioFecha(post);
      }
      /* R219 · LA VALORACIÓN SON LOS LIKES (orden del dueño): fila
         en TODAS las cards de cualquier chip, entre el contenido
         (partner o slot de venta) y el badge — misma gramática
         métrica→estado que el precio. Estrella sólida (la de los
         likes de siempre) + contador ENTERO en .cita, en entero
         crudo como la lista. Promo incluida: la regla «la promo
         no lleva estrella» murió (R219, todos por igual). Sin
         likes la fila NO nace: la prueba social nunca se muestra
         vacía. */
      var likeGrilla = Number(post.like) || 0;
      if (likeGrilla > 0) {
        html += '<span class="grilla-likes">' +
                  '<span class="grilla-likes-glifo" data-glifo="estrella" aria-hidden="true"></span>' +
                  '<span class="grilla-likes-num cita">' + likeGrilla + '</span>' +
                '</span>';
      }
      if (badge && badge.titulo) {
        html += htmlBadgeCard(badge, esChipVenta);
      }

      btn.innerHTML = html;

      /* El skeleton individual se retira cuando LA IMAGEN de esa
         card llega (o falla: cae a la inicial). */
      var img = btn.querySelector('.grilla-img');
      if (img) {
        var retirarSkeleton = function () {
          var sk = btn.querySelector('.grilla-foto-skeleton');
          if (sk && sk.parentNode) sk.parentNode.removeChild(sk);
        };
        if (img.complete) {
          retirarSkeleton();
        } else {
          img.addEventListener('load', retirarSkeleton);
          img.addEventListener('error', function () {
            retirarSkeleton();
            if (img.parentNode) {
              var inicialFalla = document.createElement('span');
              inicialFalla.className = 'grilla-inicial';
              inicialFalla.textContent = inicial;
              img.parentNode.insertBefore(inicialFalla, img);
              img.parentNode.removeChild(img);
            }
          });
        }
      }

      if (typeof window.pintarGlifos === 'function') {
        window.pintarGlifos(btn);
      }

      btn.addEventListener('click', function () {
        abrirDetalle(post.id);
      });

      return btn;
    }

    function tituloDe(post) {
      return String((post && (post.titulo || post.id)) || '');
    }

    function compararTexto(a, b) {
      return a.localeCompare(b, 'es', { sensitivity: 'base' });
    }

    /* R217 · RECOMENDADO · vela de los NUEVOS: la FECHAINICIO viaja
       cruda en el catálogo (misma gramática de expira) y el límite
       de los 5 primeros días se computa AQUÍ, con el reloj local
       del teléfono, en CADA render — reloj fresco, nunca congelado
       en la caché de 6h. Sin fecha o ilegible → nunca es nuevo (cae
       al bloque de likes). Comparación por TEXTO, como expira:
       cero zonas horarias raras de JS. */
    function _dos_(n) { return (n < 10 ? '0' : '') + n; }

    function _ahoraVivo_() {
      var d = new Date();
      return d.getFullYear() + '-' + _dos_(d.getMonth() + 1) + '-' + _dos_(d.getDate())
        + ' ' + _dos_(d.getHours()) + ':' + _dos_(d.getMinutes());
    }

    function _limiteNuevo_(fechaInicio) {
      var m = String(fechaInicio || '').trim()
        .match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
      if (!m) return '';   /* sin fecha o ilegible: no es nuevo */
      var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]),
                       m[4] ? Number(m[4]) : 0, m[5] ? Number(m[5]) : 0,
                       m[6] ? Number(m[6]) : 0);
      if (isNaN(d.getTime())) return '';
      d.setDate(d.getDate() + 5);   /* los 5 primeros días de vida */
      return d.getFullYear() + '-' + _dos_(d.getMonth() + 1) + '-' + _dos_(d.getDate())
        + ' ' + _dos_(d.getHours()) + ':' + _dos_(d.getMinutes());
    }

    function _fechaCorta_(f) { return String(f || '').trim().slice(0, 16); }

    /* ============================================================
       ORDENAMIENTO · aplica el orden activo a lo que llegue del
       filtro (chip o búsqueda). El array original NUNCA se muta
       (se ordena una copia). R217 · 'recomendado' ES el orden de
       3 NIVELES, universal para todos los chips y para la búsqueda
       (el sort vive en el teléfono, reloj fresco por render):
       1º los NUEVOS — dentro de la ventana FECHAINICIO + 5 días,
          los más recientes primero;
       2º los que tengan más likes (los contadores que ya muestra
          la estrella);
       3º los que tengan más imágenes en la galería cocinada
          (nImagenes del índice).
       Desempate final: el orden de la hoja (decorate-sort con la
       posición original — determinista en cualquier motor).
       ============================================================ */
    function aplicarOrden(arr) {
      if (!arr || arr.length < 2) return arr;

      if (ordenActual === 'recomendado') {
        var ahora = _ahoraVivo_();
        return arr.slice()
          .map(function (p, ix) {
            var limite = _limiteNuevo_(p.fechaInicio);
            return {
              p:     p,
              ix:    ix,
              nuevo: !!limite && ahora <= limite,   /* nivel 1 · ventana de 5 días viva */
              fecha: _fechaCorta_(p.fechaInicio),
              like:  Number(p.like) || 0,           /* nivel 2 */
              imgs:  Number(p.nImagenes) || 0       /* nivel 3 */
            };
          })
          .sort(function (x, y) {
            if (x.nuevo !== y.nuevo) return x.nuevo ? -1 : 1;
            if (x.nuevo && x.fecha !== y.fecha) return (x.fecha > y.fecha) ? -1 : 1;
            if (x.like !== y.like) return y.like - x.like;
            if (x.imgs !== y.imgs) return y.imgs - x.imgs;
            return x.ix - y.ix;   /* hoja · última y segura */
          })
          .map(function (d) { return d.p; });
      }

      if (ordenActual === 'nombre-asc' || ordenActual === 'nombre-desc') {
        var dir = (ordenActual === 'nombre-asc') ? 1 : -1;
        return arr.slice().sort(function (a, b) {
          return dir * compararTexto(tituloDe(a), tituloDe(b));
        });
      }

      if (ordenActual === 'categoria') {
        return arr.slice().sort(function (a, b) {
          var ga = tituloGrupoDe(a);
          var gb = tituloGrupoDe(b);
          if (ga && !gb) return -1;
          if (!ga && gb) return 1;
          var g = compararTexto(ga, gb);
          if (g !== 0) return g;
          return compararTexto(tituloDe(a), tituloDe(b));
        });
      }

      if (ordenActual === 'compartido') {
        return arr.slice().sort(function (a, b) {
          return (Number(b.comparte) || 0) - (Number(a.comparte) || 0);
        });
      }

      if (ordenActual === 'valoracion') {
        return arr.slice().sort(function (a, b) {
          return (Number(b.like) || 0) - (Number(a.like) || 0);
        });
      }

      return arr;   /* orden desconocido · el de la hoja */
    }

    /* B6 · R10: escapado HTML para el contenido que viene de la
       hoja. Mismo patrón que Ciudad/Partner/Reserva. */
    function escapeHtml(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
        return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m];
      });
    }

    /* ============================================================
       Ciudad activa
       ============================================================ */
    function ciudadActiva() {
      if (window.Ciudad && typeof window.Ciudad.getActual === 'function') {
        var c = window.Ciudad.getActual();
        return c ? c.idCiudad : null;
      }
      return null;
    }

    function ciudadPendiente() {
      return window.Ciudad &&
             typeof window.Ciudad.hayPendiente === 'function' &&
             window.Ciudad.hayPendiente();
    }

    /* ============================================================
       PÁGINAS DEL CARRIL · el contenedor de items de un chip
       (el carril vive en #listaWrap, lo construye Core_Swipe).
       Sin carril aún: el contenedor directo (mismo de siempre).
       ============================================================ */
    function contenedorDe(idChip) {
      var c = document.getElementById('listaWrap');
      if (c && c.classList.contains('carril')) {
        var pag = c.querySelector('.carril-pagina[data-chip="' + idChip + '"]');
        if (pag) return pag.querySelector('.carril-items');
      }
      return c;
    }

    function chipVisible() {
      return (window.Chips && typeof window.Chips.getChipActivo === 'function')
        ? window.Chips.getChipActivo()
        : chipActivoActual;
    }

    /* FIRMA de una página: chip + modo + orden + ciudad + los
       datos VISIBLES de cada post. Si la firma coincide, la
       página ya está al día y NO se remonta (cero parpadeo de
       fotos al deslizar o al revalidar el catálogo). */
    function firmaDe(idChip, lista, modoBusqueda, enLimite) {
      var f = idChip + '|' + (modoBusqueda ? 'b' + (enLimite ? '1' : '0') : 'l') +
        '|' + ordenActual + '|' + String(ciudadActiva() || '') +
        '|' + (lista ? lista.length : 0);
      if (lista) {
        for (var i = 0; i < lista.length; i++) {
          var p = lista[i];
          f += '|' + p.id +
            ':' + String(p.titulo || '') +
            ':' + (Number(p.like) || 0) +
            ':' + (Number(p.comparte) || 0) +
            ':' + String(p.precioVenta || '') +
            ':' + String(p.monedaVenta || '') +
            ':' + String(p.fechaEvento || '') +
            ':' + String(p.fechaInicio || '') +  /* R218: el criterio NUEVOS ordena — si cambia, la página remonta */
            ':' + (Number(p.nImagenes) || 0) +   /* R218: la cuenta de fotos también ordena (3er criterio) */
            ':' + String(p.imagen || '') +
            ':' + String(p.colorOficial || '') +
            ':' + String(p.colorClaro || '') +
            ':' + (p.idGrupo || []).join(',') +
            ':' + (p.idChips || []).join(',') +
            ':' + String(p.idBadge || '');   /* R205: horneado de meta.idBadge */
        }
      }
      return f;
    }

    /* ============================================================
       Filtro · ciudad + chip
       ============================================================ */
    /* R171 · MATRIZ DE ESTADOS (Constantes.gs → SISTEMA): la
       fuente de verdad de los estados de publicación viaja en el
       SISTEMA de la sesión. El literal es SOLO respaldo de
       emergencia para un SISTEMA viejo. */
    function _estadosPost() {
      return (window.SISTEMA && window.SISTEMA.estadosPost) || {
        activo: 'activo', pronto: 'pronto',
        inactivo: 'inactivo', pausado: 'pausado',
        publicables: ['activo', 'pronto'],
        excluidos: ['inactivo', 'pausado']
      };
    }

    function postsDeChip(idChip) {
      if (!idChip) return [];

      if (ciudadPendiente()) return [];

      var ciudad = ciudadActiva();
      var posts  = (window.TABLAS && window.TABLAS.posts) || [];
      var excluidos = _estadosPost().excluidos;

      return posts.filter(function (p) {
        if (!p || !p.id) return false;
        if (excluidos.indexOf(p.estado) !== -1) return false;

        var chips = p.idChips || [];
        if (chips.indexOf(idChip) === -1) return false;

        if (ciudad) {
          var ciudades = p.idCiudad || [];
          if (ciudades.indexOf(ciudad) === -1) return false;
        }

        /* R173 · CON TÉRMINO, el filtro vive DENTRO del chip:
           solo pasan SUS items cuyo texto concuerda. */
        if (busquedaActual &&
            textoDePost(p).indexOf(busquedaActual) === -1) return false;

        return true;
      });
    }

    /* ============================================================
       TEXTO BUSCABLE de un post: título, id, grupos y partner
       con su nombre y eslogan — normalizado una vez y aplicado
       DENTRO de cada chip por postsDeChip.
       ============================================================ */
    function textoDePost(p) {
      var grupos = (window.SISTEMA && window.SISTEMA.grupoJson) || [];
      var gruposTexto = '';
      (p.idGrupo || []).forEach(function (idG) {
        for (var i = 0; i < grupos.length; i++) {
          if (grupos[i].idGrupo === idG) {
            gruposTexto += ' ' + (grupos[i].titulo || '');
            break;
          }
        }
      });

      var partner = buscarPartner(p.idPartner) || {};
      var pj = partner.partnerJson || {};

      return normalizar(
        (p.titulo   || '') + ' ' +
        (p.id       || '') + ' ' +
        gruposTexto + ' ' +
        (partner.nombre || '') + ' ' +
        (pj.esloganPartner || '')
      );
    }

    function actualizarAvisoBusqueda(mostrar, enLimite) {
      var aviso = document.getElementById('buscarVacio');
      if (!aviso) return;

      if (mostrar) {
        aviso.textContent = 'No se encontraron resultados.';
        aviso.hidden = false;
        return;
      }
      if (enLimite) {
        aviso.textContent = 'Probá con menos palabras';
        aviso.hidden = false;
        return;
      }
      aviso.hidden = true;
      aviso.textContent = '';
    }

    /* ============================================================
       COMPARTIR LISTA · BLOQUE DE ITEMS
       El botón vive encima de la lista (dentro de
       .lista-screen — la pantalla de la grilla desde R222):
       visible SIEMPRE que la lista traiga
       items (chip o búsqueda, da igual el modo) y con la
       CANTIDAD al lado (pedido del dueño: "agréle la cantidad
       de items, ahora sí"). Con la lista vacía se apaga. El
       número es interno (Math), no entra escapado. El envío
       sigue en Compartir_Script.
       ============================================================ */
    function actualizarCompartir(cantidad) {
      var btn = document.getElementById('btnCompartir');
      if (!btn) return;

      var hay = Number(cantidad) > 0;
      btn.hidden = !hay;
      btn.disabled = !hay;

      if (hay) {
        btn.innerHTML = 'Compartir lista ' +
          '<span class="btn-compartir-num">(' + Number(cantidad) + ')</span>';
      }
    }

    /* ============================================================
       RESPIRO DE SCROLL · tras un repintado (cambio de ciudad o
       de chip) el contenedor de la lista vuelve arriba y
       re-evalúa su scroll.
       ============================================================ */
    function respirarScroll() {
      /* R222 · el scroll de la grilla vive en SU pantalla propia:
         .lista-screen. El wrap es el marco y ya no scrollea. */
      var pantalla = document.querySelector('.lista-screen');
      if (pantalla) pantalla.scrollTop = 0;
    }

    /* ============================================================
       PINTAR LISTA · alimenta la página de un chip del carril.
       La FIRMA decide: página al día → solo aviso/compartir/fotos
       pendientes; página distinta → remonta (el orden activo se
       aplica SIEMPRE: recomendado deja el array tal cual).
       La PRECARGA del primer post solo corre si la página es la
       VISIBLE (la cuota no paga por páginas ocultas).
       ============================================================ */
    function pintarLista(listaParam, modoBusqueda, enLimite, idChipPagina, conRespiro) {
      var cont = contenedorDe(idChipPagina);
      if (!cont) return;

      var lista = aplicarOrden(listaParam);
      var firma = firmaDe(idChipPagina, lista, modoBusqueda, enLimite);
      var pag = cont.closest('.carril-pagina');

      /* R160 · los rótulos (compartir, aviso) describen lo que
         el dueño está VIENDO: solo la página visible los toca.
         Preparar vecinos ocultos no debe ni tocarlos. */
      var esPaginaVisible = !pag || idChipPagina === chipVisible();

      if (pag && pag.dataset.firma === firma) {
        /* la página ya está al día: nada que remontar */
        if (esPaginaVisible) {
          actualizarCompartir(lista ? lista.length : 0);
          actualizarAvisoBusqueda(!!modoBusqueda && !(lista && lista.length), enLimite);
        }
        if (window.SwipeChips && typeof window.SwipeChips.poblarVisibles === 'function') {
          window.SwipeChips.poblarVisibles();
        }
        return false;   /* sin cambios: pintarTodo no respira */
      }

      /* R64 · compartir vive con items: visible solo si la
         lista trae algo (chip o búsqueda, da igual el modo). */
      if (esPaginaVisible) {
        actualizarCompartir(lista ? lista.length : 0);
      }

      cont.innerHTML = '';

      if (!lista || lista.length === 0) {
        if (esPaginaVisible) {
          actualizarAvisoBusqueda(modoBusqueda, enLimite);
        }
        if (pag) pag.dataset.firma = firma;
        if (conRespiro !== false) respirarScroll();
        return true;
      }

      if (esPaginaVisible) {
        actualizarAvisoBusqueda(false, enLimite);
      }

      /* la vista la define el CHIP (CHIPSJSON.vista): 'grilla'
         pinta tarjetas 2 por fila (Ventas/Eventos); todo lo demás
         pinta la lista de siempre. La BÚSQUEDA SIEMPRE lista. */
      var esGrilla = !modoBusqueda && vistaDeChip(idChipPagina) === 'grilla';
      cont.classList.toggle('en-grilla', esGrilla);

      var frag = document.createDocumentFragment();

      /* Construye el botón de UN post (anatomía LIMPIA: fila del
         título + fila del pie — sin subtítulo ni divisoria ni
         check verde; la división la pinta el CSS con la línea
         tenue entre items). */
      function montarItem(post) {
        var partner = buscarPartner(post.idPartner);

        var titulo  = post.titulo || post.id;
        var color   = post.colorOficial || '#475569';
        var pastel  = post.colorPastel || '';
        var claro   = post.colorClaro || '#f1f5f9';
        var like    = Number(post.like) || 0;
        var avatar  = partner ? String(partner.avatar || '').trim() : '';
        var nombreP = (partner && partner.nombre) ? String(partner.nombre).trim() : '';

        /* AVATAR DEL ITEM: CUADRADO CASHEA (el CSS lo centra, le
           da 52×52, esquinas 12px y borde 1px en el colorPastel
           del post — R216, orden del dueño: el círculo muere).
           CASCADA en 3 niveles, igual que la imagen de la grilla:
           1º la IMAGEN del partner; 2º la PRIMERA IMAGEN del post
           (post.imagen — la MISMA URL horneada de la grilla, mismo
           carril L2: una descarga sirve a card, avatar y galería)
           SOLO si el post tiene foto PROPIA — el flag tieneImagen
           del índice (R216) lo sabe: sin él, un post mudo pintaría
           la imagen genérica del Setup como si fuera suya; 3º la
           INICIAL DEL TÍTULO del post (R217: antes la del partner),
           la última y segura. La letra lleva la tipografía
           .tituloPost y el colorOficial del post; fondo colorClaro
           de siempre. */
        var inicial = String(titulo).charAt(0).toUpperCase() || 'S';
        var imgPost = (post.tieneImagen === true && post.imagen)
          ? String(post.imagen) : '';
        var conMemoria = !!(window.SeccionImagen &&
          typeof window.SeccionImagen.poblarConL2 === 'function');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lista-item';
        btn.setAttribute('data-post', post.id);

        btn.style.setProperty('--post-color', color);
        btn.style.setProperty('--post-pastel', pastel);
        btn.style.setProperty('--post-claro', claro);

        var html = '';
        html += '<span class="item-avatar" aria-hidden="true">' +
                (avatar
                  ? '<img class="item-avatar-img" data-origen="partner" src="' +
                    escapeHtml(avatar) + '" alt="" />'
                  : (imgPost
                      ? (conMemoria
                          ? '<img class="item-avatar-img" data-origen="post" data-l2="' +
                            escapeHtml(imgPost) + '" alt="" decoding="async">'
                          : '<img class="item-avatar-img" data-origen="post" src="' +
                            escapeHtml(imgPost) + '" alt="" loading="lazy" decoding="async">')
                      : escapeHtml(inicial))) +
                '</span>';
        html += '<span class="body">';
        html +=   '<span class="fila-titulo">';
        html +=     '<span class="subtitulo">' + escapeHtml(titulo) + '</span>';
        html +=   '</span>';
        html +=   '<span class="pie">';
        /* EL NOMBRE DEL PARTNER acompaña al título (debajo de él,
           en el pie de la card) — la voz gris de la maestra
           .textoSecundario del Core. Es el NOMBRE, no otra cosa:
           el campo MARCA murió, el nombre del partner permanece. */
        if (nombreP) {
          html +=   '<span class="partner-nombre textoSecundario">' + escapeHtml(nombreP) + '</span>';
        }
        html +=     '<span class="ver-detalles">Ver publicación' +
                    '<span class="ver-glifo" data-glifo="flechaVer" aria-hidden="true"></span></span>';
        html +=   '</span>';
        html += '</span>';
        html += '<span class="estrella-col"' + (like > 0 ? '' : ' hidden') + '>';
        html +=   '<span class="estrella-glifo" data-glifo="estrella" aria-hidden="true"></span>';
        html +=   '<span class="estrella-num">' + like + '</span>';
        html += '</span>';

        btn.innerHTML = html;

        /* RED DE SEGURIDAD de la cascada (R216): la foto que
           falle cede al siguiente eslabón — partner → primera
           imagen del post → inicial (igual que la grilla cae a
           la inicial cuando su card falla). El respaldo del
           eslabón 2 va por src DIRECTO: la memoria L2 ya cobró
           o no existe. Sin foto viva, la letra manda. */
        var avImg = btn.querySelector('.item-avatar-img');
        if (avImg) {
          avImg.addEventListener('error', function () {
            var caja = btn.querySelector('.item-avatar');
            if (!caja) return;
            if (avImg.getAttribute('data-origen') === 'partner' && imgPost) {
              var img2 = document.createElement('img');
              img2.className = 'item-avatar-img';
              img2.setAttribute('data-origen', 'post');
              img2.src = imgPost;
              img2.alt = '';
              img2.addEventListener('error', function () {
                caja.textContent = inicial;   /* última y segura */
              });
              caja.textContent = '';
              caja.appendChild(img2);
            } else {
              caja.textContent = inicial;     /* última y segura */
            }
          });
        }

        if (typeof window.pintarGlifos === 'function') {
          window.pintarGlifos(btn);
        }

        btn.addEventListener('click', function () {
          abrirDetalle(post.id);
        });

        return btn;
      }

      /* se renderiza TODO lo que llega del filtro, con el ORDEN
         activo aplicado. Con "Por categoría" el agrupado ES el
         orden: se intercala una cabecera .lista-grupo-header al
         abrir cada bloque de grupo. */
      var renderizados = [];
      var bloqueActual = null;
      var agrupando = (ordenActual === 'categoria') && !esGrilla;

      lista.forEach(function (post) {
        if (agrupando) {
          var grupo = tituloGrupoDe(post) || 'Otros';
          if (grupo !== bloqueActual) {
            bloqueActual = grupo;

            var h = document.createElement('div');
            h.className = 'lista-grupo-header';
            h.textContent = grupo;
            frag.appendChild(h);
          }
        }

        frag.appendChild(esGrilla ? montarTarjetaGrilla(post, idChipPagina) : montarItem(post));
        renderizados.push(post);
      });

      cont.appendChild(frag);

      if (pag) pag.dataset.firma = firma;

      /* el contenedor re-evalúa su scroll con contenido nuevo
         (cura el scroll pegado tras cambiar de ciudad). R160:
         el respiro es del CLICK — preparar vecinos o repintar
         una llegada del carril jamás mueve el scroll vertical. */
      if (conRespiro !== false) respirarScroll();

      /* fotos pendientes de las páginas ya asomadas */
      if (window.SwipeChips && typeof window.SwipeChips.poblarVisibles === 'function') {
        window.SwipeChips.poblarVisibles();
      }

      /* Precarga del PRIMER post renderizado · SOLO si la página
         es la visible (el usuario que toca ese item ya lo tiene
         en caché y el detalle sale sin skeleton). Páginas
         ocultas: la cuota no paga por ellas. */
      if (window.PostFull && renderizados.length > 0 &&
          idChipPagina === chipVisible()) {
        window.PostFull.obtener(renderizados[0].id).catch(function () {});
      }

      return true;   /* la página se remontó: pintarTodo respira */
    }

    function pintar(idChip, conRespiro) {
      chipActivoActual = idChip;
      pintarLista(postsDeChip(idChip), !!busquedaActual, limiteBusqueda,
                  idChip, conRespiro);
    }

    /* ============================================================
       PINTAR TODO (R161) · las páginas del carril NACEN PINTADAS:
       cada chip monta su texto de una vez (pintura local, cero
       llamadas al servidor — las fotos siguen a demanda vía
       poblarVisibles). Con catálogo, ciudad u orden nuevos se
       repinta la TIRA COMPLETA: nunca hay vecinos vacíos, ni
       estallido de remontes al aterrizar, ni alturas que cambien
       en pleno vuelo. El respiro vertical solo si ALGO se
       remontó y el llamado lo pidió.
       ============================================================ */
    function pintarTodo(conRespiro) {
      var c = document.getElementById('listaWrap');

      /* sin carril todavía (modo de siempre): una página, la viva */
      if (!c || !c.classList.contains('carril')) {
        pintar(chipActivoActual || chipVisible(), conRespiro);
        return;
      }

      var chips = document.querySelectorAll('#filtros .chip');
      var cambio = false;

      for (var i = 0; i < chips.length; i++) {
        var idChip = chips[i].getAttribute('data-chip');
        if (!idChip) continue;
        if (pintarLista(postsDeChip(idChip), !!busquedaActual,
                        limiteBusqueda, idChip, false)) {
          cambio = true;
        }
      }

      if (cambio && conRespiro !== false) respirarScroll();
    }

    /* ============================================================
       CHIPS:CHANGE (R161) · solo anota el chip activo. Las
       páginas NACEN PINTADAS: un cambio de chip no remonta NADA.
       El respiro vertical del pulso lo ordena el propio carril
       (Core_Swipe) antes de viajar; el chip en vuelo se ilumina
       sin trabajo; la llegada se avisa una vez, al asentarse.
       ============================================================ */
    document.addEventListener('chips:change', function (e) {
      var idChip = e.detail && e.detail.idChip;
      if (idChip) chipActivoActual = idChip;
    });

    /* ============================================================
       CARRIL:ASENTADO (R161) · la tira reposó: repinta SOLO lo
       VENCIDO. El nacimiento del carril y todo repintado de
       fondo quedan alimentados aquí (la FIRMA barre lo que ya
       está al día: en reposo esto no remonta nada) — sin
       respiro vertical: el deslizamiento jamás toca tu lectura.
       ============================================================ */
    document.addEventListener('carril:asentado', function () {
      pintarTodo(false);
    });

    document.addEventListener('buscar:change', function (e) {
      /* R173 · la palabra es ESTADO: vive aquí y postsDeChip la
         aplica en cada chip. Se repinta la TIRA COMPLETA — todas
         las páginas nacen con SU filtro y el carril ya no se
         fija: cambiar de chip con la búsqueda puesta muestra el
         filtro de ESE chip. */
      busquedaActual = normalizar(
        String((e.detail && e.detail.termino) || '').trim());
      limiteBusqueda = !!(e.detail && e.detail.enLimite) && !!busquedaActual;

      pintarTodo();
    });

    document.addEventListener('ciudad:change', function () {
      /* R173 · el término es estado: si está activo, cada página
         repinta con SU filtro; si no, tira completa. + respiro. */
      pintarTodo(null);   /* ciudad nueva: tira completa + respiro */
    });

    /* ORDEN:change · el sheet de ordenamiento fijó otro orden:
       se recuerda y se repinta la vista VIVA. */
    document.addEventListener('orden:change', function (e) {
      ordenActual = (e.detail && e.detail.orden) || 'recomendado';

      /* R173 · el término es estado: pintarTodo lo respeta. */
      pintarTodo(null);   /* orden nuevo: tira completa + respiro */
    });

    return {
      pintar:         pintar,
      pintarTodo:     pintarTodo,

      /* Puertas clásicas del detalle — viven en window.ListaDetalle */
      abrirDetalle:  abrirDetalle,
      cerrarDetalle: function (desdePopstate) {
        if (window.ListaDetalle) window.ListaDetalle.cerrarDetalle(desdePopstate);
      },
      abrirPartner:  function () {
        if (window.ListaDetalle) window.ListaDetalle.abrirPartner();
      },
      cerrarPartner: function (desdePopstate) {
        if (window.ListaDetalle) window.ListaDetalle.cerrarPartner(desdePopstate);
      },
      seleccionar:   function (idPost) {
        if (window.ListaDetalle) return window.ListaDetalle.seleccionar(idPost);
        return false;
      },
      getModo:       delegado('getModo', 'lista'),
      getPostActivo: delegado('getPostActivo', null),
      getOrden:      function () { return ordenActual; }
    };

  })();
