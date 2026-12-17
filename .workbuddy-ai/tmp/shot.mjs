import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const OUT = process.argv[2] ?? './shots';
const ONLY = process.argv[3] ?? '';
mkdirSync(OUT, { recursive: true });

const TOKEN = process.env.ADMIN_TOKEN ?? '';
const APP = 'http://localhost:3100';

const profile = `${process.env.TEMP ?? '/tmp'}/cdp-prof-${Date.now()}`;
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run',
  '--hide-scrollbars',
  '--window-size=1440,900',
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
await new Promise((resolve) => ws.addEventListener('open', resolve));

let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    errors.push(msg.params.exceptionDetails?.exception?.description ?? 'exception');
  } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    errors.push(msg.params.entry.text);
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
await send('Log.enable');
await send('Network.enable');
const netlog = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.method === 'Network.requestWillBeSent' && msg.params.request.url.includes('/api/')) {
    netlog.push(`>> ${msg.params.request.method} ${msg.params.request.url}`);
  }
  if (msg.method === 'Network.responseReceived' && msg.params.response.url.includes('/api/')) {
    netlog.push(`<< ${msg.params.response.status} ${msg.params.response.url}`);
  }
});
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

// Seed the auth token on every document of the app origin.
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `try { if (location.origin === ${JSON.stringify(APP)}) localStorage.setItem('ps-pasha-token', ${JSON.stringify(TOKEN)}); } catch {}`,
});

async function goto(path, wait = 1800) {
  await send('Page.navigate', { url: APP + path });
  await sleep(wait);
}

async function shot(name, full = false) {
  const params = { format: 'png' };
  if (full) {
    const { cssContentSize } = await send('Page.getLayoutMetrics');
    params.clip = { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 1 };
    params.captureBeyondViewport = true;
  }
  const { data } = await send('Page.captureScreenshot', params);
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
  console.log('shot', name);
}

