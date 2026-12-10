import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useSeen, useCount, reduced } from './hooks.js';
import { VERSION, REPO, STATS, LAYERS, STEPS, OPTIONS, CMPS, ROADMAP, LIMITS, FAQ, FAKE_BANNERS, CMP_TICKER } from './data.js';

const Logo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#34d399" /><stop offset="1" stopColor="#0ea5e9" /></linearGradient><mask id="lm"><rect width="128" height="128" fill="#fff" /><circle cx="90" cy="44" r="11" fill="#000" /></mask></defs>
    <path d="M64 6 L114 25 V60 C114 91 93 114 64 124 C35 114 14 91 14 60 V25 Z" fill="url(#lg)" /><g mask="url(#lm)"><circle cx="63" cy="68" r="31" fill="#fff" /></g>
    <circle cx="52" cy="62" r="4.6" fill="#0ea5e9" /><circle cx="72" cy="80" r="4.6" fill="#0ea5e9" /><circle cx="56" cy="82" r="3.6" fill="#0ea5e9" /><circle cx="74" cy="60" r="3.2" fill="#0ea5e9" /></svg>
);

/* ---------- Sello global: cada clic en la página estampa "NO" ---------- */
function useStamps() {
  const [stamps, set] = useState([]);
  useEffect(() => {
    if (reduced()) return;
    const on = (e) => {
      if (e.target.closest('input,select,textarea,summary,.nostamp')) return;
      const id = Math.random(); const words = ['NO', 'RECHAZADO', 'DENEGADO', 'NEGATIVO'];
      set((s) => [...s.slice(-5), { id, x: e.clientX, y: e.clientY, w: words[(Math.random() * 4) | 0], r: (Math.random() * 24 - 12) | 0 }]);
      setTimeout(() => set((s) => s.filter((x) => x.id !== id)), 1500);
    };
    addEventListener('click', on); return () => removeEventListener('click', on);
  }, []);
  return stamps;
}

/* ---------- Hero: avisos que flotan y se desintegran ---------- */
// En escritorio los avisos viven en la mitad derecha; en móvil, en la franja inferior: así nunca tapan el titular ni el párrafo.
const place = () => (innerWidth < 900 ? { x: 2 + Math.random() * 45, y: 79 + Math.random() * 12 } : { x: 60 + Math.random() * 24, y: 10 + Math.random() * 72 });
function Banners() {
  const mk = (i) => ({ id: Math.random(), t: FAKE_BANNERS[i % FAKE_BANNERS.length], ...place(), d: 9 + Math.random() * 9, delay: -Math.random() * 9, rot: Math.random() * 10 - 5, dead: false });
  const [list, set] = useState(() => Array.from({ length: innerWidth < 900 ? 4 : 9 }, (_, i) => mk(i)));
  const [killed, setKilled] = useState(0);
  const kill = (id) => { set((l) => l.map((b) => (b.id === id ? { ...b, dead: true } : b))); setKilled((k) => k + 1); setTimeout(() => set((l) => l.filter((b) => b.id !== id).concat(mk((Math.random() * 99) | 0))), 1600); };
  return (<div className="banners" aria-label="Avisos de cookies flotando. Haz clic para rechazarlos">
    {list.map((b) => (<button key={b.id} className={'fb' + (b.dead ? ' dead' : '')} style={{ left: b.x + '%', top: b.y + '%', '--d': b.d + 's', '--dl': b.delay + 's', '--r': b.rot + 'deg' }} onClick={() => kill(b.id)} tabIndex={-1}>
      <span className="fb-t">{b.t}</span>{b.dead && <><i className="stamp-in">RECHAZADO</i>{Array.from({ length: 14 }, (_, i) => <i key={i} className="crumb" style={{ '--a': i * 25.7 + 'deg', '--s': 30 + (i % 4) * 16 + 'px' }} />)}</>}</button>))}
    <div className="kcount nostamp"><b>{killed}</b><span>avisos rechazados por ti</span></div></div>);
}

