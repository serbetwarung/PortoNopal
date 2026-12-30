// Page behaviour and the lists that are easiest to edit as data.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const send = (n, detail) => window.dispatchEvent(new CustomEvent('world:' + n, { detail }));

const { t, store } = i18n;  // see lang.js

/* ---- Hero tour ---- */
const places = {
  unit: ['The RIKUB unit', 'A handheld with a touchscreen, ESP32 port and 315 MHz antenna connector, shown here from its real 3D model.', '#r-unit', 'Alat RIKUB', 'Alat genggam dengan layar sentuh, port ESP32, dan konektor antena 315 MHz, ditampilkan dari model 3D aslinya.'],
  padi: ['Padi, the field robot', 'I patrol the bunds and look for pests. Tell me what is wrong with your rice, and I will help you work out what it is.', '#padi', 'Padi, robot penjaga sawah', 'Saya berkeliling pematang mencari hama. Ceritakan masalah padi Anda, nanti saya bantu cari tahu penyebabnya.'],
  drone: ['Drone mapping', 'I survey rice fields from the air and turn the photos into crop health maps. Watch the scan: green is healthy, red is not.', '#r-drone', 'Pemetaan drone', 'Saya menyurvei sawah dari udara dan mengubah fotonya menjadi peta kesehatan tanaman. Lihat pemindaiannya: hijau berarti sehat, merah berarti tidak.'],
  keys: ['Secret keys from radio', 'Two nodes measure the same channel and arrive at the same key, without ever sending it. Try it yourself with three sliders.', '#keys', 'Kunci rahasia dari radio', 'Dua node mengukur kanal yang sama dan memperoleh kunci yang sama, tanpa pernah mengirimkannya. Coba sendiri dengan tiga penggeser.'],
  phone: ['Testing a mobile wallet', 'Four months of end-to-end QA on DarbeCoin: sign-up, OTP, QR payments, top-ups and point of sale.', '#w-qa', 'Menguji dompet digital', 'Empat bulan QA menyeluruh untuk DarbeCoin: pendaftaran, OTP, pembayaran QR, isi saldo, dan kasir.'],
  cloud: ['Cloud on AWS', 'An internship in cloud architecture, and an AI chatbot for early diabetes risk built on AWS services.', '#w-cloud', 'Cloud di AWS', 'Magang arsitektur cloud, dan chatbot AI untuk deteksi dini risiko diabetes yang dibangun dengan layanan AWS.'],
  hut: ['Teaching', 'Lectures and lab sessions on physical layer security for undergraduates at PENS.', '#w-teach', 'Mengajar', 'Kuliah dan sesi lab keamanan lapisan fisik untuk mahasiswa sarjana di PENS.'],
  ship: ['Cyber security at a shipyard', 'Vulnerability assessments and security policy during an internship at PT PAL Indonesia.', '#w-cyber', 'Keamanan siber di galangan kapal', 'Asesmen kerentanan dan kebijakan keamanan selama magang di PT PAL Indonesia.'],
  expo: ['Campus Expo', 'I chaired the 2022 event, from the first plan to the closing day.', '#campus', 'Campus Expo', 'Saya menjadi ketua pelaksana pada 2022, dari rencana awal hingga hari penutupan.']
};
const order = Object.keys(places), card = $('#card'), pins = $$('#pins button');
let now = null;
function show(id, focus = true) {
  now = id; send('go', id);
  pins.forEach(p => p.setAttribute('aria-pressed', p.dataset.p === id));
  card.hidden = !id;
  if (!id) return;
  if (id === 'drone' && focus && $('#ndvi').getAttribute('aria-pressed') !== 'true') $('#ndvi').click();
  const [en, enText, href, idn, idText] = places[id];
  card.querySelector('h2').textContent = t(en, idn); card.querySelector('p').textContent = t(enText, idText); card.querySelector('a').href = href; card.querySelector('a').textContent = id === 'padi' ? t('Ask Padi', 'Tanya Padi') : t('Read more', 'Selengkapnya');
  if (focus) card.querySelector('h2').focus({ preventScroll: true });
  if (id && card.getBoundingClientRect().bottom > innerHeight) card.scrollIntoView({ block: 'end' });  // short phones
}
pins.forEach(p => p.onclick = () => show(p.dataset.p === now ? null : p.dataset.p));
$('#tour').onclick = () => show(order[0]);
$('#next').onclick = () => show(order[(order.indexOf(now) + 1) % order.length]);
$('#back').onclick = () => { show(null); $('#tour').focus({ preventScroll: true }); };
addEventListener('world:pick', e => show(e.detail));
addEventListener('keydown', e => { if (e.key === 'Escape' && now && !$('#zoom').open) $('#back').click(); });
const ndviText = () => $('#ndvi').textContent = $('#ndvi').getAttribute('aria-pressed') === 'true' ? t('Back to green', 'Kembali hijau') : t('Scan crop health', 'Pindai kesehatan padi');
$('#ndvi').onclick = e => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on);
  ndviText();
  send('ndvi', on);
};

