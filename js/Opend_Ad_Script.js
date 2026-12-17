/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Opend_Ad_Script.html
ESPEJO GITHUB:   github/js/Opend_Ad_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Open Ad de apertura (estilo App Open Ad de Mercado
                 Libre/Yummy/Cashea, casero). UNA vida (R198: la del
                 post compartido murió por orden del dueño — el
                 enlace abre el post DIRECTO, sin pantalla intermedia):
                 PROMO — al cargar la app —sin esperar el
                 catálogo— lee SISTEMA.promo.openAd (bloque { activo,
                 items[] }) y si HOY toca, monta la capa sobre la app
                 mientras termina de cargar: creativo 9:16
                 protagonista con fondo tenue detrás.
                 · idPost lleno → UN SOLO BOTÓN «Ver detalles» (R215,
                   orden del dueño 17-dic-2026: el CTA del post SALIÓ
                   del anuncio). Vidrio que toma el color de la foto
                   + flecha «flecha» del registro Iconos a la derecha
                   (continuidad: ir al post). La fila NO depende del
                   detalle ni del estado del post — el post, al
                   abrirse, enseña SU CTA real con su estado. La
                   imagen NO es clic y es LA DEL ITEM (R198):
                   PROMOJSON.imagen es el creativo — el item decide
                   QUÉ post, CUÁNDO y CON QUÉ imagen.
                 · idPost vacío → SIN botones: la imagen del item
                   ES el CTA y abre el WhatsApp del anuncio.
                 R215 · SIN ESPERA DE DETALLE: al no existir CTA que
                 vestir, el anuncio se monta en cuanto precarga la
                 imagen — PostFull dejó de ser dependencia (menos
                 una red, menos un modo de fallo).
VERSIÓN:         2.3
DEPENDENCIAS:    Index.html (SISTEMA), Global_Script.js
                 (ventanaVigente, abrirWhatsapp, postBackend,
                 asegurarSesion), Seccion_Imagen_Script.js
                 (urlImagenDirecta), Chips_Script.js (getChipActivo,
                 seleccionar), Ciudad_Sheet_Script.js (getActual),
                 Compartir_Script.js (veredictoEntrante),
                 Iconos.js (glifo «flecha» del botón — R215),
                 Core_CSS.html (variables tipográficas del botón),
                 Telefono.css (.glass anfitrión), Opend_Ad_CSS.css
