// Conexión con el modelo de IA que elijas: Claude, GPT, Gemini, OpenRouter, Groq,
// un modelo local (Ollama, LM Studio) o cualquier servidor compatible con la API de OpenAI.
// La configuración, incluida tu clave, queda solo en este navegador. No va al respaldo.
(() => {
const CFG_KEY = 'mapa-ia-config-v1';     // proveedor, URL y modelo (y la clave si elegís recordarla)
const SES_KEY = 'mapa-ia-clave-sesion';  // la clave cuando NO elegís recordarla: se borra al cerrar el navegador

// protocol: 'anthropic' usa la API de Messages; 'openai' usa /chat/completions.
const PROVIDERS = {
  anthropic: {n: 'Claude (Anthropic)', protocol: 'anthropic', base: 'https://api.anthropic.com', key: true,
    models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], model: 'claude-opus-5-5',
    keyUrl: 'https://platform.claude.com/', help: 'Necesitás una clave de API de la consola de Claude (no es la misma cuenta que claude.ai).'},
  openai: {n: 'OpenAI (GPT)', protocol: 'openai', base: 'https://api.openai.com/v1', key: true, models: [],
    keyUrl: 'https://platform.openai.com/api-keys', help: 'Necesitás una clave de API de OpenAI. Tocá “Ver modelos” para elegir uno.'},
  gemini: {n: 'Google Gemini', protocol: 'openai', base: 'https://generativelanguage.googleapis.com/v1beta/openai', key: true, models: [],
    keyUrl: 'https://aistudio.google.com/apikey', help: 'Usa la API de Gemini en su modo compatible con OpenAI. La clave se saca en Google AI Studio.'},
  openrouter: {n: 'OpenRouter (muchos modelos)', protocol: 'openai', base: 'https://openrouter.ai/api/v1', key: true, models: [],
    keyUrl: 'https://openrouter.ai/keys', help: 'Una sola clave para modelos de muchas empresas, algunos gratis.'},
  groq: {n: 'Groq', protocol: 'openai', base: 'https://api.groq.com/openai/v1', key: true, models: [],
    keyUrl: 'https://console.groq.com/keys', help: 'Modelos abiertos muy rápidos.'},
  ollama: {n: 'Ollama (en tu computadora)', protocol: 'openai', base: 'http://localhost:11434/v1', key: false, models: [], local: true,
    help: 'Tiene que estar abierto en tu computadora. Si la página está en Vercel, Ollama tiene que permitir tu dominio (variable OLLAMA_ORIGINS). Ver el README.'},
  lmstudio: {n: 'LM Studio (en tu computadora)', protocol: 'openai', base: 'http://localhost:1234/v1', key: false, models: [], local: true,
    help: 'Prendé el servidor local de LM Studio y activá CORS en su configuración.'},
  custom: {n: 'Otro compatible con OpenAI', protocol: 'openai', base: '', key: false, models: [],
    help: 'Cualquier servidor con la API de OpenAI (vLLM, llama.cpp, LocalAI, Mistral, DeepSeek…). Poné la URL base que termina en /v1.'}
};

const DEF = () => ({provider: 'anthropic', base: PROVIDERS.anthropic.base, model: PROVIDERS.anthropic.model, key: '', remember: false, proxy: false, proxyToken: ''});

function load() {
  let c;
  try { c = Object.assign(DEF(), JSON.parse(localStorage.getItem(CFG_KEY) || 'null') || {}); } catch (e) { c = DEF(); }
  if (!PROVIDERS[c.provider]) c.provider = 'custom';
  if (!c.remember) { try { c.key = sessionStorage.getItem(SES_KEY) || ''; } catch (e) { c.key = ''; } }
  for (const k of ['base', 'model', 'key', 'proxyToken']) if (typeof c[k] !== 'string') c[k] = '';
  c.remember = !!c.remember; c.proxy = !!c.proxy;
  return c;
}
function store(c) {
  const out = {provider: c.provider, base: c.base.trim(), model: c.model.trim(), remember: !!c.remember, proxy: !!c.proxy, proxyToken: c.proxyToken || ''};
  if (c.remember) out.key = c.key || '';
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(out));
    if (c.remember) sessionStorage.removeItem(SES_KEY);
    else if (c.key) sessionStorage.setItem(SES_KEY, c.key); else sessionStorage.removeItem(SES_KEY);
  } catch (e) { return false; }
  return true;
}
function forget() { try { localStorage.removeItem(CFG_KEY); sessionStorage.removeItem(SES_KEY); } catch (e) {} }

