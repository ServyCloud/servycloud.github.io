/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Seccion_Sheets_Script.html
ESPEJO GITHUB:   github/js/Seccion_Sheets_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Módulo window.Secciones — los tres sheets del post
                 y su drag: sheet de descripción completa (markdown
                 renderizado y vestido), sheet de horarios
                 disponibles (.ajustada, urgencia cupo === 1), sheet
                 de promociones activas (teñidas por meta.color) y el
                 drag de cierre (R136: inercia + umbral del 30%).
                 planConCupos vive aquí y la comparte el botón de
                 Horarios del lienzo (por _int).
VERSIÓN:         1.0
DEPENDENCIAS:    Seccion_Script.html (núcleo: postActivo, escapeHtml
                 por _int), Seccion_Helpers_Script.html (piezas por
                 _int), Iconos.html (pintarGlifos, claveDeGlifo),
                 Seccion_CSS.html
════════════════════════════════════════════════════════════════════*/


  /* BARRIO del módulo window.Secciones — se anexa al núcleo.
     El núcleo (Seccion_Script.html) debe cargar ANTES en el Index. */
  (function () {
    var S = window.Secciones;
    if (!S || !S._int) { console.warn('[Secciones][Sheets] cargó sin núcleo: Seccion_Script.html debe ir antes en el Index.'); return; }
    var INT = S._int;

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
      if (!INT.postActivo()) return;
      var root = _construirDescSheet(); if (!root) return;
      var pj = INT.postActivo().postJson || {}; var meta = pj.meta || {};
      /* R186 · mismo respaldo del lienzo: el título del sheet de
         la descripción completa es el mismo que ya se pintó
         arriba en el lienzo. */
      var titulo = String(meta.tituloPost || INT.postActivo().titulo || '').trim(); var markdown = String(meta.markdown || '').trim();
      if (!markdown) return;
      var content = root.querySelector('#postDescSheetContent');
      /* R204 · la descripción vuelve a su altura de siempre (90%):
         el modificador .ajustada es exclusivo del sheet horarios. */
      var sheetEl = root.querySelector('#postDescSheet');
      if (sheetEl) sheetEl.classList.remove('ajustada');
      var html = ''; if (titulo) html += '<h2 class="tituloPost" style="margin-bottom:16px;">' + INT.escapeHtml(titulo) + '</h2>';
      html += '<div class="textoPrimario">' + INT.helpers._renderMarkdown(markdown, meta) + '</div>';
      content.innerHTML = html;

      /* R92: colores del post + tablas vestidas también en el
         sheet de la descripción completa. R93: citas del markdown
         (> con línea, ^ sin línea) vestidas con .cita. */
      try {
        var colorArrC = (pj.meta && pj.meta.color) || [];
        content.style.setProperty('--post-color',  String(colorArrC[0] || INT.postActivo().colorOficial || '#475569'));
        content.style.setProperty('--post-pastel', String(colorArrC[1] || INT.postActivo().colorPastel || '#f1f5f9'));
        content.style.setProperty('--post-claro',  String(colorArrC[2] || INT.postActivo().colorClaro   || '#f1f5f9'));
      } catch (e) {}
      INT.helpers._decorarTablasMarkdown(content);
      INT.helpers._decorarCitasMarkdown(content);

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
      if (!INT.postActivo()) return;
      var filas = planConCupos(INT.postActivo().planJson);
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
                    (dias    ? '<span class="horarios-dias textoPrimario">' + INT.escapeHtml(dias) + '</span>' : '') +
                    (horario ? '<span class="horarios-hora textoSecundario">' + INT.escapeHtml(horario) + '</span>' : '') +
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
      return INT.escapeHtml(String(titulo || '')).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
    }

    function abrirSheetPromos() {
      if (!INT.postActivo()) return;
      var promos = INT.helpers.promoValidas(INT.postActivo().postJson && INT.postActivo().postJson.promocion);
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
      var meta = (INT.postActivo().postJson && INT.postActivo().postJson.meta) || {};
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
                      ? '<span class="promos-desc cita">' + INT.escapeHtml(p.descripcion) + '</span>' : '') +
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

    INT.sheets = {
      abrirSheetDesc:     abrirSheetDesc,
      abrirSheetHorarios: abrirSheetHorarios,
      abrirSheetPromos:   abrirSheetPromos,
      planConCupos:       planConCupos
    };
  })();
