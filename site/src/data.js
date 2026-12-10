// Todo el contenido vive aquí: para actualizar la web con cada mejora, edita este archivo.
export const VERSION = '0.2.0';
export const REPO = ''; // p. ej. 'https://github.com/usuario/cookiezero'

export const STATS = [
  { n: 62, label: 'fixtures que pasan', sub: 'en Chromium y en Firefox' },
  { n: 53, label: 'tests unitarios', sub: 'Vitest, todos en verde' },
  { n: 16, label: 'idiomas', sub: 'en el diccionario de botones' },
  { n: 0, label: 'cookies aceptadas', sub: 'medido con el estado TCF' },
];

export const LAYERS = [
  { id: 0, name: 'Prevención', tag: 'CSS temprano', depth: '0 ms', icon: '◐',
    short: 'Antes de que la página pinte, ya está el banner casi invisible.',
    body: 'En document_start se inyecta una hoja de estilo con selectores de alta confianza (OneTrust, Cookiebot, Didomi, Sourcepoint…). No usa display:none: aplica opacidad casi nula y pointer-events:none, para que el CMP siga pudiendo renderizar y sus botones sigan siendo pulsables por la capa 2. Nunca bloquea scripts del CMP.',
    pts: ['Se ejecuta antes del primer pintado: cero parpadeo.', 'Selectores en src/rules/selectors.ts, fáciles de ampliar.', 'Las reglas manuales de cada dominio se suman aquí.'] },
  { id: 1, name: 'API del CMP', tag: 'Rechazo programático', depth: '~50 ms', icon: '⌘',
    short: 'Si el CMP tiene API, se le dice "rechazar todo" por la puerta oficial.',
    body: 'Un script en el mundo MAIN llama a la API pública del gestor: OneTrust.RejectAll, Cookiebot.submitCustomConsent(false,false,false), Didomi.setUserDisagreeToAll, UC_UI.denyAllConsents, Osano.cm.denyAll y klaro. Solo se llama cuando hay un banner visible y el CMP no indica que ya hay una decisión guardada, para no revocar un consentimiento previo.',
    pts: ['Didomi y Cookiebot están verificados en webs reales.', 'El resto está implementado según su documentación y marcado como no verificado.', 'Puerta de seguridad: needsDecision() evita llamadas innecesarias.'] },
  { id: 2, name: 'Botones', tag: 'Resolutor multilingüe', depth: '~300 ms', icon: '☰',
    short: 'Lee el banner como un humano: busca "Rechazar" en 16 idiomas.',
    body: 'Puntúa cada botón con diccionarios de rechazo, ajustes y guardado, y una lista de palabras prohibidas (aceptar, pagar, suscribirse). Si no hay rechazo directo, entra en Configurar, desmarca todos los interruptores, rechaza cada fila y pulsa Guardar. Atraviesa Shadow DOM abierto y cerrado e iframes, también de otro origen.',
    pts: ['Modo panel para segundas capas (Sourcepoint, Usercentrics…).', 'Los iframes avisan al documento principal por postMessage.', 'Un clic realista: pointerdown, mousedown, mouseup, click.'] },
  { id: 3, name: 'Heurística', tag: 'Detector + desbloqueo', depth: '~1.5 s', icon: '◉',
    short: 'Si no hay rechazo posible, el muro se oculta. Sin aceptar nada.',
    body: 'Un detector puntúa elementos: posición fija, z-index, texto de cookies, tamaño, botones. Tiene vetos para no confundir un banner con una cabecera, un artículo o un login. Los muros "acepta o paga" se ocultan con un atributo y una regla CSS multipropiedad, nunca con remove(), porque muchas webs reinsertan el nodo. Después el desbloqueador devuelve el scroll, quita blur, inert y backdrops.',
    pts: ['Opcional: se puede desactivar "Ocultar muros sin rechazo".', 'Periodo de gracia de 6 s si el banner está en un iframe.', 'Si el servidor no envía el contenido, no se intenta saltar.'] },
  { id: 4, name: 'Guardián', tag: 'MutationObserver', depth: 'siempre', icon: '∞',
    short: 'Vigila la página para que el banner no vuelva a aparecer.',
    body: 'Un observador reacciona a nodos nuevos con debounce y un presupuesto por ventana de tiempo (40 ejecuciones cada 5 s) para no gastar CPU ni realimentarse. Las navegaciones SPA se detectan enganchando history.pushState en el mundo MAIN.',
    pts: ['Vacía su propia cola con takeRecords().', 'Tope duro de 600 ejecuciones por página.', 'Detecta rutas SPA sin recargar.'] },
];

