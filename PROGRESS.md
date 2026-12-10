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
- [ ] F6 unit + 40 fixtures
- [ ] F7 listas 500+ URLs + runner + informe
- [ ] F8 Firefox
- [ ] F9 bucle de mejora

## Iteraciones
- Iter 0 (smoke): 3 fixtures en Chromium 143 headless con extensión: 3/3 OK. OneTrust vía API (consent=rejected), muro accept-or-pay eliminado sin aceptar, modal de login intacto.
  - Bug hallado: el polyfill lanza en el mundo MAIN -> `shared/channel.ts` sin dependencias. Veto de ratio de texto relajado para páginas cortas.

## Pendiente de verificar en vivo (NO inventar nombres)
Los resolutores API de `cmp-api.ts` están marcados `verified:false`: OneTrust.RejectAll, Cookiebot.submitCustomConsent, Didomi.setUserDisagreeToAll, UC_UI.denyAllConsents, Osano.cm.denyAll, klaro manager. Faltan por investigar (solo DOM, sin API confirmada): Quantcast, Sourcepoint, TrustArc, Funding Choices, consentmanager, CookieYes, Complianz, Iubenda, Borlabs, Axeptio, Termly, Sirdata, Commanders Act, LiveRamp, Admiral, CookieFirst, CookieScript, Cookie Information, Moove, Civic, Evidon.
Faltan también: tests Vitest, 40+ fixtures, listas de 500 URLs, runner masivo, informe HTML, geckodriver, tests Firefox, rendimiento.
