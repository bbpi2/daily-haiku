// Opens the site in headless Chrome, visits About and comes back, and checks that the day is kept.
// Not part of `npm test`, because it needs Chrome. Set CHROME to its path if it is not found.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome was not found. Set CHROME to its path.');
const root = new URL('../', import.meta.url), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const server = createServer((request, reply) => {
  const name = new URL(request.url, 'http://x').pathname.slice(1) || 'index.html';
  try {
    const body = readFileSync(new URL(name === 'haiku.json' ? name : `site/${name}`, root));
    reply.writeHead(200, { 'content-type': TYPES[extname(name)] ?? 'text/plain' }).end(body);
  } catch { reply.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const home = `http://127.0.0.1:${server.address().port}/`, profile = mkdtempSync(join(tmpdir(), 'daily-haiku-'));
// Without the back/forward cache, going back loads the page again, as it does when a browser has dropped it from memory.
const browser = spawn(chrome, ['--headless=new', '--disable-features=BackForwardCache', '--remote-debugging-port=0', '--no-first-run', '--force-prefers-reduced-motion', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const closed = new Promise((done) => browser.on('exit', done));

try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let k = 0; k < 100 && !existsSync(portFile); k++) await wait(100);
  await wait(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const socket = new WebSocket(tab.webSocketDebuggerUrl), replies = new Map(), errors = [];
  await new Promise((done) => { socket.onopen = done; });
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) replies.get(m.id)(m.result); else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
  };
  let n = 0;
  const send = (method, params = {}) => new Promise((done) => { replies.set(++n, done); socket.send(JSON.stringify({ id: n, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.value;
  const until = async (expression, what) => {
    for (let k = 0; k < 100; k++) { if (await run(expression)) return; await wait(50); }
    throw new Error(`Timed out waiting for ${what}`);
  };
  const press = (selector) => run(`document.querySelector('${selector}').click()`);
  const day = () => run("document.getElementById('date-en').textContent");
  const shown = "document.getElementById('date-en')?.textContent && !document.getElementById('page').classList.contains('hush')";
  const about = async () => { await press('a[href="about.html"]'); await until("document.querySelectorAll('#credits li').length", 'the credits'); };
  const todayHidden = () => run("document.getElementById('today').hidden");

  await send('Runtime.enable');
  await send('Page.navigate', { url: home }); await until(shown, 'the first poem');
  const today = await day();
  assert.equal(await todayHidden(), true, 'no Today button on today');

  await press('#earlier'); await until(`document.getElementById('date-en').textContent !== '${today}'`, 'the day before');
  const earlier = await day();
  for (const [how, back] of [['the arrow', () => press('.arrow')], ['the browser', () => run('history.back()')]]) {
    await about(); await back(); await until(shown, `the poem, after ${how}`);
    assert.equal(await day(), earlier, `${how} returns to the day being read`);
    assert.equal(await todayHidden(), false, `Today button is there after ${how}`);
  }
  await press('#today'); await until(`document.getElementById('date-en').textContent === '${today}'`, 'today');

  await send('Page.navigate', { url: `${home}about.html` }); await until("document.querySelectorAll('#credits li').length", 'the credits');
  await press('.arrow'); await until(shown, 'the poem');
  assert.equal(await day(), today, 'the arrow leads to today when About was opened directly');
  assert.deepEqual(errors, []);
  console.log('Browser check passed.');
} finally {
  browser.kill(); await closed; server.close(); server.closeAllConnections();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
