// Secret key demo. The steps follow the HySKG paper: measure, smooth (moving average), Gray code with 8 levels,
// Cascade correction, then hashing to 128 bits. The radio channel itself is simulated, and the message lock is a
// simple SHA-256 stream instead of AES.
{
const N = 640, PICK = 43, BITS = 128, WAVE = 12.5;           // readings, readings used, key bits, 2.4 GHz wavelength in cm
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const J0 = x => { let s = 0; for (let i = 0; i < 200; i++) s += Math.cos(x * Math.sin((i + 0.5) * Math.PI / 200)); return s / 200; };
const corr = (a, b) => { const n = a.length, m = v => v.reduce((x, y) => x + y) / n, ma = m(a), mb = m(b); let p = 0, q = 0, r = 0; for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; p += x * y; q += x * x; r += y * y; } return p / Math.sqrt(q * r); };

/* One walk through the field: a slowly fading channel, a second one that only the eavesdropper sees, and receiver noise. */
function walk(seed) {
  const r = rng(seed), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const fade = () => { const w = Array.from({ length: 24 }, () => [Math.cos(Math.PI * r()) * 0.16, 2 * Math.PI * r()]); return Array.from({ length: N + 60 }, (_, i) => w.reduce((s, [f, p]) => s + Math.cos(f * i + p), 0) / Math.sqrt(12)); };
  return { h: fade(), e: fade(), n: [0, 1, 2].map(() => Array.from({ length: N + 60 }, g)) };
}
function smooth(v, w) { const o = []; let s = 0; for (let i = 0; i < N + w - 1; i++) { s += v[i]; if (i >= w) s -= v[i - w]; if (i >= w - 1) o.push(s / w); } return o; }
function bits(v) {
  const lo = Math.min(...v), step = (Math.max(...v) - lo) / 8, o = [];
  for (let i = 0; i < PICK; i++) { const q = Math.min(7, Math.floor((v[Math.floor((i + 0.5) * N / PICK)] - lo) / step)), c = q ^ q >> 1; o.push(c >> 2 & 1, c >> 1 & 1, c & 1); }
  return o.slice(0, BITS);
}
/* Cascade: compare the parity of blocks, search inside a block that differs, then look back at earlier passes. */
function cascade(a, b0, seed) {
  const b = b0.slice(), r = rng(seed), passes = []; let asked = 0;
  const odd = x => x.reduce((s, i) => s ^ a[i] ^ b[i], 0), wrong = a.reduce((s, x, i) => s + (x ^ b[i]), 0);
  const find = x => { while (x.length > 1) { const m = x.length >> 1; asked++; x = odd(x.slice(0, m)) ? x.slice(0, m) : x.slice(m); } b[x[0]] ^= 1; return x[0]; };
  let size = Math.max(3, Math.round(0.73 / Math.max(wrong / BITS, 0.02)));
  for (let p = 0; p < 6; p++) {
    const order = Array.from({ length: BITS }, (_, i) => i);
    if (p) for (let i = BITS - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const blocks = []; for (let i = 0; i < BITS; i += size) blocks.push(order.slice(i, i + size));
    asked += blocks.length; passes.push(blocks);
    for (let again = true; again;) { again = false; for (const q of passes) for (const x of q) if (odd(x)) { find(x); again = true; } }
    size = Math.min(size * 2, 64);
  }
  return { b, asked, wrong };
}
function sha256(bytes) {
  const K = [], H = [], root = (n, p) => (Math.pow(n, p) % 1) * 4294967296 | 0;
  for (let n = 2; K.length < 64; n++) { let prime = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; } if (prime) { if (H.length < 8) H.push(root(n, 1 / 2)); K.push(root(n, 1 / 3)); } }
  const m = [...bytes, 128]; while (m.length % 64 !== 56) m.push(0);
  const L = bytes.length * 8; m.push(0, 0, 0, 0, L >>> 24 & 255, L >>> 16 & 255, L >>> 8 & 255, L & 255);
  const rot = (x, n) => x >>> n | x << 32 - n;
  for (let o = 0; o < m.length; o += 64) {
    const w = []; for (let i = 0; i < 16; i++) w[i] = m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ x >>> 3) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ y >>> 10) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) { const t1 = h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, t2 = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0; h = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0; }
    [a, b, c, d, e, f, g, h].forEach((x, i) => H[i] = H[i] + x | 0);
  }
  return H.flatMap(x => [x >>> 24 & 255, x >>> 16 & 255, x >>> 8 & 255, x & 255]);
}
const key = b => { const o = []; for (let i = 0; i < BITS; i += 8) o.push(parseInt(b.slice(i, i + 8).join(''), 2)); return sha256(o).slice(0, 16); };
const lock = (k, bytes) => { const pad = [...sha256([...k, 1]), ...sha256([...k, 2]), ...sha256([...k, 3])]; return bytes.map((x, i) => x ^ pad[i % pad.length]); };

