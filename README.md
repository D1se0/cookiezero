<div align="center">

<img src="src/icons/logo.svg" alt="CookieZero" width="110">

# CookieZero

**La extensión que dice NO a las cookies por ti.**
Rechaza avisos y muros de cookies automáticamente. **Nunca acepta.**

![Versión](https://img.shields.io/badge/versi%C3%B3n-0.2.0-10b981)
![Manifest](https://img.shields.io/badge/Manifest-V3-0ea5e9)
![Chrome](https://img.shields.io/badge/Chrome%20%2F%20Chromium-soportado-4285F4)
![Firefox](https://img.shields.io/badge/Firefox%20140%2B-soportado-FF7139)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Telemetría](https://img.shields.io/badge/telemetr%C3%ADa-ninguna-1b1a17)

[Descargas](https://github.com/D1se0/cookiezero/releases) · [Documentación web](https://d1se0.github.io/cookiezero/) · [Hoja de ruta](#-hoja-de-ruta) · [Limitaciones](#-limitaciones-conocidas)

<img src="docs/screenshots/popup-rechazado.png" alt="Popup: cookies rechazadas" width="270"> <img src="docs/screenshots/popup-muro.png" alt="Popup: aviso ocultado" width="270"> <img src="docs/screenshots/popup-oscuro.png" alt="Popup en modo oscuro" width="270">

</div>

---

## Índice

1. [Qué es](#-qué-es)
2. [Características](#-características)
3. [Instalación](#-instalación)
4. [Uso](#-uso)
5. [Cómo funciona](#-cómo-funciona)
6. [Compatibilidad con CMP](#-compatibilidad-con-cmp)
7. [Privacidad y permisos](#-privacidad-y-permisos)
8. [Desarrollo](#-desarrollo)
9. [Pruebas](#-pruebas)
10. [Añadir reglas y CMP](#-añadir-reglas-y-cmp)
11. [Estructura del proyecto](#-estructura-del-proyecto)
12. [Publicar una versión](#-publicar-una-versión)
13. [Limitaciones conocidas](#-limitaciones-conocidas)
14. [Hoja de ruta](#-hoja-de-ruta)

---

## 🛡️ Qué es

Cada web te pide permiso con un aviso distinto, diseñado para que pulses **Aceptar**. CookieZero lo lee como lo haría una persona atenta, busca la forma de **rechazar** y la usa, mientras la página carga.

Sigue siempre este orden, de menos a más drástico:

1. **Rechazar por la API del gestor de consentimiento (CMP).**
2. **Pulsar «Rechazar»**, o ir a *Configurar → desmarcar todo → Guardar*.
3. **Ocultar el muro** y devolver la página, solo si la web no ofrece rechazar («acepta o paga»).

La regla que no se rompe: **jamás acepta**. Las palabras de aceptar, pagar y suscribirse están en una lista prohibida que anula cualquier botón, aunque parezca el correcto.

Es **gratis, sin límites de uso, sin cuentas y 100 % local**.

## ✨ Características

| | |
|---|---|
| 🚫 **Nunca acepta** | Lista de palabras prohibidas en 16 idiomas que vetan cualquier botón de aceptar, pagar o suscribirse. |
| ⚡ **Automático** | Actúa en cuanto carga la página. Sin configurar nada. |
| 🌍 **16 idiomas** | Diccionarios de rechazo, ajustes y guardado (es, en, de, fr, it, pt, ca, gl, eu, nl, pl, cs, fi, no, sv, da). |
| 🧩 **Shadow DOM e iframes** | Atraviesa Shadow DOM abierto y cerrado e iframes del mismo y de distinto origen. |
| 🔒 **Desbloquea la página** | Restaura scroll, quita desenfoques, `inert`, `aria-hidden` y fondos bloqueantes. |
| 👁️ **Guardián** | Vigila la página para que el aviso no reaparezca, también en navegación SPA. |
| 🎛️ **Popup completo** | Interruptor global y por sitio, estado, estadísticas, ajustes y selector manual. |
| 🌗 **Claro y oscuro** | Sigue el tema del sistema. Animaciones que respetan `prefers-reduced-motion`. |
| 🧠 **Memoria por dominio** | Recuerda el método y las reglas manuales de cada sitio en `storage.local`. |
| 🔐 **Privado** | Sin telemetría ni peticiones a servidores externos. |
| 🦊 **Dos navegadores** | Un único código fuente; manifiestos generados para Chrome y Firefox. |

## 📦 Instalación

> CookieZero **todavía no está en las tiendas** (ver [hoja de ruta](#-hoja-de-ruta)). Se instala desde la sección [Releases](https://github.com/D1se0/cookiezero/releases).

### Chrome, Chromium, Edge y Brave

1. Descarga `cookiezero-chrome-<versión>.zip` y descomprímelo en una carpeta.
2. Abre `chrome://extensions` y activa el **Modo desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta.
4. Fija el icono con el puzle de la barra de herramientas.

### Firefox (140 o superior)

1. Descarga `cookiezero-firefox-<versión>.zip` y descomprímelo.
2. Abre `about:debugging#/runtime/this-firefox` → **Cargar complemento temporal** → elige `manifest.json`.
3. En la pantalla de bienvenida pulsa **Conceder permiso**. En Firefox con Manifest V3 los permisos de host no se conceden al instalar; sin este paso la extensión no actúa.

> ⚠️ El archivo `.xpi` de las releases **no está firmado por Mozilla**. Firefox estable no instala complementos sin firmar de forma permanente. El complemento temporal se descarga al cerrar el navegador. Para uso diario hará falta la versión firmada de AMO.

### Verificar la descarga

```bash
sha256sum -c SHA256SUMS.txt
```

### Compilar desde el código

```bash
git clone https://github.com/D1se0/cookiezero.git
cd cookiezero
npm install
npm run build
```

Genera `dist/chrome`, `dist/firefox`, `cookiezero-chrome.zip`, `cookiezero-firefox.zip` y `cookiezero-firefox.xpi`.

## 🖱️ Uso

CookieZero funciona solo. El popup sirve para ver qué ha hecho y para tomar el control cuando haga falta.

<div align="center"><img src="docs/screenshots/bienvenida.png" alt="Pantalla de bienvenida" width="560"></div>

### El popup

| Elemento | Qué hace |
|---|---|
| **Interruptor global** | Pausa o reanuda la extensión en todas las webs. El icono pasa a gris al pausar y la pestaña se recarga sola. |
| **Tarjeta de estado** | 🟢 *Cookies rechazadas* · 🟠 *Aviso ocultado* · 🟣 *Todo en orden* · ⚪ *En pausa / sitio desactivado / página no compatible*. |
| **Activo en este sitio** | Excluye solo el dominio actual. Útil si una web funciona mal con la extensión. |
| **Estadísticas** | Avisos resueltos, rechazados y ocultados. Se cuenta una vez por página. |
| **Esta página sigue bloqueada** | Reejecuta el pipeline en **modo agresivo** (umbral de detección más bajo) y lo recuerda para ese dominio. |
| **Elegir un elemento para ocultar** | Selector manual: pasa el ratón, haz clic en el elemento y se guarda una regla CSS para ese dominio. `Esc` cancela. |

### Ajustes

| Ajuste | Por defecto | Descripción |
|---|---|---|
| **Ocultar muros sin rechazo** | Activado | Si la web solo ofrece «aceptar o pagar», oculta el aviso sin aceptar nada. Desactívalo para que no se toque. |
| **Restablecer estadísticas** | — | Pone los contadores a cero. |
| **Borrar reglas por sitio** | — | Vacía sitios desactivados, modo agresivo, selectores manuales y la memoria por dominio. |

El idioma de la interfaz (español o inglés) sigue al del navegador. El badge **✓** de la barra indica que se actuó en esa pestaña.

## 🧠 Cómo funciona

```text
Página carga
   │
   ├─ Capa 0  CSS temprano ─────── neutraliza banners conocidos antes del primer pintado
   │
   ├─ ¿Hay un banner visible?  ── no ─► nada que hacer (el guardián sigue vigilando)
   │
   ├─ Capa 1  API del CMP ─────── OneTrust, Cookiebot, Didomi, Usercentrics, Osano, Klaro
   │
   ├─ Capa 2  Botones ─────────── «Rechazar» · o Configurar → desmarcar → Guardar
   │
   ├─ Capa 3  Heurística ──────── sin rechazo posible: ocultar el muro + desbloquear
   │
   └─ Guardián ────────────────── MutationObserver + rutas SPA
```

### Capa 0 · Prevención
En `document_start` inyecta una hoja de estilo con selectores de alta confianza. No usa `display:none`: aplica opacidad casi nula y `pointer-events:none`, de modo que el CMP **sigue pudiendo renderizar** y sus botones siguen siendo pulsables por la capa 2. No bloquea scripts de ningún CMP.

### Capa 1 · API del CMP
Un script en el mundo `MAIN` llama a la API pública del gestor: `OneTrust.RejectAll`, `Cookiebot.submitCustomConsent(false,false,false)`, `Didomi.setUserDisagreeToAll`, `UC_UI.denyAllConsents`, `Osano.cm.denyAll` y el gestor de `klaro`.

**Puerta de seguridad:** la API solo se llama si hay un banner visible *y* el CMP no indica que ya hay una decisión guardada (`needsDecision()`), para no revocar un consentimiento previo. No se fía del evento `cmpuishown` de TCF porque Didomi lo emite sin interfaz.

### Capa 2 · Botones
Puntúa cada botón con los diccionarios de rechazo, ajustes y guardado, y descarta los vetados. Si no hay rechazo directo:

- **Flujo de ajustes:** abre *Configurar*, desmarca todos los interruptores y pulsa *Guardar*.
- **Modo panel:** para segundas capas con filas «Rechazar / Aceptar» (Sourcepoint, Usercentrics…), rechaza cada fila y luego pulsa *Aplicar*.
- **Clic realista:** `pointerdown → mousedown → pointerup → mouseup → click`.
- **Iframes:** un iframe informa al documento principal por `postMessage` del método usado.

### Capa 3 · Heurística y desbloqueo
Un detector puntúa elementos por posición fija, `z-index`, texto de cookies, tamaño y botones, con **vetos** para no confundir un banner con una cabecera (`header/nav/footer`), un artículo, un login, un chat o un aviso de edad. Los muros «acepta o paga» se **ocultan** con un atributo `data-cz-hidden` y una regla CSS multipropiedad. **Nunca se borran** del DOM: muchas webs reinsertan el nodo y reescriben su `style` inline.

Después, el **desbloqueador** devuelve `overflow`, `position:fixed`+`top`, clases de bloqueo, `filter:blur`, `inert`, `aria-hidden`, `pointer-events` y fondos.

### Guardián
Un `MutationObserver` reacciona a nodos nuevos con *debounce* y un presupuesto por ventana de tiempo (40 ejecuciones cada 5 s, tope duro de 600) para no consumir CPU ni realimentarse (`takeRecords()` tras su propio trabajo). Las navegaciones SPA se detectan enganchando `history.pushState/replaceState` en el mundo `MAIN`.

### Mundos de ejecución

| Script | Mundo | Cuándo | Para qué |
|---|---|---|---|
| `early.js` | ISOLATED | `document_start` | CSS de prevención |
| `main-world.js` | MAIN | `document_start` | APIs de CMP, Shadow DOM cerrado, listeners bloqueantes, hook de `history` |
| `index.js` | ISOLATED | `document_idle` | Orquestador, detector, resolutores, guardián |

Los mundos se comunican por `window.postMessage` en el canal `cookiezero.v1`.

## 🧾 Compatibilidad con CMP

Se indica con honestidad el nivel de comprobación real.

| Nivel | CMP |
|---|---|
| ✅ **API verificada en webs reales** | Didomi (17 propósitos deshabilitados y cookie `euconsent-v2`), Cookiebot (`declined = true`) |
| 🧪 **API implementada, sin verificar en vivo** | OneTrust, Usercentrics, Osano, Klaro |
| 🧱 **Botones, con fixture y/o web real** | Sourcepoint (webs reales, dos capas), Iubenda, Quantcast, TrustArc, Complianz, Borlabs, Axeptio, Admiral, Civic, Commanders Act, CookieYes, CookieFirst, Cookie Script, Termly, Funding Choices, Sirdata, LiveRamp, Evidon, Moove, Cookie Information, ConsentManager |
| 🕳️ **Muros propios** | Heurística + desbloqueo |

## 🔐 Privacidad y permisos

- **Sin telemetría**, sin analítica y sin peticiones a servidores externos. Ajustes, estadísticas y memoria viven en `storage.local`.
- **Código abierto y auditable**, sin código remoto ni `eval`.

| Permiso | Para qué |
|---|---|
| `host_permissions: <all_urls>` | Actuar en cualquier web con un aviso de cookies. En Firefox lo concede el usuario en la bienvenida. |
| `storage` | Guardar ajustes, estadísticas y reglas por sitio. |
| `scripting` | Inyectar el selector manual de elementos cuando lo pides. |
| `tabs` | Leer la URL de la pestaña activa para mostrar el estado y recargarla al cambiar un interruptor. |

## 🧑‍💻 Desarrollo

Requisitos: **Node.js** (probado con la versión 22) y npm.

```bash
npm install
npm run build            # dist/chrome + dist/firefox + zip/xpi
npm run build:chrome     # solo Chrome
npm run build:firefox    # solo Firefox
npm run dev:chrome       # abre Chromium con la extensión cargada
npm run dev:firefox      # abre Firefox con web-ext
CZ_DEBUG=1 npm run build # activa los logs de depuración
```

Tecnologías: TypeScript, esbuild (bundles IIFE; constantes `__BROWSER__` y `__DEBUG__`), `webextension-polyfill`, Vitest, Playwright y Selenium.

Un único código fuente. `scripts/build.mjs` fusiona `manifest.base.json` con `manifest.chrome.json` (service worker) o `manifest.firefox.json` (`background.scripts`, `gecko.id`, `strict_min_version`, `data_collection_permissions`).

## 🧪 Pruebas

| Comando | Qué ejecuta |
|---|---|
| `npm test` | 53 tests unitarios (Vitest): puntuación, diccionarios, botones, desbloqueo, guardián y detector. |
| `npm run test:fixtures` | 62 páginas de prueba en Chromium: 34 banners de CMP e idiomas, muros, bloqueos de scroll, Shadow DOM, iframes, reaparición, SPA y **9 trampas** (login, chat, newsletter, carrito… que *no* deben ocultarse). |
| `npm run test:popup` | E2E del popup: estados, interruptores, recarga, contadores y capturas. |
| `npm run test:firefox` | Fixtures y webs reales en Firefox con geckodriver. |
| `npm run test:sites -- --list=sample30 --concurrency=2` | Muestra de webs reales (`--resume`, `--only`, `--fast`, `--reuse-base`). |
| `npm run lint:firefox` | `web-ext lint` (0 errores, 0 avisos). |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run test:site` | Compila y prueba la web de documentación (28 comprobaciones, escritorio y móvil). |

Las pruebas con webs reales miden: banner restante, clics posibles, ausencia de desenfoque e `inert`, scroll, y el **estado TCF** (`getTCData`) para verificar que **no hay consentimientos concedidos** (`acceptedByMistake`).

### Resultados (v0.2.0)

| Prueba | Resultado |
|---|---|
| Tests unitarios | 53 / 53 |
| Fixtures en Chromium | 62 / 62 |
| Fixtures en Firefox | 62 / 62 |
| E2E del popup | 8 / 8 |
| Webs reales en Firefox (4) | 4 / 4 |
| Muestra de 30 webs reales | 13 con banner, 13 navegables, 0 roturas |
| Cookies aceptadas por error | **0** |

> La muestra es pequeña a propósito. **No** sustituye a una batería amplia (ver [hoja de ruta](#-hoja-de-ruta)).

## ➕ Añadir reglas y CMP

| Quiero… | Dónde |
|---|---|
| Añadir palabras de rechazo, ajustes, guardado o prohibidas | `src/rules/dictionaries.ts` (texto sin acentos y en minúsculas). Añade un test en `tests/unit/`. |
| Neutralizar un banner conocido desde el primer pintado | `src/rules/selectors.ts` |
| Añadir un CMP con API | `src/content/resolvers/cmp-api.ts`, en `CMP_APIS`: `detect`, `reject` y, si existe, `needsDecision`. **Márcalo `verified: true` solo tras probarlo en una web real.** |
| Ocultar un elemento en un dominio concreto | Selector manual desde el popup |
| Reproducir un caso nuevo | Una fixture en `tests/fixtures/gen.mjs` y `node tests/fixtures/gen.mjs` |

## 🗂️ Estructura del proyecto

```text
src/
├─ background/        service worker / script de fondo: estado, icono, estadísticas
├─ content/
│  ├─ early.ts        capa 0: CSS temprano
│  ├─ main-world.ts   mundo MAIN: APIs de CMP, Shadow DOM cerrado, hook de history
│  ├─ index.ts        orquestador
│  ├─ detector/       puntuación y detección de banners
│  ├─ resolvers/      API de CMP y resolutor de botones
│  ├─ unlocker.ts     desbloqueo de la página
│  └─ guardian.ts     MutationObserver y rutas SPA
├─ popup/             popup y pantalla de bienvenida
├─ rules/             diccionarios y selectores
├─ shared/            ajustes, tipos y canal de mensajes
└─ icons/             logo e iconos (activo / pausa)
scripts/              build, iconos, informe
tests/                unitarios, e2e de Chromium y Firefox, fixtures
site/                 web de documentación (React + Vite → GitHub Pages)
docs/                 notas de release y capturas
.github/workflows/    despliegue de la web y release
```

## 🚀 Publicar una versión

1. Sube la versión en `package.json` y en `src/manifest.base.json`.
2. Escribe `docs/release-notes/vX.Y.Z.md`.
3. Haz commit y crea la etiqueta:

   ```bash
   git tag -a vX.Y.Z -m "CookieZero X.Y.Z"
   git push origin main vX.Y.Z
   ```

La Action **Release** comprueba que la etiqueta coincide con la versión, pasa `tsc`, los tests y `web-ext lint`, compila y publica la release con los ZIP de Chrome y Firefox, el `.xpi` y `SHA256SUMS.txt`.

La web de `site/` se despliega con la Action **Deploy site to GitHub Pages** (requiere *Settings → Pages → Source: GitHub Actions*).

## ⚠️ Limitaciones conocidas

- **Rechazo real: 3 de 13** webs con banner en la muestra. El resto eran muros sin opción de rechazo y se ocultaron.
- **Muros de pago:** si el servidor no envía el contenido, ocultar el aviso no lo recupera. CookieZero no intenta saltárselos.
- **APIs sin verificar:** OneTrust, Usercentrics, Osano y Klaro no se han comprobado contra webs reales.
- **Anti-bot:** algunas webs bloquean navegadores automatizados, por lo que no se pudieron medir.
- **Geografía:** las mediciones se hicieron desde España; otros países pueden ver otros avisos.
- **Firefox:** exige conceder el permiso de acceso a las webs, y el `.xpi` no está firmado.
- **Rendimiento:** no se ha medido el coste de CPU por página.
- **Móvil:** el manifiesto de Firefox incluye Android, pero no se ha probado.
- **CMP sin TCF:** `acceptedByMistake` se mide con el estado TCF; para los CMP sin TCF no hay una medida automática equivalente.

## 🗺️ Hoja de ruta

- [x] **0.1** Núcleo: cuatro capas, Shadow DOM, iframes, guardián, memoria por dominio, build dual.
- [x] **0.2** Interfaz: popup claro/oscuro, interruptores global y por sitio, estadísticas fiables, icono con estado, bienvenida.
- [ ] **0.3** Verificar en webs reales las APIs de OneTrust, Usercentrics, Osano y Klaro.
- [ ] **0.4** Medir y acotar el rendimiento (objetivo: menos de 50 ms en páginas sin banner).
- [ ] **0.5** Resolutores propios para los CMP que hoy dependen solo de botones o heurística.
- [ ] **0.6** Publicación en Chrome Web Store y firma en AMO, con textos, capturas y política de privacidad.
- [ ] **1.0** Informe por sitio: qué se rechazó y con qué método.
- [ ] **1.x** Batería amplia de webs reales y publicación de la tasa de rechazo real.

Más detalle en [`CHANGELOG.md`](CHANGELOG.md), [`PROGRESS.md`](PROGRESS.md) y la [web de documentación](https://d1se0.github.io/cookiezero/).

---

<div align="center">

**No aceptes. Rechaza.**

</div>
