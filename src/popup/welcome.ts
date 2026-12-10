import { ext } from '../shared/api';
document.getElementById('grant')!.onclick = async () => {
  const ok = await ext.permissions.request({ origins: ['<all_urls>'] });
  document.getElementById('msg')!.textContent = ok ? 'Listo. Ya puedes cerrar esta pestaña.' : 'Permiso no concedido.';
};