function Hero() {
  return (<header className="hero">
    <Banners />
    <nav className="nav nostamp"><a className="brand" href="#top"><Logo size={30} /><b>CookieZero</b></a><div className="links"><a href="#capas">Capas</a><a href="#demo">Demo</a><a href="#guia">Guía</a><a href="#opciones">Opciones</a><a href="#roadmap">Roadmap</a></div></nav>
    <div className="hero-in">
      <p className="folio">EXPEDIENTE Nº {VERSION.replace(/\./g, '')} · VERSIÓN {VERSION} · GRATIS Y SIN LÍMITES</p>
      <h1 className="mega"><span className="w w1">Di</span><span className="w w2">NO</span><span className="w w3">sin<br />leer.</span></h1>
      <p className="lead">CookieZero es la extensión que <em>rechaza</em> los avisos de cookies por ti. Nunca acepta. Si la web no deja rechazar, oculta el muro y te devuelve la página. En Chrome y Firefox, 100 % en tu navegador.</p>
      <div className="cta nostamp"><a className="btn solid" href="#guia">Instalar ahora</a><a className="btn" href={REPO + '/releases/latest'}>Descargar ZIP</a><a className="btn" href="#demo">Verla trabajar ↓</a></div>
      <p className="hint">Prueba: haz clic en los avisos que flotan. O en cualquier parte.</p>
    </div></header>);
}

function Ticker() {
  const row = [...CMP_TICKER, ...CMP_TICKER];
  return (<div className="ticker" aria-hidden="true"><div className="tk">{row.map((c, i) => <span key={i}>{c} <i>✕</i></span>)}</div><div className="tk rev">{row.slice().reverse().map((c, i) => <span key={i}>{c} <i>✕</i></span>)}</div></div>);
}

function Section({ id, num, title, kicker, children }) {
  const [ref, seen] = useSeen(0.08);
  return (<section id={id} ref={ref} className={'sec' + (seen ? ' seen' : '')}><div className="wrap"><div className="sec-h"><span className="num">{num}</span><div><p className="kick">{kicker}</p><h2>{title}</h2></div></div>{children}</div></section>);
}

function Stat({ s }) { const [ref, seen] = useSeen(0.4); const v = useCount(s.n, seen); return (<div ref={ref} className="stat"><b>{v}</b><span>{s.label}</span><small>{s.sub}</small></div>); }

function Intro() {
  return (<Section id="que" num="01" kicker="Qué es" title="Un portero que solo sabe decir que no">
    <div className="two"><div className="prose">
      <p>Cada web te pide permiso con un aviso distinto, escrito para que pulses <strong>Aceptar</strong>. CookieZero lee ese aviso como lo haría una persona atenta, busca la opción de rechazar y la pulsa. Todo ocurre mientras la página carga.</p>
      <p>Tiene una regla que no se puede romper: <strong>jamás acepta</strong>. Las palabras de aceptar, pagar y suscribirse están en una lista prohibida que anula cualquier botón, aunque parezca el correcto.</p>
      <p>Cuando la web no ofrece rechazar (el clásico "acepta o paga"), no te deja atrapado: oculta el muro, devuelve el scroll, quita el desenfoque y sigue vigilando por si vuelve.</p></div>
      <ol className="order"><li><b>1</b><div><h4>Rechazar por la API</h4><p>La vía oficial del gestor de consentimiento.</p></div></li><li><b>2</b><div><h4>Pulsar «Rechazar»</h4><p>O desmarcar todo en Configurar y guardar.</p></div></li><li><b>3</b><div><h4>Ocultar el muro</h4><p>Solo si no queda otra. Sin aceptar nada.</p></div></li></ol></div>
    <div className="stats">{STATS.map((s) => <Stat key={s.label} s={s} />)}</div></Section>);
}

