import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9335;
const PROFILE = process.env.TEMP + '/pspro-prof2';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${PROFILE}`,
  '--no-first-run',
  '--disable-blink-features=AutomationControlled',
  '--lang=fa-IR',
  `--user-agent=${UA}`,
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
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setUserAgentOverride', { userAgent: UA, acceptLanguage: 'fa-IR,fa;q=0.9,en;q=0.8', platform: 'Win32' });
await send('Page.navigate', { url: 'https://pspro.ir/' });

for (let i = 0; i < 30; i++) {
  await sleep(1000);
  const state = await evaluate(`({ title: document.title, ready: document.readyState, len: document.documentElement.outerHTML.length })`).catch(() => ({}));
  if (state.ready === 'complete' && state.len > 50000) {
    console.log('loaded:', JSON.stringify(state));
    break;
  }
}

const { cookies } = await send('Network.getAllCookies');
writeFileSync('cookies.json', JSON.stringify(cookies, null, 2), 'utf8');
console.log('cookies:', cookies.map((c) => `${c.name}@${c.domain} httpOnly=${c.httpOnly} expires=${c.expires}`).join('\n'));

ws.close();
chrome.kill();
process.exit(0);