/* ---- Solid menu once the hero has scrolled away ---- */
new IntersectionObserver(([e]) => $("nav").classList.toggle("bar", !e.isIntersecting), { rootMargin: "-70px 0px 0px" }).observe($("#top"));

/* ---- Day and night in the 3D scene; the last choice is remembered ---- */
let dark = store.get('sky') === 'night';
function nightText() {
  $('#top').classList.toggle('night', dark);
  $('#night').setAttribute('aria-pressed', dark);
  $('#night').textContent = dark ? t('Day mode', 'Mode siang') : t('Night mode', 'Mode malam');
}
$('#night').onclick = () => { dark = !dark; store.set('sky', dark ? 'night' : 'day'); nightText(); send('night', dark); };

/* ---- Aerial photo / NDVI slider ---- */
const slider = $('#slider'), set = () => slider.parentElement.style.setProperty('--x', slider.value + '%');
slider.oninput = set; set();

/* ---- Lightbox ---- */
const zoom = $('#zoom');
const open = (src, text) => { zoom.querySelector('img').src = src; zoom.querySelector('img').alt = text; zoom.querySelector('span').textContent = text; zoom.showModal(); };
zoom.onclick = e => { if (e.target === zoom || e.target.tagName === 'BUTTON') zoom.close(); };

/* ---- App screens ---- */
const screens = [['Onboarding', 'Perkenalan'], ['Home', 'Beranda'], ['Top-up amounts', 'Pilihan isi saldo'], ['Sales summary', 'Ringkasan penjualan'], ['Rewards', 'Hadiah']];
function drawScreens() {
$('#fan').innerHTML = screens.map((s, i) => [t(...s), i]).map(([s, i]) => `<button type="button" style="--i:${i - 2};--z:${Math.abs(i - 2)}" data-t="DarbeCoin: ${s}" aria-label="${t('Enlarge', 'Perbesar')}: ${s}"><img loading="lazy" src="assets/qa${i + 1}.webp" alt=""></button>`).join('');
$$('#fan button').forEach((b, i) => b.onclick = () => open(`assets/qa${i + 1}.webp`, b.dataset.t));
}

/* ---- Organisations ---- */
const drawOrgs = () => $('#orgs').innerHTML = [
  ['2024', 'Publication, decoration and documentation, Campus Expo', 'Visual design, event documentation and publication materials', 'Publikasi, dekorasi, dan dokumentasi, Campus Expo', 'Desain visual, dokumentasi acara, dan materi publikasi'],
  ['2023', 'Public relations coordinator, TRI Expo', 'Media, sponsors and partners', 'Koordinator humas, TRI Expo', 'Media, sponsor, dan mitra'],
  ['2023', 'Equipment staff, telecommunications student association', 'Availability and condition of event equipment', 'Staf perlengkapan, himpunan mahasiswa telekomunikasi', 'Ketersediaan dan kelayakan peralatan acara'],
  ['2023', 'Master of ceremony, telecommunications student association', 'Hosted events and kept the audience engaged', 'Pembawa acara, himpunan mahasiswa telekomunikasi', 'Memandu acara dan menjaga antusiasme peserta'],
  ['2022–2024', 'Entrepreneurship staff, telecommunications student association', 'Budgets, timelines and product design', 'Staf kewirausahaan, himpunan mahasiswa telekomunikasi', 'Anggaran, jadwal, dan desain produk'],
  ['2021–now', 'Staff, PENS Mojokerto student association', 'Work programme and events', 'Staf, Himpunan Mahasiswa PENS Mojokerto', 'Program kerja dan acara'],
  ['2019–2020', 'Head of the student council, SMA Negeri 1 Kutorejo', 'Work programmes and student representation', 'Ketua OSIS, SMA Negeri 1 Kutorejo', 'Program kerja dan perwakilan siswa'],
  ['2019–2020', 'Member, Mojokerto student council presidents network (IKOM)', 'Student leadership programmes across Mojokerto', 'Anggota, Ikatan Ketua OSIS Mojokerto (IKOM)', 'Program kepemimpinan pelajar se-Mojokerto'],
  ['2018–2019', 'Vice president of the student council, SMA Negeri 1 Kutorejo', 'Coordinated younger members and work programmes', 'Wakil ketua OSIS, SMA Negeri 1 Kutorejo', 'Mengoordinasi anggota muda dan program kerja']
].map(([y, a, b, c, d]) => `<li>${y.replace('now', t('now', 'kini'))}<span><b>${t(a, c)}</b>${t(b, d)}</span></li>`).join('');