function Layers() {
  const [i, setI] = useState(0); const L = LAYERS[i];
  return (<Section id="capas" num="02" kicker="Cómo funciona" title="Cinco capas, de la más suave a la más drástica">
    <p className="intro">Cada capa se prueba solo si la anterior no resolvió. La profundidad indica cuándo suele actuar desde que carga la página.</p>
    <div className="layers nostamp"><div className="rail" role="tablist">{LAYERS.map((l, k) => (<button key={l.id} role="tab" aria-selected={k === i} className={'lr' + (k === i ? ' on' : '')} onClick={() => setI(k)}><span className="ic">{l.icon}</span><span><b>{l.name}</b><small>{l.depth}</small></span></button>))}<i className="plunger" style={{ '--k': i }} /></div>
      <article key={L.id} className="lcard"><p className="kick">Capa {L.id} · {L.tag}</p><h3>{L.name}</h3><p className="short">{L.short}</p><p>{L.body}</p><ul>{L.pts.map((p) => <li key={p}>{p}</li>)}</ul></article></div></Section>);
}

/* ---------- Diagrama de decisión ---------- */
function Flow() {
  const [ref, seen] = useSeen(0.25);
  const N = (x, y, w, t, c) => (<g className="node" style={{ '--c': c }}><rect x={x} y={y} width={w} height="46" rx="10" /><text x={x + w / 2} y={y + 28} textAnchor="middle">{t}</text></g>);
  return (<Section id="flujo" num="03" kicker="Lógica" title="Qué decide CookieZero, paso a paso">
    <div ref={ref} className={'flow nostamp' + (seen ? ' go' : '')}><svg viewBox="0 0 940 330" role="img" aria-label="Diagrama de decisión del pipeline">
      <path className="ln" d="M120 60 H190 M370 60 H440 M620 60 H690" /><path className="ln" d="M280 106 V177 M530 106 V177 M785 106 V177" /><path className="ln" d="M880 60 H915 V285 H880" />
      {N(20, 37, 100, 'Carga web', '#1b1a17')}{N(190, 37, 180, '¿Banner visible?', '#1b1a17')}{N(440, 37, 180, '¿El CMP tiene API?', '#1b1a17')}{N(690, 37, 190, '¿Botón rechazar?', '#1b1a17')}
      {N(195, 177, 170, 'Nada que hacer', '#6366f1')}{N(445, 177, 170, 'API: rechazar', '#10b981')}{N(695, 177, 180, 'Clic en rechazar', '#10b981')}
      {N(560, 262, 320, 'Sin rechazo: ocultar y desbloquear', '#f59e0b')}
      <text className="lab" x="397" y="50">sí</text><text className="lab" x="647" y="50">no</text><text className="lab" x="292" y="148">no</text><text className="lab" x="542" y="148">sí</text><text className="lab" x="797" y="148">sí</text><text className="lab" x="924" y="180">no</text>
      <circle className="pulse" r="6" /></svg>
      <p className="cap">Ante cualquier duda, la respuesta es no. La consulta a la API solo ocurre con un banner visible y sin decisión previa guardada.</p></div></Section>);
}