export const STEPS = {
  api: [
    ['CSS', 'Capa 0 · banner de OneTrust neutralizado antes de pintar', 120],
    ['SCAN', 'Capa 1 · banner visible detectado, CMP: OneTrust', 520],
    ['API', 'OneTrust.RejectAll() → consentimiento = rechazado', 480],
    ['OK', 'Estado TCF: 0 propósitos concedidos · scroll libre', 420],
  ],
  button: [
    ['CSS', 'Capa 0 · sin selector conocido, se continúa', 120],
    ['API', 'Capa 1 · ningún CMP con API detectado', 380],
    ['BTN', 'Capa 2 · "Rechazar todo" puntúa 9.4 · "Aceptar" vetado', 520],
    ['OK', 'Clic realista enviado · banner retirado por la propia web', 420],
  ],
  wall: [
    ['CSS', 'Capa 0 · sin selector conocido, se continúa', 120],
    ['BTN', 'Capa 2 · solo "Aceptar y continuar" y "Suscribirse": ambos vetados', 520],
    ['HEU', 'Capa 3 · muro puntuado 11.2: position:fixed + texto de cookies', 520],
    ['OK', 'Oculto con data-cz-hidden · overflow, blur e inert restaurados', 420],
  ],
};

export const OPTIONS = [
  { g: 'Popup', name: 'Interruptor global', type: 'on / off', def: 'activado', d: 'Pausa o reanuda CookieZero en todas las webs. El icono pasa a gris al pausar y la pestaña se recarga sola.' },
  { g: 'Popup', name: 'Activo en este sitio', type: 'on / off', def: 'activado', d: 'Excluye solo el dominio actual. Útil si una web funciona mal con la extensión. Se guarda en disabledSites.' },
  { g: 'Popup', name: 'Esta página sigue bloqueada', type: 'botón', def: '—', d: 'Reejecuta el pipeline en modo agresivo en este dominio (umbral de detección más bajo) y lo recuerda para próximas visitas.' },
  { g: 'Popup', name: 'Elegir un elemento para ocultar', type: 'botón', def: '—', d: 'Selector manual: pasas el ratón, haces clic en el elemento y se guarda un selector CSS para ese dominio. Esc cancela.' },
  { g: 'Ajustes', name: 'Ocultar muros sin rechazo', type: 'on / off', def: 'activado', d: 'Si una web solo ofrece aceptar o pagar, se oculta el aviso sin aceptar nada. Desactívalo si prefieres que no se toque.' },
  { g: 'Ajustes', name: 'Restablecer estadísticas', type: 'botón', def: '—', d: 'Pone a cero los tres contadores (resueltos, rechazados, ocultados).' },
  { g: 'Ajustes', name: 'Borrar reglas por sitio', type: 'botón', def: '—', d: 'Vacía sitios desactivados, modo agresivo, selectores manuales y la memoria por dominio.' },
  { g: 'Estado', name: 'Cookies rechazadas', type: 'verde', def: '—', d: 'Se rechazó por la API del CMP o pulsando "Rechazar". Muestra el CMP si se conoce.' },
  { g: 'Estado', name: 'Aviso ocultado', type: 'ámbar', def: '—', d: 'La web no ofrecía rechazo. Se ocultó el aviso y se desbloqueó la página.' },
  { g: 'Estado', name: 'Todo en orden', type: 'violeta', def: '—', d: 'No se detectó ningún aviso. CookieZero sigue vigilando.' },
  { g: 'Estado', name: 'En pausa / sitio desactivado', type: 'gris', def: '—', d: 'La extensión no actúa en esta pestaña.' },
  { g: 'Comandos', name: 'npm run build', type: 'cli', def: '—', d: 'Genera dist/chrome, dist/firefox, el zip de Chrome y el xpi de Firefox.' },
  { g: 'Comandos', name: 'npm test', type: 'cli', def: '—', d: '53 tests unitarios con Vitest.' },
  { g: 'Comandos', name: 'npm run test:fixtures', type: 'cli', def: '—', d: '62 páginas de prueba (banners, muros y trampas) en Chromium.' },
  { g: 'Comandos', name: 'npm run test:popup', type: 'cli', def: '—', d: 'E2E del popup con capturas de cada estado.' },
  { g: 'Comandos', name: 'npm run test:firefox', type: 'cli', def: '—', d: 'Fixtures y webs reales en Firefox con geckodriver.' },
  { g: 'Comandos', name: 'npm run test:sites', type: 'cli', def: '—', d: 'Muestra de webs reales con --concurrency, --resume, --only, --fast.' },
  { g: 'Reglas', name: 'dictionaries.ts', type: 'archivo', def: '—', d: 'Palabras de rechazo, ajustes, guardado y prohibidas, en 16 idiomas.' },
  { g: 'Reglas', name: 'selectors.ts', type: 'archivo', def: '—', d: 'Selectores de banners conocidos para la capa 0.' },
  { g: 'Reglas', name: 'CMP_APIS', type: 'objeto', def: '—', d: 'Añade un CMP con detect, reject y needsDecision opcional. Márcalo verified solo tras probarlo en una web real.' },
];