/* ---- Certificates: [file, title, issuer and date, group] ---- */
const certs = [
  ['1787510303043', 'IES 2026, presenter', 'International Electronics Symposium', 'Conferences'],
  ['1787510158484', 'IES 2026, author', 'International Electronics Symposium', 'Conferences'],
  ['certificate-cert-no-icast-es-2026-046', 'ICAST-ES 2026, author', 'October 2026', 'Conferences'],
  ['msib-pt-itm-cloud', 'AWS CendekiAwan: Cloud Architecture', 'TIMCorp-Academy, December 2024', 'Cloud and network'],
  ['jna-digitalent', 'Junior Network Administrator', 'Kominfo, August 2024', 'Cloud and network'],
  ['qa-prodemy', 'Software Quality Assurance', 'Prodemy, February 2025', 'Quality assurance'],
  ['basic-qa-automation', 'Basic QA Automation (8 courses)', 'MySkill, February 2025', 'Quality assurance'],
  ['qa-test-activity', 'QA Test Activity (5 courses)', 'MySkill, February 2025', 'Quality assurance'],
  ['bug-advocate', 'Bug Advocate', 'MySkill, February 2025', 'Quality assurance'],
  ['git-introduction', 'Git Introduction', 'MySkill, February 2025', 'Quality assurance'],
  ['git-collaboration', 'Git Collaboration', 'MySkill, February 2025', 'Quality assurance'],
  ['test-scenario-test-case', 'Test Scenario and Test Case', 'MySkill, February 2025', 'Quality assurance'],
  ['test-organization', 'Test Organization', 'MySkill, February 2025', 'Quality assurance'],
  ['test-planning', 'Test Planning', 'MySkill, January 2025', 'Quality assurance'],
  ['static-testing', 'Static Testing', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-automation-testing', 'Automation Testing', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-functional-test', 'Functional Test', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-test-design', 'Test Design', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-test-level', 'Test Level and Test Type', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-fundamental', 'Quality Assurance Fundamental', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-sdlc', 'Quality Assurance in SDLC', 'MySkill, January 2025', 'Quality assurance'],
  ['qa-preparation', 'Quality Assurance Career Preparation', 'MySkill, January 2025', 'Quality assurance']
];
const groupId = { Highlights: 'Pilihan', Conferences: 'Konferensi', 'Cloud and network': 'Cloud dan jaringan', 'Quality assurance': 'Quality assurance' };
const local = s => i18n.lang === 'en' ? s : s.replace('January', 'Januari').replace('February', 'Februari').replace('August', 'Agustus').replace('October', 'Oktober').replace('December', 'Desember').replace('courses', 'kursus').replace(', author', ', penulis');
let group = 'Highlights';
const groups = ['Highlights', 'Conferences', 'Cloud and network', 'Quality assurance'];
const grid = $('#grid');
function list(g) {
  group = g;
  const rows = g === groups[0] ? certs.slice(0, 8) : certs.filter(c => c[3] === g);
  grid.innerHTML = rows.map(c => `<button type="button" data-f="${c[0]}" aria-label="${t('Enlarge', 'Perbesar')}: ${local(c[1])}"><span><img loading="lazy" src="assets/cert/${c[0]}.webp" alt=""></span><b>${local(c[1])}</b><small>${local(c[2])}</small></button>`).join('');
  $$('#pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
}
const drawPick = () => $('#pick').innerHTML = groups.map(g => `<button type="button" data-g="${g}">${t(g, groupId[g])} (${g === groups[0] ? 8 : certs.filter(c => c[3] === g).length})</button>`).join('');
$('#pick').onclick = e => { const b = e.target.closest('button'); if (b) list(b.dataset.g); };
grid.onclick = e => { const b = e.target.closest('button'); if (b) open(`assets/cert/${b.dataset.f}.webp`, b.querySelector('b').textContent + '. ' + b.querySelector('small').textContent); };
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  grid.onpointermove = e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, i = b.querySelector('img').style;
    i.setProperty('--rx', x); i.setProperty('--ry', -y); i.setProperty('--rd', Math.hypot(x, y) * 34 + 'deg');
  };
  grid.onpointerout = e => { const b = e.target.closest('button'); if (b && !b.contains(e.relatedTarget)) b.querySelector('img').style.setProperty('--rd', '0deg'); };
}
function render() { ndviText(); nightText(); drawScreens(); drawOrgs(); drawPick(); list(group); if (now) show(now, false); }
window.addEventListener('lang', render);
render();
}