/* ---------- Demo interactiva ---------- */
function Demo() {
  const [on, setOn] = useState(true); const [sc, setSc] = useState('api'); const [log, setLog] = useState([]); const [state, setState] = useState('idle'); const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const reset = (s = sc) => { clear(); setLog([]); setState('idle'); setSc(s); };
  useEffect(() => () => clear(), []);
  const run = () => {
    clear(); setLog([]); setState('running');
    if (!on) { timers.current.push(setTimeout(() => { setLog([['OFF', 'CookieZero está en pausa: la página queda como la web la diseñó', 0]]); setState('blocked'); }, 400)); return; }
    let t = 0; STEPS[sc].forEach((st, k) => { t += st[2]; timers.current.push(setTimeout(() => { setLog((l) => [...l, st]); if (k === STEPS[sc].length - 1) setState(sc === 'wall' ? 'hidden' : 'rejected'); }, t)); });
  };
  const free = state === 'rejected' || state === 'hidden';
  const labels = { api: 'Banner con API', button: 'Banner con botón', wall: 'Muro «acepta o paga»' };
  return (<Section id="demo" num="04" kicker="Pruébalo" title="Una web con aviso. Tú decides si la extensión está encendida">
    <div className="demo nostamp">
      <div className="d-ctl"><div className="seg">{Object.keys(labels).map((k) => <button key={k} className={sc === k ? 'on' : ''} onClick={() => reset(k)}>{labels[k]}</button>)}</div>
        <label className="sw"><input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); reset(); }} aria-label="CookieZero activo" /><i /><span>{on ? 'CookieZero activo' : 'CookieZero en pausa'}</span></label>
        <button className="btn solid" onClick={run} disabled={state === 'running'}>{state === 'idle' ? 'Cargar la web ▶' : 'Volver a cargar ↻'}</button></div>
      <div className="d-grid">
        <div className={'mock ' + state}><div className="mbar"><i /><i /><i /><span>diario-ejemplo.es/noticia</span></div>
          <div className="mpage"><h4>El pleno aprueba por fin el presupuesto</h4><p className="mm">Redacción · 4 min de lectura</p>{[0, 1, 2, 3, 4].map((k) => <p key={k} className="ln-t" style={{ width: 96 - k * 7 + '%' }} />)}<div className="img" />{[0, 1, 2].map((k) => <p key={k} className="ln-t" style={{ width: 90 - k * 11 + '%' }} />)}</div>
          {state !== 'idle' && !free && <div className={'mban ' + (sc === 'wall' ? 'wall' : '')}><b>{sc === 'wall' ? 'Lee con anuncios o suscríbete' : 'Valoramos tu privacidad'}</b><p>{sc === 'wall' ? 'Para seguir, acepta el seguimiento publicitario o paga 4,99 €/mes.' : 'Nosotros y 847 socios usamos cookies para personalizar anuncios.'}</p><div><span className="bt acc">{sc === 'wall' ? 'Aceptar y continuar' : 'Aceptar todo'}</span>{sc !== 'wall' && <span className="bt rej">{sc === 'api' ? 'Gestionar' : 'Rechazar todo'}</span>}{sc === 'wall' && <span className="bt sub">Suscribirse</span>}</div></div>}
          {free && <div className="mstamp">{state === 'rejected' ? 'RECHAZADO' : 'OCULTADO'}</div>}
          {state === 'blocked' && <div className="mlock">Scroll bloqueado · página desenfocada</div>}
        </div>
        <div className="term" aria-live="polite"><div className="tbar">pipeline.log</div>
          {log.length === 0 && <p className="dim">{state === 'idle' ? '> pulsa «Cargar la web» para ver el pipeline' : '> iniciando…'}</p>}
          {log.map((l, k) => (<p key={k} className="row"><span className={'tag t-' + l[0]}>{l[0]}</span>{l[1]}</p>))}
          {state === 'rejected' && <p className="res ok">✔ Cookies rechazadas. Página navegable.</p>}{state === 'hidden' && <p className="res warn">✔ Sin opción de rechazo: aviso oculto, nada aceptado.</p>}{state === 'blocked' && <p className="res bad">✖ Sin protección: tendrías que decidir tú.</p>}</div></div>
    </div></Section>);
}