export const CMPS = [
  ['Didomi', 'api', 'Verificado en marca.com: 17 propósitos deshabilitados'],
  ['Cookiebot', 'api', 'Verificado en berria.eus: declined = true'],
  ['OneTrust', 'api', 'Implementado, sin verificar en vivo'],
  ['Usercentrics', 'api', 'Implementado, sin verificar en vivo'],
  ['Osano', 'api', 'Implementado, sin verificar en vivo'],
  ['Klaro', 'api', 'Implementado, sin verificar en vivo'],
  ['Sourcepoint', 'btn', 'Fixture y webs reales: iframes de dos capas con modo panel'],
  ['Iubenda', 'btn', 'Fixture'],
  ['Quantcast', 'btn', 'Fixture'],
  ['TrustArc', 'btn', 'Fixture'],
  ['Complianz', 'btn', 'Fixture'],
  ['Borlabs', 'btn', 'Fixture'],
  ['Axeptio', 'btn', 'Fixture'],
  ['Admiral', 'btn', 'Fixture'],
  ['Civic', 'btn', 'Fixture'],
  ['Commanders Act', 'btn', 'Fixture'],
  ['CookieYes', 'btn', 'Fixture'],
  ['CookieFirst', 'btn', 'Fixture'],
  ['Cookie Script', 'btn', 'Fixture'],
  ['Termly', 'btn', 'Fixture'],
  ['Funding Choices', 'btn', 'Fixture'],
  ['Sirdata', 'btn', 'Fixture'],
  ['LiveRamp', 'btn', 'Fixture'],
  ['Evidon', 'btn', 'Fixture'],
  ['Moove', 'btn', 'Fixture'],
  ['Cookie Information', 'btn', 'Fixture'],
  ['ConsentManager', 'btn', 'Fixture'],
  ['Muros propios', 'heu', 'Heurística + desbloqueo'],
];

