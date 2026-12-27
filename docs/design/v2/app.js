{
/* Prototype only: plain script, data from build-data.ts, reader's own things in localStorage. */
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view'), sheet = $('#sheet'), scrim = $('#scrim'), bar = $('#bar'), tabs = $('#tabs');
const n = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const HON = { l: 'رحمہ اللہ', r: 'رضی اللہ عنہ', R: 'رضی اللہ عنہا', q: 'رضی اللہ عنہما', p: 'رضی اللہ عنہم', e: 'علیہ السلام', E: 'علیہ الصلاۃ والسلام', f: 'علیہم السلام', s: 'ﷺ', a: 'ﷺ', b: 'رضی اللہ عنہ', n: 'رحمہم اللہ', m: 'رحمہما اللہ' };
const PUA = /[\uE041-\uE07A]/g;
const key = (c) => String.fromCharCode(c.charCodeAt(0) - 0xe000);
const plain = (s) => s.replace(PUA, (c) => HON[key(c)] || '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tx = (s) => esc(s).replace(PUA, (c) => `<i class="ho" role="img" aria-label="${HON[key(c)]}">${key(c)}</i>`);
const RUL = {
  fabricated: 'من گھڑت یا جو من گھڑت کے معنی میں ہو',
  'very-weak': 'شدید ضعیف یا جو اس کے معنی میں ہو',
  'no-chain': 'سندا نہیں ملتی یا جو اس کے معنی میں ہو',
  other: 'دیگر',
};
const col = (r) => `--c:var(--${RUL[r] ? r : 'other'})`;
const rul = (r) => (RUL[r] ? `<span class="rul" style="${col(r)}"><i></i>${RUL[r]}</span>` : '');
const BIND = ['#0f5c5a', '#7d2433', '#27477a', '#5c6420', '#8a4a17', '#4b3270', '#1d6a48', '#96352a', '#23586f', '#6d4a2b', '#6b2358', '#33513a', '#3d4a9a', '#80600f', '#2c3a42', '#5a2b22', '#1b4a63'];

const P = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', book: 'M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.200M17.500 14.300c2.300.7 3.500 2.700 3.500 5.700',
  save: 'M6 4h12v16l-6-4.500L6 20z', back: 'M9 5l7 7-7 7', go: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6L6 18', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500v5M8 14.500v5',
  list: 'M4 6h16M4 12h16M4 18h10', share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v7h14v-7', note: 'M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6M9 13h3', type: 'M4 19L10 5l6 14M6.200 14h7.600M18 11v8M15.500 13.500h5',
  copy: 'M8 8h11v12H8zM5 16V4h11', check: 'M5 12.500l5 5L19 7', folder: 'M3 6h6l2 2.500h10V19H3z', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
};
const ic = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
/* One drawn ornament (a shamsa, the medallion of manuscript bindings), used at several crops. */
const petals = (c, r1, r2, w, off = 0) => Array.from({ length: c }, (_, i) => `<path transform="rotate(${(360 / c) * i + off})" d="M0 ${-r1}C${w} ${-(r1 + r2) / 2.1} ${w * 0.7} ${-r2 * 0.92} 0 ${-r2}C${-w * 0.7} ${-r2 * 0.92} ${-w} ${-(r1 + r2) / 2.1} 0 ${-r1}Z"/>`).join('');
const SH = `<svg class="sh" viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.300"><circle r="12"/><g fill="currentColor" fill-opacity=".35">${petals(8, 12, 40, 15)}</g>${petals(16, 34, 64, 12, 11.25)}<circle r="66"/><circle r="70"/><g fill="currentColor" fill-opacity=".25">${petals(16, 70, 90, 11)}</g>${petals(16, 88, 99, 3)}</svg>`;

/* The core's normaliser, in short: marks dropped, letter variants folded. */
const FOLD = { 'ك': 'ک', 'ي': 'ی', 'ى': 'ی', 'ئ': 'ی', 'ۓ': 'ے', 'ؤ': 'و', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ه': 'ہ', 'ة': 'ہ', 'ۃ': 'ہ', 'ۂ': 'ہ', 'ۀ': 'ہ' };
const DROP = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\uE000-\uE0FF]/;
const fold = (c) => (DROP.test(c) ? '' : FOLD[c] || c.normalize('NFKC').toLowerCase());
const norm = (s) => [...s].map(fold).join('').replace(/\s+/g, ' ').trim();
function lit(s, words) {
  if (!words.length) return tx(s);
  const map = []; let t = '';
  [...s].reduce((at, c) => { for (const f of fold(c)) { t += f; map.push(at); } return at + c.length; }, 0);
  const on = new Set();
  for (const w of words) for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1)) for (let k = map[i]; k <= map[i + w.length - 1]; k++) on.add(k);
  let out = '', run = '', was = false;
  for (let i = 0; i <= s.length; i++) {
    if (i === s.length || on.has(i) !== was) { out += was ? `<mark>${tx(run)}</mark>` : tx(run); run = ''; was = on.has(i); }
    run += s[i] ?? '';
  }
  return out;
}

