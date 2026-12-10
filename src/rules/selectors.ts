// Selectores conocidos de alta confianza (Capa 0, ocultación preventiva) y contenedores de CMP.
// Inspirado en la idea de listas cosméticas tipo "EasyList Cookie" (CC BY-SA 3.0 / GPLv3); aquí escritos a mano, sin copiar listas.
export const KNOWN_BANNER_SELECTORS = [
  '#onetrust-consent-sdk', '#onetrust-banner-sdk', '.onetrust-pc-dark-filter',
  '#CybotCookiebotDialog', '#CybotCookiebotDialogBodyUnderlay',
  '#didomi-host', '#didomi-popup', '.didomi-popup-backdrop',
  '[id^="sp_message_container"]', '.qc-cmp2-container', '#qc-cmp2-container',
  '#usercentrics-root', '#uc-banner-modal',
  '#truste-consent-track', '#teconsent', '.truste_overlay', '.truste_box_overlay',
  '#cookie-law-info-bar', '#cmplz-cookiebanner-container', '.cmplz-cookiebanner',
  '#iubenda-cs-banner', '.iubenda-cs-overlay', '#cookiescript_injected', '#cookiefirst-root',
  '#borlabs-cookie', '.cky-consent-container', '.cky-overlay', '#cookieyes',
  '.klaro .cookie-modal', '.klaro .cookie-notice', '#axeptio_overlay', '.osano-cm-window', '#termly-code-snippet-support',
  '#sd-cmp', '#tc-privacy-wrapper', '#footer_tc_privacy', '#cookie-information-template-wrapper', '#coiOverlay',
  '#ccc', '#ccc-overlay', '#cookie-consent-banner', '#cookieNotice', '.cc-window', '#cookie_consent', '#gdpr-cookie-message',
  '.fc-consent-root', '.fc-dialog-overlay', '#consent_blackbar', '#cmpbox', '#cmpbox2', '.cmpboxBG', '#cmp-app-container',
  '.moove-gdpr-cookie-notice', '#moove_gdpr_cookie_info_bar', '.evidon-banner', '#_evidon_banner',
];
// Contenedores *dentro* de los cuales ya se sabe que hay un banner de cookies (para buscar botones).
export const KNOWN_CONTAINERS = KNOWN_BANNER_SELECTORS.filter((s) => !/overlay|filter|underlay|backdrop|BG/i.test(s));
