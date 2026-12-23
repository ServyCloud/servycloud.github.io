/*════════════════════════════════════════════════════════════════════

ARCHIVO:         Chips_Script.html
ESPEJO GITHUB:   github/js/Chips_Script.js (subir a GitHub Pages; editar en GAS y pegar el contenido)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Lógica del menú de chips. Genera los chips desde
                 window.SISTEMA.chips ({ idChip, titulo, estado })
                 como TILES INDEPENDIENTES del carril horizontal
                 (R230): icono ARRIBA + texto debajo con la
                 tipografía .cita. R231 · FASE COLOR: los iconos son
                 los glifos A COLOR de Iconos (servicioColor/
                 cursosColor/comidaColor/eventosColor/ventasColor,
                 resueltos por el titulo/idChip); los de línea
                 quedaron en reserva viva.
                 Filtra los que tengan estado === false. Al arrancar
                 restaura el chip guardado en localStorage
                 (app_vista) o cae a default (chip 1) y desplaza el
                 carril hasta el activo (el seleccionado JAMÁS queda
                 oculto — orden del dueño). Al cambiar de chip emite
                 'chips:change' con { idChip } para que Lista
                 reaccione. R168: el tap sobre el chip ya encendido
                 TAMBIÉN emite — es la vuelta a la página real ahora
                 que el deslizamiento es puro espectáculo. La ciudad
                 vive fuera de los chips, en Ciudad_Sheet_Script.
VERSIÓN:         1.10
DEPENDENCIAS:    Index.html (inyección window.SISTEMA vía 00 DoGet.gs)
════════════════════════════════════════════════════════════════════*/

  window.Chips = (function () {

    var KEY_VISTA  = 'app_vista';
    var ATTR_CLAVE = 'data-chip';

    /* ============================================================
       localStorage · lectura/escritura segura
       ============================================================ */
    function leerVista() {
      try {
        var raw = localStorage.getItem(KEY_VISTA);
        if (!raw) return null;
        var obj = JSON.parse(raw);
        if (!obj || typeof obj !== 'object') return null;
        return { idChip: obj.idChip || null };
      } catch (_) {
        return null;
      }
    }

    function escribirVista(idChip) {
      try {
        localStorage.setItem(KEY_VISTA, JSON.stringify({
          idChip: idChip || null
        }));
      } catch (_) {}
    }

    /* ============================================================
       Chips disponibles · filtra los desactivados
       ============================================================ */
    function chipsDisponibles() {
      var todos = (window.SISTEMA && window.SISTEMA.chips) || [];
      return todos.filter(function (c) {
        return c && c.idChip && c.estado !== false;
      });
    }

    /* ============================================================
       Glifo del tile (R62 + R230 + R231) · resuelve el icono por
       el titulo y el idChip (minúsculas): 'servic' → servicioColor,
       'curso' → cursosColor, 'comida' → comidaColor, 'evento' →
       eventosColor, 'venta' → ventasColor — FASE COLOR encendida
       por el dueño (R231): los 5 chips de la BD visten su glifo a
       color de 48×48 con gradientes. Los glifos viven en Iconos
       (regla del dueño: cero svg hardcodeado); los de línea
       quedaron en RESERVA VIVA por si quiere volver atrás. Sin
       coincidencia → null (el tile sale solo con su texto).
       ============================================================ */
    function glifoDeChip(chip) {
      var texto = ((chip && (chip.idChip || '')) + ' ' +
                   (chip && (chip.titulo || ''))).toLowerCase();
      if (texto.indexOf('curso') !== -1) return 'cursosColor';
      if (texto.indexOf('servic') !== -1) return 'servicioColor';
      if (texto.indexOf('comida') !== -1) return 'comidaColor';
      if (texto.indexOf('evento') !== -1) return 'eventosColor';
      if (texto.indexOf('venta') !== -1) return 'ventasColor';
      return null;
    }

    /* ============================================================
       Resolución de la vista a restaurar
       ============================================================ */
    function resolverVistaInicial(chips) {
      var vista = leerVista();
      if (!vista || !vista.idChip) return { idChip: null };

      var idChip = vista.idChip;
      var chipOk = false;
      for (var i = 0; i < chips.length; i++) {
        if (chips[i].idChip === idChip) { chipOk = true; break; }
      }
      if (!chipOk) return { idChip: null };
      return { idChip: idChip };
    }

    /* ============================================================
       Pintar
       ============================================================ */
    function pintar() {
      var contenedor = document.getElementById('filtros');
      if (!contenedor) {
        console.warn('[Chips] No existe #filtros');
        return;
      }

      var chips = chipsDisponibles();
      if (!chips.length) {
        console.warn('[Chips] SISTEMA.chips sin entradas visibles');
        return;
      }

      var vista = resolverVistaInicial(chips);
      var idChipActivo = vista.idChip || chips[0].idChip;

      contenedor.innerHTML = '';

      chips.forEach(function (op) {
        var chip = document.createElement('button');
        chip.type = 'button';
        /* R230 · TILE del carril: el botón es COLUMNA (icono arriba,
           texto abajo — la anatomía del mockup del dueño). La letra
           del texto la viste la clase .cita (Core); .chipsFiltros
           queda en el botón como letra de respaldo del módulo. */
        chip.className = 'chip chipsFiltros';
        chip.setAttribute(ATTR_CLAVE, op.idChip);
        /* R129: sin chip.title (tooltip de escritorio; el código
           solo vive en teléfonos — orden del dueño). El texto
           completo ya viaja dentro del tile (.chip-texto). */

        /* R230 · TILE: icono ARRIBA (glifo A COLOR desde R231) + texto
           DEBAJO con la tipografía .cita. El glifo sigue llegando
           de Iconos (cero svg hardcodeado) y el momento activo lo
           pinta SOLO la línea de CSS — el texto y el icono NO
           cambian al seleccionar (orden del dueño). (R64: sin
           números de items.) */
        var glifo = glifoDeChip(op);
        if (glifo) {
          var icono = document.createElement('span');
          icono.className = 'chip-icono';
          icono.setAttribute('data-glifo', glifo);
          icono.setAttribute('aria-hidden', 'true');
          chip.appendChild(icono);
        }

        var texto = document.createElement('span');
        texto.className = 'chip-texto cita';
        texto.textContent = op.titulo;
        chip.appendChild(texto);

        if (op.idChip === idChipActivo) chip.classList.add('activo');

        /* R168 · el chip encendido vuelve a responder al tap: con
           el deslizamiento siendo puro espectáculo, ese tap es la
           confirmación de lo visto y la vuelta a la página real
           (Core_Swipe viaja hasta ella). */
        chip.addEventListener('click', function () {
          activarChip(op.idChip);
        });

        contenedor.appendChild(chip);
      });

      if (typeof window.pintarGlifos === 'function') {
        window.pintarGlifos(contenedor);
      }

      /* R230 · al arrancar (restauración de app_vista) el carril se
         coloca DE UNA VEZ sobre el activo: el seleccionado nunca
         aterriza oculto fuera del tramo visible. */
      mostrarActivo(false);

      emitirCambio(idChipActivo);
    }

    /* ============================================================
       Activar chip · fuente única del estado
       ============================================================ */
    function activarChip(idChip) {
      var contenedor = document.getElementById('filtros');
      if (!contenedor) return;

      var chips = contenedor.querySelectorAll('.chip');
      for (var i = 0; i < chips.length; i++) {
        var c = chips[i];
        if (c.getAttribute(ATTR_CLAVE) === idChip) c.classList.add('activo');
        else c.classList.remove('activo');
      }

      escribirVista(idChip);
      /* R230 · el carril acompaña: el activo desliza hasta su lugar
         visible (si ya estaba a la vista, nada se mueve). */
      mostrarActivo(true);
      emitirCambio(idChip);
    }

    function emitirCambio(idChip) {
      document.dispatchEvent(new CustomEvent('chips:change', {
        detail: { idChip: idChip }
      }));
    }

    /* ============================================================
       R230 · EL ACTIVO JAMÁS QUEDA OCULTO · orden del dueño: si el
       tile activo cae fuera del tramo visible del carril, la franja
       se desplaza hasta mostrarlo. Al ARRANCAR de una vez (suave =
       false, sin paseo) y al TOCAR un chip con suavidad. Se calcula
       la posición del tile dentro del carril y se fija scrollLeft
       del carril SOLO — cero movimiento vertical del lienzo. El
       respaldo (scrollLeft directo) es instantáneo de fábrica.
       ============================================================ */
    function mostrarActivo(suave) {
      var carril = document.getElementById('filtros');
      var activo = carril && carril.querySelector('.chip.activo');
      if (!carril || !activo) return;
      var rectA = activo.getBoundingClientRect();
      var rectC = carril.getBoundingClientRect();
      var objetivo = (rectA.left - rectC.left) + carril.scrollLeft;
      try {
        carril.scrollTo({ left: objetivo, behavior: suave ? 'smooth' : 'instant' });
      } catch (_) {
        carril.scrollLeft = objetivo;
      }
    }

    /* ============================================================
       RESET A SERVICIO (R63) · el dueño: cada cambio de ciudad
       muestra por defecto el chip de SERVICIOS — evita aterrizar
       en un chip vacío (Irapa no tiene cursos y la lista salía
       en blanco). chipServicio() resuelve el id por el texto/
       idChip (mismo idioma de glifoDeChip — R231: compara contra
       'servicioColor', la clave que hoy devuelve el mapeo; sin
       hardcodear ids:
       si la hoja renombra, sigue funcionando y cae al primero).
       resetearVista() escribe la vista guardada para que la
       restauración no reviva el chip anterior; si los botones
       ya están pintados, activa el chip y emite chips:change.
       Core_Script lo llama en 'ciudad:change'.
       ============================================================ */
    function chipServicio() {
      var chips = chipsDisponibles();
      for (var i = 0; i < chips.length; i++) {
        if (glifoDeChip(chips[i]) === 'servicioColor') return chips[i].idChip;
      }
      return chips.length ? chips[0].idChip : null;
    }

    function resetearVista() {
      var idServicio = chipServicio();
      if (!idServicio) return;

      escribirVista(idServicio);

      var contenedor = document.getElementById('filtros');
      if (!contenedor || !contenedor.querySelector('.chip')) return;

      activarChip(idServicio);
    }

    /* ============================================================
       API pública
       ============================================================ */
    function seleccionar(catId) {
      var contenedor = document.getElementById('filtros');
      if (!contenedor) return false;
      var chip = contenedor.querySelector('.chip[' + ATTR_CLAVE + '="' + catId + '"]');
      if (!chip) return false;
      activarChip(catId);
      return true;
    }

    function getChipActivo() {
      var contenedor = document.getElementById('filtros');
      if (!contenedor) return null;
      var chip = contenedor.querySelector('.chip.activo');
      return chip ? chip.getAttribute(ATTR_CLAVE) : null;
    }

    return {
      pintar:        pintar,
      seleccionar:   seleccionar,
      getChipActivo: getChipActivo,
      resetearVista: resetearVista
    };

  })();
