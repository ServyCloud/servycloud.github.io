/*
════════════════════════════════════════════════════════════════════
ARCHIVO:         GitHub_Cromo.js
ESPEJO GITHUB:   js/GitHub_Cromo.js (SOLO-GitHub: no existe en GAS)
PROYECTO:        INGeniusCloud | ServyCloud
RESPONSABILIDAD: Cromo de la página estática: preloader orbital,
                 puente local (mismas claves de storage de la
                 PWA), sesión→ciudad (wrap de asegurarSesion),
                 SHEET "Instalar app" (Android · R223, reemplaza la
                 píldora: avatar del icono local, textos de BD y
                 estrellas; R225: su botón instala COMO EL MENÚ —
                 boleto VIVO compartido al toque + puente de la
                 casa, jamás botón muerto; R226: aparece SIEMPRE en
                 las 3 primeras cargas y después manda la secuencia
                 escalonada, y su CTA es el botón instalar del menú
                 global — píldora de borde fino, glifo download a
                 la izquierda y letra .botonSecundario del Core —
                 con el texto botonPWA de la BD),
                 eventos GA4 del sheet y registro del service
                 worker. R228: el sheet NACE DESDE LA BASE de la
                 pantalla (sube animado, igual que los demás
                 sheets). El dueño no necesita tocarlo.
VERSIÓN:         1.8
DEPENDENCIAS:    Global_Script.js (asegurarSesion) · Ciudad_Sheet_
                 Script.js (reinicializar) · css/GitHub_Cromo.css ·
                 css/Seccion_CSS.css (casa .mk-sheet y .ajustada,
                 R204) · js/Iconos.js (pintarGlifos:
                 close/download/estrella) · icon-192.png · sw.js ·
                 manifest.json. Debe cargarse ÚLTIMO.
════════════════════════════════════════════════════════════════════
*/
      // ═══════════════════════════════════════════════════════════
      // R26 · CHROME DE LA PWA (página estática de GitHub
      // Pages). La app vive en ESTA página; la sesión llega POR
      // DATOS (abrirSesion). Aquí viven: preloader orbital,
      // GA4 Capa 1,
      // puente local (mismas claves de storage) y píldora de
      // instalación. Sin iframe, sin escapatorias.
      // ═══════════════════════════════════════════════════════════
      (function () {

          // ═══ 1 · PRELOADER ORBITAL ═══
          // Se retira con la MISMA señal de siempre (app-lista),
          // que Core_Script 1.8 emite ahora también como evento
          // DOM porque no hay padre al que postMessage.
          let preloaderRetirado = false;
          let timerFallback = null;

          function crearPreloader(textoCentralTxt, textoEstado) {
              var wrap = document.createElement('div');
              wrap.className = 'preloader-overlay';
              wrap.innerHTML =
                  '<div class="carga-preloader" role="status" aria-live="polite">' +
                      '<div class="carga-loader">' +
                          '<div class="carga-orbital carga-orbital-1"></div>' +
                          '<div class="carga-orbital carga-orbital-2"></div>' +
                          '<div class="carga-core"><span></span></div>' +
                      '</div>' +
                      '<div class="carga-brand">' +
                          '<span class="carga-brand-in">IN</span>' +
                          '<span class="carga-brand-genius">Genius</span>' +
                          '<span class="carga-brand-cloud">Cloud</span>' +
                      '</div>' +
                      '<div class="carga-status">' +
                          '<span class="carga-status-texto"></span>' +
                          '<span class="carga-puntos"><span></span><span></span><span></span></span>' +
                      '</div>' +
                  '</div>';

              wrap.querySelector('.carga-core span').textContent = textoCentralTxt || 'Servy';
              wrap.querySelector('.carga-status-texto').textContent = textoEstado || 'Cargando';

              return wrap;
          }

          const preloader = crearPreloader('Servy', 'Cargando catálogo');
          document.body.appendChild(preloader);

          /* R101 · FRANJA DEL TELÉFONO: con la clase activa, el
             fondo del DOCUMENTO (lo que iOS pinta detrás de la
             hora/señal) viste el mismo degradado naranja del
             preloader — la punta de la pantalla queda naranja,
             sin la franja blanca. Al retirarse la capa, la clase
             se quita y el degradado crema de la app vuelve solo. */
          document.documentElement.classList.add('preloader-activo');

          function retirarPreloader() {
              if (preloaderRetirado) return;
              preloaderRetirado = true;
              if (timerFallback) { clearTimeout(timerFallback); timerFallback = null; }

              // R101: la lona vuelve al crema de la app; la capa
              // sigue de izquierda en su fade y tapa el cambio.
              document.documentElement.classList.remove('preloader-activo');

              // Aviso para el botón "Instalar app": aquí arranca su
              // cuenta de 2.5 seg antes de evaluarse.
              document.dispatchEvent(new Event('preloader-retirado'));

              preloader.classList.add('saliendo');
              setTimeout(function () {
                  if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
              }, 340);
          }

          document.addEventListener('app-lista', retirarPreloader);

          // Red de seguridad (12 s): si la app no avisó (error de
          // JS interno, por ejemplo), el preloader se retira igual.
          // Las pantallas de error viven por encima de este overlay.
          timerFallback = setTimeout(retirarPreloader, 12000);

          // ═══ 2 · PUENTE LOCAL (R26) ═══
          // La app conserva su módulo Puente intacto; en página
          // estática no hay padre, así que aquí se le conectan los
          // caminos locales. Mismo protocolo y MISMAS claves de
          // storage de la PWA (ingc_estado_v1):
          // ciudad, vista y deviceid de cada usuario sobreviven.
          var CLAVE_ESTADO = 'ingc_estado_v1';

          var GA4_EVENTOS_OK = {
              'app_ready': 1, 'city_change': 1, 'chip_change': 1,
              'post_open': 1, 'post_close': 1, 'search': 1,
              'like': 1, 'whatsapp_click': 1,
              'promo_click': 1, 'promo_swipe': 1,
              'reserva_start': 1, 'otp_request': 1,
              'pwa_sheet_show': 1, 'pwa_sheet_cta': 1, 'pwa_sheet_close': 1
          };
          var GA4_CLAVES_PROHIBIDAS = {
              'user_id': 1, 'client_id': 1, 'session_id': 1,
              'engagement_time_msec': 1, 'firebase_id': 1
          };

          function gaValorSeguro(v) {
              if (typeof v === 'number' && isFinite(v)) return v;
              if (typeof v === 'boolean') return v ? 1 : 0;
              if (typeof v === 'string') return v.slice(0, 64);
              return null;
          }

          function gaReenviar(datos) {
              if (!window.gtag) return;
              var nombre = typeof datos.evento === 'string'
                  ? datos.evento.slice(0, 40) : '';
              if (!GA4_EVENTOS_OK[nombre]) return;

              var params = {};
              var crudos = (datos.params && typeof datos.params === 'object') ? datos.params : {};
              var n = 0;
              for (var k in crudos) {
                  if (!Object.prototype.hasOwnProperty.call(crudos, k)) continue;
                  if (!k || k.length > 40 || GA4_CLAVES_PROHIBIDAS[k]) continue;
                  var v = gaValorSeguro(crudos[k]);
                  if (v !== null && n < 10) { params[k] = v; n++; }
              }
              try { window.gtag('event', nombre, params); } catch (_) {}
          }

          function estadoValido(bruto) {
              if (!bruto || typeof bruto !== 'object') return null;
              var limpio = {};
              if (typeof bruto.ciudad === 'string' && bruto.ciudad.length <= 64 &&
                  !/[<>"'&]/.test(bruto.ciudad)) limpio.ciudad = bruto.ciudad;
              if (typeof bruto.vista === 'string' && bruto.vista.length <= 64 &&
                  !/[<>"'&]/.test(bruto.vista)) limpio.vista = bruto.vista;
              return (limpio.ciudad || limpio.vista) ? limpio : null;
          }

          function leerEstado() {
              try {
                  var raw = localStorage.getItem(CLAVE_ESTADO);
                  if (!raw) return null;
                  return estadoValido(JSON.parse(raw));
              } catch (_) { return null; }
          }

          function guardarEstado() {
              // Réplica del estado-guardar de la PWA: mismo
              // contenido, misma fusión, misma clave.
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

              var nuevo = estadoValido({ ciudad: actualCiudad, vista: vista });
              if (nuevo) {
                  var fusion = Object.assign({}, leerEstado() || {}, nuevo);
                  try { localStorage.setItem(CLAVE_ESTADO, JSON.stringify(fusion)); } catch (_) {}
              }
          }

          if (window.Puente) {
              window.Puente.hayPuente      = function () { return true; };
              window.Puente.getDispositivo = function () { return window.__ga_device || null; };
              window.Puente.retransmitir   = function (msg) { gaReenviar(msg || {}); };
              window.Puente.guardar        = guardarEstado;
              window.Puente.pedirEstado    = function () {
                  return Promise.resolve(leerEstado());
              };
          }

          // ═══ 3 · SESIÓN → CIUDAD (R26) ═══
          // Los módulos cargan antes de que SISTEMA llegue por
          // datos. En cuanto llega (asegurarSesion), Ciudad
          // reconstruye su lista y restaura la ciudad guardada por
          // el MISMO camino de siempre. En la página de GAS este
          // cromo no existe y nada de esto corre.
          (function () {
              var original = window.asegurarSesion;
              if (typeof original !== 'function') return;
              window.asegurarSesion = function () {
                  return original().then(function (data) {
                      try {
                          if (window.Ciudad &&
                              typeof window.Ciudad.reinicializar === 'function') {
                              window.Ciudad.reinicializar();
                          }
                      } catch (_) {}
                      return data;
                  });
              };
          })();

          // ═══ 4 · SHEET "INSTALAR APP" (PWA · SOLO ANDROID · R223) ═══
          // Reemplaza la píldora (R26/R86) con la cara aprobada por
          // el dueño (modelo Farmatodo, estructura pura): avatar del
          // ICONO LOCAL flotando medio fuera del borde superior del
          // sheet, título/subtítulo de la BD (ROOTJSON.app.tituloPWA /
          // subtituloPWA) con la tipografía centralizada del Core,
          // 5 estrellas decorativas (glifo estrella, color primario)
          // y el CTA: R226 el botón instalar del MENÚ GLOBAL con
          // botonPWA (punto 2 de esta ronda).
          //
          // DISPARADORES: Android + no instalada + preloader
          // retirado + 2.5 s. La FRECUENCIA la manda la R226
          // (ver FRECUENCIA abajo).
          //
          // ALTURA: reuso del modo .ajustada del post (R204) — el
          // sheet abraza su contenido y se detiene en el 90%.
          // R225: y DESPEGA del piso (44px + safe-area, la CSS lo
          // pinta) para esquivar la barra de Chrome en Android; su
          // techo baja en la misma medida — nunca cubre más del 90%.
          //
          // MODO MANUAL: en Androids donde Chrome NUNCA manda el
          // boleto (beforeinstallprompt — Go/básicos sin WebAPK) el
          // sheet abre IGUAL — título/subtítulo/estrellas son el
          // gancho (orden del dueño) — y el BOTÓN sale: en su lugar
          // quedan los 3 pasos de Chrome. Si el boleto llega con el
          // sheet abierto, los pasos vuelven a ser botón de un toque.
          //
          // INSTALAR COMO EL MENÚ (R225, orden del dueño: «si en el
          // menu global me muestra el boton y lo hace tambien debe
          // hacer lo mismo en este sheet para instalar, corrije»):
          // el botón deja de depender de su copia privada — AL
          // TOQUE lee el boleto VIVO compartido (window.__servyBoleto,
          // EL MISMO que consume el menú global), cae al privado si
          // el compartido no sirve, y bajo página contenedora pide
          // por el puente de la casa (pwa-instalar / pwa-respuesta).
          // Sin boleto en ninguna parte, los pasos entran solos:
          // JAMÁS un botón muerto.
          //
          // FRECUENCIA (R226 · orden del dueño: «el sheet instalar
          // no debe ser invasivo pero debe mostrar por lo menos
          // las 3 primeras carga de la app, y luego aplicar la
          // secuancia de aparición que ya esta definida y
          // escalonada»): en las cargas 1·2·3 el sheet aparece
          // SIEMPRE y sus cierres NO alimentan el descarte; desde
          // la 4ª carga manda el DESCARTE ESCALONADO de siempre
          // (R223): cada cierre multiplica el silencio
          // 3 → 7 → 14 → 30 días; la oportunidad de instalar
          // nunca muere, la frecuencia cae. Cierran con descarte
          // (desde la 4ª carga): X, backdrop y drag. El
          // appinstalled cierra SIN descarte.
          //
          // GUARDIA OPEN AD (arreglo de paso): la píldora vivía en
          // z-index 9000 bajo el anuncio (9999) y podía nacer por
          // detrás. El sheet ESPERA: si el Open Ad sigue en pantalla
          // cuando toca mostrarse, se dispara al cerrarse el
          // anuncio (señal: body.openad-abierto).
          //
          // GA4 (aprobado en R223): pwa_sheet_show / pwa_sheet_cta /
          // pwa_sheet_close viajan por el Puente de siempre.
          //
          // SE MANTIENE INTACTO: el registro del service worker (la
          // instalabilidad) y window.__servyBoleto (R33, compartido
          // con el menú). iOS NO participa (como siempre: la guía
          // vive en el menú y no se toca).
          (function () {

              /* Registro del service worker de paso puro
                 (instalabilidad; sin caché) — era casa de la píldora
                 y se conserva con el sheet. */
              if ('serviceWorker' in navigator) {
                  window.addEventListener('load', function () {
                      navigator.serviceWorker.register('./sw.js').catch(function () {});
                  });
              }

              /* R235 · el PWA de iOS reanuda la página desde memoria
                 (snapshot del sistema) tras horas en segundo plano:
                 el dueño veía el mundo VIEJO — el chevron con el
                 fondo gris que la R233 ya curó en el css publicado.
                 pageshow con persisted=true = la página volvió de
                 bfcache → una recarga trae el html/css/js de hoy.
                 Un solo salto por reanudación; el estado vive en
                 localStorage (Core_Memoria) y sobrevive. */
              window.addEventListener('pageshow', function (evento) {
                  if (evento && evento.persisted) { location.reload(); }
              });

              const esAndroid = /android/i.test(navigator.userAgent);
              if (!esAndroid) return;   // iOS: sin sheet, como siempre

              let eventoInstalacion = null;
              let preloaderCerro = false;
              let abierto = false;
              var graciaManual = null;

              /* ── Visitas y descarte escalonado ── */
              // R226 · PRIMERAS CARGAS (orden del dueño): las
              // cargas 1·2·3 ven el sheet SIEMPRE — no invasivo: se
              // cierra con un toque y esos cierres no castigan.
              // Desde la 4ª carga arranca la secuencia escalonada
              // de siempre (3 → 7 → 14 → 30 días).
              const PRIMERAS_CARGAS = 3;
              const VENTANAS_DIAS = [3, 7, 14, 30];

              const visitas = parseInt(localStorage.getItem('ingc_visitas') || '0', 10) + 1;
              try { localStorage.setItem('ingc_visitas', String(visitas)); } catch (_) {}

              function descartesAcumulados() {
                  var n = parseInt(localStorage.getItem('ingc_descartes') || '0', 10);
                  if (!n && localStorage.getItem('ingc_descarte')) n = 1;  // migración de la píldora
                  return n;
              }
              function diasDeSilencio() {
                  var n = descartesAcumulados();
                  if (n <= 0) return 0;
                  return VENTANAS_DIAS[Math.min(n, VENTANAS_DIAS.length) - 1];
              }
              function descartadoReciente() {
                  var dias = diasDeSilencio();
                  if (!dias) return false;
                  var t = parseInt(localStorage.getItem('ingc_descarte') || '0', 10);
                  return t && (Date.now() - t) < dias * 24 * 60 * 60 * 1000;
              }
              function marcarDescarte() {
                  /* R226 · gracia de las primeras cargas: los
                     cierres de las cargas 1·2·3 NO alimentan el
                     descarte — la secuencia escalonada arranca
                     desde la 4ª carga. */
                  if (visitas <= PRIMERAS_CARGAS) return;
                  try {
                      localStorage.setItem('ingc_descartes', String(descartesAcumulados() + 1));
                      localStorage.setItem('ingc_descarte', String(Date.now()));
                  } catch (_) {}
              }

              function yaInstalada() {
                  try {
                      if (window.matchMedia &&
                          window.matchMedia('(display-mode: standalone)').matches) return true;
                      if (window.navigator && window.navigator.standalone === true) return true;
                  } catch (_) {}
                  return false;
              }

              /* ── GA4 (R223): mismos rieles del Puente ── */
              function gaEvento(nombre, params) {
                  try {
                      if (window.Puente && typeof window.Puente.retransmitir === 'function') {
                          window.Puente.retransmitir({ evento: nombre, params: params || {} });
                      }
                  } catch (_) {}
              }

              /* ── Textos de la BD (ROOTJSON.app). R227 · orden del
                 dueño: «el texto botonPWA no debe ser harcodeado en
                 ninguna parte, debe ser agil desde la BD, si yo lo
                 cambio el tiene que cambiar el todos lados»: el CTA
                 lee ROOTJSON.app.botonPWA y si la BD aún no trae el
                 campo responde el título de la guía (pwa.titulo,
                 también BD) — cero literales del botón en el código. ── */
              function textosPwa() {
                  var app = {};
                  try {
                      app = (window.SISTEMA && window.SISTEMA.root &&
                             window.SISTEMA.root.app) || {};
                  } catch (_) { app = {}; }
                  var cfg = (window.SISTEMA && window.SISTEMA.pwa) || {};
                  return {
                      titulo:    String(app.tituloPWA    || cfg.titulo    || 'Instalar la app').trim(),
                      subtitulo: String(app.subtituloPWA || cfg.subtitulo || 'Agrega la app a tu pantalla de inicio y ábrela como una aplicación.').trim(),
                      boton:     String(app.botonPWA     || cfg.titulo    || '').trim()
                  };
              }

              /* ── R225 · EL BOLETO VIVO (instalar COMO EL MENÚ —
                 orden del dueño). El menú global no guarda copia:
                 lee window.__servyBoleto AL TOQUE. El sheet ahora
                 hace lo mismo: compartido primero, privado de
                 respaldo; si ninguno sirve, puente al padre (la
                 casa pwa-instalar / pwa-respuesta) y, sin nada,
                 pasos manuales — jamás un botón muerto. ── */
              function boletoVivo() {
                  var b = null;
                  try { b = window.__servyBoleto || null; } catch (_) { b = null; }
                  if (!b || typeof b.prompt !== 'function') b = eventoInstalacion;
                  return (b && typeof b.prompt === 'function') ? b : null;
              }
              function cobrarBoleto(boleto) {
                  eventoInstalacion = null;
                  window.__servyBoleto = null;   // R33: consumido
                  try {
                      boleto.prompt();
                      if (boleto.userChoice && boleto.userChoice.then) {
                          boleto.userChoice.then(function () {}, function () {});
                      }
                      return true;
                  } catch (err) {
                      return false;   // vencido o canjeado: cae al camino de abajo
                  }
              }
              function hayPadreParaPwa() {
                  try { return !!(window.parent && window.parent !== window); }
                  catch (err) { return false; }
              }
              function pedirBoletoAlPadre() {
                  var resuelto = false;
                  function alManual() {
                      if (resuelto || !abierto) return;
                      resuelto = true;
                      window.removeEventListener('message', receptor);
                      if (raiz) raiz.classList.add('modo-manual');
                  }
                  function receptor(e) {
                      if (e.source !== window.parent) return;
                      if (!e.data || e.data.tipo !== 'pwa-respuesta') return;
                      if (e.data.boleto) {
                          resuelto = true;
                          window.removeEventListener('message', receptor);
                          /* La contenedora abre SU diálogo nativo:
                             aquí no hay nada más que hacer (misma
                             gramática del menú). */
                          return;
                      }
                      alManual();
                  }
                  window.addEventListener('message', receptor);
                  try { window.parent.postMessage({ tipo: 'pwa-instalar' }, '*'); }
                  catch (err) { alManual(); return; }
                  setTimeout(alManual, 1200);
              }

              /* ── DOM del sheet (lazy, una sola vez) ──
                 Misma casa del post (.mk-sheet-root / .mk-sheet de
                 Seccion_CSS) montada sobre .area-contenido. El avatar
                 cuelga de la FILA (no del sheet: el sheet recorta)
                 y el JS lo ancla al borde superior real del sheet. */
              var raiz = null, fila = null, sheetEl = null, contenido = null;
              var avatar = null, btnCta = null, elTitulo = null, elSub = null;

              function construir() {
                  if (raiz) return raiz;
                  var area = document.querySelector('.area-contenido');
                  if (!area) return null;

                  raiz = document.createElement('div');
                  raiz.className = 'mk-sheet-root pwa-root';
                  raiz.innerHTML =
                      '<div class="mk-sheet-backdrop"></div>' +
                      '<div class="pwa-fila">' +
                          '<div class="mk-sheet pwa-sheet ajustada">' +
                              '<div class="mk-sheet-handle-area"><div class="mk-sheet-handle"></div></div>' +
                              '<button class="mk-sheet-close" type="button" aria-label="Cerrar" data-glifo="close"></button>' +
                              '<div class="mk-sheet-content pwa-contenido">' +
                                  '<h2 class="subtitulo pwa-titulo"></h2>' +
                                  '<p class="textoSecundario pwa-sub"></p>' +
                                  '<div class="pwa-estrellas" aria-hidden="true">' +
                                      '<span data-glifo="estrella"></span>' +
                                      '<span data-glifo="estrella"></span>' +
                                      '<span data-glifo="estrella"></span>' +
                                      '<span data-glifo="estrella"></span>' +
                                      '<span data-glifo="estrella"></span>' +
                                  '</div>' +
                                  // R226 · CTA = EL BOTÓN INSTALAR DEL
                                  // MENÚ GLOBAL (orden del dueño): el
                                  // MISMO icono del menú (glifo
                                  // download) a la IZQUIERDA del texto
                                  // y la letra centralizada .boton-
                                  // Secundario del Core (clase, cero
                                  // tipografía hardcodeada). El texto
                                  // sigue siendo botonPWA (BD). El
                                  // vidrio del Open Ad y su flecha se
                                  // jubilan del sheet.
                                  '<button class="pwa-cta" type="button">' +
                                      '<span class="pwa-cta-icono" data-glifo="download" aria-hidden="true"></span>' +
                                      '<span class="pwa-cta-texto botonSecundario"></span>' +
                                  '</button>' +
                                  '<ol class="pwa-pasos">' +
                                      '<li><span class="pwa-paso-num" aria-hidden="true">1</span>' +
                                          '<span class="pwa-paso-txt textoPrimario">Abre el menú de Chrome (⋮ arriba a la derecha).</span></li>' +
                                      '<li><span class="pwa-paso-num" aria-hidden="true">2</span>' +
                                          '<span class="pwa-paso-txt textoPrimario">Toca <b>Añadir a pantalla de inicio</b>.</span></li>' +
                                      '<li><span class="pwa-paso-num" aria-hidden="true">3</span>' +
                                          '<span class="pwa-paso-txt textoPrimario">Confirma con <b>Añadir</b> o <b>Instalar</b>.</span></li>' +
                                  '</ol>' +
                              '</div>' +
                          '</div>' +
                          '<div class="pwa-avatar" aria-hidden="true">' +
                              '<img src="./icon-192.png" alt="">' +
                          '</div>' +
                      '</div>';

                  area.appendChild(raiz);
                  if (typeof window.pintarGlifos === 'function') window.pintarGlifos(raiz);

                  fila      = raiz.querySelector('.pwa-fila');
                  sheetEl   = raiz.querySelector('.pwa-sheet');
                  contenido = raiz.querySelector('.pwa-contenido');
                  avatar    = raiz.querySelector('.pwa-avatar');
                  btnCta    = raiz.querySelector('.pwa-cta');
                  elTitulo  = raiz.querySelector('.pwa-titulo');
                  elSub     = raiz.querySelector('.pwa-sub');

                  raiz.querySelector('.mk-sheet-backdrop').addEventListener('click', function () { cerrar(true); });
                  raiz.querySelector('.mk-sheet-close').addEventListener('click', function () { cerrar(true); });

                  btnCta.addEventListener('click', function () {
                      gaEvento('pwa_sheet_cta');
                      var boleto = boletoVivo();
                      if (boleto && cobrarBoleto(boleto)) return;
                      if (hayPadreParaPwa()) { pedirBoletoAlPadre(); return; }
                      // R225 · sin boleto y sin padre: los pasos
                      // entran solos (el camino manual del menú, en
                      // su versión del sheet). JAMÁS un botón muerto.
                      if (raiz) raiz.classList.add('modo-manual');
                  });

                  engancharDrag();
                  return raiz;
              }

              /* El avatar cruza el borde superior del sheet (modelo
                 Farmatodo): top = el borde real del sheet dentro de
                 la fila. Dos pasadas rAF cubren el intercambio de
                 fuentes tras pintar. */
              function anclarAvatar() {
                  if (!fila || !sheetEl || !avatar) return;
                  avatar.style.top = sheetEl.offsetTop + 'px';
                  requestAnimationFrame(function () {
                      if (fila && sheetEl && avatar) {
                          avatar.style.top = sheetEl.offsetTop + 'px';
                      }
                  });
              }

              /* ── Drag de cierre — misma gramática de la casa
                 (R136), pero sobre .pwa-fila para que el avatar baje
                 CON el sheet ── */
              var UMBRAL_DRAG = 6, UMBRAL_VELOCIDAD = 0.5;
              var dragActivo = false, dragMoved = false, dragPointerId = null;
              var dragStartY = 0, dragUltimoY = 0, dragUltimoT = 0, dragVelocidad = 0;

              function engancharDrag() {
                  var handleArea = raiz.querySelector('.mk-sheet-handle-area');
                  handleArea.addEventListener('pointerdown', iniciarDrag);
                  contenido.addEventListener('pointerdown', function (e) {
                      if (contenido.scrollTop > 0) return;
                      iniciarDrag(e);
                  });
              }
              function iniciarDrag(e) {
                  if (!abierto) return;
                  if (e.button !== undefined && e.button !== 0) return;
                  dragActivo = true;
                  dragMoved = false;
                  dragPointerId = e.pointerId;
                  dragStartY = dragUltimoY = e.clientY;
                  dragUltimoT = performance.now();
                  dragVelocidad = 0;
                  var zona = e.currentTarget;
                  zona.addEventListener('pointermove', onDragMove);
                  zona.addEventListener('pointerup', onDragEnd);
                  zona.addEventListener('pointercancel', onDragEnd);
              }
              function onDragMove(e) {
                  if (!dragActivo || e.pointerId !== dragPointerId) return;
                  var dy = e.clientY - dragStartY;
                  if (!dragMoved) {
                      if (Math.abs(dy) < UMBRAL_DRAG) return;
                      dragMoved = true;
                      fila.classList.add('sin-transicion');
                      if (dy < 0) { soltarDrag(e.currentTarget); cancelarDrag(); return; }
                      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
                  }
                  var pct = Math.max(0, Math.min(100, (dy / Math.max(fila.offsetHeight, 1)) * 100));
                  e.preventDefault();
                  fila.style.transform = 'translateY(' + pct + '%)';
                  var ahora = performance.now();
                  var dt = ahora - dragUltimoT;
                  if (dt > 0) {
                      dragVelocidad = dragVelocidad * 0.7 + ((e.clientY - dragUltimoY) / dt) * 0.3;
                      dragUltimoY = e.clientY;
                      dragUltimoT = ahora;
                  }
              }
              function onDragEnd(e) {
                  if (!dragActivo || e.pointerId !== dragPointerId) return;
                  soltarDrag(e.currentTarget);
                  dragActivo = false;
                  dragPointerId = null;
                  if (!dragMoved) return;
                  dragMoved = false;
                  fila.classList.remove('sin-transicion');
                  var m = (fila.style.transform || '').match(/translateY\(([\d.]+)%\)/);
                  var pct = m ? parseFloat(m[1]) : 0;
                  if (dragVelocidad > UMBRAL_VELOCIDAD || pct > 30) cerrar(true);
                  else fila.style.transform = '';
              }
              function soltarDrag(zona) {
                  zona.removeEventListener('pointermove', onDragMove);
                  zona.removeEventListener('pointerup', onDragEnd);
                  zona.removeEventListener('pointercancel', onDragEnd);
              }
              function cancelarDrag() {
                  dragActivo = false;
                  dragMoved = false;
                  dragPointerId = null;
                  fila.classList.remove('sin-transicion');
                  fila.style.transform = '';
              }

              /* ── Abrir / cerrar ── */
              function abrir() {
                  if (abierto) return;
                  if (!construir()) return;
                  abierto = true;
                  var t = textosPwa();
                  elTitulo.textContent = t.titulo;
                  elSub.textContent    = t.subtitulo;
                  btnCta.querySelector('.pwa-cta-texto').textContent = t.boton;
                  raiz.classList.toggle('modo-manual', !boletoVivo());
                  /* R228 · NACER DESDE LA BASE (orden del dueño): la
                     1ª apertura construía el sheet y abría en la
                     MISMA tarea — el navegador nunca pintaba el
                     estado guardado (translateY 100%) y el sheet
                     APARECÍA de golpe en su lugar final, arriba.
                     Este reflow pinta primero el estado guardado:
                     la transición corre y el sheet SUBE desde la
                     base de la pantalla, igual que los demás
                     sheets de la casa. */
                  void fila.offsetHeight;
                  raiz.classList.add('abierto');
                  anclarAvatar();
                  gaEvento('pwa_sheet_show', { modo: boletoVivo() ? 'nativo' : 'manual' });
              }
              function cerrar(registraDescarte) {
                  if (!abierto || !raiz) return;
                  abierto = false;
                  fila.classList.remove('sin-transicion');
                  fila.style.transform = '';
                  raiz.classList.remove('abierto');
                  if (registraDescarte) marcarDescarte();
                  gaEvento('pwa_sheet_close', { descartes: String(descartesAcumulados()) });
              }

              /* ── GUARDIA OPEN AD: si el intersticial sigue en
                 pantalla, el sheet espera su cierre (señal
                 body.openad-abierto — sobrevive a que el módulo
                 remueva el nodo de la capa) ── */
              var observadorAd = null;
              function adEnPantalla() {
                  return !!document.querySelector('.openad.openad-visible') ||
                         document.body.classList.contains('openad-abierto');
              }
              function esperarCierreAd() {
                  if (observadorAd) return;
                  observadorAd = new MutationObserver(function () {
                      if (!adEnPantalla()) {
                          observadorAd.disconnect();
                          observadorAd = null;
                          decidirSiMostrar();
                      }
                  });
                  observadorAd.observe(document.body, { attributes: true, attributeFilter: ['class'] });
              }

              function decidirSiMostrar() {
                  if (yaInstalada() || !preloaderCerro) return;
                  /* R226 · las PRIMERAS CARGAS mandan: en las
                     cargas 1·2·3 el sheet aparece SIEMPRE (la
                     descartada todavía no cuenta); desde la 4ª
                     carga manda la secuencia escalonada. */
                  if (visitas > PRIMERAS_CARGAS && descartadoReciente()) return;
                  if (abierto) return;
                  if (adEnPantalla()) { esperarCierreAd(); return; }

                  if (eventoInstalacion) { abrir(); return; }

                  /* R86: sin boleto no hay diálogo nativo; tras una
                     espera de gracia (por si el service worker tarda
                     en habilitar la instalación) abre el sheet en
                     MODO MANUAL — el gancho manda y los pasos van
                     dentro. */
                  if (graciaManual) return;
                  graciaManual = setTimeout(function () {
                      graciaManual = null;
                      if (!eventoInstalacion && !yaInstalada()) abrir();
                  }, 4000);
              }

              window.addEventListener('beforeinstallprompt', function (e) {
                  e.preventDefault();
                  eventoInstalacion = e;
                  window.__servyBoleto = e;   // R33: compartido con el menú
                  /* R223: sheet abierto en modo manual + boleto
                     tardío → los pasos vuelven a ser botón. */
                  if (abierto && raiz) raiz.classList.remove('modo-manual');
                  decidirSiMostrar();
              });

              document.addEventListener('preloader-retirado', function () {
                  preloaderCerro = true;
                  setTimeout(decidirSiMostrar, 2500);
              });

              window.addEventListener('appinstalled', function () {
                  cerrar(false);              // sin descarte: instaló
                  eventoInstalacion = null;
                  window.__servyBoleto = null;   // R33: ya no hay nada que canjear
              });

          })();

      })();
