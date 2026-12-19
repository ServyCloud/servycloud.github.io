/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Relacion_Script.html
ESPEJO GITHUB:   github/js/Seccion_Relacion_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones — publicaciones relacionadas
                 y bloque asesor: la vista del chip del post abierto
                 decide la cascada de la foto (R217), badge de la card
                 sin «Artículo», minicard única (3 filas + badge, la
                 card de la grilla en miniatura), red de seguridad de
                 la foto, cabeza y tarjetas del bloque, bloque asesor
                 (texto de BD: pregunta del chip + CTA del app, abre
                 WhatsApp) y sus enganches. Anexa al contrato público
                 minicardPost y engancharFotosMinicard (las pide
                 Partner_Script para el perfil del vendedor).
VERSIÓN:         1.0
DEPENDENCIAS:    Seccion_Script.html (núcleo: postActivo,
                 buscarPartner, buscarPost, escapeHtml, haptic,
                 irAPost por _int), Seccion_Helpers_Script.html
                 (piezas por _int), Core_Script.html (window.SISTEMA),
                 Chips_Script (window.Chips), Partner_Script.html
                 (contrato: minicardPost / engancharFotosMinicard),
                 Seccion_CSS.html
════════════════════════════════════════════════════════════════════*/


  /* BARRIO del módulo window.Secciones — se anexa al núcleo.
     El núcleo (Seccion_Script.html) debe cargar ANTES en el Index. */
  (function () {
    var S = window.Secciones;
    if (!S || !S._int) { console.warn('[Secciones][Relacion] cargó sin núcleo: Seccion_Script.html debe ir antes en el Index.'); return; }
    var INT = S._int;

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
          var cfg = INT.helpers.claseGlifoDeBadgeLienzo(id);
          if (!cfg) return '';
          return '<span class="grilla-badge-card ' + cfg.clase + '">' +
                   '<span class="grilla-badge-glifo" data-glifo="' + cfg.glifo + '" aria-hidden="true"></span>' +
                   INT.escapeHtml(badges[i].titulo) +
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
      var precio = INT.helpers.partesPrecio(p.precioVenta);
      if (precio) {
        var html = '<span class="grilla-precio precio">' +
          '<span class="precio-moneda">' + INT.escapeHtml(p.monedaVenta || '$') + '</span>' +
          '<span class="precio-entero">' + INT.escapeHtml(precio.entero) + '</span>';
        if (precio.centavos) {
          html += '<span class="precio-centavos">' + INT.escapeHtml(precio.centavos) + '</span>';
        }
        return html + '</span>';
      }

      var fecha = INT.helpers.textoFechaEvento(p.fechaEvento);
      if (fecha) {
        return '<span class="grilla-fecha subtitulo">' +
               '<span class="grilla-fecha-glifo" data-glifo="calendario" aria-hidden="true"></span>' +
               INT.escapeHtml(fecha) +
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
        var partner = INT.buscarPartner(p.idPartner);
        var nombreP = (partner && partner.nombre) ? String(partner.nombre).trim() : '';
        return nombreP
          ? '<span class="grilla-partner cita">' + INT.escapeHtml(nombreP) + '</span>'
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
      var partner = INT.buscarPartner(p.idPartner);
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
                ((!esGrillaRel && avatar && imgPost) ? ' data-img-post="' + INT.escapeHtml(imgPost) + '"' : '') +
                ' src="' + INT.escapeHtml(src) + '" alt="" loading="lazy" decoding="async">';
      } else {
        html += '<div class="mk-cross-avatar">' + INT.escapeHtml(inicial) + '</div>';
      }
      html += '</div>';
      html += '<div class="mk-cross-name cita">' + INT.escapeHtml(titulo) + '</div>';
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
            top.innerHTML = '<div class="mk-cross-avatar">' + INT.escapeHtml(inicial) + '</div>';
          }
        });
      });
    }

    function buildCrossSellHTML(ids) {
      if (!ids || !ids.length) return '';
      /* R83: devuelve solo la cabeza y las tarjetas — el wrapper
         de la sección pintada lo arma buildCrossSell para abrigar
         también al bloque asesor. R217/R218 · LAS TARJETAS COCINAN
         COMO SU CHIP (el ancho NO cambia: 3 por fila) y el cuerpo
         ES LA CARD DE LA GRILLA (minicardPost: foto 1:1 + título
         .cita + fila 3 del chip + badge sin «Artículo»). */
      var html = '<div class="mk-section mk-rel-cabeza"><h2 class="titulo" style="margin:0;">Publicaciones relacionadas</h2></div>';
      html += '<div class="mk-cross-row">';
      ids.forEach(function (id) {
        var p = INT.buscarPost(id);
        if (!p) return;
        var mc = minicardPost(p);
        html += '<button type="button" class="mk-cross-card" data-post-solicitado="' + INT.escapeHtml(p.id) + '" data-inicial="' + INT.escapeHtml(mc.inicial) + '" style="--post-color:' + INT.escapeHtml(mc.color) + '; --post-claro:' + INT.escapeHtml(mc.claro) + '; --post-pastel:' + INT.escapeHtml(mc.pastel) + ';">' + mc.html + '</button>';
      });
      html += '</div>';
      return html;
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
      /* R83: el Servy publicidad lleva el botón blanco redondo
         (.ci-boton) en vez de la flecha suelta. R141: los dos
         textos llegan de la BD (pregunta del chip + CTA del app)
         y la opción se pinta en TODOS los posts, no solo en
         Servicios. */
      var pregunta = preguntaCrossSell(post);
      var cta      = ctaCrossSell();
      if (!pregunta || !cta) return '';
      return '<div class="mk-section" style="padding-top:10px;">' +
          '<button type="button" class="bloque-asesor" id="bloqueAsesor">' +
            '<span class="bloque-asesor-icono" data-glifo="userPlus"></span>' +
            '<span class="bloque-asesor-info"><span class="bloque-asesor-titulo textoPrimario">' + INT.escapeHtml(pregunta) + '</span><span class="bloque-asesor-sub textoSecundario">' + INT.escapeHtml(cta) + '</span></span>' +
            '<span class="ci-boton"><span data-glifo="flechaVer" style="width:18px; height:18px; display:block;"></span></span>' +
          '</button></div>';
    }

    function buildCrossSell() {
      var post = INT.postActivo();
      if (!post) return '';
      var pj = post.postJson || {};
      var ids = Array.isArray(pj.crosssell) ? pj.crosssell : [];
      /* R141: la opción ya NO es exclusiva de Servicios — se pinta
         en TODOS los posts al final de la sección (orden: tarjetas →
         opción del chip). Sin textos en la BD, sin bloque
         (buildBloqueAsesor devuelve ''). */
      var tarjetas  = buildCrossSellHTML(ids);
      var asesor    = buildBloqueAsesor(post);
      if (!tarjetas && !asesor) return '';
      /* R83: la sección pintada abriga a las tarjetas relacionadas
         y al bloque asesor (Servy publicidad). */
      var html = '<div class="mk-rel-section">';
      if (tarjetas) { html += tarjetas; }
      if (asesor)   { html += asesor; }
      html += '</div>';
      return html;
    }

    function engacharCrossSell(root) {
      root.querySelectorAll('.mk-cross-card[data-post-solicitado]').forEach(function (btn) { btn.addEventListener('click', function () { var id = this.getAttribute('data-post-solicitado'); if (id) INT.irAPost(id); }); });
      /* R218 · la RED DE SEGURIDAD de la cascada vive compartida en
         engancharFotosMinicard (skeleton + ceder eslabón); el
         PERFIL DEL VENDEDOR la llama igual para sus cards. */
      engancharFotosMinicard(root);
    }
    function engacharBloqueAsesor(root) {
      var btn = root.querySelector('#bloqueAsesor'); if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.preventDefault(); INT.haptic(10);
        var root_  = (window.SISTEMA && window.SISTEMA.root) || {}; var admin_ = root_.admin || {};
        if (typeof window.abrirWhatsapp === 'function') { window.abrirWhatsapp(admin_.whatsapp, admin_.mensajeWhatsapp); }
      });
    }

    INT.relacion = {
      buildCrossSell:       buildCrossSell,
      engacharCrossSell:    engacharCrossSell,
      engacharBloqueAsesor: engacharBloqueAsesor
    };

    /* CONTRATO PÚBLICO: Partner_Script (líneas 300-301 y 402-403)
       pide window.Secciones.minicardPost y engancharFotosMinicard
       por su nombre exacto. El núcleo no las trae; este barrio las
       anexa. */
    S.minicardPost = minicardPost;
    S.engancharFotosMinicard = engancharFotosMinicard;
  })();
