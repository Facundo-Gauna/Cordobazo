// Proxy opcional para el asistente de IA. Solo hace falta si un proveedor no acepta
// pedidos directos desde el navegador (CORS) o si querés guardar la clave en Vercel
// en lugar de en el navegador. Los modelos locales (Ollama, LM Studio) NO pasan por acá:
// Vercel no puede ver tu computadora.
//
// Variables de entorno (Vercel > Project > Settings > Environment Variables), todas opcionales:
//   PROXY_TOKEN         una contraseña inventada por vos. Si existe, el proxy solo atiende
//                       pedidos que la mandan. Es obligatoria para usar claves guardadas acá.
//   ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY, GROQ_API_KEY
//                       claves que el proxy usa cuando el navegador no manda ninguna.
//   PROXY_EXTRA_HOSTS   otros servidores permitidos, separados por coma (ej: api.mistral.ai).

const HOSTS = {
  'api.anthropic.com': {env: 'ANTHROPIC_API_KEY', auth: 'x-api-key'},
  'api.openai.com': {env: 'OPENAI_API_KEY', auth: 'bearer'},
  'generativelanguage.googleapis.com': {env: 'GEMINI_API_KEY', auth: 'bearer'},
  'openrouter.ai': {env: 'OPENROUTER_API_KEY', auth: 'bearer'},
  'api.groq.com': {env: 'GROQ_API_KEY', auth: 'bearer'}
};
const PASS = ['content-type', 'anthropic-version', 'anthropic-beta'];
const MAX_BODY = 512 * 1024;

const json = (status, error) => new Response(JSON.stringify({error: {message: error}}), {status, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});

function sameToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json(405, 'Usá POST.');
    const env = process.env;
    // solo atiende a la propia página, no a otros sitios
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
    let oh = ''; try { oh = origin ? new URL(origin).host : ''; } catch (e) { oh = '?'; }
    if (origin && oh !== host) return json(403, 'Este proxy solo atiende a su propia página.');
    // ojo: esto frena a otras páginas web, no a programas sueltos; para eso está PROXY_TOKEN.

    const token = request.headers.get('x-proxy-token') || '';
    if (env.PROXY_TOKEN && !sameToken(token, env.PROXY_TOKEN)) return json(401, 'Falta la contraseña del proxy o no coincide (PROXY_TOKEN).');

    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, 'El pedido es demasiado grande.');
    let p; try { p = JSON.parse(raw); } catch (e) { return json(400, 'Pedido mal formado.'); }

    let url; try { url = new URL(p.target); } catch (e) { return json(400, 'Falta la dirección del modelo.'); }
    const extra = (env.PROXY_EXTRA_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
    const rule = HOSTS[url.hostname] || (extra.includes(url.hostname) ? {env: '', auth: 'bearer'} : null);
    if (url.protocol !== 'https:' || !rule) return json(403, 'Ese servidor no está en la lista del proxy. Agregalo en PROXY_EXTRA_HOSTS.');

    let key = request.headers.get('x-ai-key') || '';
    if (!key && rule.env && env[rule.env]) {
      if (!env.PROXY_TOKEN) return json(401, 'Para usar una clave guardada en Vercel tenés que definir también PROXY_TOKEN; si no, cualquiera que abra tu página gastaría tu saldo.');
      key = env[rule.env];
    }
    if (!key) return json(401, 'No hay clave: cargala en la página o guardala en Vercel.');

    const headers = {};
    for (const h of PASS) { const v = p.headers && p.headers[h]; if (typeof v === 'string') headers[h] = v; }
    if (rule.auth === 'x-api-key') headers['x-api-key'] = key; else headers['authorization'] = 'Bearer ' + key;

    const method = p.method === 'GET' ? 'GET' : 'POST';
    let up;
    try {
      up = await fetch(url, {method, headers, body: method === 'GET' ? undefined : JSON.stringify(p.body), signal: request.signal});
    } catch (e) { return json(502, 'El proxy no pudo conectarse con ' + url.hostname + '.'); }
    return new Response(up.body, {status: up.status, headers: {'content-type': up.headers.get('content-type') || 'application/json', 'cache-control': 'no-store'}});
  }
};