function ready(c) {
  const p = PROVIDERS[c.provider];
  if (!c.base.trim()) return 'Falta la URL del servidor.';
  if (!c.model.trim()) return 'Falta elegir el modelo.';
  if (p.key && !c.key && !c.proxy) return 'Falta tu clave de API.';
  return '';
}

// ---------- armado de cada pedido ----------
const trimBase = b => b.trim().replace(/\/+$/, '');
// Para los modelos de Claude más nuevos se pide la red de respaldo del servidor: si el modelo
// rechaza una pregunta por error (por ejemplo, un tema de seguridad que no es tal), responde otro.
const wantsFallback = m => /^claude-(opus-5-5|opus-5$|sonnet-5-5|fable-5-[12])/.test(m);

function buildChat(c, system, messages, opts) {
  const p = PROVIDERS[c.provider];
  if (p.protocol === 'anthropic') {
    const headers = {'content-type': 'application/json', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'};
    const body = {model: c.model.trim(), max_tokens: 8000, system, messages: messages.map(m => ({role: m.role, content: m.content})), stream: true};
    if (!opts.noFallback && wantsFallback(body.model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
    return {url: trimBase(c.base) + '/v1/messages', headers, body, auth: 'x-api-key'};
  }
  return {
    url: trimBase(c.base) + '/chat/completions',
    headers: {'content-type': 'application/json'},
    body: {model: c.model.trim(), messages: [{role: 'system', content: system}, ...messages], stream: true},
    auth: 'bearer'
  };
}

function send(c, req, method, signal) {
  if (c.proxy) {
    const headers = {'content-type': 'application/json'};
    if (c.key) headers['x-ai-key'] = c.key;
    if (c.proxyToken) headers['x-proxy-token'] = c.proxyToken;
    const fwd = {...req.headers}; delete fwd['anthropic-dangerous-direct-browser-access'];
    return fetch('/api/chat', {method: 'POST', headers, signal, body: JSON.stringify({target: req.url, method, headers: fwd, body: req.body})});
  }
  const headers = {...req.headers};
  if (c.key) { if (req.auth === 'x-api-key') headers['x-api-key'] = c.key; else headers['authorization'] = 'Bearer ' + c.key; }
  return fetch(req.url, {method, headers, signal, body: method === 'GET' ? undefined : JSON.stringify(req.body)});
}

// ---------- errores en palabras simples ----------
async function explain(res, c) {
  let detail = '';
  try { const t = await res.text(); try { const j = JSON.parse(t); detail = (j.error && (j.error.message || j.error)) || j.message || t; } catch (e) { detail = t; } } catch (e) {}
  detail = String(detail).slice(0, 300);
  const s = res.status;
  let msg;
  if (s === 401 || s === 403) msg = 'El servidor rechazó la clave. Revisá que esté bien copiada y que tenga saldo o permisos.';
  else if (s === 404) msg = 'No encontró el modelo o la dirección. Revisá el nombre del modelo y la URL base.';
  else if (s === 429) msg = 'Llegaste al límite de uso de tu cuenta o del plan gratis. Esperá un rato o revisá tu saldo.';
  else if (s === 400) msg = 'El servidor no aceptó el pedido. Puede ser el nombre del modelo.';
  else if (s >= 500) msg = 'El servidor del modelo tuvo un problema. Probá de nuevo en un rato.';
  else msg = 'El servidor respondió con un error (' + s + ').';
  const e = new Error(msg + (detail ? ' Detalle: ' + detail : ''));
  e.status = s; e.detail = detail;
  return e;
}
function networkError(c, err) {
  if (err && err.name === 'AbortError') return err;
  const p = PROVIDERS[c.provider];
  let msg = 'El navegador no pudo conectarse con el modelo.';
  if (p.local) msg += ' Fijate que el programa esté abierto y que permita esta página (CORS). Si el navegador te pide permiso para acceder a la red local, aceptalo.';
  else if (c.proxy) msg += ' No se pudo usar el proxy /api/chat: solo existe cuando la página está publicada en Vercel.';
  else msg += ' Puede ser la conexión, una URL mal escrita o que ese servicio no acepte pedidos directos desde el navegador; en ese caso activá “Usar el proxy de esta página”.';
  const e = new Error(msg); e.network = true; return e;
}

// ---------- lectura del streaming (SSE) ----------
async function readSSE(res, onEvent) {
  const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    buf += dec.decode(value, {stream: true});
    let i;
    while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
      const chunk = buf.slice(0, i); buf = buf.slice(i).replace(/^\r?\n\r?\n/, '');
      const data = chunk.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).replace(/^ /, '')).join('\n');
      if (data && onEvent(data) === false) return;
    }
  }
  const rest = buf.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n');
  if (rest) onEvent(rest);
}

