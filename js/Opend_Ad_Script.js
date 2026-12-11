/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Opend_Ad_Script.html
ESPEJO GITHUB:   github/js/Opend_Ad_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Open Ad de apertura (estilo App Open Ad de Mercado
                 Libre/Yummy/Cashea, casero). Dos vidas:
                 (1) PROMO — al cargar la app —sin esperar el
                 catálogo— lee SISTEMA.promo.openAd (bloque { activo,
                 items[] }) y si HOY toca, monta la capa sobre la app
                 mientras termina de cargar: creativo 9:16
                 protagonista con fondo tenue detrás.
                 · idPost lleno → FILA DE DOS BOTONES (R196) sobre la
                   franja inferior del creativo: «Ver detalles» abre
                   el post y el CTA lleva el texto y la acción del
                   CTA real del post (espejo de las reglas de
                   Core_Post: pronto apaga, modo whatsapp activa,
                   cupos en cero apagan). La imagen NO es clic y es
                   LA DEL POST (R197): la imagenOpenAd que viaja en
                   su detalle (PostFull) — el item de PROMOJSON
                   decide QUÉ post y CUÁNDO, no el creativo.
                 · idPost vacío → SIN botones: la imagen del item
                   ES el CTA y abre el WhatsApp del anuncio.
                 (2) AD DEL POST COMPARTIDO (R171/R196) — si la carga
                 llega por el enlace de UN post, el promo queda
                 APAGADO y el ad de esa carga es EL DEL POST: sin X,
                 con la MISMA fila de dos botones. El creativo viaja
                 en el detalle (imagenOpenAd); si no llega o no carga,
                 el anuncio no se monta y la carga sigue DIRECTO al
                 post compartido. Sin imagen por defecto (orden del
                 dueño).
                 R197 · EL ESTADO DEL CTA SALE DEL DETALLE
                 (PostFull.obtener): el catálogo TABLAS no lleva
                 postJson ni planJson — el cta, ctaInactivo,
                 mensajeCta y los cupos viven SOLO en el PostDetalle
                 del post. El texto del CTA es SIEMPRE el de la BD
                 (meta.cta / meta.ctaInactivo); si ninguno resuelve,
                 la fila no se pinta.
