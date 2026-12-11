// One-shot check: 360x640, click gift, scrub timeline to end, screenshot.
const { writeFileSync } = await import('node:fs');
const PAGE_URL = process.argv[2] || 'http://127.0.0.1:8765/index.html';
const OUT = process.argv[3] || 'shot-360.png';

const list = await (await fetch('http://localhost:9223/json/list')).json();
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let msgId = 0;
const pending = new Map();
function send(method, params = {}) {
  return new Promise((resolve) => {
    const id = ++msgId;
    pending.set(id, { resolve });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
ws.addEventListener('message', (ev) => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) { pending.get(data.id).resolve(data.result); pending.delete(data.id); }
});
await new Promise((r) => ws.addEventListener('open', r));
function evaluate(expression, awaitPromise = false) {
  return send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }).then((r) => r && r.result && r.result.value);
}
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: true });
await send('Page.enable');
await send('Page.navigate', { url: PAGE_URL });
await evaluate(`new Promise(function(res){var n=0;var t=setInterval(function(){var s=document.getElementById('scene');n++;if(s&&window.__xmas&&s.dataset.phase==='ready'){clearInterval(t);res(1);}else if(n>120){clearInterval(t);res(0);}},100);})`, true);
const r = await evaluate(`(function(){document.getElementById('giftButton').click();var o=window.__xmas.getOpen();if(!o)return 'no-tl';o.progress(1);return document.getElementById('scene').dataset.phase;})()`);
console.log('phase:', r);
await new Promise((res) => setTimeout(res, 600));
const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 });
writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
console.log('saved', OUT);
process.exit(0);
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 90000);