const scenarios = {
  async 'admin-posts'() {
    await goto('/admin/posts', 2500);
    await shot('admin-posts');
  },
  async 'admin-posts-modal'() {
    await goto('/admin/posts', 2500);
    await evaluate(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('نوشته جدید'));
      btn?.click();
    })()`);
    await sleep(600);
    await evaluate(`(() => {
      const set = (el, v) => {
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const inputs = [...document.querySelectorAll('[role=dialog] input, [role=dialog] textarea')];
      const title = inputs.find(i => i.getAttribute('placeholder')?.includes('راهنمای خرید'));
      set(title, 'راهنمای کامل خرید پلی‌استیشن ۵ در سال ۲۰۲۶');
      const slug = inputs.find(i => i.getAttribute('dir') === 'ltr' && i.type === 'text');
      set(slug, 'ps5-buying-guide-2026');
      const excerpt = inputs.find(i => i.getAttribute('placeholder')?.includes('یک یا دو جمله'));
      set(excerpt, 'هر آنچه پیش از خرید PS5 باید بدانید: نسخه دیجیتال یا دیسک‌خور، ظرفیت، لوازم جانبی و نکات مهم.');
      const body = inputs.find(i => i.getAttribute('placeholder')?.includes('متن کامل مقاله'));
      set(body, 'پلی‌استیشن ۵ یکی از محبوب‌ترین کنسول‌های نسل نهم است.\\n\\nپیش از خرید، بین نسخه دیسک‌خور و دیجیتال تصمیم بگیرید.');
    })()`);
    await sleep(400);
    await shot('admin-posts-modal');
  },
  async 'admin-posts-create'() {
    await goto('/admin/posts', 2500);
    await evaluate(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('نوشته جدید'));
      btn?.click();
    })()`);
    await sleep(600);
    await evaluate(`(() => {
      const set = (el, v) => {
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const inputs = [...document.querySelectorAll('[role=dialog] input, [role=dialog] textarea')];
      const title = inputs.find(i => i.getAttribute('placeholder')?.includes('راهنمای خرید'));
      set(title, 'راهنمای کامل خرید پلی‌استیشن ۵ در سال ۲۰۲۶');
      const excerpt = inputs.find(i => i.getAttribute('placeholder')?.includes('یک یا دو جمله'));
      set(excerpt, 'هر آنچه پیش از خرید PS5 باید بدانید: نسخه دیجیتال یا دیسک‌خور، ظرفیت، لوازم جانبی و نکات مهم.');
      const body = inputs.find(i => i.getAttribute('placeholder')?.includes('متن کامل مقاله'));
      set(body, 'پلی‌استیشن ۵ یکی از محبوب‌ترین کنسول‌های نسل نهم است.\\n\\nپیش از خرید، بین نسخه دیسک‌خور و دیجیتال تصمیم بگیرید.');
    })()`);
    await sleep(300);
    const slug = await evaluate(`document.querySelector('[role=dialog] input[dir=ltr][type=text]')?.value`);
    console.log('auto slug:', slug);
    await evaluate(`(() => {
      const submit = [...document.querySelectorAll('[role=dialog] button[type=submit]')][0];
      submit?.click();
    })()`);
    await sleep(1800);
    await shot('admin-posts-created');
    console.log('dialog open after save:', await evaluate(`!!document.querySelector('[role=dialog]')`));
  },
  async 'debug-create'() {
    await goto('/admin/posts', 2500);
    await evaluate(`(() => { [...document.querySelectorAll('button')].find(b => b.textContent.includes('نوشته جدید'))?.click(); })()`);
    await sleep(700);
    await evaluate(`(() => {
      const set = (el, v) => {
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const inputs = [...document.querySelectorAll('[role=dialog] input, [role=dialog] textarea')];
      set(inputs.find(i => i.getAttribute('placeholder')?.includes('راهنمای خرید')), 'راهنمای خرید پلی‌استیشن ۵');
      set(inputs.find(i => i.getAttribute('placeholder')?.includes('متن کامل مقاله')), 'پاراگراف اول تست.\\n\\nپاراگراف دوم تست.');
      set(inputs.find(i => i.getAttribute('dir') === 'ltr' && i.type === 'text'), 'ps5-buying-guide');
    })()`);
    await sleep(300);
    console.log('before submit netlog', netlog.slice(-3));
    const info = await evaluate(`(() => {
      const dialog = document.querySelector('[role=dialog]');
      const btn = dialog?.querySelector('button[type=submit]');
      const slug = dialog?.querySelector('input[dir=ltr][type=text]')?.value;
      btn?.click();
      return { hasBtn: !!btn, slug, required: [...(dialog?.querySelectorAll('[required]') ?? [])].map(e => ({ tag: e.tagName, val: e.value })) };
    })()`);
    console.log('submit info', JSON.stringify(info));
    await sleep(1500);
    console.log('netlog', netlog);
    console.log('dialog text', await evaluate(`document.querySelector('[role=dialog] p[role=alert]')?.textContent ?? '(no alert)'`));
    console.log('still open', await evaluate(`!!document.querySelector('[role=dialog]')`));
    await shot('debug-create');
    await goto('/blog', 2500);
    await shot('blog-list', true);
    await goto('/blog/ps5-buying-guide', 2500);
    await shot('blog-post', true);
  },
  async 'blog-list'() {
    await goto('/blog', 2200);
    await shot('blog-list', true);
  },
  async 'blog-post'() {
    await goto('/blog/world-gamers-day', 2200);
    await shot('blog-post', true);
  },
  async 'home-blog'() {
    await goto('/', 3500);
    await sleep(1500);
    const info = await evaluate(`(() => {
      const h = [...document.querySelectorAll('h2,h3')].find(e => e.textContent.includes('از وبلاگ'));
      if (!h) return { found: false };
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 140);
      const scrollers = [document.scrollingElement, document.documentElement, document.body, ...document.querySelectorAll('main, div')].filter(e => e && e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible');
      return { found: true, y: window.scrollY, scrollers: scrollers.slice(0, 5).map(e => e.tagName + '.' + (e.className || '').toString().slice(0, 40) + ':' + getComputedStyle(e).overflowY + ':' + e.scrollTop) };
    })()`);
    console.log('scroll info', JSON.stringify(info));
    await sleep(1000);
    await shot('home-blog');
  },
};

for (const [name, run] of Object.entries(scenarios)) {
  if (ONLY && name !== ONLY) continue;
  try {
    await run();
  } catch (e) {
    console.log('FAILED', name, e.message);
  }
}

console.log('errors:', errors.length ? errors : 'none');
ws.close();
chrome.kill();
process.exit(0);
