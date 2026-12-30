// Makes one small forwarding page here for every real page on jamesquantai.com, so mlwithjames.com
// links answer 200 with the right preview. Run again after adding a page to the main site:
//   node _build.mjs "/path/to/main site folder"
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const site = process.argv[2], HOME = 'https://jamesquantai.com/';
if (!site) { console.error('Usage: node _build.mjs "/path/to/main site folder"'); process.exit(1); }
const files = execFileSync('git', ['ls-files', '*.html'], { cwd: site, encoding: 'utf8' }).trim().split('\n')
  .filter((f) => f !== '404.html' && !f.startsWith('_') && !f.includes('/tests/'));

for (const f of files) {
  const html = fs.readFileSync(path.join(site, f), 'utf8');
  const get = (re) => (html.match(re) || [])[1] || '';
  const own = HOME + f.replace(/(^|\/)index\.html$/, '$1');
  const canonical = get(/<link rel="canonical" href="([^"]*)"/) || own;
  const title = get(/<title>([\s\S]*?)<\/title>/), desc = get(/<meta name="description" content="([^"]*)"/);
  const hidden = /<meta name="robots" content="noindex/.test(html);
  const og = [...html.matchAll(/<meta (?:property="og:|name="twitter:)[^>]*>/g)].map((m) => m[0]);
  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${[desc && `<meta name="description" content="${desc}">`, hidden && '<meta name="robots" content="noindex">', `<link rel="canonical" href="${canonical}">`, ...og].filter(Boolean).join('\n')}
<script>
  // Keeps anything after the page name, such as ?exercise=... or #simulator
  location.replace("${own}" + location.search + location.hash);
</script>
<noscript><meta http-equiv="refresh" content="0; url=${own}"></noscript>
</head>
<body>
<p>This page is at <a href="${own}">${own.replace('https://', '')}</a>.</p>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, page);
}
console.log(files.length + ' pages written');