export const ROADMAP = [
  { s: 'done', v: '0.1', t: 'Núcleo', d: 'Cuatro capas, Shadow DOM, iframes, guardián, memoria por dominio y build dual Chrome/Firefox.' },
  { s: 'done', v: '0.2', t: 'Interfaz', d: 'Popup claro/oscuro con animaciones, interruptores global y por sitio, estadísticas fiables, icono con estado y bienvenida.' },
  { s: 'now', v: '0.3', t: 'Verificación de CMP', d: 'Probar en webs reales las APIs de OneTrust, Usercentrics, Osano y Klaro y marcarlas como verificadas.' },
  { s: 'next', v: '0.4', t: 'Rendimiento', d: 'Medir el coste de CPU por página y fijar un presupuesto (objetivo: menos de 50 ms en páginas sin banner).' },
  { s: 'next', v: '0.5', t: 'Más CMP propios', d: 'Resolutores específicos para los CMP que hoy dependen solo de botones o heurística.' },
  { s: 'next', v: '0.6', t: 'Tiendas', d: 'Textos, capturas y política de privacidad; publicación en Chrome Web Store y firma en AMO para Firefox.' },
  { s: 'idea', v: '1.0', t: 'Informe por sitio', d: 'Una vista que explique, para cada dominio, qué se rechazó y con qué método.' },
  { s: 'idea', v: '1.x', t: 'Batería amplia', d: 'Ampliar la muestra de webs reales y publicar la tasa de rechazo real, no solo de ocultación.' },
];

export const LIMITS = [
  ['Rechazo real: 3 de 13', 'En la muestra de 30 webs, 13 tenían banner y las 13 quedaron navegables, pero solo 3 por rechazo real (API o botón). El resto eran muros sin opción de rechazo y se ocultaron.'],
  ['Muros de pago', 'Si el servidor no envía el contenido, ocultar el aviso no lo recupera. CookieZero no lo intenta.'],
  ['Antibot', 'Dos webs de la muestra bloquean navegadores automatizados; no cuentan en la tasa.'],
  ['Geografía', 'Las mediciones se hicieron desde España; otros países pueden ver otros avisos.'],
  ['Firefox', 'En MV3 el permiso de acceso a las webs lo concede el usuario; la bienvenida lo pide. Sin él no actúa.'],
];

export const FAQ = [
  ['¿Acepta cookies alguna vez?', 'No. El orden es rechazar por API, rechazar por botón y, si no hay opción, ocultar. Las palabras de aceptar y pagar están en una lista prohibida que anula cualquier botón.'],
  ['¿Es de verdad gratis y sin límites?', 'Sí. No hay cuentas, planes ni contadores de uso. Todo se ejecuta en tu navegador.'],
  ['¿Envía datos a algún sitio?', 'No hay telemetría ni peticiones a servidores externos. Los ajustes y estadísticas están en storage.local.'],
  ['¿Qué pasa si una web se rompe?', 'Desactívala solo en ese sitio con el interruptor del popup, o usa "Esta página sigue bloqueada" si el problema es que sigue el aviso.'],
  ['¿Funciona en móvil?', 'El manifiesto de Firefox incluye Android, pero no se ha probado en móvil.'],
  ['¿Por qué Firefox pide un permiso?', 'En Manifest V3 los permisos de host no se conceden al instalar. La pantalla de bienvenida lo solicita con un botón.'],
  ['¿Cómo la instalo?', 'Aún no está en las tiendas. Se carga desde el código: chrome://extensions en Chrome o about:debugging en Firefox. Los pasos están en la guía de arriba.'],
];

export const FAKE_BANNERS = [
  'Valoramos tu privacidad (y la de 847 socios)', 'Aceptar todo', 'Usamos cookies para mejorar tu experiencia',
  'Suscríbete o acepta', 'Tu opinión es importante: pulsa Aceptar', 'Gestionar 1.204 proveedores', 'Interés legítimo ▾',
  'Continuar sin aceptar (en letra pequeña)', 'Este sitio usa cookies', 'Rechazar: 14 pasos',
];
export const CMP_TICKER = ['OneTrust', 'Cookiebot', 'Didomi', 'Sourcepoint', 'Usercentrics', 'Quantcast', 'Iubenda', 'TrustArc', 'Osano', 'Klaro', 'Complianz', 'Borlabs', 'Axeptio', 'Admiral', 'Civic', 'Commanders Act'];