/* far: metres between the two devices, near: centimetres from the edge node to the eavesdropper, w: readings per average */
function run(way, far, near, w) {
  const noise = Math.sqrt(0.2 + (far / 50) ** 1.6 * 1.15), rho = J0(2 * Math.PI * near / WAVE), rest = Math.sqrt(Math.max(0, 1 - rho * rho));
  const raw = [way.h.map((h, i) => h + noise * way.n[0][i]), way.h.map((h, i) => h + noise * way.n[1][i]), way.h.map((h, i) => rho * h + rest * way.e[i] + noise * way.n[2][i])];
  const flat = raw.map(v => smooth(v, w)), k = flat.map(bits), fix = cascade(k[0], k[1], 7);
  const same = k[2].reduce((s, x, i) => s + (x === k[0][i]), 0);
  // Too noisy when repairing the bits would give away more than the key holds, or when repair fails.
  const good = fix.asked < BITS && fix.b.every((x, i) => x === k[0][i]);
  return { raw, flat, bits: k, fix, good, close: same / BITS > 0.75, same, before: corr(raw[0].slice(0, N), raw[1].slice(0, N)), after: corr(flat[0], flat[1]), keys: [key(k[0]), key(fix.b), key(k[2])] };
}
if (typeof module !== 'undefined') module.exports = { walk, run, sha256, lock };

if (typeof document !== 'undefined') {
const $ = s => document.querySelector(s), { t } = i18n;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const far = $('#k-far'), near = $('#k-near'), win = $('#k-win'), chart = $('#k-chart'), color = ['#b6e07a', '#ffe7a3', '#ff9b86'];
let seed = 20, way = walk(seed), now = null, shown = still ? 1 : 0, frame = 0;
const hex = k => k.map(b => b.toString(16).padStart(2, '0')).join('').replace(/.{4}(?=.)/g, '$& ');
const chars = s => [...s].map(c => c.charCodeAt(0));

function draw() {
  const r = chart.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2), W = r.width, H = r.height; if (!W) return;
  chart.width = W * d; chart.height = H * d;
  const c = chart.getContext('2d'); c.scale(d, d);
  const lane = (v, col, width, alpha) => {
    c.beginPath(); const n = Math.floor(N * shown);
    for (let i = 0; i < n; i += 2) c.lineTo(i / N * W, H / 2 - v[i] * H / 6.4);
    c.strokeStyle = col; c.lineWidth = width; c.globalAlpha = alpha; c.stroke(); c.globalAlpha = 1;
  };
  c.lineJoin = 'round';
  lane(now.raw[0], color[0], 1, 0.22); lane(now.raw[1], color[1], 1, 0.22);
  lane(now.flat[2], color[2], 2.5, 1); lane(now.flat[0], color[0], 3, 1); lane(now.flat[1], color[1], 3, 1);
}
function play() { cancelAnimationFrame(frame); if (still) { shown = 1; return draw(); } const t0 = performance.now(); const step = n => { shown = Math.min(1, (n - t0) / 1600); draw(); if (shown < 1) frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step); }