// Manda la charla y va devolviendo el texto a medida que llega.
// Devuelve {text, stop}. stop puede ser 'refusal' o 'max_tokens'.
async function chat(c, system, messages, onText, signal, opts = {}) {
  const req = buildChat(c, system, messages, opts);
  let res;
  try { res = await send(c, req, 'POST', signal); } catch (err) { throw networkError(c, err); }
  if (!res.ok) {
    const e = await explain(res, c);
    if (res.status === 400 && req.body.fallbacks && /fallback|beta/i.test(e.detail || '')) return chat(c, system, messages, onText, signal, {noFallback: true});
    throw e;
  }
  const proto = PROVIDERS[c.provider].protocol;
  let text = '', stop = '', errMsg = '';
  const ct = res.headers.get('content-type') || '';
  if (!/event-stream/.test(ct)) { // algunos servidores ignoran stream:true y mandan todo junto
    const j = await res.json();
    text = proto === 'anthropic' ? (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('') : (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    stop = proto === 'anthropic' ? j.stop_reason : (j.choices && j.choices[0] && j.choices[0].finish_reason);
    onText(text);
    return {text, stop: norm(stop)};
  }
  await readSSE(res, data => {
    if (data === '[DONE]') return false;
    let j; try { j = JSON.parse(data); } catch (e) { return; }
    if (proto === 'anthropic') {
      if (j.type === 'content_block_delta' && j.delta && j.delta.type === 'text_delta') { text += j.delta.text; onText(text); }
      else if (j.type === 'message_delta' && j.delta && j.delta.stop_reason) stop = j.delta.stop_reason;
      else if (j.type === 'error') errMsg = (j.error && j.error.message) || 'error';
    } else {
      if (j.error) { errMsg = j.error.message || String(j.error); return false; }
      const ch = j.choices && j.choices[0];
      if (ch && ch.delta && typeof ch.delta.content === 'string' && ch.delta.content) { text += ch.delta.content; onText(text); }
      if (ch && ch.finish_reason) stop = ch.finish_reason;
    }
  });
  if (errMsg && !text) throw new Error('El modelo cortó con un error: ' + errMsg);
  return {text, stop: norm(stop)};
}
const norm = s => s === 'refusal' || s === 'content_filter' ? 'refusal' : (s === 'max_tokens' || s === 'length') ? 'max_tokens' : (s || '');

// Lista los modelos que ofrece el servidor (sirve también para probar la conexión).
async function listModels(c, signal) {
  const p = PROVIDERS[c.provider];
  const req = p.protocol === 'anthropic'
    ? {url: trimBase(c.base) + '/v1/models?limit=100', headers: {'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'}, auth: 'x-api-key'}
    : {url: trimBase(c.base) + '/models', headers: {}, auth: 'bearer'};
  let res;
  try { res = await send(c, req, 'GET', signal); } catch (err) { throw networkError(c, err); }
  if (!res.ok) throw await explain(res, c);
  const j = await res.json();
  const arr = Array.isArray(j.data) ? j.data : Array.isArray(j.models) ? j.models : [];
  return arr.map(m => (m.id || m.name || '').replace(/^models\//, '')).filter(Boolean).sort();
}

window.AIClient = {PROVIDERS, load, store, forget, ready, chat, listModels};
})();