/* ---------- Popup anotado ---------- */
const HOT = [
  { t: 'Interruptor global', d: 'Pausa todo. El icono se pone gris y la pestaña se recarga sola.' },
  { t: 'Tarjeta de estado', d: 'Verde: rechazadas. Ámbar: oculto. Violeta: sin aviso. Gris: en pausa.' },
  { t: 'Por sitio', d: 'Excluye solo este dominio si algo funciona mal.' },
  { t: 'Estadísticas', d: 'Avisos resueltos, rechazados y ocultados. Se cuenta una vez por página.' },
  { t: 'Sigue bloqueada', d: 'Reintenta en modo agresivo y lo recuerda para ese dominio.' },
  { t: 'Selector manual', d: 'Haces clic en el elemento molesto y se oculta para siempre en ese dominio.' },
];
function PopupGuide() {
  const [h, setH] = useState(0);
  const Pin = ({ k }) => <button className={'hot' + (h === k ? ' on' : '')} onMouseEnter={() => setH(k)} onFocus={() => setH(k)} onClick={() => setH(k)} aria-label={HOT[k].t}>{k + 1}</button>;
  return (<div className="pg nostamp"><div className="phone"><div className="pp">
    <div className="p-h"><span className="p-logo"><Logo size={26} /></span><div><b>CookieZero</b><small>Cookies, sin pensar</small></div><i className="p-sw"><Pin k={0} /></i></div>
    <div className="p-card"><i className="p-ok">✓</i><div><b>Cookies rechazadas</b><small>OneTrust · rechazadas con la API</small></div><Pin k={1} /></div>
    <div className="p-site"><span><i className="dot" />midiario.es</span><i className="p-sw sm" /><Pin k={2} /></div>
    <div className="p-stats"><div><b>128</b><small>Resueltos</small></div><div><b>91</b><small>Rechazados</small></div><div><b>37</b><small>Ocultados</small></div><Pin k={3} /></div>
    <div className="p-b g">Esta página sigue bloqueada<Pin k={4} /></div><div className="p-b">Elegir un elemento para ocultar<Pin k={5} /></div></div></div>
    <ul className="plist">{HOT.map((p, k) => (<li key={k} className={h === k ? 'on' : ''} onMouseEnter={() => setH(k)}><b>{k + 1}</b><div><h4>{p.t}</h4><p>{p.d}</p></div></li>))}</ul></div>);
}

function Guide() {
  const [br, setBr] = useState('chrome');
  const steps = { chrome: [['Descarga el código', 'Clona el repositorio y ejecuta npm install y npm run build. Se crea la carpeta dist/chrome.'], ['Abre las extensiones', 'Escribe chrome://extensions en la barra de direcciones.'], ['Modo desarrollador', 'Actívalo con el interruptor de arriba a la derecha.'], ['Cargar descomprimida', 'Elige la carpeta dist/chrome. Fija el icono con el puzle de la barra.']],
    firefox: [['Descarga el código', 'Ejecuta npm install y npm run build. Se crea dist/firefox y el archivo cookiezero-firefox.xpi.'], ['Abre depuración', 'Escribe about:debugging#/runtime/this-firefox en la barra.'], ['Complemento temporal', 'Pulsa «Cargar complemento temporal» y elige dist/firefox/manifest.json.'], ['Concede el permiso', 'Se abre la bienvenida. Pulsa «Conceder permiso»: en Firefox MV3 es imprescindible. Para instalarlo de forma permanente hay que firmarlo en AMO.']] };
  return (<Section id="guia" num="05" kicker="Cómo se usa" title="Instalar en dos minutos y olvidarte">
    <div className="tabs nostamp"><button className={br === 'chrome' ? 'on' : ''} onClick={() => setBr('chrome')}>Chrome / Chromium</button><button className={br === 'firefox' ? 'on' : ''} onClick={() => setBr('firefox')}>Firefox</button></div>
    <ol key={br} className="inst">{steps[br].map((s, k) => (<li key={k} style={{ '--i': k }}><b>{k + 1}</b><div><h4>{s[0]}</h4><p>{s[1]}</p></div></li>))}</ol>
    <p className="note">Aún no está publicada en las tiendas. Descarga el ZIP desde <a href={REPO + '/releases/latest'}>la última release</a> y cárgalo como indican los pasos. Está en la hoja de ruta.</p>
    <h3 className="sub">El popup, punto por punto</h3><p className="intro">Pasa el ratón por los números.</p><PopupGuide /></Section>);
}

