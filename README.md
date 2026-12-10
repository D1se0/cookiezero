# CookieZero

![Popup](docs/screenshots/popup-rechazado.png) ![Muro oculto](docs/screenshots/popup-muro.png) ![Modo oscuro](docs/screenshots/popup-oscuro.png)


Extensión (Manifest V3) para **Chrome/Chromium y Firefox** que elimina avisos y muros de cookies **rechazando siempre; nunca acepta**. Todo en local, sin telemetría ni peticiones a terceros.

## Descargas
Los ZIP de Chrome y Firefox están en la sección *Releases* del repositorio. La web de documentación está en `site/` (React + Vite) y se publica con GitHub Pages.

## Instalación
```bash
npm install
npm run build            # dist/chrome, dist/firefox + cookiezero-chrome.zip, cookiezero-firefox.xpi
```
- **Chrome/Chromium:** `chrome://extensions` → modo desarrollador → *Cargar descomprimida* → `dist/chrome`. (`npm run dev:chrome` lo abre ya cargado.)
- **Firefox:** `about:debugging#/runtime/this-firefox` → *Cargar complemento temporal* → `dist/firefox/manifest.json`. **Importante:** en Firefox MV3 el permiso de acceso a todas las webs no se concede al instalar; al primer arranque se abre una pantalla de bienvenida que lo pide (o actívalo en *about:addons → CookieZero → Permisos*). Sin él la extensión no hace nada.
- **Instalación permanente en Firefox:** hay que firmarla en AMO (`npx web-ext sign --source-dir dist/firefox --api-key … --api-secret …`, cuenta de desarrollador gratuita). `strict_min_version` = 140 (`data_collection_permissions` y `world: "MAIN"` en content scripts).
- Mover la extensión a otro navegador no requiere cambios de código: un único fuente y dos manifests generados (`src/manifest.{base,chrome,firefox}.json`).

## Cómo funciona (capas, de menos a más destructiva)
0. **Prevención** (`content/early.ts`, `document_start`): CSS con selectores conocidos de alta confianza (opacidad casi nula, no `display:none`, para que el CMP siga pudiendo renderizar y pulsarse). No se bloquean scripts de CMP.
1. **API del CMP** (`resolvers/cmp-api.ts`, mundo MAIN): `OneTrust.RejectAll`, `Cookiebot.submitCustomConsent(false,false,false)`, `Didomi.setUserDisagreeToAll`, `UC_UI.denyAllConsents`, `Osano.cm.denyAll`, `klaro`. **Verificados en vivo:** Didomi (marca.com: `getUserStatus` pasa a 17 propósitos deshabilitados) y Cookiebot (berria.eus: `declined=true`). El resto se han implementado según su documentación pública pero **no se han comprobado contra una web real**. Solo se llama si hay un banner visible *y* el CMP no dice que no hay decisión pendiente (Didomi: `shouldConsentBeCollected()`), para no revocar un consentimiento previo.
2. **Botones** (`resolvers/buttons.ts`): diccionarios en 16 idiomas (`rules/dictionaries.ts`), lista de **prohibidas** (aceptar, pagar, suscribirse), flujo configurar → desmarcar → guardar/aplicar, modo "panel" para segundas capas, clic realista, Shadow DOM abierto/cerrado e iframes (el iframe avisa al documento principal).
3. **Heurística** (`detector/`): puntuación con vetos (`main`, `article` con texto real, header/nav/footer, login, newsletter, edad, chat…). El banner se **oculta** (atributo + regla CSS multi-propiedad), nunca se borra: algunas webs reinsertan el nodo y reescriben el `style` inline.
- **Unlocker** (`unlocker.ts`): scroll, clases de bloqueo, `position:fixed`+`top`, blur, `inert`/`aria-hidden`, `pointer-events`, backdrops. **Guardián** (`guardian.ts`): MutationObserver con debounce y presupuesto por ventana de tiempo; rutas SPA vía hook de `history` en el mundo MAIN.
- Si el contenido no llega al navegador (muro de suscripción del servidor), la extensión no lo intenta evitar.

## Comandos
```bash
npm test                      # 53 tests unitarios (Vitest)
npm run test:fixtures         # 62 fixtures en Chromium (servidor local en 2 puertos)
npm run test:sites -- --list=sample30 --concurrency=2 [--resume] [--fast] [--only=a,b] [--reuse-base=carpeta]
npm run test:firefox          # fixtures + webs reales en Firefox (necesita tools/geckodriver)
npm run lint:firefox          # web-ext lint
node scripts/report.mjs       # reports/index.html + reports/summary.json
node tests/fixtures/gen.mjs   # regenera las fixtures
```
Los datos pesados (perfiles, capturas, resultados) van a `/mnt/datos/cookiezero-work` (enlazados en `tools/`, `reports/data`, `reports/shots`). Con ~4 GB de RAM usa concurrencia 2.

## Añadir reglas
- Palabras de rechazo/prohibidas/ajustes/guardar: `src/rules/dictionaries.ts` (texto sin acentos, minúsculas). Añade siempre un test en `tests/unit/`.
- Selectores de banner conocidos: `src/rules/selectors.ts`.
- Nuevo CMP por API: añadir a `CMP_APIS` con `detect`, `reject` y, si existe, `needsDecision`. **Verifícalo en una web real antes de marcarlo `verified: true`.**
- Reglas manuales por dominio: botón *Esta página sigue bloqueada* del popup → selector manual.
- Añade una fixture en `tests/fixtures/gen.mjs` que reproduzca el patrón.

## Estado de las pruebas (honesto)
| | Resultado |
|---|---|
| Unitarios | 53/53 |
| Fixtures Chromium / Firefox | 62/62 / 62/62 |
| Webs reales Chromium (muestra de 30, Madrid) | 13/13 con banner resueltas, 0 roturas, `acceptedByMistake` 0; 2 anti-bot y 1 no medible quedan fuera |
| Webs reales Firefox | 4/4 (Spiegel, Bild, Berria, wp.pl) |

**No se cumplen todos los criterios del encargo original:** solo **3 de 13** se resolvieron por rechazo real (API/botón) frente al 60 % pedido; el resto son muros "acepta o paga" sin opción de rechazo o iframes cuyo rechazo no se detecta como método final, resueltos por ocultación. No se ha hecho la batería de 500+ URLs (se decidió una muestra pequeña), ni medido el consumo de CPU (<50 ms), ni probado el popup visualmente en ambos navegadores. `acceptedByMistake` se mide con el estado TCF (`__tcfapi`); para CMP sin TCF no hay medida automática equivalente.

## Limitaciones conocidas
- Muchos sitios (Spiegel, Le Monde, Corriere, wp.pl, Repubblica) tras rechazar muestran su propio muro de pago: se oculta, no se salta contenido servido por el servidor.
- 2 de 30 webs bloquean navegadores automatizados (anti-bot): no cuentan.
- Webs que reescriben su DOM en bucle pueden mostrar el banner brevemente antes de que el guardián actúe.
- El estado de método en el popup lo reportan los iframes por `postMessage` (cosmético, puede suplantarse desde la página).
- Los resultados dependen de la IP/geolocalización (medido desde España).
