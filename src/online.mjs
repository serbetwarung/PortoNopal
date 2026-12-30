// Run once the address is known, before uploading:  npm run online -- https://alamat-anda.com
// Link previews and search engines need full addresses. This writes them into every page and creates sitemap.xml and robots.txt.
import { readFileSync, writeFileSync } from 'node:fs';
const site = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[^\s/"<>]+(\/[^\s"<>]*)?$/.test(site)) { console.error('Usage: npm run online -- https://your-address.com'); process.exit(1); }
const pages = ['index.html', 'case-darbecoin.html', 'case-chatbot.html', 'case-keys.html'];
const url = p => `${site}/${p === 'index.html' ? '' : p}`;
for (const p of pages) {
  let s = readFileSync(p, 'utf8').replace(/<link rel="canonical"[^>]*>\n|<meta property="og:url"[^>]*>\n/g, '');
  s = s.replace(/(<meta property="og:image" content=")[^"]*/, `$1${site}/assets/preview.jpg`)
    .replace('<meta property="og:type"', `<link rel="canonical" href="${url(p)}">\n<meta property="og:url" content="${url(p)}">\n<meta property="og:type"`);
  if (p === 'index.html') s = s.replace(/"@type":"Person",("url":"[^"]*",)?/, `"@type":"Person","url":"${url(p)}",`);
  writeFileSync(p, s);
}
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${url(p)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log('Ready for', site);
