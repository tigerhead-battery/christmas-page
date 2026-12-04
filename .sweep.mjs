// Responsive sweep: screenshot ready + revealed states across viewport sizes.
const { writeFileSync } = await import('node:fs');
const PAGE_URL = process.argv[2] || 'http://127.0.0.1:8765/index.html';

const list = await (await fetch('http://localhost:9223/json/list')).json();
const page = list.find((t) => t.type === 'page');
if (!page) { console.log('no page target'); process.exit(1); }

const ws = new WebSocket(page.webSocketDebuggerUrl);
let msgId = 0;
const pending = new Map();
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
ws.addEventListener('message', (ev) => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) {
    const { resolve } = pending.get(data.id);
    pending.delete(data.id);
    resolve(data.result || data.error);
  }
});
await new Promise((resolve) => ws.addEventListener('open', resolve));

function evaluate(expression, awaitPromise = false) {
  return send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
    .then((r) => (r && r.result ? r.result.value : undefined));
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
  writeFileSync(name, Buffer.from(r.data, 'base64'));
}

const SIZES = [
  ['desktop-1920x1080', 1920, 1080],
  ['laptop-1280x700', 1280, 700],
  ['tablet-768x1024', 768, 1024],
  ['phone-414x896', 414, 896],
  ['phone-375x667', 375, 667],
  ['phone-360x640', 360, 640],
];

await send('Page.enable');
for (const [name, w, h] of SIZES) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await send('Page.navigate', { url: PAGE_URL });
  const ok = await evaluate(`new Promise(function(res){var n=0;var t=setInterval(function(){var s=document.getElementById('scene');n++;if(s&&window.__xmas&&s.dataset.phase==='ready'){clearInterval(t);res('ready');}else if(n>120){clearInterval(t);res('timeout');}},100);})`, true);
  await new Promise((r) => setTimeout(r, 400));
  await shot(`sweep-ready-${name}.jpg`);
  await evaluate(`document.getElementById('giftButton').click()`);
  await new Promise((r) => setTimeout(r, 3400));
  await shot(`sweep-final-${name}.jpg`);
  const errs = await evaluate('JSON.stringify(window.__errs||[])');
  console.log(name, ok, 'errs:', errs);
}
process.exit(0);
setTimeout(() => { console.log('SWEEP_TIMEOUT'); process.exit(1); }, 240000);
