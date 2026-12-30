// Prints src/cv.html to the two CV PDFs with Chrome or Edge. Run: npm run cv
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const browser = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found; set the CHROME environment variable to its path');
for (const lang of ['en', 'id']) {
  const out = resolve(`assets/CV-Naufal-Fattah-Rizqi-${lang.toUpperCase()}.pdf`);
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cv-'))}`, `--print-to-pdf=${out}`, `${pathToFileURL(resolve('src/cv.html'))}?lang=${lang}`], { stdio: 'ignore' });
  console.log(out);
}
