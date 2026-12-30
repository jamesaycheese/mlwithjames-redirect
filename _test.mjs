// node _test.mjs "/path/to/main site folder": every page answers 200, has a preview and forwards correctly.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(path.resolve(process.argv[2]), '_tests/x.js'))('playwright-core');
const server = http.createServer((q, r) => { let f = '.' + new URL(q.url, 'http://x').pathname; if (f.endsWith('/')) f += 'index.html'; const ok = fs.existsSync(f); r.writeHead(ok ? 200 : 404, { 'Content-Type': 'text/html' }).end(fs.readFileSync(ok ? f : '404.html')); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name)));
const urls = walk('.').filter((f) => f.endsWith('.html') && f !== '404.html').map((f) => f.replace(/(^|\/)index\.html$/, '$1'));
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined }), ctx = await browser.newContext();
await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.fulfill({ contentType: 'text/html', body: 'arrived' }));
let bad = 0;
for (const u of [...urls, 'no-such-page']) {
  const res = await fetch(base + u), html = await res.text(), page = await ctx.newPage();
  await page.goto(base + u + '?a=1#b', { waitUntil: 'commit' }).catch(() => {});
  await page.waitForURL(/jamesquantai\.com/, { timeout: 5000 }).catch(() => {});
  const real = u !== 'no-such-page', hidden = /noindex/.test(html);
  const ok = res.status === (real ? 200 : 404) && page.url() === 'https://jamesquantai.com/' + u + '?a=1#b' && (!real || (/rel="canonical"/.test(html) && (hidden || /og:image/.test(html))));
  console.log((ok ? 'ok    ' : 'FAIL  ') + res.status + ' /' + u + ' -> ' + page.url()); bad += !ok; await page.close();
}
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