/* The reader's own things */
const KEY = 'tehqeeqat-v2';
const me = Object.assign({ saved: {}, notes: {}, folders: ['جمعہ کا بیان', 'درس'], hist: [], size: 1, mode: '', font: 'jameel', recent: [] }, (() => { try { return JSON.parse(localStorage[KEY]); } catch { return {}; } })());
const keep = () => { try { localStorage[KEY] = JSON.stringify(me); } catch { /* private window */ } };
const root = document.documentElement;
function look() { me.mode ? (root.dataset.mode = me.mode) : delete root.dataset.mode; root.dataset.font = me.font; root.style.setProperty('--k', me.size); }
look();

let D, H, idx, studies;
const files = {}, where = {};
const load = (f) => (files[f] ??= fetch(`data/${f}.json`).then((r) => { if (!r.ok) throw Error(f); return r.json(); }).catch((e) => { delete files[f]; throw e; }));
const vol = (b) => (b.vol ? `حصہ ${n(b.vol)}` : '');
const src = (h) => { const b = D.books[h[2]]; return [vol(b) || b.name, h[4] && `ص ${n(h[4])}`].filter(Boolean).join('، '); };
const cover = (i) => { const b = D.books[i]; return `<span class="cov" style="--b:${BIND[i]}">${SH}${b.vol ? `<em>حصہ</em><b>${n(b.vol)}</b>` : ''}</span>`; };
const nar = (i, w = [], extra = '') => { const h = H[i]; return `<button class="nar" data-go="h-${i}"><b>${lit(h[0], w)}</b>${h[5] ? `<p>${lit(h[5], w)}</p>` : ''}<span class="meta">${rul(h[1])}<span>${esc(src(h))}</span></span>${extra}</button>`; };
const rows = (list, w) => list.map((i) => nar(i, w)).join('');
const empty = (a, b) => `<div class="empty"><b>${a}</b>${b}</div>`;
const sub = (t, show) => `<header class="top sub${show ? ' on' : ''}"><button class="ib" data-back aria-label="واپس">${ic('back')}</button><h1 class="${show ? 's' : ''}">${t}</h1></header>`;
/** Long lists come a page at a time. */
let feed = null;
const paged = (list, w = [], size = 25) => { feed = { list, w, at: size, size }; return `<div id="feed">${rows(list.slice(0, size), w)}</div>${list.length > size ? '<button class="more" id="more">مزید دکھائیں</button>' : ''}`; };

const TABS = [['home', 'home', 'ہوم'], ['books', 'book', 'کتب'], ['search', 'search', 'تلاش'], ['narrators', 'people', 'روات'], ['saved', 'save', 'ذخیرہ']];
const q = { t: '', r: '', b: -1 };
let bookView = 'v', savedIn = '', cent = 0, who = '', cur = -1, tab = 'text', detail = null;