VERSIÓN:         2.1
DEPENDENCIAS:    Index.html (SISTEMA), Global_Script.js
                 (ventanaVigente, abrirWhatsapp, postBackend,
                 asegurarSesion), Seccion_Imagen_Script.js
                 (urlImagenDirecta), Chips_Script.js (getChipActivo,
                 seleccionar), Ciudad_Sheet_Script.js (getActual),
                 Compartir_Script.js (veredictoEntrante — R171),
                 Core_Memoria_Script.js (PostFull.obtener — R171),
                 Core_CSS.html (variables .botonPrimario y
                 .botonSecundario del par de botones — R196),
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

      /* R197 · la imagen del ITEM solo es obligatoria cuando el
         item es su propio creativo (sin idPost): con idPost el
         creativo viaja en el detalle del post (imagenOpenAd). */
      var idp = String(item.idPost || '').trim();
      if (!idp && !String(item.imagen || '').trim()) return false;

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
       R196/R197 · EL CTA DEL POST EN EL ANUNCIO (orden del dueño,
       11-dic-2026). La fila lleva el par de la app: «Ver detalles»
       (secundario) y el CTA del post (primario). El estado del CTA
       ES EL ESPEJO de Core_Post.actualizarTextoCTA — mismas reglas
       y mismo orden: PRONTO apaga (texto de meta.ctaInactivo), el
       modo whatsapp activa, la suma de cupos del planJson en cero
       apaga.

       R197 · LA FUENTE ES EL DETALLE: _estadoCtaDe(post, det) lee
       el meta y el planJson del DETALLE que trae PostFull.obtener —
       el catálogo TABLAS no los lleva (post solo aporta el estado
       de la matriz, que sí viaja en el índice). EL TEXTO ES SIEMPRE
       EL DE LA BD (meta.cta / meta.ctaInactivo): si ninguno
       resuelve, _filaBotones devuelve vacío y la fila no se pinta —
       sin texto inventado. El botón apagado no tiene acción (el
       tenue general :disabled del Core).
       ============================================================ */
    function _esc(t) {
      return String(t == null ? '' : t)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function _ctaEsWhatsapp(meta) {
      return String((meta || {}).mensajeCta || '').trim().length > 0;
    }

    function _ctaTotalCupos(planJson) {
      if (!Array.isArray(planJson) || planJson.length === 0) return null;
      var total = 0;
      planJson.forEach(function (p) { total += Number(p.cupo || 0); });
      return total;
    }

    function _estadoCtaDe(post, det) {
      /* la fuente del meta y del plan es el DETALLE; el post
         (catálogo o post:change enriquecido) aporta el estado. */
      var fuente = (det && det.postJson) ? det : post;
      if (!fuente) return null;
      var meta = (fuente.postJson || {}).meta || {};
      var estado = (post && post.estado) || _estadosPost().activo;
      if (estado === _estadosPost().pronto) {
        return { texto: meta.ctaInactivo || meta.cta || '', inactivo: true };
      }
      if (_ctaEsWhatsapp(meta)) {
        return { texto: meta.cta || '', inactivo: false };
      }
      if (_ctaTotalCupos(fuente.planJson) === 0) {
        return { texto: meta.ctaInactivo || meta.cta || '', inactivo: true };
      }
      return { texto: meta.cta || '', inactivo: false };
    }

    /* R196/R197 · FILA de dos botones (el par completo del dueño).
       El texto del CTA viaja escapado: es texto de la BD. Sin texto
       que pintar → fila vacía (sin botones, sin texto inventado). */
    function _filaBotones(estadoCta) {
      if (!estadoCta || !String(estadoCta.texto || '').trim()) return '';
      return '' +
        '<div class="openad-fila">' +
          '<button type="button" class="openad-detalle">Ver detalles</button>' +
          '<button type="button" class="openad-cta"' +
            (estadoCta.inactivo ? ' disabled' : '') + '>' +
            _esc(estadoCta.texto) +
          '</button>' +
        '</div>';
    }

    /* R196 · El CTA del anuncio DISPARA EL CTA REAL DEL POST: se
       pide el post (la _irAPost de siempre) y cuando llega
       (post:change con su id) se PULSA el botón .cta-reservar
       activo de la publicación — el mismo click del usuario:
       Core_Post avisa a Telegram y resuelve el modo whatsapp,
       Reserva abre su hoja. Apagado o sin botón → no pasa nada
       (la publicación quedó abierta). Guardia de 8 s. */
    function _dispararCtaDelPost(idPost) {
      var id = String(idPost || '').trim();
      if (!id) return;

      var listo = false;
      var guardia = null;

      function alLlegar(e) {
        if (listo) return;
        var d = (e && e.detail) || {};
        if (String(d.idPost || '') !== id) return;
        listo = true;
        document.removeEventListener('post:change', alLlegar);
        if (guardia) clearTimeout(guardia);
        var estado = _estadoCtaDe(d.post);  /* post:change llega enriquecido */
        if (!estado || estado.inactivo) return;
        setTimeout(function () {
          var btn = document.querySelector('.cta-reservar');
          if (btn && !btn.disabled) btn.click();
        }, 90);
      }

      guardia = setTimeout(function () {
        if (listo) return;
        listo = true;
        document.removeEventListener('post:change', alLlegar);
      }, 8000);

      document.addEventListener('post:change', alLlegar);
    }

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
       R196 · LA SALIDA: con idPost manda la FILA DE BOTONES
       («Ver detalles» + CTA del post; la imagen NO es clic). Sin
       idPost y con teléfono, la imagen ES el CTA (WhatsApp) y cierra
       con fade-out; sin destino no es clic y la pieza queda con su
       X. La X nace OCULTA y aparece con fade-in
       tras esperaX (Ley de la X: siempre termina apareciendo).
       ============================================================ */
    function montar(it, urlImagen, det) {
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

      /* R196/R197 · idPost lleno → PAR COMPLETO sobre la franja del
         creativo («Ver detalles» + CTA del post); la imagen NO es
         clic. El estado del CTA sale del DETALLE (det es el
         PostFull del post; el catálogo aporta el estado).
         idPost vacío → sin botones: la imagen ES el CTA (WhatsApp
         del anuncio), como siempre. */
      var estadoCta = idp ? _estadoCtaDe(_buscarPost(idp), det) : null;

      capa.innerHTML =
        '<figure class="openad-creativo">' +
          '<img class="openad-img" alt="" draggable="false">' +
          (estadoCta ? _filaBotones(estadoCta) : '') +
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

      /* R196/R197 · LA FILA (solo con idPost y texto real del
         post): «Ver detalles» abre el post; el CTA dispara el CTA
         real del post. Si la fila no se pintó (sin texto que
         resolver) no hay botones que amarrar. Telemetría y aviso de
         Telegram de siempre. */
      if (estadoCta && capa.querySelector('.openad-detalle')) {
        capa.querySelector('.openad-detalle').addEventListener('click', function () {
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_click', { idOpenAd: idOpenAd });
            }
          } catch (_) {}
          _avisarTelegram(idOpenAd);
          cerrar();
          setTimeout(function () { _irAPost(idp); }, 80);
        });

        var btnCta = capa.querySelector('.openad-cta');
        btnCta.addEventListener('click', function () {
          if (btnCta.disabled) return;
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_click', { idOpenAd: idOpenAd });
            }
          } catch (_) {}
          _avisarTelegram(idOpenAd);
          cerrar();
          _dispararCtaDelPost(idp);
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

    /* ============================================================
       R196 · OPEN AD DEL POST COMPARTIDO (cross-sell directo)
       La carga llega por el enlace de UN post: el receptor ve EL
       AD DE ESE POST (el promo ya no montó en esta carga — el
       veredicto lo decidió en iniciar), SIN botón X y sin cierre
       automático: la FILA DE DOS BOTONES es la puerta («Ver
       detalles» + el CTA del post, con las reglas del espejo).

       IMAGEN (orden del dueño, 11-dic-2026): SOLO el creativo
       propio del post (imagenOpenAd del POSTJSON.compartir, viaja
       en el detalle que trae PostFull). Sin detalle, sin imagen o
       imagen que no carga (error o lenta) → el anuncio NO SE MONTA
       y la carga sigue DIRECTO al post compartido. Post muerto →
       sin anuncio (la app queda normal). Sin imagen de emergencia:
       creativo que no carga, anuncio que no existe. Sin reintentos:
       el navegador ya reintenta por dentro.

       Telemetría openad_view / openad_click con id «post:<idPost>».
       SIN avisoOpenAd de Telegram (el ad del compartir no es una
       campaña: decisión del dueño R171).
       ============================================================ */

    function _imagenOpenAdDeDetalle(det) {
      try {
        var pj = (det && det.postJson) || {};
        var comp = pj.compartir || {};
        return String(comp.imagenOpenAd || '').trim();
      } catch (_) {
        return '';
      }
    }

    /* Drive → lh3 directo (misma conversión de la app) */
    function _directa(url) {
      try {
        if (window.SeccionImagen &&
            typeof window.SeccionImagen.urlImagenDirecta === 'function') {
          return window.SeccionImagen.urlImagenDirecta(url);
        }
      } catch (_) {}
      return url;
    }

    /* Capa del post: la MISMA piel del openAd (Opend_Ad_CSS) sin
       X y sin relojes — la FILA de botones es la única salida. */
    function _montarCapaPost(urlImagen, post, det, idTelemetria) {
      var id = post ? String(post.id || '') : '';
      var cta = _estadoCtaDe(post, det);   /* R197 · del detalle */

      var capa = document.createElement('div');
      capa.className = 'openad';
      capa.id = 'openad';
      capa.setAttribute('role', 'dialog');
      capa.setAttribute('aria-modal', 'true');
      capa.setAttribute('aria-label', 'Publicación compartida');
      capa.hidden = true;

      capa.innerHTML =
        '<figure class="openad-creativo">' +
          '<img class="openad-img" alt="" draggable="false">' +
          _filaBotones(cta) +
        '</figure>';

      var img = capa.querySelector('.openad-img');
      img.src = urlImagen;

      function cerrar() {
        capa.classList.remove('openad-visible');
        document.body.classList.remove('openad-abierto');
        setTimeout(function () {
          if (capa.parentNode) capa.parentNode.removeChild(capa);
        }, FADE_CIERRE_MS);
      }

      function alClick() {
        try {
          if (window.Analitica) {
            window.Analitica.enviar('openad_click', { idOpenAd: idTelemetria });
          }
        } catch (_) {}
      }

      /* FILA · «Ver detalles» abre el post compartido; el CTA abre
         el post y dispara su CTA real (apagado: sin acción, el
         tenue del Core). R197: sin fila (texto que no resuelve) no
         hay botones que amarrar. */
      var btnDetalle = capa.querySelector('.openad-detalle');
      if (btnDetalle) {
        btnDetalle.addEventListener('click', function () {
          alClick();
          cerrar();
          setTimeout(function () { _irAPost(id); }, 80);
        });

        var btnCta = capa.querySelector('.openad-cta');
        btnCta.addEventListener('click', function () {
          if (btnCta.disabled) return;
          alClick();
          cerrar();
          _dispararCtaDelPost(id);
          setTimeout(function () { _irAPost(id); }, 80);
        });
      }

      /* ANFITRIÓN · mismo vidrio del promo (.glass); sin vidrio
         imprevisto → body con .openad-fijo (capa fija). */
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
          try {
            if (window.Analitica) {
              window.Analitica.enviar('openad_view', { idOpenAd: idTelemetria });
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

    /* ENTRADA del ad del post (la llama Compartir.recibirPost
       cuando la carga viene por el enlace de UN post). */
    function adDePost(idPost) {
      try {
        var id = String(idPost || '').trim();
        if (!id) return;

        /* 1 · ¿post vivo en el catálogo? TABLAS ya viaja filtrada
           (publicables + no vencidos): el que no está, está
           muerto. Muerto → SIN anuncio (la app queda normal). */
        var post = _buscarPost(id);
        if (!post || _estadosPost().publicables.indexOf(post.estado) === -1) {
          return;
        }

        /* 2 · el creativo PROPIO viaja en el detalle (PostFull lo
           cachea y CacheL2 lo guarda: el click abre el post al
           instante, sin segunda llamada). Sin detalle, sin imagen
           o imagen que no carga → sin anuncio y DIRECTO al post
           compartido (orden del dueño). */
        try {
          if (!(window.PostFull && typeof window.PostFull.obtener === 'function')) {
            _irAPost(id);
            return;
          }
          window.PostFull.obtener(id).then(function (det) {
            var url = _directa(_imagenOpenAdDeDetalle(det));
            if (!url) { _irAPost(id); return; }
            /* R197 · el CTA sale del MISMO detalle. Sin texto que
               pintar, la fila no existe y el ad sería una pantalla
               sin salida (sin X): directo al post. */
            var cta = _estadoCtaDe(post, det);
            if (!cta || !String(cta.texto || '').trim()) { _irAPost(id); return; }
            _precargar(url, function (ok) {
              if (!ok) { _irAPost(id); return; }
              _montarCapaPost(url, post, det, 'post:' + id);
            });
          }, function () { _irAPost(id); });
        } catch (_) { _irAPost(id); }
      } catch (err) {
        /* El ad del post NUNCA tumba la app */
        try { console.warn('[OpenAd] ' + (err && err.message)); } catch (_) {}
      }
    }

    /* ============================================================
       ARRANQUE · R171 · VEREDICTO DE ENTRADA antes del promo: si
       la carga viene por el enlace de UN POST (?s= token 'p' o
       ?d= legacy de post), el promo NO monta — el ad de esa carga
       es EL DEL POST (Compartir.recibirPost → adDePost). Lista
       compartida y carga normal → promo de siempre.
       Precarga con guardia: la imagen manda, el boot de la app
       NUNCA espera. R197: el promo con idPost pide el detalle del
       post (PostFull) antes de montar — tampoco espera la app.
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
          if (tipo === 'post') return;   /* R171 · manda el ad del post */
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

        /* R197 · LA IMAGEN SE CENTRALIZA EN EL POST (orden del
           dueño, 11-dic-2026): idPost lleno → el creativo es la
           imagenOpenAd del POST (viaja en el detalle que trae
           PostFull) y el CTA sale del MISMO detalle — la URL no se
           repite en dos tablas y el item solo decide QUÉ post y
           CUÁNDO. Sin detalle o sin imagenOpenAd → el anuncio no se
           muestra (la misma ley: sin creativo no hay ad; sin imagen
           por defecto NUNCA). idPost vacío → la imagen vive en el
           item (PROMOJSON). */
        var idp = String(it.idPost || '').trim();

        if (idp) {
          if (!(window.PostFull &&
                typeof window.PostFull.obtener === 'function')) return;
          window.PostFull.obtener(idp).then(function (det) {
            var url = _directa(_imagenOpenAdDeDetalle(det));
            if (!url) return;
            _precargar(url, function (ok) {
              if (!ok) return;
              montar(it, url, det);
            });
          }, function () {});
          return;
        }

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

    return { iniciar: iniciar, datos: datos, tiemposDe: _tiemposDe, adDePost: adDePost };

  })();
