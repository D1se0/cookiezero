// Diccionarios multilingües. Textos en minúsculas, sin acentos (ver norm()).
export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();

// Frases de RECHAZO (se pulsan). Coincidencia exacta de texto normalizado o "empieza por".
export const REJECT = [
  // ES CA EU GL
  'rechazar', 'rechazar todo', 'rechazar todas', 'rechazar todas las cookies', 'solo necesarias', 'solo las necesarias', 'solo cookies necesarias',
  'solo cookies esenciales', 'continuar sin aceptar', 'denegar', 'no acepto', 'no, gracias', 'rebutjar', 'rebutjar totes', 'nomes necessaries', 'continuar sense acceptar',
  'baztertu', 'guztiak baztertu', 'errefusatu', 'rexeitar', 'rexeitar todo', 'so necesarias', 'continuar sen aceptar',
  // EN
  'reject', 'reject all', 'reject all cookies', 'reject non-essential', 'decline', 'decline all', 'deny', 'deny all', 'refuse', 'refuse all',
  'only necessary', 'necessary only', 'only essential', 'essential only', 'only necessary cookies', 'use necessary cookies only',
  'continue without accepting', 'no thanks', 'i do not accept', 'disagree', 'opt out', 'reject optional', 'allow necessary only', 'necessary cookies only',
  // FR
  'tout refuser', 'refuser', 'refuser tout', 'continuer sans accepter', 'uniquement les cookies necessaires', 'seulement les necessaires', 'je refuse',
  // DE
  'alle ablehnen', 'ablehnen', 'nur notwendige', 'nur notwendige cookies', 'nur erforderliche', 'nur essenzielle', 'nur essentielle', 'ohne zustimmung fortfahren', 'weiter ohne zustimmung', 'nicht zustimmen',
  // IT
  'rifiuta', 'rifiuta tutto', 'rifiuta tutti', 'rifiuta tutti i cookie', 'solo necessari', 'solo i necessari', 'continua senza accettare', 'rifiuto',
  // PT
  'rejeitar', 'rejeitar tudo', 'rejeitar todos', 'recusar', 'recusar tudo', 'apenas necessarios', 'somente necessarios', 'continuar sem aceitar', 'nao aceitar',
  // NL
  'weigeren', 'alles weigeren', 'alle weigeren', 'afwijzen', 'alles afwijzen', 'alleen noodzakelijke', 'alleen noodzakelijke cookies', 'doorgaan zonder te accepteren',
  // PL
  'odrzuc', 'odrzuc wszystko', 'odrzuc wszystkie', 'tylko niezbedne', 'nie zgadzam sie', 'kontynuuj bez zgody',
  // SV DA NO FI CS
  'avvisa', 'avvisa alla', 'endast nodvandiga', 'fortsatt utan att godkanna', 'afvis', 'afvis alle', 'kun nodvendige', 'fortsaet uden at acceptere',
  'avvis', 'avvis alle', 'bare nodvendige', 'kun nodvendige', 'fortsett uten a godta', 'hylkaa', 'hylkaa kaikki', 'vain valttamattomat', 'jatka hyvaksymatta',
  'odmitnout', 'odmitnout vse', 'odmitnout vsechny', 'pouze nezbytne', 'pokracovat bez souhlasu',
];

// Raíces de verbos de rechazo (prefijo, ya normalizadas): cubre "odrzucam i chce...", "rechazar y configurar", etc.
export const REJECT_STEMS = ['rechaz', 'reject', 'refus', 'ablehn', 'rifiut', 'rejeit', 'recus', 'weiger', 'afwijz', 'odrzuc', 'avvis', 'afvis', 'hylka', 'odmit', 'baztert', 'rebutj', 'rexeit', 'denegar', 'decline', 'deny'];
// "Rechazar todo" frente al "reject" suelto de una fila/propósito.
export const ALL_WORD = /(^|\s)(all|alle|alles|alla|tout|toute|toutes|todo|todas|todos|tutto|tutti|tutte|tudo|wszystk\w*|kaikki|vse|vsechn\w*|totes|guztiak|non-essential|optional)(\s|$)/;
export const ROW_REJECT = ['reject', 'rechazar', 'ablehnen', 'refuser', 'rifiuta', 'rejeitar', 'weigeren', 'odrzuc', 'avvisa', 'afvis', 'avvis', 'hylkaa', 'odmitnout', 'rebutjar', 'rexeitar', 'baztertu', 'decline', 'deny', 'off', 'no'];
// Si la etiqueta mezcla rechazo con pago/suscripción, NO se pulsa.
export const PAY_WORDS = /(suscri|subscri|abonn|abonament|abbon|\babo\b|pagar|\bpay\b|pagamento|zahlen|bezahl|betalen|premium|comprar|precio|price|€|\$)/;