const pages = {
  home() {
    const now = new Date(), day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    const pool = H.map((h, i) => i).filter((i) => RUL[H[i][1]] && H[i][0].length > 35 && H[i][0].length < 95);
    const d = pool[(day * 37) % pool.length], last = me.hist[0];
    const c = Object.keys(RUL).map((r) => [r, H.filter((h) => h[1] === r).length]);
    return `<header class="top"><h1>تحقیقاتِ حدیث</h1><button class="ib" data-do="prefs" aria-label="ترتیبات">${ic('gear')}</button></header>
    <div class="pad"><button class="find" data-go="search">${ic('search')}روایت، باب یا راوی تلاش کریں</button>
    <button class="day" data-go="h-${d}">${SH}<small>آج کی روایت</small><b>${tx(H[d][0])}</b>${rul(H[d][1])}</button>
    ${last ? `<button class="cont" data-go="h-${last.i}"><span><small>پڑھنا جاری رکھیں</small><b>${tx(H[last.i][0])}</b></span>${ic('go')}</button>` : ''}
    <h2>کتب <button data-go="books">تمام کتب</button></h2><div class="rail">${D.books.map((b, i) => (b.vol ? `<button class="bk" data-go="book-${i}">${cover(i)}<small>${n(b.count)} روایات</small></button>` : '')).join('')}</div>
    <h2>روایات کا حکم <span class="num">${n(H.length)}</span></h2><div class="prop" aria-hidden="true">${c.map(([r, k]) => `<i style="${col(r)};flex:${k}"></i>`).join('')}</div>
    ${c.map(([r, k]) => `<button class="key" data-rul="${r}" style="${col(r)}"><i></i><span>${RUL[r]}</span><span>${n(k)}</span></button>`).join('')}
    <h2>موضوعات <button data-do="topics">تمام موضوعات</button></h2>${topics(6)}</div>`;
  },
  books() {
    const s = (k, t) => `<button data-bv="${k}" aria-pressed="${bookView === k}">${t}</button>`;
    return `<header class="top"><h1>کتب</h1></header><div class="pad"><div class="seg">${s('v', 'کتابیں')}${s('t', 'موضوعات')}</div>${bookView === 't' ? topics(99) : `
    <p class="dim" style="margin-bottom:12px">غیر معتبر روایات کا فنی جائزہ</p><div class="shelf">${D.books.map((b, i) => (b.vol ? `<button class="bk" data-go="book-${i}">${cover(i)}<small>${n(b.count)} روایات</small></button>` : '')).join('')}</div>
    <h2>تعاقبات</h2>${D.books.map((b, i) => (b.vol ? '' : `<button class="row" data-go="book-${i}">${cover(i)}<span>${esc(b.name)}<small>${n(b.count)} روایات</small></span></button>`)).join('')}`}</div>`;
  },
  search() {
    return `<header class="top"><h1>تلاش</h1></header><div class="pad"><label class="find">${ic('search')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="روایت، باب یا راوی" aria-label="تلاش" value="${esc(q.t)}"><button class="ib" id="qx" aria-label="صاف کریں"${q.t ? '' : ' hidden'}>${ic('x')}</button></label><div id="res">${results()}</div></div>`;
  },
  narrators() {
    return `<header class="top"><h1>روات</h1></header><div class="pad"><label class="find">${ic('search')}<input id="who" type="search" autocomplete="off" placeholder="راوی تلاش کریں" aria-label="راوی تلاش کریں" value="${esc(who)}"></label><div id="res">${people()}</div></div>`;
  },
  saved() {
    const all = Object.keys(me.saved).sort((a, b) => me.saved[b].at - me.saved[a].at), inF = all.filter((i) => !savedIn || me.saved[i].f.includes(savedIn));
    const chip = (v, t, k) => `<button class="chip" data-folder="${esc(v)}" aria-pressed="${savedIn === v}">${t} ${n(k)}</button>`;
    const note = (i) => (me.notes[i] ? `<p style="color:var(--gold)">${esc(me.notes[i])}</p>` : '');
    const loose = Object.keys(me.notes).filter((i) => !me.saved[i]);
    return `<header class="top"><h1>میرا ذخیرہ</h1><button class="ib" data-do="newfolder" aria-label="نیا فولڈر">${ic('folder')}</button></header><div class="pad">
    <div class="chips">${chip('', 'سب', all.length)}${me.folders.map((f) => chip(f, esc(f), all.filter((i) => me.saved[i].f.includes(f)).length)).join('')}</div>
    ${inF.map((i) => nar(+i, [], note(i))).join('') || empty('ابھی کوئی روایت محفوظ نہیں', 'کسی بھی روایت پر محفوظ کا نشان دبائیں، وہ یہاں آ جائے گی۔')}
    ${loose.length && !savedIn ? `<h2>نوٹ</h2>${loose.map((i) => nar(+i, [], note(i))).join('')}` : ''}
    ${me.hist.length && !savedIn ? `<h2>تاریخچہ <button data-do="clearhist">صاف کریں</button></h2>${me.hist.slice(0, 12).map((x) => `<button class="row" data-go="h-${x.i}">${ic('clock')}<span>${tx(H[x.i][0])}</span></button>`).join('')}` : ''}</div>`;
  },
  book(i) {
    const b = D.books[i]; if (!b) return pages.home();
    return `${sub(esc(b.name))}<div class="pad"><div class="row" style="border:0;gap:20px;align-items:flex-start"><span style="flex:none;width:118px">${cover(i).replace('cov"', 'cov" id="big"')}</span><span style="font-size:23px;line-height:1.85">${esc(b.name)}<small>${n(b.count)} روایات</small></span></div>
    ${b.pdf ? `<a class="more" style="text-decoration:none;margin:8px 0 0;padding-top:8px" href="${esc(b.pdf)}" target="_blank" rel="noopener">پی ڈی ایف کھولیں</a>` : ''}${paged(H.map((h, k) => k).filter((k) => H[k][2] === i))}</div>`;
  },
  topic(i) {
    const c = D.chapters[i]; if (!c) return pages.home();
    return `${sub(esc(c.name))}<div class="pad"><h1 class="title" style="margin-bottom:0">${esc(c.name)}</h1><p class="dim">${esc(c.about || '')}</p>${paged(H.map((h, k) => k).filter((k) => H[k][3] === i))}</div>`;
  },
  narrator(i) {
    const p = D.people[i]; if (!p) return pages.home();
    return `${sub(esc(p.name))}<div class="pad"><h1 class="title" style="margin-bottom:0">${esc(p.name)}</h1><p class="ar" style="font-size:22px;color:var(--act)">${esc(p.ar || '')}</p><p class="dim">${esc(p.died || '')}</p><div id="study"></div>${p.h.length ? `<h2>روایات <span class="num">${n(p.h.length)}</span></h2>${paged(p.h)}` : ''}</div>`;
  },
  h(i) {
    const h = H[i]; if (!h) return pages.home();
    return `${sub(tx(h[0]))}<article class="pad read"><p class="crumb" style="font-size:16px;margin:0">${h[3] >= 0 ? `<button data-go="topic-${h[3]}">${esc(D.chapters[h[3]].name)}</button>، ` : ''}<button data-go="book-${h[2]}">${esc(src(h))}</button></p>
    <h1 class="title">${tx(h[0])}</h1>${RUL[h[1]] || h[5] ? `<div class="verdict" style="${col(h[1])}">${RUL[h[1]] ? `<h3 style="margin:0"><i></i>${RUL[h[1]]}</h3>` : ''}${h[5] ? `<p style="margin:0">${tx(h[5])}</p>` : ''}</div>` : ''}
    <div class="seclist" id="sec"></div><div id="body"><p class="dim">تحقیق کھل رہی ہے</p></div></article>`;
  },
};