function show(speak) {
  const f = +far.value, e = +near.value, w = +win.value;
  now = run(way, f, e, w);
  const { good, close, bits: b, fix, same, keys } = now;
  $('#k-far-o').textContent = f + ' m'; $('#k-near-o').textContent = e + ' cm'; $('#k-win-o').textContent = w === 1 ? t('off', 'mati') : w + t(' readings', ' pembacaan');
  // Picture: the edge node stays, the phone and the eavesdropper move.
  const x = 560 - 90 - (f - 5) / 55 * 330;
  $('#k-a').setAttribute('transform', `translate(${x} 78)`); $('#k-e').setAttribute('transform', `translate(${606 + e / 60 * 90} 78)`);
  $('#k-link').setAttribute('x1', x + 26);
  $('#k-corr').textContent = t(`The two devices agree ${now.before.toFixed(2)} before smoothing and ${now.after.toFixed(2)} after, where 1.00 is identical.`, `Kemiripan kedua perangkat ${now.before.toFixed(2)} sebelum dihaluskan dan ${now.after.toFixed(2)} sesudahnya. Nilai 1.00 berarti identik.`);
  const row = (v, i) => `<span>${v.slice(0, 32).map((q, j) => `<i${i && q !== b[0][j] ? ' class="x"' : ''}>${q}</i>`).join('')}</span>`;
  $('#k-bits').innerHTML = [t('Phone', 'Ponsel'), t('Edge node', 'Node edge'), t('Eavesdropper', 'Penyadap')].map((n, i) => `<b>${n}</b>${row(b[i], i)}`).join('');
  $('#k-fix').textContent = good
    ? t(`${fix.wrong} of 128 bits differed. The devices compared ${fix.asked} yes-or-no checksums and repaired them all, without sending the bits themselves.`, `${fix.wrong} dari 128 bit berbeda. Kedua perangkat membandingkan ${fix.asked} checksum ya atau tidak dan memperbaiki semuanya, tanpa mengirim bitnya.`)
    : t(`${fix.wrong} of 128 bits differed. Repairing that many would give away too much, so this measurement is thrown out.`, `${fix.wrong} dari 128 bit berbeda. Memperbaiki sebanyak itu akan membocorkan terlalu banyak, jadi pengukuran ini dibuang.`);
  const text = t('Open sluice gate 3 at 05:30', 'Buka pintu air 3 pukul 05:30'), sent = lock(keys[0], chars(text)), read = k => lock(k, sent).map(c => c > 31 && c < 127 ? String.fromCharCode(c) : '·').join('');
  const box = (n, k, m, cls) => `<div class="${cls}"><b>${n}</b><code>${k}</code><p>${m}</p></div>`;
  $('#k-out').innerHTML = good
    ? box(t('Phone sends', 'Ponsel mengirim'), hex(keys[0]), text, '') + box(t('Edge node reads', 'Node edge membaca'), hex(keys[1]), lock(keys[1], sent).map(c => String.fromCharCode(c)).join(''), '') + box(t('Eavesdropper reads', 'Penyadap membaca'), hex(keys[2]), read(keys[2]).replace(/&/g, '&amp;').replace(/</g, '&lt;'), 'bad')
    : `<p class="none">${t('No key, so nothing is sent.', 'Tidak ada kunci, jadi tidak ada yang dikirim.')}</p>`;
  const verdict = !good ? t('Too noisy for a key. Move the devices closer or smooth more.', 'Terlalu banyak derau untuk membuat kunci. Dekatkan perangkat atau tambah penghalusan.')
    : close ? t(`The key works, but the eavesdropper is so close that they match ${Math.round(same / 1.28)}% of the bits. A real system should not trust this key.`, `Kuncinya berfungsi, tetapi penyadap begitu dekat sehingga ${Math.round(same / 1.28)}% bitnya cocok. Sistem sungguhan sebaiknya tidak memakai kunci ini.`)
    : t(`Same key on both devices. The eavesdropper matches ${Math.round(same / 1.28)}% of the bits, close to a coin toss.`, `Kunci di kedua perangkat sama. Bit penyadap cocok ${Math.round(same / 1.28)}%, nyaris seperti menebak dengan koin.`);
  $('#k-say').textContent = verdict; $('#k-say').className = !good || close ? 'warn' : 'fine';
  if (speak) $('#k-live').textContent = verdict;
  draw();
}
for (const s of [far, near, win]) { s.oninput = () => { cancelAnimationFrame(frame); shown = 1; show(); }; s.onchange = () => show(true); }
$('#k-new').onclick = () => { way = walk(++seed * 977); show(true); play(); };
addEventListener('lang', () => show()); new ResizeObserver(draw).observe(chart);
show();
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: 0.4 }).observe(chart);
}
}
