// Rice pest and disease assistant. Runs entirely in the browser: no server, no API key.
// Signs and their links to each pest follow the research knowledge base (v1.6);
// management advice is condensed from the IRRI Rice Knowledge Bank fact sheets.
// Every text is written [English, Indonesian].
(() => {
const IRRI = 'http://www.knowledgebank.irri.org/training/fact-sheets/pest-management/';
const PEST = {
  bph: { n: ['Brown planthopper', 'Wereng batang cokelat'], s: 'Nilaparvata lugens', u: 'insects/item/planthopper',
    re: /wereng(?! hijau)( batang)?( co(k|kl|kel)at)?|\bwbc\b|\bbph\b|plant ?hopper/,
    k: ['leaves yellow, then dry fast as if burned, often in a round patch, with small brown insects at the stem base', 'daun menguning lalu cepat kering seperti terbakar, sering membentuk petak bulat, dengan serangga cokelat kecil di pangkal batang'],
    m: [['Check the stem bases every week, and daily once numbers rise.', 'Periksa pangkal batang setiap minggu, dan setiap hari bila jumlahnya naik.'], ['Do not spray insecticide indiscriminately: it kills the natural enemies that keep planthoppers down.', 'Jangan sembarang menyemprot insektisida, karena musuh alami wereng ikut mati.'], ['Clear weeds and plant a resistant variety next season.', 'Bersihkan gulma dan tanam varietas tahan pada musim berikutnya.']] },
  rat: { n: ['Rice field rat', 'Tikus sawah'], s: 'Rattus argentiventer', u: 'rats/rodent-control-non-chemical-in-lowland-irrigated-rice', re: /tikus|\brats?\b|\bmouse\b|\bmice\b|rodent/,
    k: ['stems cut cleanly at about 45 degrees near the base, with footprints, runways or burrows nearby', 'batang terpotong bersih sekitar 45 derajat dekat pangkal, dengan jejak kaki, jalur lintasan, atau liang di dekatnya'],
    m: [['Work with neighbouring farms: rats move between fields.', 'Kendalikan bersama petani sekitar, karena tikus berpindah antarpetak.'], ['Plant within two weeks of the surrounding fields.', 'Tanam serempak, selisih paling lama dua minggu dengan lahan sekitar.'], ['Keep bunds and field edges clean, and look for active burrows early in the season.', 'Jaga pematang dan tepi sawah tetap bersih, dan cari liang aktif sejak awal musim.']] },
  borer: { n: ['Rice stem borer', 'Penggerek batang padi'], s: 'Scirpophaga, Chilo, Sesamia spp.', u: 'insects/item/stem-borer', re: /penggerek|stem ?borer|\bborers?\b/,
    k: ['a dead central shoot in young plants, or white empty panicles that pull out easily, with small holes in the stem', 'pucuk tengah mati pada tanaman muda, atau malai putih hampa yang mudah dicabut, dengan lubang kecil di batang'],
    m: [['Pick off and destroy egg masses in the seedbed and at transplanting.', 'Ambil dan musnahkan kelompok telur di persemaian dan saat tanam pindah.'], ['Plant at the same time as your neighbours, and split the nitrogen fertiliser.', 'Tanam serempak, dan berikan pupuk nitrogen secara bertahap.'], ['Harvest at ground level, then plough and flood the stubble to kill the larvae.', 'Panen rata tanah, lalu bajak dan genangi tunggul agar larvanya mati.']] },
  snail: { n: ['Golden apple snail', 'Keong mas'], s: 'Pomacea canaliculata', u: 'insects/item/golden-apple-snail', re: /keong|siput|snails?/,
    k: ['young seedlings missing or eaten in flooded spots, cut leaves floating, and pink egg masses above the water', 'bibit muda hilang atau termakan di bagian tergenang, potongan daun mengapung, dan telur merah muda di atas air'],
    m: [['Hand-pick snails and crush the pink eggs, best in the morning and afternoon.', 'Pungut keong dan hancurkan telur merah mudanya, paling baik pagi dan sore.'], ['Keep the water below 2 cm while plants are young: snails can hardly move in it.', 'Jaga air di bawah 2 cm saat tanaman muda, karena keong sulit bergerak.'], ['Set up bamboo stakes so the eggs collect in one place.', 'Pasang ajir bambu supaya telurnya terkumpul dan mudah diambil.']] },
  bug: { n: ['Rice bug', 'Walang sangit'], s: 'Leptocorisa oratorius', u: 'insects/item/rice-bug', re: /walang( sangit)?|rice ?bugs?/,
    k: ['empty or chalky grains at the milk stage, with slender insects on the panicle that smell strongly when disturbed', 'gabah hampa atau berkapur pada fase masak susu, dengan serangga ramping di malai yang berbau menyengat saat terganggu'],
    m: [['Clear weeds in and around the field, where the bugs multiply between seasons.', 'Bersihkan gulma di dalam dan sekitar sawah, tempatnya berkembang biak di antara musim.'], ['Plant at the same time as your neighbours.', 'Tanam serempak dengan lahan sekitar.'], ['Catch them with a net in the early morning or late afternoon while numbers are low.', 'Tangkap dengan jaring pada pagi atau sore hari selagi jumlahnya sedikit.']] },
  blb: { n: ['Bacterial leaf blight', 'Hawar daun bakteri'], s: 'Xanthomonas oryzae pv. oryzae', u: 'diseases/item/bacterial-blight', re: /hawar daun|kresek|\bhdb\b|\bblb\b|bacterial (leaf )?blight/,
    k: ['drying that starts at the leaf tip or edge and spreads as a grey, dry band, sometimes with yellowish ooze', 'kering yang mulai dari ujung atau tepi daun lalu melebar menjadi abu-abu, kadang disertai lendir kekuningan'],
    m: [['Plant a resistant variety: IRRI calls it the most reliable and cheapest control.', 'Tanam varietas tahan. Menurut IRRI, ini cara yang paling andal dan murah.'], ['Balance the fertiliser, especially nitrogen, and keep the field well drained.', 'Seimbangkan pupuk, terutama nitrogen, dan jaga drainase sawah.'], ['Remove weeds and plough under stubble and volunteer seedlings.', 'Bersihkan gulma, lalu benamkan tunggul dan bibit liar.']] },
  blast: { n: ['Rice blast', 'Blas'], s: 'Magnaporthe oryzae', u: 'diseases/item/blast-leaf-collar', re: /\bblast?\b/,
    k: ['diamond-shaped spots with a grey centre and brown edge, or a dark, weak panicle neck that breaks', 'bercak belah ketupat dengan bagian tengah abu-abu dan tepi cokelat, atau leher malai menghitam dan mudah patah'],
    m: [['Plant a resistant variety and use healthy seed.', 'Tanam varietas tahan dan pakai benih sehat.'], ['Split the nitrogen into two or more applications: too much makes blast worse.', 'Bagi pupuk nitrogen menjadi dua kali atau lebih, karena kelebihan nitrogen memperparah blas.'], ['Ask your extension officer whether a fungicide at heading is worthwhile.', 'Tanyakan ke penyuluh apakah fungisida saat keluar malai memang diperlukan.']] },
  sheath: { n: ['Sheath blight', 'Hawar pelepah'], s: 'Rhizoctonia solani', u: 'diseases/item/sheath-blight', re: /hawar pelepah|sheath blight/,
    k: ['oval, grey-centred patches with brown edges on the lower sheaths near the water line, spreading upwards', 'bercak oval bertepi cokelat dengan bagian tengah abu-abu di pelepah bawah dekat garis air, lalu menjalar ke atas'],
    m: [['Avoid too much fertiliser and very dense planting.', 'Hindari pupuk berlebihan dan jarak tanam yang terlalu rapat.'], ['Drain the field relatively early in the season.', 'Keringkan sawah relatif awal pada musim tanam.'], ['Control weeds, especially on the bunds.', 'Kendalikan gulma, terutama di pematang.']] },
  spot: { n: ['Brown spot', 'Bercak cokelat'], s: 'Bipolaris oryzae', u: 'diseases/item/brown-spot', re: /(penyakit )?bercak co(k|kl|kel)at|brown spots?/,
    k: ['many small round or oval brown spots, often where soil is poor or short of potassium', 'banyak bercak cokelat kecil berbentuk bulat atau oval, sering pada tanah miskin hara atau kurang kalium'],
    m: [['Improve the soil first: check nutrients and fertilise as needed.', 'Perbaiki tanah lebih dulu: periksa hara dan pupuk sesuai kebutuhan.'], ['Use a resistant variety.', 'Pakai varietas tahan.'], ['Treat seed in 53–54 °C water for 10–12 minutes, after soaking it in cold water for eight hours.', 'Rendam benih di air dingin delapan jam, lalu di air 53–54 °C selama 10–12 menit.']] },
  tungro: { n: ['Tungro', 'Tungro'], s: 'RTBV + RTSV', u: 'diseases/item/tungro', re: /tungro/,
    k: ['yellow to orange leaves on stunted plants with few tillers, in uneven patches; green leafhoppers spread it', 'daun kuning sampai oranye pada tanaman kerdil dengan sedikit anakan, membentuk petak tidak rata; ditularkan wereng hijau'],
    m: [['An infected plant cannot be cured, so prevention matters most.', 'Tanaman yang sudah terinfeksi tidak bisa disembuhkan, jadi pencegahan paling penting.'], ['Plant a resistant variety, at the same time as the surrounding fields.', 'Tanam varietas tahan, serempak dengan lahan sekitar.'], ['Plough in infected stubble right after harvest. Spraying the leafhoppers often does not help.', 'Segera bajak tunggul yang terinfeksi setelah panen. Menyemprot wereng hijau sering tidak efektif.']] },
};
// l: short label, q: question, w: how strongly a "yes" points to (or away from) each pest, need: only ask after this sign
const SIGN = {
  burn:   { l: ['Leaves dry as if burned', 'Daun kering seperti terbakar'], q: ['Did the leaves turn yellow and then dry quickly, as if burned?', 'Apakah daun menguning lalu cepat kering seperti terbakar?'], w: { bph: 3 }, re: /terbakar|gosong|hopper ?burn|\bburn(ed|t)?\b|scorch/ },
  patch:  { l: ['Damage in a local patch', 'Kerusakan membentuk petak'], q: ['Is the damage in one clear patch of the field?', 'Apakah kerusakannya mengumpul di satu petak yang jelas?'], w: { bph: 1.5, tungro: 1 }, re: /petak|spot[- ]like patch|\bpatch(es|y)?\b/ },
  hopper: { l: ['Small brown insects at the stem base', 'Serangga cokelat kecil di pangkal batang'], q: ['Tap the plant near its base. Do small brown insects drop onto the water?', 'Tepuk tanaman di dekat pangkalnya. Apakah serangga cokelat kecil berjatuhan ke air?'], w: { bph: 4 }, re: /(serangga|kutu)[^.,]{0,25}(pangkal|batang)|(insects?|bugs?)[^.,]{0,25}(base|stem)/ },
  cut:    { l: ['Stems cut at a slant', 'Batang terpotong miring'], q: ['Are stems cut cleanly near the base, at about 45 degrees?', 'Apakah batang terpotong bersih dekat pangkal, kira-kira 45 derajat?'], w: { rat: 3, borer: -2 }, re: /(batang|anakan|padi|tanaman)[^.,]{0,20}(terpotong|dipotong|putus|digigit)|terpotong miring|\b45\b|(stems?|tillers?|plants?)[^.,]{0,18}\bcut\b|cut (stems?|tillers?)/ },
  burrow: { l: ['Footprints or burrows', 'Jejak kaki atau liang'], q: ['Are there footprints, runways, droppings or burrows near the damage?', 'Apakah ada jejak kaki, jalur lintasan, kotoran, atau liang di dekat kerusakan?'], w: { rat: 4 }, re: /jejak|liang|lubang[^.,]{0,15}(tanah|pematang)|burrows?|footprints?|runways?|droppings/ },
  chewed: { l: ['Panicles missing or chewed', 'Malai hilang atau dikunyah'], q: ['Are grains or panicles missing, cut or chewed?', 'Apakah gabah atau malai hilang, terpotong, atau seperti dikunyah?'], w: { rat: 2.5, bug: -1 }, re: /dikunyah|(malai|gabah)[^.,]{0,12}(hilang|dimakan|habis)|chewed|(panicles?|grains?)[^.,]{0,12}(missing|eaten)/ },
  heart:  { l: ['Central shoot dead', 'Pucuk tengah mati'], q: ['In young plants, is the central shoot dry or dead?', 'Pada tanaman muda, apakah pucuk atau anakan tengahnya kering atau mati?'], w: { borer: 3 }, re: /sundep|dead ?heart|(pucuk|anakan( tengah)?)[^.,]{0,10}(mati|kering)|(cent(ral|re|er)) (shoot|tiller)/ },
  white:  { l: ['White, empty panicles', 'Malai putih dan hampa'], q: ['Are there white panicles with empty grains?', 'Apakah ada malai putih dengan gabah hampa?'], w: { borer: 2, blast: 1.5 }, re: /beluk|malai[^.,]{0,10}(memutih|putih)|white ?heads?|white panicles?|panicles?[^.,]{0,15}white/ },
  pull:   { l: ['White panicle pulls out easily', 'Malai putih mudah dicabut'], q: ['Pull a white panicle gently. Does it come out easily?', 'Tarik malai putih perlahan. Apakah mudah tercabut?'], w: { borer: 3, blast: -2.5 }, need: 'white', re: /mudah (di|ter)?cabut|pulls? out/ },
  hole:   { l: ['Small holes in the stem', 'Lubang kecil di batang'], q: ['Are there small holes, or sawdust-like droppings, on the damaged stems?', 'Apakah ada lubang kecil atau kotoran seperti serbuk pada batang yang rusak?'], w: { borer: 3 }, re: /(batang|anakan)[^.,]{0,18}(lubang|bolong|berlubang)|lubang[^.,]{0,14}batang|gerekan|frass|holes?[^.,]{0,14}stems?|stems?[^.,]{0,14}holes?/ },
  larva:  { l: ['A caterpillar inside the stem', 'Ulat di dalam batang'], q: ['Split a damaged stem. Is there a caterpillar or pupa inside?', 'Belah batang yang rusak. Apakah ada ulat atau kepompong di dalamnya?'], w: { borer: 4 }, re: /\bulat\b|larva|kepompong|caterpillar|\bpupae?\b/ },
  gone:   { l: ['Young seedlings missing', 'Bibit muda hilang'], q: ['Are young seedlings missing or eaten away?', 'Apakah bibit muda hilang atau habis termakan?'], w: { snail: 2.5, rat: 0.5 }, re: /bibit[^.,]{0,18}(hilang|habis|dimakan|termakan)|seedlings?[^.,]{0,18}(missing|gone|eaten|disappear)|missing seedlings?/ },
  float:  { l: ['Cut leaves floating', 'Potongan daun mengapung'], q: ['Are pieces of leaf or stem floating on the water?', 'Apakah ada potongan daun atau batang yang mengapung di air?'], w: { snail: 3 }, re: /mengapung|mengambang|floating/ },
  eggs:   { l: ['Pink egg masses', 'Telur merah muda'], q: ['Can you see pink egg masses above the water?', 'Apakah terlihat kelompok telur merah muda di atas air?'], w: { snail: 4 }, re: /telur[^.,]{0,20}(merah muda|pink)|pink[^.,]{0,10}eggs?/ },
  empty:  { l: ['Empty or chalky grains', 'Gabah hampa atau berkapur'], q: ['Are many grains empty, chalky or discoloured?', 'Apakah banyak gabah hampa, berkapur, atau berubah warna?'], w: { bug: 2.5 }, re: /hampa|kosong|berkapur|\bempty\b|chalky|unfilled/ },
  smell:  { l: ['Strong smell near the panicles', 'Bau menyengat di sekitar malai'], q: ['Is there a strong insect smell around the panicles?', 'Apakah ada bau serangga yang menyengat di sekitar malai?'], w: { bug: 4 }, re: /\bbau\b|berbau|menyengat|\bsmell|odou?r|stink/ },
  edge:   { l: ['Drying from leaf tip or edge', 'Kering dari ujung atau tepi daun'], q: ['Does the damage start at the leaf tip or edge and then spread?', 'Apakah gejalanya mulai dari ujung atau tepi daun lalu melebar?'], w: { blb: 3, blast: -1.5 }, re: /(ujung|tepi|pinggir)( daun)?|leaf (tips?|edges?|margins?)|(tips?|edges?) of (the )?lea(f|ves)/ },
  grey:   { l: ['Leaves turn dry and grey', 'Daun menjadi kering abu-abu'], q: ['Do affected leaves end up dry and greyish?', 'Apakah daun yang terserang akhirnya kering keabu-abuan?'], w: { blb: 2 }, re: /daun[^.,]{0,18}(abu|kelabu)|gr[ea]yish|gr[ea]y (and )?dry/ },
  ooze:   { l: ['Yellowish ooze from the leaf', 'Lendir kekuningan pada daun'], q: ['Put a cut leaf in clear water. Does whitish or yellowish ooze come out?', 'Celupkan potongan daun ke air jernih. Apakah keluar lendir putih kekuningan?'], w: { blb: 4 }, re: /lendir|eksudat|\booz(e|ing)\b/ },
  diamond:{ l: ['Diamond-shaped leaf spots', 'Bercak belah ketupat di daun'], q: ['Are the leaf spots diamond-shaped, with pointed ends?', 'Apakah bercak daunnya seperti belah ketupat dengan ujung meruncing?'], w: { blast: 3.5, blb: -2, spot: -2 }, re: /ketupat|gelendong|meruncing|diamond|spindle/ },
  neck:   { l: ['Dark, broken panicle neck', 'Leher malai hitam atau patah'], q: ['Is the panicle neck dark, and does it break easily?', 'Apakah leher malai menghitam dan mudah patah?'], w: { blast: 3.5, blb: -2 }, re: /leher|\bneck\b/ },
  round:  { l: ['Small round brown spots', 'Bercak cokelat bulat kecil'], q: ['Are the leaf spots small, brown and round or oval?', 'Apakah bercak daunnya kecil, cokelat, dan bulat atau oval?'], w: { spot: 3.5, blast: -2 }, re: /(bercak|bintik|spots?)[^.,]{0,25}(bulat|oval)|(round|oval|circular)[^.,]{0,14}spots?/ },
  husk:   { l: ['Dark spots on the grain', 'Bercak gelap pada gabah'], q: ['Are there brown or black spots on the grains too?', 'Apakah ada juga bercak cokelat atau hitam pada gabah?'], w: { spot: 2, bug: 1 }, re: /(bercak|bintik)[^.,]{0,14}(gabah|bulir|sekam)|spots?[^.,]{0,12}(grains?|husks?)/ },
  poor:   { l: ['Poor soil or drainage', 'Tanah miskin hara atau drainase buruk'], q: ['Is the soil poorly drained or short of nutrients, especially potassium?', 'Apakah drainasenya buruk atau tanahnya kurang hara, terutama kalium?'], w: { spot: 1.5, blb: -1 }, re: /kalium|kurang (hara|pupuk)|miskin hara|drainase buruk|potassium|poor (soil|drainage)/ },
  sheath: { l: ['Patches on the lower sheath', 'Bercak di pelepah bawah'], q: ['Are there patches on the lower leaf sheaths, near the bottom of the plant?', 'Apakah ada bercak di pelepah daun bagian bawah rumpun?'], w: { sheath: 3.5 }, re: /pelepah|sheaths?/ },
  line:   { l: ['Patches near the water line', 'Bercak dekat garis air'], q: ['Did those patches start near the water line and move up?', 'Apakah bercak itu mulai dekat garis air lalu menjalar ke atas?'], w: { sheath: 2 }, need: 'sheath', re: /garis air|permukaan air|water ?line/ },
  mould:  { l: ['White mould or small brown grains', 'Jamur putih atau butiran cokelat kecil'], q: ['Is there white mould, or small brown grains, on the sheath?', 'Apakah ada jamur putih atau butiran cokelat kecil di pelepah itu?'], w: { sheath: 3 }, need: 'sheath', re: /jamur|miseli|skleroti|mou?ld|myceli/ },
  orange: { l: ['Yellow or orange leaves', 'Daun kuning atau oranye'], q: ['Are the leaves yellow or orange?', 'Apakah daunnya kuning atau oranye?'], w: { tungro: 2, bph: 0.7, blb: 0.5 }, re: /kuning(?!an)|menguning|oranye|jingga|yellow(?!ish)|orange/ },
  stunt:  { l: ['Stunted plants', 'Tanaman kerdil'], q: ['Are the plants clearly shorter than healthy ones nearby?', 'Apakah tanamannya jelas lebih pendek daripada yang sehat di dekatnya?'], w: { tungro: 3.5 }, re: /kerdil|pendek|stunt|\bshort(er)?\b|dwarf/ },
  few:    { l: ['Few tillers', 'Anakan sedikit'], q: ['Do the plants have fewer tillers than usual?', 'Apakah jumlah anakannya lebih sedikit dari biasanya?'], w: { tungro: 2 }, re: /anakan[^.,]{0,14}(sedikit|berkurang|kurang)|few(er)? tillers/ },
  green:  { l: ['Small green leafhoppers', 'Wereng hijau kecil'], q: ['Are there small green leafhoppers on the plants?', 'Apakah ada wereng hijau kecil di tanaman?'], w: { tungro: 2.5 }, re: /wereng hijau|green ?leaf ?hoppers?/ },
  spots:  { l: ['Spots on the leaves', 'Bercak di daun'], w: { spot: 1, blast: 1 }, re: /bercak|bintik|\bspots?\b|lesions?/ },
};
const PART = {
  leaf:    { l: ['Leaf', 'Daun'], q: ['What do you see on the leaves?', 'Apa yang terlihat di daunnya?'], s: ['burn', 'edge', 'diamond', 'round', 'orange'] },
  stem:    { l: ['Stem', 'Batang'], q: ['What do you see on the stems?', 'Apa yang terlihat di batangnya?'], s: ['cut', 'hole', 'heart', 'sheath'] },
  panicle: { l: ['Panicle', 'Malai'], q: ['What do you see on the panicles?', 'Apa yang terlihat di malainya?'], s: ['white', 'empty', 'neck', 'chewed', 'smell'] },
  base:    { l: ['Base and water', 'Pangkal dan air'], q: ['What do you see at the base or in the water?', 'Apa yang terlihat di pangkal atau di air?'], s: ['hopper', 'gone', 'float', 'eggs', 'burrow'] },
};

/* ---- Reasoning ---- */
const ids = Object.keys(PEST);
const fresh = () => ({ a: {}, asked: 0, ask: null, last: null });
function rank(a) {
  return ids.map(p => { let s = 0; for (const f in a) { const w = SIGN[f].w[p] || 0; s += a[f] === 1 ? w : a[f] === -1 ? -w * 0.6 : 0; } return { p, s }; }).sort((x, y) => y.s - x.s);
}
const proof = (a, p) => Object.keys(a).filter(f => a[f] === 1 && SIGN[f].w[p] > 0);
// The question whose answer separates the current candidates best
function pick(a) {
  const r = rank(a), z = r.reduce((n, x) => n + Math.exp(x.s), 0); let best = null, top = 0.05;
  for (const f in SIGN) {
    const c = SIGN[f]; if (f in a || !c.q || (c.need && a[c.need] !== 1)) continue;
    let m = 0, v = 0; r.forEach(x => m += Math.exp(x.s) / z * (c.w[x.p] || 0)); r.forEach(x => v += Math.exp(x.s) / z * ((c.w[x.p] || 0) - m) ** 2);
    if (v > top) { top = v; best = f; }
  }
  return best;
}
const NO = /\b(tidak|tdk|nggak|gak|ga|tak|bukan|belum|tanpa|no|not|without|never|isn'?t|aren'?t|don'?t|doesn'?t)\b/;
function read(text) {
  const out = {};
  for (const f in SIGN) { const m = SIGN[f].re.exec(text); if (m) { const before = text.slice(0, m.index).split(/[.,;]|\b(?:tapi|tetapi|namun|but|dan|and)\b/).pop().split(/\s+/).slice(-4).join(' '); out[f] = NO.test(before) ? -1 : 1; } }
  if (out.spots && (out.diamond || out.round || out.husk || out.sheath)) delete out.spots;
  return out;
}
const named = text => ids.filter(p => PEST[p].re.test(text));

function next(st) {
  const r = rank(st.a), [x, y] = r, n = proof(st.a, x.p).length;
  const sure = n >= 2 && x.s >= 5 && x.s - y.s >= 2.5, q = sure || st.asked >= 7 ? null : pick(st.a);
  if (q) { st.ask = q; st.asked++; return { say: 'ask', f: q, first: st.asked === 1 }; }
  st.ask = null;
  const out = x.s < 3 || !n ? { say: 'unsure', two: r.filter(c => c.s > 0).slice(0, 2).map(c => c.p) } : { say: 'result', p: x.p, strong: sure, why: proof(st.a, x.p), other: y.s > 1.5 && x.s - y.s < 2.5 ? y.p : null };
  if (out.p) st.last = out.p;
  st.a = {}; st.asked = 0; return out;
}
function answer(st, v) { if (!st.ask) return { say: 'lost' }; st.a[st.ask] = v; st.ask = null; return next(st); }
function sign(st, f) { st.a = { [f]: 1 }; st.asked = 0; return next(st); }
function talk(st, raw) {
  const text = ' ' + raw.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ') + ' ';
  const words = text.trim().split(' ').length;
  if (st.ask && words <= 4) {
    if (/\b(tidak (yakin|tahu)|gak tahu|kurang tahu|entah|mungkin|not sure|don'?t know|maybe|unsure)\b/.test(text)) return answer(st, 0);
    if (/^ (ya|iya|yes|yep|yeah|betul|benar|ada|y)\b/.test(text)) return answer(st, 1);
    if (/^ (tidak|tdk|nggak|gak|ga|bukan|belum|no|nope|n)\b/.test(text)) return answer(st, -1);
  }
  if (/busuk pelepah|sheath rot/.test(text)) return { say: 'rot' };
  let who = named(text); const got = read(text);
  const fix = /atasi|kendali|basmi|cegah|\bobat|hilangkan|usir|racun|pestisida|insektisida|fungisida|semprot|\bcontrol|manage|treat|prevent|get rid|\bspray|pesticide|cure\b/.test(text);
  const dose = /dosis|takaran|merek|merk|\bdos(e|age)\b|\bbrand|berapa (ml|liter|gram)/.test(text);
  const asks = fix || dose || /\b(apa|apakah itu|jelaskan|ciri|gejala|penyebab|bagaimana|gimana|what|explain|symptoms?|signs?|causes?|how|tell me|about|tentang)\b/.test(text);
  if (who.length > 1 && /beda|banding|\bvs\b|versus|differ|compare/.test(text)) return { say: 'versus', two: who.slice(0, 2) };
  // "brown spots on the leaves" describes a sign; it does not name the disease
  if (who.includes('spot') && !asks && words > 3) who = who.filter(p => p !== 'spot');
  if (/\b(jagung|cabai|cabe|tomat|kedelai|kelapa|sawit|kopi|bawang|kentang|corn|maize|chil+i|tomato|soy|coffee|onion|potato|wheat)\b/.test(text)) return { say: 'crop' };
  if (who.length && (asks || !Object.keys(got).some(f => got[f] === 1 && !(f === 'spots' && who[0] === 'spot')))) { st.last = who[0]; st.a = {}; st.ask = null; st.asked = 0; return { say: 'info', p: who[0], fix, dose }; }
  if (Object.keys(got).length) { if (!st.ask && !st.asked) st.a = {}; Object.assign(st.a, got); st.ask = null; return next(st); }
  if (dose || fix) return st.last ? { say: 'info', p: st.last, fix: true, dose } : { say: 'which' };
  if (/\b(hai|halo|hallo|hi|hello|hey|assalam\w*|selamat (pagi|siang|sore|malam)|good (morning|afternoon|evening))\b/.test(text)) return { say: 'hello' };
  if (/terima ?kasih|makasih|thanks?|thank you/.test(text)) return { say: 'thanks' };
  if (/siapa (kamu|anda)|kamu (siapa|apa)|bisa apa|who are you|what (can|are) you|chatgpt|\bllm\b|\bai\b/.test(text)) return { say: 'who' };
  if (/daftar|semua hama|hama apa|penyakit apa|list|which pests/.test(text)) return { say: 'list' };
  return { say: 'lost' };
}
if (typeof module !== 'undefined') { module.exports = { talk, answer, sign, fresh, PEST, SIGN }; return; }

/* ---- Interface ---- */
const $ = s => document.querySelector(s), log = $('#talk'), form = $('#say'), box = $('#say input'), chips = $('#chips');
if (!log) return;
const L = () => document.documentElement.lang === 'id' ? 1 : 0, t = (e, i) => L() ? i : e, w = p => p[L()];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = d => window.dispatchEvent(new CustomEvent('world:padi', { detail: d }));
let st = fresh(), lines = [], busy = false, run = 0;
const low = s => s[0].toLowerCase() + s.slice(1), name = p => w(PEST[p].n);
const inline = p => /^(Tungro|Blas)$/.test(name(p)) ? name(p) : low(name(p));

// Each reply becomes { p: paragraphs, ul: list, link, chips }
function view(r) {
  const P = r.p && PEST[r.p], check = { t: t('Check my plant', 'Periksa tanaman saya'), go: 'start' };
  const how = p => ({ t: t('How to control it', 'Cara mengatasinya'), go: 'fix:' + p });
  switch (r.say) {
    case 'hello': return { p: [t('Hello, I am Padi. Tell me what is wrong with your rice, or tap a part of the plant.', 'Halo, saya Padi. Ceritakan masalah padi Anda, atau ketuk bagian tanamannya.')], chips: [check, { t: t('White, empty panicles', 'Malainya putih dan hampa'), say: 1 }, { t: t('Blast or brown spot?', 'Beda blas dan bercak cokelat?'), say: 1, as: t('Difference between blast and brown spot?', 'Apa beda blas dan bercak cokelat?') }, { t: t('What do you know?', 'Hama apa saja?'), go: 'list' }] };
    case 'start': return { p: [t('Where is the damage?', 'Di bagian mana kerusakannya?')], chips: Object.keys(PART).map(k => ({ t: w(PART[k].l), go: 'part:' + k })) };
    case 'part': return { p: [w(PART[r.k].q)], chips: [...PART[r.k].s.map(f => ({ t: w(SIGN[f].l), go: 'sign:' + f })), { t: t('Something else', 'Yang lain'), go: 'start' }] };
    case 'ask': return { p: [(r.first ? t('Let me check a few things. ', 'Saya periksa beberapa hal dulu. ') : '') + w(SIGN[r.f].q)], chips: [{ t: t('Yes', 'Ya'), go: 'yes' }, { t: t('No', 'Tidak'), go: 'no' }, { t: t('Not sure', 'Tidak yakin'), go: 'dunno' }] };
    case 'result': return { b: name(r.p), p: [(r.strong ? t('This fits well. What points to it:', 'Gejalanya cocok. Petunjuknya:') : t('This is the closest match, but the evidence is not strong yet. What points to it:', 'Ini yang paling mendekati, tetapi buktinya belum kuat. Petunjuknya:'))], ul: r.why.map(f => w(SIGN[f].l)),
      after: r.other && t(`It could also be ${inline(r.other)}: ${w(PEST[r.other].k)}.`, `Bisa juga ${inline(r.other)}: ${w(PEST[r.other].k)}.`), chips: [how(r.p), ...(r.other ? [{ t: t('Compare the two', 'Bandingkan keduanya'), go: `versus:${r.p},${r.other}` }] : []), { t: t('Check another', 'Periksa lagi'), go: 'start' }] };
    case 'unsure': return { p: [t('The signs do not point clearly to one pest, so I would rather not guess.', 'Gejalanya belum mengarah jelas ke satu hama, jadi saya tidak mau menebak.') + (r.two.length ? ' ' + t('Worth a closer look: ', 'Yang perlu dilihat lebih dekat: ') + r.two.map(inline).join(t(' and ', ' dan ')) + '.' : ''), t('Take a photo and a sample to your local extension officer.', 'Bawa foto dan contoh tanaman ke penyuluh pertanian setempat.')], chips: [{ t: t('Start again', 'Mulai lagi'), go: 'start' }, ...r.two.map(p => ({ t: name(p), go: 'info:' + p }))] };
    case 'info': return r.fix || r.dose ? { b: name(r.p), p: r.dose ? [t('I do not give product names or doses: follow the label and ask your extension officer. What helps first:', 'Saya tidak memberi merek atau dosis. Ikuti label dan tanyakan ke penyuluh. Yang lebih dulu membantu:')] : [t('What helps:', 'Yang bisa dilakukan:')], ul: P.m.map(w), link: IRRI + P.u, chips: [{ t: t('What are the signs?', 'Apa cirinya?'), go: 'info:' + r.p }, check] }
      : { b: name(r.p), i: P.s, p: [t('Look for ', 'Cirinya: ') + w(P.k) + '.'], link: IRRI + P.u, chips: [how(r.p), check] };
    case 'versus': return { p: [t('Here is how to tell them apart:', 'Begini cara membedakannya:')], ul: r.two.map(p => [name(p), w(PEST[p].k)]), chips: [...r.two.map(p => ({ t: name(p), go: 'info:' + p })), check] };
    case 'list': return { p: [t('I know five pests and five diseases of rice. Pick one to see it on the plant.', 'Saya mengenal lima hama dan lima penyakit padi. Pilih satu untuk melihatnya di tanaman.')], chips: ids.map(p => ({ t: name(p), go: 'info:' + p })) };
    case 'rot': return { p: [t('Sheath rot is a different disease from sheath blight, and I do not cover it. I can explain sheath blight, or check your plant.', 'Busuk pelepah berbeda dari hawar pelepah, dan belum saya kuasai. Saya bisa menjelaskan hawar pelepah atau memeriksa tanaman Anda.')], chips: [{ t: name('sheath'), go: 'info:sheath' }, check] };
    case 'which': return { p: [t('Which pest or disease do you mean? If you are not sure, let us check the plant first.', 'Hama atau penyakit yang mana? Kalau belum yakin, kita periksa tanamannya dulu.')], chips: [check, { t: t('Show the list', 'Lihat daftarnya'), go: 'list' }] };
    case 'crop': return { p: [t('I only know rice. For other crops, please ask your extension officer.', 'Saya hanya paham padi. Untuk tanaman lain, silakan tanya penyuluh.')], chips: [check] };
    case 'thanks': return { p: [t('You are welcome. I hope the harvest is good.', 'Sama-sama. Semoga panennya bagus.')], chips: [check] };
    case 'who': return { p: [t('I am a small rule-based assistant that runs inside this page. I match what you see against signs from Naufal’s rice research. I am not a language model, so I stick to rice pests.', 'Saya asisten kecil berbasis aturan yang berjalan di halaman ini. Saya mencocokkan yang Anda lihat dengan ciri dari riset padi Naufal. Saya bukan model bahasa, jadi hanya membahas hama padi.')], chips: [check, { t: t('What do you know?', 'Hama apa saja?'), go: 'list' }] };
    default: return { p: [t('I did not catch a rice symptom there. Try something like “leaves turn orange and plants are short”.', 'Saya belum menangkap gejala padinya. Coba misalnya “daun oranye dan tanaman kerdil”.')], chips: [check, { t: t('Show the list', 'Lihat daftarnya'), go: 'list' }] };
  }
}
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
function bubble(m) {
  if (m.me) return el('p', typeof m.me === 'function' ? m.me() : m.me, 'me');
  const v = view(m.r), d = el('div', '', 'bot');
  if (v.b) { d.append(el('b', v.b)); if (v.i) d.append(el('i', v.i)); }
  v.p.forEach(x => d.append(el('p', x)));
  if (v.ul) { const u = el('ul'); v.ul.forEach(x => { const li = el('li'); Array.isArray(x) ? li.append(el('strong', x[0] + ': '), x[1]) : li.append(x); u.append(li); }); d.append(u); }
  if (v.after) d.append(el('p', v.after));
  if (v.link) { const a = el('a', t('Source: IRRI', 'Sumber: IRRI')); a.href = v.link; a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
  return d;
}
function buttons() {
  chips.replaceChildren(); const m = lines[lines.length - 1]; if (busy || !m || m.me) return;
  view(m.r).chips.forEach((c, i) => { const b = el('button', c.t); b.type = 'button'; b.onclick = () => c.say ? send(c.as || c.t) : act(c.go, () => view(m.r).chips[i].t); chips.append(b); });
}
const down = () => { const last = log.lastElementChild; if (last) log.scrollTo({ top: log.scrollHeight - log.clientHeight, behavior: calm ? 'auto' : 'smooth' }); };
function paint() { log.replaceChildren(...lines.map(bubble)); buttons(); box.placeholder = t('Describe what you see', 'Tulis gejala yang terlihat'); log.scrollTop = log.scrollHeight; }
function reply(r) {
  busy = true; buttons(); const mine = ++run, dots = el('div', '', 'bot dots'); dots.append(el('s'), el('s'), el('s')); log.append(dots); down(); scene({ mood: 'think' });
  setTimeout(() => {
    if (mine !== run) return; dots.remove(); busy = false; const m = { r }; lines.push(m); log.append(bubble(m)); buttons(); down();
    scene({ mood: r.say === 'result' ? 'happy' : 'talk', pest: r.say === 'result' || r.say === 'info' ? r.p : ['start', 'part', 'hello', 'list'].includes(r.say) || r.first ? null : undefined, part: r.k || null });
  }, calm ? 0 : 650);
}
function send(text) { text = text.trim().slice(0, 300); if (!text || busy) return; add({ me: text }); reply(talk(st, text)); }
const add = m => { lines.push(m); log.append(bubble(m)); down(); };
function act(go, label) {
  if (busy) return; const [k, v] = go.split(':');
  const key = k === 'sign' ? () => w(SIGN[v].l) : k === 'part' ? () => w(PART[v].l) : k === 'info' ? () => name(v) : null;
  add({ me: key || label });
  if (k === 'yes' || k === 'no' || k === 'dunno') return reply(answer(st, { yes: 1, no: -1, dunno: 0 }[k]));
  if (k === 'sign') return reply(sign(st, v));
  if (k === 'versus') return reply({ say: 'versus', two: v.split(',') });
  st.a = {}; st.ask = null; st.asked = 0; if (k === 'info' || k === 'fix') st.last = v;
  reply(k === 'part' ? { say: 'part', k: v } : k === 'info' ? { say: 'info', p: v } : k === 'fix' ? { say: 'info', p: v, fix: true } : { say: k });
}
form.onsubmit = e => { e.preventDefault(); if (busy) return; const v = box.value; box.value = ''; send(v); };
document.querySelectorAll('#parts button').forEach(b => b.onclick = () => act('part:' + b.dataset.k));
$('#again').onclick = () => { run++; busy = false; st = fresh(); lines = [{ r: { say: 'hello' } }]; paint(); scene({ mood: 'talk', pest: null, part: null }); };
window.addEventListener('lang', paint);
lines.push({ r: { say: 'hello' } }); paint();
})();
