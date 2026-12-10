# Changelog
## 0.2.0
- Interfaz nueva: popup con tema claro/oscuro, animaciones, interruptor global y por sitio, estados (rechazado / ocultado / vigilando / pausado), estadísticas animadas, ajustes (ocultar muros sin rechazo, reiniciar contadores, borrar reglas), ES/EN automático.
- Icono propio (escudo + galleta) con variante gris al pausar, insignia ✓ por pestaña.
- Bienvenida animada con solicitud de permiso (Firefox).
- Al activar/desactivar, la pestaña se recarga sola.
- Estadísticas fiables: se cuenta una vez por página (antes, por frame) y se guarda el método por dominio.
- Test e2e del popup (`npm run test:popup`, 8 comprobaciones + capturas).
## 0.1.0
- Build dual Chrome/Firefox (MV3), capas 0–3, unlocker, guardián, popup, memoria por dominio (selector manual).
- Verificado en vivo: Didomi y Cookiebot (API). Sourcepoint/Iubenda/Cookiebot por botón en webs reales.
- Tasa en muestra real (13 webs con banner): 6/12 → 8/13 → 13/13 tras: iframes de CMP, panel de preferencias, ocultar sin borrar, muros en iframe, vetos de estructura, puerta de seguridad de la API (`needsDecision`).
- Detalle por iteración en PROGRESS.md.