════════════════════════════════════════════════════════════════════*/


  window.OpenAd = (function () {

    var MAX_ESPERA_IMG = 6000;            /* ms: imagen lenta → no molesta */
    var CIERRE_DEFECTO = 10000;           /* ms: cierre automático por defecto (R-b) */
    var FADE_CIERRE_MS = 320;             /* ms: retiro del nodo tras el fade-out */
    var CLAVE_TURNO    = 'openad_ultimo'; /* rotación por carga (localStorage) */

    /* ============================================================
       FILTROS DEL TELÉFONO · red de seguridad sobre lo que el
       backend ya dejó viajar (decisión AL SERVIR, 02 Cache.gs).
       ============================================================ */
    function _ciudadActual() {
      try {
        if (window.Ciudad && typeof window.Ciudad.getActual === 'function') {
          var c = window.Ciudad.getActual();
          return c ? (c.idCiudad || '') : '';
        }
      } catch (_) {}
      return '';
    }

    function _buscarPost(idPost) {
      var posts = (window.TABLAS && window.TABLAS.posts) || [];
      for (var i = 0; i < posts.length; i++) {
        if (posts[i] && posts[i].id === idPost) return posts[i];
      }
      return null;
    }

    /* R171 · MATRIZ DE ESTADOS (Constantes.gs → SISTEMA): la
       fuente de verdad de los estados de publicación viaja en el
       SISTEMA de la sesión. El literal de abajo es SOLO respaldo
       de emergencia para un SISTEMA viejo que aún no la traiga. */
    function _estadosPost() {
      return (window.SISTEMA && window.SISTEMA.estadosPost) || {
        activo: 'activo', pronto: 'pronto',
        inactivo: 'inactivo', pausado: 'pausado',
        publicables: ['activo', 'pronto'],
        excluidos: ['inactivo', 'pausado']
      };
    }

    function _anuncioPasa(item) {
      if (!item || typeof item !== 'object') return false;

      /* R198 · LA IMAGEN ES OTRA VEZ DEL ITEM (PROMOJSON.imagen —
         orden del dueño, 11-dic-2026): el creativo SIEMPRE viaja
         en el item — sin imagen no hay anuncio, con o sin idPost. */
      if (!String(item.imagen || '').trim()) return false;

      /* 1 · Ventana ESTRICTA (R108): sin ventanas o ninguna
         vigente en el reloj del teléfono → fuera. */
      var ventanas = Array.isArray(item.ventanas) ? item.ventanas : [];
      if (!ventanas.length) return false;
      var enVentana = ventanas.some(function (v) {
        if (!v) return false;
        if (typeof window.ventanaVigente !== 'function') return false;
        return window.ventanaVigente(v.inicia, v.termina) === true;
      });
      if (!enVentana) return false;

      /* 2 · Ciudad del item: vacío [] = TODAS las ciudades. Si
         trae ciudades, la ciudad activa debe estar. Sin ciudad
         activa conocida solo pasan los de todas. */
      var cs = Array.isArray(item.ciudad) ? item.ciudad : [];
      if (cs.length) {
        var actual = _ciudadActual();
        if (!actual || cs.indexOf(actual) === -1) return false;
      }

      /* 3 · Post registrado (idPost lleno): MISMO tratamiento que
         titulares. Con TABLAS presente: el post debe existir y
         estar PUBLICABLE (matriz SISTEMA.estadosPost — R171; los
         vencidos ya salen filtrados al cargar, Core_Script). Sin
         TABLAS aún: se confía en el backend — el ad nunca frena
         el boot. */
      var idp = String(item.idPost || '').trim();
      if (idp) {
        var post = _buscarPost(idp);
        if (post && _estadosPost().publicables.indexOf(post.estado) === -1) {
          return false;
        }
      }
      return true;
    }

    /* 4 · Rotación POR CARGA (solo cuando varios cocham de
       horario): por turno — el teléfono recuerda el último
       mostrado y pasa al siguiente de los vigentes. */
    function _elegirPorTurno(lista) {
      if (lista.length === 1) return lista[0];
      var ids = lista.map(function (it) {
        return String(it.idOpenAd || it.imagen || '');
      });
      var ultimo = '';
      try { ultimo = localStorage.getItem(CLAVE_TURNO) || ''; } catch (_) {}
      var idx = ids.indexOf(ultimo);
      var elegido = (idx === -1) ? 0 : ((idx + 1) % ids.length);
      try { localStorage.setItem(CLAVE_TURNO, ids[elegido]); } catch (_) {}
      return lista[elegido];
    }

    function datos() {
      var promo  = (window.SISTEMA && window.SISTEMA.promo) || null;
      var bloque = promo && promo.openAd;
      if (!bloque || typeof bloque !== 'object') return null;
      if (bloque.activo !== true) return null;

      var items = Array.isArray(bloque.items) ? bloque.items : [];
      var vivos = items.filter(_anuncioPasa);
      if (!vivos.length) return null;
      return _elegirPorTurno(vivos);
    }

    /* ============================================================
       NAVEGACIÓN AL POST · misma vía que las titulares
       (autocontenida, lección R115/R116: usa Chips y el bus
       'post:solicitar' sin depender de módulos privados).
       ============================================================ */
    function _irAPost(idPost) {
      var post = _buscarPost(idPost);
      if (!post) return;

      var chipActivo = (window.Chips && typeof window.Chips.getChipActivo === 'function')
        ? window.Chips.getChipActivo()
        : null;

      var chips = post.idChips || [];
      var enMismoChip = (chipActivo && chips.indexOf(chipActivo) !== -1);

      if (enMismoChip || chips.length === 0) {
        if (chips.length === 0) return;
        document.dispatchEvent(new CustomEvent('post:solicitar', {
          detail: { idPost: idPost }
        }));
        return;
      }

      if (window.Chips && typeof window.Chips.seleccionar === 'function') {
        window.Chips.seleccionar(chips[0]);
        setTimeout(function () {
          document.dispatchEvent(new CustomEvent('post:solicitar', {
            detail: { idPost: idPost }
          }));
        }, 80);
      } else {
        document.dispatchEvent(new CustomEvent('post:solicitar', {
          detail: { idPost: idPost }
        }));
      }
    }

    /* ============================================================
       AVISO TELEGRAM · R121
       Cada clic (a post o a WhatsApp) dispara la acción avisoOpenAd:
       el backend valida el idOpenAd y avisa al bot del admin ("nueva
       entrada al Open Ad" + idOpenAd + destino + fecha y hora).
       FIRE-AND-FORGET: si algo falla, la acción del usuario ya corrió
       y nada se rompe. Sin postBackend disponible se omite en
       silencio.
       ============================================================ */
    function _avisarTelegram(idOpenAd) {
      try {
        if (typeof window.postBackend !== 'function') return;
        var r = window.postBackend('avisoOpenAd', { idOpenAd: idOpenAd });
        if (r && typeof r.catch === 'function') r.catch(function () {});
      } catch (_) {}
    }

    /* ============================================================
       R215 · EL ÚNICO BOTÓN DEL ANUNCIO (orden del dueño,
       17-dic-2026): «Ver detalles». El CTA del post SALIÓ del
       anuncio (antes R196/R197: el par secundario+primario con el
       estado espejo de Core_Post) — ahora la fila existe SI el
       item tiene idPost asignado, sin leer detalle ni estado: el
       post, al abrirse, enseña SU CTA real (pronto apaga, whatsapp
       activa, cupos en cero apagan — esas reglas siguen vivas en
       Core_Post, no aquí). Texto literal del botón; la flecha es
       el glifo «flecha» del registro Iconos (data-glifo, la pinta
       pintarGlifos — cero SVG hardcodeado).
       ============================================================ */
    function _filaBotones() {
      return '' +
        '<div class="openad-fila">' +
          '<button type="button" class="openad-ver">' +
            '<span class="openad-ver-texto">Ver detalles</span>' +
            '<span class="openad-ver-flecha" data-glifo="flecha"></span>' +
          '</button>' +
        '</div>';
    }

    /* R215 · el disparo del CTA real (.cta-reservar) vivía aquí
       (R196) y SALIÓ con el CTA del anuncio: «Ver detalles» abre el
       post y su propio CTA manda, como en cualquier visita. */

    /* ============================================================
       TIEMPOS DEL ANUNCIO · R122 (milisegundos, cada campaña es
       individual). REGLAS CERRADAS del dueño — Ley de la X:
       (R-a) esperaX ausente/inválido → X AL INSTANTE (la X SIEMPRE
             existe; nunca hay anuncio sin su X).
       (R-b) cierreAutomatico ausente/inválido/≤0 → CIERRE_DEFECTO
             (10000 ms): el anuncio NUNCA queda abierto eterno.
       (R-c) cierreAutomatico ≤ esperaX (JSON imposible) → la espera
             de la X se ANULA (X al instante) y el cierre dispara en
             su tiempo programado igual.
       (R-d) los DOS relojes son INDEPENDIENTES: el cierre
             automático NUNCA depende de la X; si la X fallara por
             cualquier motivo, el anuncio se cierra igual en su
             tiempo.
       ============================================================ */
    function _msEntero(v) {
      var n = Math.round(Number(v));
      return isFinite(n) ? n : NaN;
    }

    function _tiemposDe(it) {
      var espera = _msEntero(it.esperaX);
      if (!isFinite(espera) || espera < 0) espera = 0;                 /* R-a */
      var cierre = _msEntero(it.cierreAutomatico);
      if (!isFinite(cierre) || cierre <= 0) cierre = CIERRE_DEFECTO;   /* R-b */
      if (cierre <= espera) espera = 0;                                /* R-c */
      return { esperaX: espera, cierre: cierre };
    }

    /* ============================================================
       CONSTRUCCIÓN · la capa se monta ya (no espera catálogo)
       R122 · LA CAPA VIVE DENTRO DEL VIDRIO del teléfono (.glass):
       en la PC el simulador la recorta por el marco y se ve EXACTO
       a lo que verá el teléfono; en un teléfono real el vidrio es
       pantalla completa (mismo camino de código). Sin vidrio,
       respaldo en el body con .openad-fijo (capa fija).
       R215 · LA SALIDA: con idPost manda EL ÚNICO BOTÓN
       («Ver detalles», vidrio + flecha; la imagen NO es clic). Sin
       idPost y con teléfono, la imagen ES el CTA (WhatsApp) y cierra
       con fade-out; sin destino no es clic y la pieza queda con su
       X. La X nace OCULTA y aparece con fade-in
       tras esperaX (Ley de la X: siempre termina apareciendo).
       ============================================================ */
    function montar(it, urlImagen) {
      var capa = document.createElement('div');
      capa.className = 'openad';
      capa.id = 'openad';
      capa.setAttribute('role', 'dialog');
      capa.setAttribute('aria-modal', 'true');
      capa.setAttribute('aria-label', 'Promoción');
      capa.hidden = true;

      var idp      = String(it.idPost || '').trim();
      var telefono = String(it.telefonoWhatsapp || '').trim();
      var mensaje  = String(it.mensajeWhatsapp || '').trim();
      var idOpenAd = String(it.idOpenAd || '').trim();
      var tiempos  = _tiemposDe(it);

      /* R215 · idPost lleno → EL ÚNICO BOTÓN sobre la franja del
         creativo («Ver detalles», vidrio + flecha); la imagen NO es
         clic. Sin detalle ni estado: la fila solo pregunta si el
         item tiene idPost. idPost vacío → sin botones: la imagen ES
         el CTA (WhatsApp del anuncio), como siempre. */
      capa.innerHTML =
        '<figure class="openad-creativo">' +
          '<img class="openad-img" alt="" draggable="false">' +
          (idp ? _filaBotones() : '') +
          '<button type="button" class="openad-cerrar" aria-label="Cerrar" data-glifo="close"></button>' +
        '</figure>';

      /* R128 · la X del openAd sale del registro (close). */
      if (typeof window.pintarGlifos === 'function') {
        window.pintarGlifos(capa);
      }

      var img = capa.querySelector('.openad-img');
      img.src = urlImagen;

      var unoX = null;       /* reloj de la X (esperaX) */
      var unoCierre = null;  /* reloj del cierre automático */

      function cerrar() {
        if (unoX) { clearTimeout(unoX); unoX = null; }
        if (unoCierre) { clearTimeout(unoCierre); unoCierre = null; }
        capa.classList.remove('openad-visible');
        document.body.classList.remove('openad-abierto');
        setTimeout(function () {
          if (capa.parentNode) capa.parentNode.removeChild(capa);
        }, FADE_CIERRE_MS);
      }

      /* R-d · DOS RELOJES INDEPENDIENTES, arrancan cuando el anuncio
         SE MUESTRA (no antes): la X no participa en el cierre. */
      function programar() {
        unoX = setTimeout(function () {
          capa.querySelector('.openad-cerrar').classList.add('openad-x-visible');
        }, tiempos.esperaX);
        unoCierre = setTimeout(cerrar, tiempos.cierre);
      }

      capa.querySelector('.openad-cerrar')
          .addEventListener('click', cerrar);

      /* R215 · EL ÚNICO BOTÓN (solo si el item tiene idPost):
         «Ver detalles» abre el post — telemetría y aviso de
         Telegram de siempre; el CTA real del post manda DENTRO del
         post, no desde el anuncio. */
      var btnVer = capa.querySelector('.openad-ver');
      if (btnVer) {
        btnVer.addEventListener('click', function () {
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_click', { idOpenAd: idOpenAd });
            }
          } catch (_) {}
          _avisarTelegram(idOpenAd);
          cerrar();
          setTimeout(function () { _irAPost(idp); }, 80);
        });
      }

      /* CTA = LA IMAGEN · SOLO en la promo SIN idPost (R196): abre
         el WhatsApp del anuncio y cierra con fade-out. */
      if (!idp && telefono) {
        img.addEventListener('click', function () {
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_click', { idOpenAd: idOpenAd });
            }
          } catch (_) {}
          _avisarTelegram(idOpenAd);
          if (typeof window.abrirWhatsapp === 'function') {
            window.abrirWhatsapp(telefono, mensaje);
            cerrar();
          }
        });
        img.setAttribute('aria-label', 'Abrir promoción');
      }

      /* ANFITRIÓN · dentro del vidrio del simulador (.glass); sin
         vidrio imprevisto → body con .openad-fijo (capa fija). */
      var vidrio = null;
      try { vidrio = document.querySelector('.glass'); } catch (_) {}
      var anfitrion = vidrio || document.body;
      if (!vidrio) capa.classList.add('openad-fijo');
      anfitrion.appendChild(capa);
      document.body.classList.add('openad-abierto');

      /* El fade necesita un frame para que la transición corra */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          capa.hidden = false;
          capa.classList.add('openad-visible');
          programar();
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_view', { idOpenAd: idOpenAd });
            }
          } catch (_) {}
        });
      });
    }

    /* Precarga con guardia (la misma ley del promo): la imagen
       manda; si no llega a tiempo o viene podrida → false y el
       anuncio NO se monta. */
    function _precargar(url, listo) {
      var imagen = new Image();
      var resuelto = false;

      var guardia = setTimeout(function () {
        if (!resuelto) { resuelto = true; listo(false); }
      }, MAX_ESPERA_IMG);

      imagen.onload = function () {
        if (resuelto) return;
        resuelto = true;
        clearTimeout(guardia);
        listo(true);
      };
      imagen.onerror = function () {
        if (resuelto) return;
        resuelto = true;
        clearTimeout(guardia);
        listo(false);
      };
      imagen.src = url;
    }

    /* ============================================================
       ARRANQUE · R171/R198 · VEREDICTO DE ENTRADA antes del promo:
       si la carga viene por el enlace de UN POST (?s= token 'p' o
       ?d= legacy de post), el promo NO monta — esa carga abre el
       post compartido DIRECTO (R198: sin ad intermedio; el enlace
       es la promesa clicada). Lista compartida y carga normal →
       promo de siempre.
       Precarga con guardia: la imagen manda, el boot de la app
       NUNCA espera. R215: sin CTA que vestir, el promo ya no pide
       el detalle (PostFull) — menos una red antes de montar.
       ============================================================ */
    var esperaSesion = false;   /* reintento único (páginas GitHub) */

    function _veredicto() {
      try {
        if (window.Compartir &&
            typeof window.Compartir.veredictoEntrante === 'function') {
          return window.Compartir.veredictoEntrante();
        }
      } catch (_) {}
      return Promise.resolve(null);
    }

    function iniciar() {
      try {
        _veredicto().then(function (tipo) {
          if (tipo === 'post') return;   /* R198 · post directo, sin ad */
          _montarPromo();
        }, function () {
          _montarPromo();
        });
      } catch (err) {
        /* Cualquier fallo del openAd NUNCA tumba la app */
        try { console.warn('[OpenAd] ' + (err && err.message)); } catch (_) {}
      }
    }

    function _montarPromo() {
      try {
        /* GitHub Pages: SISTEMA llega POR DATOS. Sin SISTEMA.promo
           todavía, se espera la sesión (una sola vez) y se
           re-intenta; sin sesión posible, el openAd no molesta y
           la app carga normal. */
        if (!(window.SISTEMA && window.SISTEMA.promo)) {
          if (esperaSesion) return;
          esperaSesion = true;
          if (typeof window.asegurarSesion === 'function') {
            window.asegurarSesion().then(
              function () { _montarPromo(); },
              function () {}
            );
          }
          return;
        }

        var it = datos();
        if (!it) return;

        /* R198 · LA IMAGEN VUELVE A PROMOJSON (orden del dueño,
           11-dic-2026): el creativo es SIEMPRE item.imagen, con o
           sin idPost. R215 · el anuncio ya NO espera el detalle
           (PostFull): no hay CTA que vestir — la fila solo pregunta
           si el item tiene idPost. Montaje en cuanto precarga la
           imagen; el CTA real del post manda dentro del post. */

        /* Drive → lh3 directo (misma conversión de la app) */
        var url = String(it.imagen || '').trim();
        if (window.SeccionImagen &&
            typeof window.SeccionImagen.urlImagenDirecta === 'function') {
          url = window.SeccionImagen.urlImagenDirecta(url);
        }
        if (!url) return;

        _precargar(url, function (ok) {
          if (!ok) return;
          montar(it, url);
        });
      } catch (err) {
        /* Cualquier fallo del openAd NUNCA tumba la app */
        try { console.warn('[OpenAd] ' + (err && err.message)); } catch (_) {}
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciar);
    } else {
      iniciar();
    }

    return { iniciar: iniciar, datos: datos, tiemposDe: _tiemposDe };

  })();