// Frases PROHIBIDAS: nunca pulsar (aceptar, pagar, suscribirse...).
export const FORBIDDEN = [
  'aceptar', 'acepto', 'aceptar todo', 'aceptar todas', 'accept', 'accept all', 'allow all', 'allow', 'agree', 'i agree', 'ok', 'got it', 'consent', 'yes',
  'permitir todo', 'permitir', 'aceptar y cerrar', 'de acuerdo', 'entendido', 'vale', 'acceptar', 'accepta', 'onartu', 'aceptar e pechar',
  'accepter', "j'accepte", 'tout accepter', 'akzeptieren', 'alle akzeptieren', 'zustimmen', 'einverstanden', 'accetta', 'accetto', 'accetta tutto',
  'aceitar', 'aceitar tudo', 'concordo', 'accepteren', 'alles accepteren', 'akkoord', 'zgadzam sie', 'akceptuje', 'akceptuj wszystko',
  'godkann', 'godkann alla', 'acceptera', 'accepter alle', 'godta', 'godta alle', 'hyvaksy', 'hyvaksy kaikki', 'prijmout', 'prijmout vse', 'souhlasim',
  'suscribirse', 'suscribete', 'subscribe', 'pagar', 'pay', 'abonnieren', 'pur-abo', 'pur abo', 'jetzt abonnieren', "s'abonner", 'abbonati', 'subscrever',
  'sign in', 'log in', 'iniciar sesion', 'anmelden', 'registrarse', 'comprar',
];

// "Configurar / personalizar" (primer paso del flujo de dos pasos).
export const SETTINGS = [
  'configurar', 'configuracion', 'personalizar', 'ajustes', 'gestionar', 'gestionar preferencias', 'mas opciones', 'configurar cookies', 'preferencias',
  'configurar preferencias', 'configurar las cookies', 'configurar y rechazar', 'gestionar cookies', 'mas informacion', 'configurar y aceptar', 'opcions', 'configuracio', 'personalitzar', 'gestionar opcions',
  'konfiguratu', 'pertsonalizatu', 'configurar opcions',
  'settings', 'customize', 'customise', 'manage', 'manage preferences', 'manage cookies', 'cookie settings', 'more options', 'preferences', 'manage options', 'options', 'learn more', 'manage settings', 'cookie preferences',
  'parametrer', 'personnaliser', 'gerer', 'parametres', 'parametres des cookies', "plus d'options", 'gerer mes choix', 'gerer les preferences',
  'einstellungen', 'anpassen', 'verwalten', 'mehr optionen', 'cookie-einstellungen', 'einstellungen verwalten', 'weitere optionen', 'optionen',
  'impostazioni', 'personalizza', 'gestisci', 'piu opzioni', 'gestisci preferenze', 'definicoes', 'personalizar cookies', 'gerir', 'gerir preferencias', 'mais opcoes',
  'instellingen', 'aanpassen', 'beheren', 'voorkeuren', 'meer opties', 'ustawienia', 'dostosuj', 'zarzadzaj', 'wiecej opcji',
  'installningar', 'anpassa', 'hantera', 'indstillinger', 'tilpas', 'administrer', 'innstillinger', 'tilpass', 'asetukset', 'muokkaa', 'hallitse', 'nastaveni', 'upravit', 'spravovat', 'prizpusobit',
];