function Options() {
  const groups = ['Todo', ...Array.from(new Set(OPTIONS.map((o) => o.g)))]; const [g, setG] = useState('Todo'); const [q, setQ] = useState('');
  const rows = useMemo(() => OPTIONS.filter((o) => (g === 'Todo' || o.g === g) && (o.name + o.d).toLowerCase().includes(q.toLowerCase())), [g, q]);
  return (<Section id="opciones" num="06" kicker="Referencia" title="Cada opción, cada comando, cada regla">
    <div className="filt nostamp"><input placeholder="Buscar… (p. ej. agresivo, muros, build)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar opciones" /><div className="chips">{groups.map((x) => <button key={x} className={g === x ? 'on' : ''} onClick={() => setG(x)}>{x}</button>)}</div></div>
    <div className="opts">{rows.map((o) => (<div className="opt" key={o.name}><span className="og">{o.g}</span><div><h4>{o.name}</h4><p>{o.d}</p></div><div className="om"><code>{o.type}</code>{o.def !== '—' && <small>por defecto: {o.def}</small>}</div></div>))}{rows.length === 0 && <p className="empty">Nada coincide. Prueba con otra palabra.</p>}</div></Section>);
}

function Cmps() {
  const lab = { api: ['API', 'Rechazo por la API del CMP'], btn: ['BOTÓN', 'Resuelto por botones / iframes'], heu: ['HEURÍSTICA', 'Ocultar y desbloquear'] };
  return (<Section id="cmp" num="07" kicker="Compatibilidad" title="Con quién habla, y qué está comprobado de verdad">
    <p className="intro">Lo marcamos con honestidad: solo Didomi y Cookiebot se han verificado contra webs reales. El resto está implementado según su documentación o probado con páginas de prueba.</p>
    <div className="cmps">{CMPS.map(([n, k, d], i) => (<div key={n} className={'cmp k-' + k} style={{ '--i': i }}><b>{n}</b><span className="kd">{lab[k][0]}</span><small>{d}</small></div>))}</div></Section>);
}

function Roadmap() {
  const name = { done: 'Hecho', now: 'En curso', next: 'Próximo', idea: 'Idea' };
  return (<Section id="roadmap" num="08" kicker="Lo que viene" title="Hoja de ruta y cómo seguirla">
    <div className="tl">{ROADMAP.map((r, i) => (<div key={r.v} className={'ti s-' + r.s} style={{ '--i': i }}><i className="pin" /><div className="tc"><div className="th"><b>v{r.v}</b><span>{name[r.s]}</span></div><h4>{r.t}</h4><p>{r.d}</p></div></div>))}</div>
    <h3 className="sub">Límites conocidos, sin maquillaje</h3><div className="limits">{LIMITS.map(([t, d]) => <div key={t}><h4>{t}</h4><p>{d}</p></div>)}</div></Section>);
}

function Faq() {
  return (<Section id="faq" num="09" kicker="Dudas" title="Preguntas frecuentes">
    <div className="faq nostamp">{FAQ.map(([q, a]) => (<details key={q}><summary>{q}<i>+</i></summary><p>{a}</p></details>))}</div></Section>);
}

function Footer() {
  return (<footer className="foot"><div className="wrap"><div className="fbig"><Logo size={56} /><h2>No aceptes. <span>Rechaza.</span></h2></div>
    <p>CookieZero v{VERSION} · gratis, sin límites, sin telemetría. <a href={REPO}>Código fuente</a> · <a href={REPO + '/releases'}>Descargas</a></p><p className="dim">Esta web no usa cookies. Ni siquiera tiene aviso.</p></div></footer>);
}

export default function App() {
  const stamps = useStamps();
  const [prog, setProg] = useState(0);
  useEffect(() => { const f = () => setProg(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return (<div id="top"><div className="bar" style={{ transform: `scaleX(${prog})` }} />
    <Hero /><Ticker /><Intro /><Layers /><Flow /><Demo /><Guide /><Options /><Cmps /><Roadmap /><Faq /><Footer />
    {stamps.map((s) => <div key={s.id} className="gstamp" style={{ left: s.x, top: s.y, '--r': s.r + 'deg' }}>{s.w}</div>)}</div>);
}
