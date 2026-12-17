import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9334;
const PROFILE = process.env.TEMP + '/pspro-prof';

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${PROFILE}`,
  '--no-first-run',
  '--disable-blink-features=AutomationControlled',
  '--lang=fa-IR',
  '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  '--window-size=1366,900',
  'about:blank',
], { stdio: 'ignore' });

let targets = [];
for (let i = 0; i < 40; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
    targets = await res.json();
    if (targets.some((t) => t.type === 'page')) break;
  } catch {}
  await sleep(250);
}
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));

let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(new Error(m.error.message)) : resolve(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description ?? 'eval error');
  return res.result?.value;
}

await send('Page.enable');
await send('Network.enable');
await send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', acceptLanguage: 'fa-IR,fa;q=0.9,en;q=0.8', platform: 'Win32' });
await send('Network.setExtraHTTPHeaders', { headers: { 'Accept-Language': 'fa-IR,fa;q=0.9,en;q=0.8' } });
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Network.responseReceived' && m.params.type === 'Document') {
    console.log('DOC', m.params.response.status, m.params.response.url.slice(0, 100));
  }
});
await send('Runtime.enable');
await send('Page.navigate', { url: 'https://pspro.ir/' });

for (let i = 0; i < 30; i++) {
  await sleep(1000);
  try {
    const state = await evaluate(`({ title: document.title, url: location.href, len: document.documentElement.outerHTML.length, ready: document.readyState })`);
    console.log(i, JSON.stringify(state));
    if (state.ready === 'complete' && state.len > 20000 && !state.title.includes('صبر کنید')) break;
  } catch (e) {
    console.log(i, 'eval error', e.message);
  }
}

const info = await evaluate(`(() => {
  const html = document.documentElement.outerHTML;
  const generators = [...html.matchAll(/<meta[^>]+name=["']generator["'][^>]*>/gi)].map(m => m[0]);
  const links = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h && !h.startsWith('#'));
  const unique = [...new Set(links)].slice(0, 80);
  return {
    title: document.title,
    generators,
    htmlLen: html.length,
    hasWoo: /woocommerce/i.test(html),
    hasWp: /wp-content/i.test(html),
    hasNext: /__NEXT_DATA__/i.test(html),
    hasVite: /vite/i.test(html),
    bodyText: document.body.innerText.slice(0, 600),
    links: unique,
  };
})()`);
console.log(JSON.stringify(info, null, 2));

// Save the rendered HTML for inspection.
const html = await evaluate(`document.documentElement.outerHTML`);
writeFileSync(process.argv[2] ?? './pspro.html', html, 'utf8');

// Probe common product endpoints from inside the page (same-origin, passes the challenge).
const probes = [
  '/index.php?route=product/category&path=0',
  '/index.php?route=product/search&search=ps5',
  '/sitemap.xml',
  '/index.php?route=extension/feed/google_sitemap',
  '/index.php?route=api/',
];
for (const path of probes) {
  const out = await evaluate(`(async () => {
    try {
      const r = await fetch(${JSON.stringify(path)}, { headers: { Accept: 'application/json' } });
      const t = await r.text();
      return { status: r.status, ct: r.headers.get('content-type'), head: t.slice(0, 260) };
    } catch (e) { return { error: String(e) }; }
  })()`);
  console.log('PROBE', path, JSON.stringify(out));
}

ws.close();
chrome.kill();
process.exit(0);