// "Guardar / confirmar selección" (segundo paso). Debe usarse tras desmarcar todo.
export const SAVE = [
  'apply settings', 'apply', 'apply choices', 'einstellungen anwenden', 'anwenden', 'appliquer', 'appliquer les choix', 'aplicar', 'aplicar configuracion', 'aplicar ajustes', 'applica', 'applica impostazioni', 'toepassen', 'instellingen toepassen', 'zastosuj', 'tillampa', 'anvend', 'ta i bruk', 'kayta asetukset', 'pouzit nastaveni',
  'guardar', 'guardar y salir', 'guardar preferencias', 'guardar configuracion', 'guardar ajustes', 'confirmar seleccion', 'confirmar mis opciones', 'confirmar', 'confirmar preferencias', 'guardar y cerrar', 'guardar selecciones',
  'desar', 'desar i sortir', 'confirmar la seleccio', 'gorde', 'gardar', 'gardar e saír',
  'save', 'save & exit', 'save and exit', 'save settings', 'save preferences', 'confirm my choices', 'confirm choices', 'confirm selection', 'save choices', 'save & close', 'save and close', 'save my choices', 'confirm',
  'enregistrer', 'enregistrer mes choix', 'valider', 'valider mes choix', 'enregistrer et quitter', 'confirmer mes choix', 'confirmer',
  'speichern', 'auswahl speichern', 'auswahl bestatigen', 'einstellungen speichern', 'speichern und schliessen', 'speichern & schliessen', 'auswahl bestaetigen',
  'salva', 'salva e chiudi', 'salva preferenze', 'conferma', 'conferma selezione', 'conferma le mie scelte', 'guardar e sair', 'guardar preferencias', 'confirmar escolhas', 'guardar definicoes',
  'opslaan', 'voorkeuren opslaan', 'bevestig keuze', 'selectie bevestigen', 'opslaan en sluiten', 'zapisz', 'zapisz ustawienia', 'zapisz i zamknij', 'potwierdz wybor',
  'spara', 'spara och stang', 'spara installningar', 'gem', 'gem indstillinger', 'gem og luk', 'lagre', 'lagre innstillinger', 'tallenna', 'tallenna asetukset', 'vahvista valinta', 'ulozit', 'ulozit nastaveni', 'potvrdit vyber',
];

// Palabras de texto de banner de cookies (detección).
export const COOKIE_WORDS = [
  'cookie', 'cookies', 'galleta', 'galletas', 'consentimiento', 'consent', 'privacidad', 'privacy', 'rgpd', 'gdpr', 'socios', 'partners', 'proveedores', 'vendors',
  'tratamiento de datos', 'interes legitimo', 'legitimate interest', 'datenschutz', 'einwilligung', 'zustimmung', 'vie privee', 'confidentialite', 'temoins', 'donnees personnelles',
  'privacidade', 'privacy policy', 'politica de privacidad', 'privacybeleid', 'toestemming', 'prywatnosc', 'zgoda', 'integritet', 'samtycke', 'privatliv', 'samtykke', 'evaste', 'suostumus',
  'soukromi', 'souhlas', 'zgody', 'zgode', 'profilazione', 'profilacja', 'consentless', 'abonament', 'reklam', 'informativa', 'consenso', 'galetes', 'kontsentimendua', 'cookieak', 'tracking', 'rastreo', 'tecnologias similares', 'similar technologies', 'publicidad personalizada', 'personalised ads', 'personalized ads',
];

// Texto que indica que NO es un banner de cookies (login, edad, newsletter...).
export const NOT_COOKIE_HINTS = [
  'iniciar sesion', 'sign in', 'log in', 'login', 'password', 'contrasena', 'newsletter', 'boletin', 'suscribete a', 'verificar edad', 'age verification',
  'mayor de edad', 'are you over', 'carrito', 'shopping cart', 'captcha', 'chat con', 'live chat', 'soporte', 'checkout',
];

export const ID_CLASS_HINT = /(cookie|consent|gdpr|cmp|privacy|onetrust|didomi|cookiebot|sp_message|qc-cmp|usercentrics|truste|cc-window|cc_banner|cky|borlabs|klaro|axeptio|osano|iubenda|termly|sirdata|tc[-_]?privacy|cookiefirst|cookiescript|cookieinfo|moove|civic)/i;
export const REJECT_ATTR_HINT = /(reject|decline|deny|refuse|necessary|essential|disagree|optout|opt-out|rechaz|ablehn)/i;
// Tokens completos (no subcadenas): "cursor-not-allowed" NO es "allow". Se separa camelCase antes de comparar.
const ACCEPT_TOKEN = /(?:^|[^a-z])(accept|agree|allow|acepta|aceptar|akzeptieren|akzeptiere|zustimmen|accepter|accetta)(?![a-z])/;
export const ACCEPT_ATTR_HINT = { test: (s: string) => ACCEPT_TOKEN.test(s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/(?:not|dis)[-_ ]?allow(?:ed)?/g, '')) };