function topics(max) {
  const g = new Map();
  D.chapters.forEach((c) => { const k = c.parent || c.name; g.set(k, (g.get(k) || 0) + c.count); });
  return `<div class="topics">${[...g].slice(0, max).map(([k, c]) => `<button data-topic="${esc(k)}">${esc(k)}<small>${n(c)} روایات</small></button>`).join('')}</div>`;
}
function results() {
  const w = norm(q.t).split(' ').filter(Boolean);
  const chips = `<div class="chips"><button class="chip" data-r="" aria-pressed="${!q.r}">تمام احکام</button>${Object.keys(RUL).map((r) => `<button class="chip" data-r="${r}" style="${col(r)}" aria-pressed="${q.r === r}"><i></i>${RUL[r]}</button>`).join('')}</div>`;
  if (!w.length && !q.r) {
    const ex = me.recent.length ? me.recent : ['نماز', 'مسواک', 'جنت', 'رمضان'];
    return `${chips}<h2>${me.recent.length ? 'حالیہ تلاش' : 'مثلاً'}</h2>${ex.map((t) => `<button class="row" data-q="${esc(t)}">${ic(me.recent.length ? 'clock' : 'search')}<span>${esc(t)}</span></button>`).join('')}<h2>تمام روایات <span class="num">${n(H.length)}</span></h2>${paged(H.map((h, i) => i))}`;
  }
  const hits = [];
  idx.forEach(([t, k], i) => {
    if (q.r && H[i][1] !== q.r) return;
    if (!w.every((x) => t.includes(x) || k.includes(x))) return;
    hits.push([i, w.filter((x) => t.includes(x)).length * 2 + (t.includes(w.join(' ')) ? 3 : 0)]);
  });
  hits.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const ppl = w.length ? D.people.map((p, i) => i).filter((i) => w.every((x) => D.people[i].k.includes(x))).slice(0, 3) : [];
  const chs = w.length ? D.chapters.map((c, i) => i).filter((i) => w.every((x) => norm(D.chapters[i].name).includes(x))).slice(0, 3) : [];
  if (!hits.length && !ppl.length && !chs.length) return `${chips}${empty(`«${esc(q.t)}» کے لیے کچھ نہیں ملا`, 'کم الفاظ یا دوسرا املا آزمائیں۔')}`;
  return `${chips}${chs.map((i) => `<button class="row" data-go="topic-${i}">${ic('book')}<span>${lit(D.chapters[i].name, w)}<small>باب، ${n(D.chapters[i].count)} روایات</small></span>${ic('go')}</button>`).join('')}${ppl.map((i) => person(i, w)).join('')}<h2>روایات <span class="num">${n(hits.length)}</span></h2>${paged(hits.map((x) => x[0]), w)}`;
}
const person = (i, w = []) => { const p = D.people[i]; return `<button class="row" data-go="narrator-${i}"><span>${lit(p.name, w)}<small class="ar" style="color:var(--act)">${lit(p.ar || '', w)}</small>${p.died ? `<small>${esc(p.died)}</small>` : ''}</span><span class="num" style="flex:none" aria-label="${p.h.length} روایات">${n(p.h.length)}</span>${ic('go')}</button>`; };
const CENT = ['', 'پہلی', 'دوسری', 'تیسری', 'چوتھی', 'پانچویں', 'چھٹی'];
function people() {
  const w = norm(who).split(' ').filter(Boolean);
  const l = D.people.map((p, i) => i).filter((i) => (!cent || D.people[i].cent === cent) && w.every((x) => D.people[i].k.includes(x)));
  return `<div class="chips">${['سب', 1, 2, 3, 4, 5, 6].map((c, i) => `<button class="chip" data-cent="${i}" aria-pressed="${cent === i}">${i ? `${CENT[c]} صدی ہجری` : c}</button>`).join('')}</div>${l.map((i) => person(i, w)).join('') || empty('کوئی راوی نہیں ملا', 'کم الفاظ یا دوسرا املا آزمائیں۔')}`;
}

