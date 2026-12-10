# PROGRESS — CookieZero

## Entorno (2026-12-10)
Kali, user kali (no root), Node 22.21, Chromium 143, firefox-esr 140, xvfb OK, RAM 3.9GB (concurrencia inicial 3), 4 cores. geckodriver pendiente (./tools).

## TODO
- [x] F1 scaffold (git, deps)
- [x] F1 build dual + manifests + web-ext lint (0 errores, 0 avisos; gecko min 140)
- [x] F2 early/detector/unlocker/guardian (primera versión)
- [x] F3 resolutor de botones + diccionarios (primera versión, sin probar en vivo)
- [ ] F4 resolutores CMP (verificar en vivo)
- [ ] F5 popup + memoria por dominio
- [x] F6 unit (42 tests Vitest) + 61 fixtures (52 con banner + 9 trampas) — Chromium 61/61
- [ ] F7 listas 500+ URLs + runner + informe
- [ ] F8 Firefox
- [ ] F9 bucle de mejora

## Iteraciones
- Iter 0 (smoke): 3 fixtures en Chromium 143 headless con extensión: 3/3 OK. OneTrust vía API (consent=rejected), muro accept-or-pay eliminado sin aceptar, modal de login intacto.
  - Bug hallado: el polyfill lanza en el mundo MAIN -> `shared/channel.ts` sin dependencias. Veto de ratio de texto relajado para páginas cortas.

- Iter 1 (fixtures, Chromium): 58/61 -> 61/61. acceptedByMistake=0. Unit: 42/42 (mutación comprobada).
  - Patrón: Shadow DOM cerrado inaccesible desde ISOLATED -> resolutor en MAIN (`closed-shadow`).
  - Patrón: hook de history.pushState en ISOLATED no ve llamadas de la página -> hook en MAIN + mensaje `route`.
  - Patrón: el guardián se disparaba con sus propios cambios (agotaba reintentos) -> `takeRecords()` tras limpiar; debounce 250->100 ms.
  - Falso positivo: barra "política de privacidad" sin la palabra cookie -> penalización -6 sin palabra cookie/id conocido.
  - Caveat: las fixtures de CMP son simulaciones propias; no prueban que la API real tenga ese nombre.

## Infra
Trabajo pesado en /mnt/datos/cookiezero-work (sdb, 24 GB libres; raíz al 94%): `tools`, `reports/data`, `reports/shots` son enlaces ahí. Perfiles Playwright en .../profiles. Se creó con sudo (autorizado por el usuario).

## Pendiente de verificar en vivo (NO inventar nombres)
Los resolutores API de `cmp-api.ts` están marcados `verified:false`: OneTrust.RejectAll, Cookiebot.submitCustomConsent, Didomi.setUserDisagreeToAll, UC_UI.denyAllConsents, Osano.cm.denyAll, klaro manager. Faltan por investigar (solo DOM, sin API confirmada): Quantcast, Sourcepoint, TrustArc, Funding Choices, consentmanager, CookieYes, Complianz, Iubenda, Borlabs, Axeptio, Termly, Sirdata, Commanders Act, LiveRamp, Admiral, CookieFirst, CookieScript, Cookie Information, Moove, Civic, Evidon.
Faltan también: tests Vitest, 40+ fixtures, listas de 500 URLs, runner masivo, informe HTML, geckodriver, tests Firefox, rendimiento.