/* Reader */
const run = (r) => {
  if (typeof r === 'string') return tx(r);
  if (r[2]) return `<button class="fn" data-fn="${esc(r[2])}" aria-label="حوالہ">${esc(r[0].replace(/[[\]\s]/g, ''))}</button>`;
  const t = r[1].includes('a') ? `<span class="ar">${tx(r[0])}</span>` : r[1].includes('l') ? `<span class="la">${tx(r[0])}</span>` : tx(r[0]);
  return r[1].includes('b') ? `<b>${t}</b>` : t;
};
const para = (b) => { const len = (f) => b.reduce((s, r) => s + (f(r) ? (r[0].length > 1 || typeof r !== 'string' ? (typeof r === 'string' ? r.length : r[0].length) : 1) : 0), 0); const a = len((r) => typeof r !== 'string' && r[1].includes('a')); return `<p class="${a > 60 && a > len(() => true) * 0.6 ? 'q' : ''}">${b.map(run).join('')}</p>`; };
const text = (s) => s.map(([t, b], i) => `${t ? `<h3 id="s${i}">${tx(t)}</h3>` : ''}${b.map(para).join('')}`).join('');
const flat = (blocks) => blocks.map((b) => b.map((r) => (typeof r === 'string' ? r : r[0])).join('')).join('\n');
function body() {
  const d = detail, notes = Object.entries(d.f);
  const T = [['text', 'تحقیق'], ['who', 'روات', d.p.length], ['refs', 'حوالہ جات', notes.length], ['rel', 'متعلقہ', d.r.length]].filter((t) => t[2] !== 0);
  $('#sec').innerHTML = T.map(([k, t, c]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${t}${c ? ` ${n(c)}` : ''}</button>`).join('');
  const sib = H.map((h, i) => i).filter((i) => H[i][2] === H[cur][2]), at = sib.indexOf(cur);
  const go = (i, t) => (i === undefined ? '<span></span>' : `<button data-go="h-${i}"><small>${t}</small><span>${tx(H[i][0])}</span></button>`);
  $('#body').innerHTML = `<div class="in">${{
    text: () => text(d.s) + `<div class="pn">${go(sib[at - 1], 'پچھلی روایت')}${go(sib[at + 1], 'اگلی روایت')}</div>`,
    who: () => d.p.map((i) => person(i)).join(''),
    refs: () => notes.map(([k, b]) => `<div class="row" style="align-items:flex-start"><span class="fn" style="margin-top:9px">${k.replace('_ftn', '')}</span><span>${b.map(para).join('')}</span></div>`).join(''),
    rel: () => rows(d.r),
  }[tab]()}</div>`;
}
const draw = () => { bar.innerHTML = `<i id="prog"></i>${[['toc', 'list', 'فہرست'], ['size', 'type', 'متن'], ['save', 'save', me.saved[cur] ? 'محفوظ' : 'محفوظ کریں'], ['note', 'note', 'نوٹ'], ['share', 'share', 'شیئر']].map(([d, i, t]) => `<button data-do="${d}"${d === 'save' ? ` aria-pressed="${!!me.saved[cur]}"` : d === 'note' ? ` aria-pressed="${!!me.notes[cur]}"` : ''}>${ic(i)}${t}</button>`).join('')}`; };

/* Sheets */
let from = null;
function open(title, html) {
  if (sheet.hidden) from = document.activeElement;
  sheet.innerHTML = `<h2>${title}<button class="ib" data-close aria-label="بند کریں">${ic('x')}</button></h2>${html}`;
  sheet.hidden = scrim.hidden = false; sheet.scrollTop = 0; sheet.focus();
}
function close() { if (sheet.hidden) return; sheet.hidden = scrim.hidden = true; from?.focus?.({ preventScroll: true }); }
let tt; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); };
const copy = (t) => navigator.clipboard.writeText(t).then(() => toast('کاپی ہو گیا'), () => toast('کاپی نہیں ہو سکا'));
const pick = (k, list) => `<div class="seg">${list.map(([v, t]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(me[k]) === String(v)}">${t}</button>`).join('')}</div>`;
const CARDS = [['#0b3d47', '#fff', '#e6bd68', '#ffffff1f'], ['#fff', '#10211f', '#0c6560', '#0c656014'], ['#7d2433', '#fff', '#f0cf8d', '#ffffff1f'], ['#f7ecd2', '#2b2214', '#8a5d0c', '#8a5d0c1c']];
let card = 0;
const say = (i) => { const h = H[i]; return `${plain(h[0])}\n\n${plain(h[5] || RUL[h[1]] || '')}\n\n${D.books[h[2]].name}${h[4] ? `، ص ${n(h[4])}` : ''}\ntehqeqatehadees.com`; };
const sheets = {
  prefs: () => open('ترتیبات', `<span class="lbl">انداز</span>${pick('mode', [['', 'سسٹم'], ['light', 'روشن'], ['paper', 'کاغذی'], ['dark', 'تاریک']])}<span class="lbl">اردو فونٹ</span>${pick('font', [['jameel', 'جمیل نوری'], ['mehr', 'مہر']])}<label class="lbl" for="size">متن کا سائز</label><input id="size" type="range" min=".85" max="1.500" step=".05" value="${me.size}"><p class="verdict" style="--c:var(--act)"><span style="font-size:calc(21px*var(--k));line-height:2">${tx(H[cur < 0 ? 0 : cur][0])}</span></p>`),
  size: () => sheets.prefs(),
  toc: () => open('فہرستِ مضامین', detail ? detail.s.map(([t], i) => (t ? `<button class="row" data-sec="${i}"><span>${tx(t)}</span></button>` : '')).join('') : ''),
  save() {
    if (!me.saved[cur]) { me.saved[cur] = { at: Date.now(), f: [] }; keep(); draw(); toast('محفوظ ہو گئی'); }
    const s = me.saved[cur];
    open('محفوظ ہے', `<p class="dim">چاہیں تو کسی فولڈر میں بھی رکھیں۔</p>${me.folders.map((f) => `<button class="row" data-in="${esc(f)}" aria-pressed="${s.f.includes(f)}">${ic('folder')}<span>${esc(f)}</span><i class="tick">${ic('check')}</i></button>`).join('')}<form class="new" id="nf"><input id="nfn" aria-label="نئے فولڈر کا نام" placeholder="نیا فولڈر"><button>بنائیں</button></form><button class="more" data-do="unsave">محفوظات سے ہٹائیں</button>`);
  },
  unsave() { delete me.saved[cur]; keep(); draw(); close(); toast('محفوظات سے ہٹا دیا'); },
  newfolder: () => open('نیا فولڈر', '<form class="new" id="nf"><input id="nfn" aria-label="نئے فولڈر کا نام" placeholder="فولڈر کا نام"><button>بنائیں</button></form>'),
  note: () => open('میرا نوٹ', `<textarea id="note" aria-label="میرا نوٹ" placeholder="اس روایت پر اپنا نوٹ لکھیں">${esc(me.notes[cur] || '')}</textarea><p class="dim">نوٹ صرف آپ کے فون میں رہتا ہے۔</p>`),
  share() {
    const h = H[cur], [b, t, g, p] = CARDS[card];
    open('شیئر کریں', `<div class="card" style="--b:${b};--t:${t};--g:${g};--p:${p}">${SH}<b>${tx(h[0])}</b><q>${tx(h[5] || RUL[h[1]] || '')}</q><small>${esc(src(h))}</small><small>tehqeqatehadees.com</small></div><div class="sw">${CARDS.map((c, i) => `<button data-card="${i}" style="--b:${c[0]}" aria-pressed="${card === i}" aria-label="رنگ ${n(i + 1)}"></button>`).join('')}</div><button class="more pri" data-do="copy">متن کاپی کریں</button>`);
  },
  copy: () => copy(say(cur)),
  topics() { bookView = 't'; location.hash = 'books'; },
  clearhist() { const old = me.hist; me.hist = []; keep(); show(); toast('تاریخچہ صاف ہو گیا'); },
};

/* Routing on a plain #name */
let depth = 0, here = '';
async function show() {
  const name = location.hash.slice(1) || 'home', [, p, a] = /^([a-z]+)(?:-(\d+))?$/.exec(name) || [, 'home'], i = a === undefined ? -1 : +a;
  const page = pages[p] ? p : 'home', again = here === name;
  if (here) where[here] = view.scrollTop;
  here = name; close(); cur = page === 'h' && H[i] ? i : -1; detail = null; feed = null;
  view.innerHTML = pages[page](i);
  const isRead = cur >= 0; tabs.hidden = isRead; bar.innerHTML = '';
  const on = { book: 'books', topic: 'books', narrator: 'narrators' }[page] || page;
  tabs.innerHTML = TABS.map(([k, c, t]) => `<button data-go="${k}"${on === k ? ' aria-current="page"' : ''}>${ic(c)}${t}</button>`).join('');
  view.scrollTop = again || TABS.some((t) => t[0] === page) ? where[name] || 0 : 0;
  if (page === 'search' && !q.t && depth) $('#q').focus({ preventScroll: true });
  if (isRead) {
    tab = 'text'; draw();
    me.hist = [{ i, at: Date.now() }, ...me.hist.filter((x) => x.i !== i)].slice(0, 60); keep();
    try { const f = await load(`book-${H[i][2]}`); if (here !== name) return; detail = f.find((x) => x.i === i); body(); } catch { if (here === name) $('#body').innerHTML = empty('تحقیق نہیں کھل سکی', '<button class="more" data-go="' + name + '">دوبارہ کوشش کریں</button>'); }
  }
  if (page === 'narrator' && D.people[i]) {
    try { studies = await load('studies'); if (here !== name || !studies[i]) return; detail = studies[i]; $('#study').innerHTML = `<div class="read in">${text(studies[i].s)}</div>`; } catch { /* the narrations below still work */ }
  }
}
const back = () => { if (depth > 0) { depth -= 2; history.back(); } else location.hash = 'home'; };
addEventListener('hashchange', () => { depth++; show(); });

document.addEventListener('click', (e) => {
  if (e.target === scrim) return close();
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.go) { if (here === d.go) { where[here] = 0; view.scrollTop = 0; if (d.go.startsWith('h-')) show(); } else location.hash = d.go; }
  else if ('back' in d) back();
  else if ('close' in d) close();
  else if (d.do) sheets[d.do]();
  else if (d.bv) { bookView = d.bv; show(); }
  else if (d.rul) { q.t = ''; q.r = d.rul; location.hash = 'search'; }
  else if ('r' in d) { q.r = d.r; const x = $('.chips').scrollLeft; $('#res').innerHTML = results(); $('.chips').scrollLeft = x; }
  else if (d.q) { q.t = d.q; $('#q').value = d.q; $('#qx').hidden = false; $('#res').innerHTML = results(); view.scrollTop = 0; }
  else if (b.id === 'qx') { q.t = ''; $('#q').value = ''; b.hidden = true; $('#res').innerHTML = results(); $('#q').focus(); }
  else if (d.cent) { cent = +d.cent; const x = $('.chips').scrollLeft; $('#res').innerHTML = people(); $('.chips').scrollLeft = x; }
  else if (d.topic) {
    const l = D.chapters.map((c, i) => i).filter((i) => (D.chapters[i].parent || D.chapters[i].name) === d.topic);
    if (l.length === 1) location.hash = `topic-${l[0]}`; else open(esc(d.topic), l.map((i) => `<button class="row" data-go="topic-${i}"><span>${esc(D.chapters[i].name)}</span><span class="num" style="flex:none">${n(D.chapters[i].count)}</span></button>`).join(''));
  }
  else if (b.id === 'more') { const next = feed.list.slice(feed.at, feed.at + feed.size); feed.at += feed.size; $('#feed').insertAdjacentHTML('beforeend', rows(next, feed.w)); if (feed.at >= feed.list.length) b.remove(); }
  else if ('folder' in d) { savedIn = d.folder; show(); }
  else if (d.tab) { tab = d.tab; body(); const s = $('#sec'); s.scrollIntoView({ block: 'start' }); view.scrollTop -= 62; }
  else if (d.sec) { close(); if (tab !== 'text') { tab = 'text'; body(); } $(`#s${d.sec}`).scrollIntoView({ block: 'start' }); }
  else if (d.fn && detail) open(`حوالہ ${n(d.fn.replace('_ftn', ''))}`, `<div class="read">${(detail.f[d.fn] || []).map(para).join('') || 'یہ حوالہ درج نہیں'}</div><button class="more" data-cfn="${esc(d.fn)}">کاپی کریں</button>`);
  else if (d.cfn) copy(plain(flat(detail.f[d.cfn] || [])));
  else if (d.set) { me[d.set] = d.v; keep(); look(); sheets.prefs(); }
  else if (d.in) { const f = me.saved[cur].f, k = f.indexOf(d.in); k < 0 ? f.push(d.in) : f.splice(k, 1); keep(); b.setAttribute('aria-pressed', k < 0); }
  else if (d.card) { card = +d.card; sheets.share(); }
});
let wait, rec;
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') { q.t = t.value; $('#qx').hidden = !q.t; clearTimeout(wait); wait = setTimeout(() => { if ($('#q')) $('#res').innerHTML = results(); }, 60); clearTimeout(rec); rec = setTimeout(() => { const v = q.t.trim(); if (v.length > 1) { me.recent = [v, ...me.recent.filter((x) => x !== v)].slice(0, 6); keep(); } }, 1500); }
  if (t.id === 'who') { who = t.value; $('#res').innerHTML = people(); }
  if (t.id === 'size') { me.size = +t.value; look(); keep(); }
  if (t.id === 'note') { t.value.trim() ? (me.notes[cur] = t.value) : delete me.notes[cur]; keep(); draw(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault(); if (e.target.id !== 'nf') return;
  const v = $('#nfn').value.trim(); if (!v) return;
  if (!me.folders.includes(v)) me.folders.push(v);
  if (cur >= 0) { if (!me.saved[cur].f.includes(v)) me.saved[cur].f.push(v); keep(); sheets.save(); } else { savedIn = v; keep(); show(); }
});
document.addEventListener('keydown', (e) => {
  if (sheet.hidden) return;
  if (e.key === 'Escape') return close();
  if (e.key !== 'Tab') return;
  const f = [...sheet.querySelectorAll('button,input,textarea,a')], a = document.activeElement;
  if (e.shiftKey ? a === f[0] || a === sheet : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
});
view.addEventListener('scroll', () => {
  $('.top.sub', view)?.classList.toggle('on', view.scrollTop > 70);
  const p = $('#prog'); if (p) p.style.transform = `scaleX(${view.scrollTop / Math.max(1, view.scrollHeight - view.clientHeight)})`;
}, { passive: true });

load('index').then((d) => {
  D = d; H = d.hadith;
  idx = H.map((h) => [norm(h[0]), norm(`${h[5]} ${h[3] >= 0 ? D.chapters[h[3]].name : ''}`)]);
  for (const p of D.people) p.k = norm(`${p.name} ${p.ar || ''}`);
  show();
}).catch(() => { $('#load').textContent = 'روایات نہیں کھل سکیں، صفحہ دوبارہ کھولیں'; });
}
