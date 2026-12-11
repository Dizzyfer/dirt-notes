
<script>
/* =========================================================
   {{BLURB}}
   Single file, works offline. Data lives in this browser's
   localStorage. Backup = JSON file.
   ========================================================= */
const CONFIG = {{CONFIG}};
const APP_NAME = CONFIG.name;
const HAS_SETTINGS = !!CONFIG.settings;
// own storage names: other apps live at the same web address
const STORE = CONFIG.keys.sheets, CAR_KEY = CONFIG.keys.car, SET_KEY = CONFIG.keys.settings, MODE_KEY = CONFIG.keys.mode;

/* lucide line icons, one size, one stroke */
const ICON = {
  left:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  plus:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  moon:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  sun:   '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  download: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>',
  file:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13H8"/><path d="M16 17H8"/><path d="M16 13h-2"/></svg>',
  grid:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>',
  gear:  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  image: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/></svg>',
};
const SESS = ['T/T', 'H1', 'H2', 'Feature'];

/* Build a dropdown list from a range. signed = show + on positives. */
function range(a, b, step, signed) {
  const out = [], n = Math.round((b - a) / step);
  for (let i = 0; i <= n; i++) {
    const v = +(a + i * step).toFixed(2);
    out.push(signed && v > 0 ? '+' + v : String(v));
  }
  return out;
}

const BAR = ['975', '987', '1000', '1012', '1025', '1050', '1075'];
/* Sheet listed 5.91 twice and 5.74 before 5.73: deduped and sorted. */
const GEAR = ['5.60', '5.62', '5.67', '5.73', '5.74', '5.82', '5.88', '5.91', '5.96', '6.06'];

const FRONT = [
  { k: 'psi',   l: 'PSI',         o: range(8, 14, 0.5) },
  { k: 'block', l: 'Block',       o: range(2, 6, 0.25) },
  { k: 'turns', l: 'Turns',       o: range(-4, 4, 0.25, true) },
  { k: 'bar',   l: 'Bar',         o: BAR },
  { k: 'shock', l: 'Shock' },
  { k: 'ride',  l: 'Ride height' },
];
const REAR = [
  { k: 'psi',     l: 'PSI',        o: range(4, 10, 0.5) },
  { k: 'block',   l: 'Block',      o: range(2, 6, 0.25) },
  { k: 'turns',   l: 'Turns',      o: range(-4, 4, 0.25, true) },
  { k: 'bar',     l: 'Bar',        o: BAR },
  { k: 'shock',   l: 'Shock' },
  { k: 'ride',    l: 'Ride height' },
  { k: 'tyre',    l: 'Tyre',       o: ['D12A', 'D20A', 'HTAU'] },
  { k: 'size',    l: 'Size',       o: range(91, 108, 0.25) },
  { k: 'offset',  l: 'Offset',     o: range(4, 8, 1) },
  { k: 'spacing', l: 'Spacing',    o: range(12, 19, 0.25) },
  { k: 'rrod',    l: 'Radius rod', o: ['Up', 'Down'] },
];

/* track surface, one dropdown column each, per session (also drives the list filter) */
const COND = [
  { k: 'cond', l: 'Condition', o: ['Dry', 'Average', 'Wet'] },
  { k: 'grip', l: 'Grip',      o: ['Slick', 'Average', 'Tacky'] },
  { k: 'lane', l: 'Lane',      o: ['Bottom', 'Mid', 'Top', 'Wall', 'Slider'] },
];

const SECTIONS = [
  { id: 'lf',  name: 'Left front',  short: 'LF',  rows: FRONT },
  { id: 'rf',  name: 'Right front', short: 'RF',  rows: FRONT, alt: 1 },
  { id: 'lr',  name: 'Left rear',   short: 'LR',  rows: REAR },
  { id: 'rr',  name: 'Right rear',  short: 'RR',  rows: REAR, alt: 1 },
  { id: 'gen', name: 'General',     short: 'General', rows: [
    { k: 'gear',     l: 'Gear',        o: GEAR },
    { k: 'stagger',  l: 'Stagger',     o: range(8, 12, 0.25) },
    { k: 'fuels',    l: 'Fuel start' },
    { k: 'fuele',    l: 'Fuel end' },
    { k: 'topwing',  l: 'Top wing',    o: range(-7, 7, 1, true) },
    { k: 'treehole', l: 'Wing tree hole', o: range(1, 10, 1) },
  ]},
  { id: 'mot', name: 'Motor', short: 'Motor', alt: 1, rows: [
    { k: 'adr',   l: 'ADR',       o: range(88, 100, 0.5) },
    { k: 'hs',    l: 'H/S',       o: range(80, 120, 5) },
    { k: 'pill',  l: 'Main pill', o: range(58, 86, 2) },
    { k: 'temp',  l: 'Temp',      o: range(160, 240, 5) },
    { k: 'highs', l: "High's",    o: range(7000, 9500, 100) },
    { k: 'lows',  l: "Low's",     o: range(5000, 8000, 100) },
  ]},
  { id: 'trk', name: 'Track', short: 'Track', rows: [
    { k: 'surface',  l: 'Surface',  cols: COND },
    { k: 'handling', l: 'Handling', long: 1 },
    { k: 'comments', l: 'Comments', long: 2 },
    { k: 'start',    l: 'Start',    o: range(1, 28, 1) },
    { k: 'finish',   l: 'Finish',   o: range(1, 28, 1) },
  ]},
];
const HEAD = [
  { k: 'date',    l: 'Date', type: 'date' },
  { k: 'track',   l: 'Track' },
  { k: 'event',   l: 'Event', full: 1 },
  { k: 'chassis', l: 'Chassis' },
  { k: 'motor',   l: 'Motor' },
  { k: 'headers', l: 'Headers', full: 1 },
];

/* ---------- motor maintenance sheet (from his weekly record) ---------- */
const CYL = ['1', '3', '5', '7', '2', '4', '6', '8'];
const MOTOR_HEAD = [
  { k: 'date',     l: 'Date', type: 'date' },
  { k: 'track',    l: 'Track' },
  { k: 'event',    l: 'Event', full: 1 },
  { k: 'motor',    l: 'Motor' },
  { k: 'headers',  l: 'Headers' },
  { k: 'meetlaps', l: 'Meeting laps', num: 'numeric' },
  { k: 'overlaps', l: 'Overall laps', num: 'numeric' },
];
const MOTOR_TABLES = [
  { id: 'valves',  name: 'Valves and leakdown', cols: [
    { k: 'iv', l: 'Intake diff' }, { k: 'ev', l: 'Exhaust diff' }, { k: 'ld', l: 'Leakdown %', num: 'decimal' } ] },
  { id: 'springs', name: 'Valve springs', alt: 1, cols: [
    { k: 'vsp', l: 'Pressure', num: 'decimal' }, { k: 'vsm', l: 'Num meets', num: 'numeric' } ] },
  { id: 'plugs',   name: 'Spark plugs', cols: [
    { k: 'spc', l: 'Colour / condition', w: 1 }, { k: 'spg', l: 'Gap', num: 'decimal' }, { k: 'spm', l: 'Num meets', num: 'numeric' } ] },
];

const KINDS = {
  setup: { tab: 'Setup', sub: 'Setup sheets', add: 'New setup sheet', noun: 'setup sheet' },
  motor: { tab: 'Motor', sub: 'Motor maintenance', add: 'New motor record', noun: 'motor record' },
  car:   { tab: 'Car', sub: 'Car maintenance' },
};
const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const kindOf = s => s.type === 'motor' ? 'motor' : 'setup';

/* ---------- text and value cleaning: everything stored or restored goes through here ---------- */
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const BIDI = /[‪-‮⁦-⁩]/g;
const BAD = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F￾￿]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
function clean(x, max) {
  let s = typeof x === 'string' ? x : typeof x === 'number' && Number.isFinite(x) ? String(x) : '';
  s = s.replace(BAD, '').replace(BIDI, '');
  if (s.length > max) s = s.slice(0, max).replace(/[\uD800-\uDBFF]$/, '');
  return s;
}
const DATE_RE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const validDate = d => typeof d === 'string' && DATE_RE.test(d) && +d.slice(0, 4) >= 1900;
const ID_RE = /^s[a-z0-9]{4,30}$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;
const ts = x => Number.isFinite(x) && x > 0 ? Math.min(Math.floor(x), Date.now() + 864e5) : 0;
const LIMIT = { track: 80, event: 80, chassis: 80, motor: 80, headers: 80, notes: 10000 };
const LAPS = ['meetlaps', 'overlaps'];
const digits = x => clean(x, 40).replace(/\D/g, '').slice(0, 6);

// every setup key, with its row, so restore and load only keep what the app knows
const SETUP_ROWS = {};
SECTIONS.forEach(sec => sec.rows.forEach(r => {
  if (r.cols) r.cols.forEach(c => { SETUP_ROWS[sec.id + '.' + c.k] = c; });
  else SETUP_ROWS[sec.id + '.' + r.k] = r;
}));
const cellMax = r => r.long === 2 ? 2000 : r.long ? 200 : 40;
const MOTOR_KEYS = {};
MOTOR_TABLES.forEach(t => t.cols.forEach(c => CYL.forEach(n => { MOTOR_KEYS[c.k + '.' + n] = c; })));

const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
function sanitizeSheet(s) {
  if (!isObj(s) || !isObj(s.v)) return null;
  if (s.type != null && s.type !== 'setup' && s.type !== 'motor') return null;
  const type = s.type === 'motor' ? 'motor' : 'setup';
  const o = {
    id: typeof s.id === 'string' && ID_RE.test(s.id) ? s.id : newId(),
    type, date: validDate(s.date) ? s.date : '',
    track: clean(s.track, 80), event: clean(s.event, 80), chassis: clean(s.chassis, 80),
    motor: clean(s.motor, 80), headers: clean(s.headers, 80), notes: clean(s.notes, 10000),
    v: {}, created: ts(s.created), updated: ts(s.updated),
  };
  if (type === 'motor') { o.meetlaps = digits(s.meetlaps); o.overlaps = digits(s.overlaps); }
  if (s.fresh === true) o.fresh = true;
  if (type === 'setup') {
    for (const [k, r] of Object.entries(SETUP_ROWS)) {
      if (!has(s.v, k) || !Array.isArray(s.v[k])) continue;
      const a = [0, 1, 2, 3].map(i => { const x = clean(s.v[k][i], cellMax(r)); return r.o ? (r.o.includes(x) ? x : '') : x; });
      if (a.some(Boolean)) o.v[k] = a;
    }
  } else {
    for (const k of Object.keys(MOTOR_KEYS)) {
      if (!has(s.v, k)) continue;
      const x = clean(s.v[k], 40);
      if (x) o.v[k] = x;
    }
  }
  return o;
}

/* ---------- storage ---------- */
// storeErr: null when saving works, 'full' when the phone ran out of room, 'blocked' when the browser refuses
let storeErr = null;
const canRead = (() => { try { localStorage.getItem(STORE); return true; } catch (e) { storeErr = 'blocked'; return false; } })();
const isQuota = e => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
function writeKey(key, str) {
  try { localStorage.setItem(key, str); storeErr = null; return true; }
  catch (e) { storeErr = isQuota(e) ? 'full' : 'blocked'; return false; }
}
function readJSON(key) {
  if (!canRead) return null;
  try { const t = localStorage.getItem(key); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}
function loadAll() {
  const data = readJSON(STORE), out = {};
  if (data && typeof data === 'object') for (const s of Object.values(data)) {
    const c = sanitizeSheet(s);
    if (c && !has(out, c.id)) out[c.id] = c;
  }
  return out;
}
let DB = loadAll();
// read what's stored now (another tab may have saved), change one sheet, write it back
function saveSheet(s) {
  const all = canRead ? loadAll() : DB;
  all[s.id] = s;
  const ok = writeKey(STORE, JSON.stringify(all));
  DB = all;
  return ok;
}
function removeSheet(id) {
  const all = canRead ? loadAll() : DB;
  delete all[id];
  const ok = writeKey(STORE, JSON.stringify(all));
  DB = all;
  return ok;
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const dmy = iso => validDate(iso) ? iso.split('-').reverse().join('/') : 'No date';
function sheetName(s) {
  const parts = [validDate(s.date) ? dmy(s.date) : '', s.track, s.event].map(x => (x || '').trim()).filter(Boolean);
  return parts.length ? parts.join(' · ') : 'Untitled sheet';
}
function newSheet(type) {
  const now = Date.now();
  const s = { id: newId(), type, date: todayISO(), track: '', event: '', chassis: '', motor: '', headers: '', notes: '', v: {}, created: now, updated: now, fresh: true };
  if (type === 'motor') { s.meetlaps = ''; s.overlaps = ''; }
  return s;
}
function isBlank(s) {
  return !['track', 'event', 'chassis', 'motor', 'headers', 'notes', 'meetlaps', 'overlaps'].some(k => (s[k] || '').trim()) &&
    !Object.values(s.v).some(a => Array.isArray(a) ? a.some(Boolean) : a);
}
// a sheet opened with New and never touched isn't kept; one the user edited (even just the date) is
function dropIfUntouched(id) {
  const s = has(DB, id) ? DB[id] : null;
  if (s && s.fresh && isBlank(s)) removeSheet(id);
}
// clear out untouched sheets left behind by a closed app (older than a day, so an open tab isn't robbed)
Object.values(DB).forEach(s => { if (s.fresh && isBlank(s) && s.created < Date.now() - 864e5) removeSheet(s.id); });

const banner = what => storeErr === 'blocked'
  ? `<div class="warn" role="alert">This browser is blocking storage, so ${what} won't be kept. Hit Backup before you close the page.</div>`
  : storeErr === 'full'
  ? `<div class="warn" role="alert">This phone's storage for the app is full, so the last change wasn't saved. Delete sheets you don't need${HAS_SETTINGS ? ' or the team photo' : ''}, then Backup.</div>`
  : '';

/* ---------- routing (hash, so phone back button works) ---------- */
const app = document.getElementById('app');
let VIEW = null, CUR = null, lastOpened = null, creating = false, pushedFrom = null, backTo = '#list=setup';
// open a screen on top of this one, so Back returns here
function go(hash) { pushedFrom = location.hash || '#list=setup'; location.hash = hash; }
// leave this screen: step back if we came from there, otherwise swap to it without piling up history
function navBack(fallback) {
  const from = pushedFrom; pushedFrom = null;
  if (from === fallback) history.back();
  else location.replace(fallback);
}
function route() {
  closeModal(false);
  clearToast();
  creating = false;
  flush();
  const m = location.hash.match(/^#s=([^&#]+)$/), id = m ? m[1] : null;
  if (lastOpened && lastOpened !== id) dropIfUntouched(lastOpened);
  lastOpened = null; CUR = null;
  try {
    if (m) {
      if (!has(DB, id)) return location.replace('#list=setup');
      return renderEditor(DB[id]);
    }
    if (HAS_SETTINGS && location.hash === '#settings') return renderSettings();
    const l = location.hash.match(/^#list=(\w+)$/);
    const kind = l && has(KINDS, l[1]) ? l[1] : 'setup';
    backTo = '#list=' + kind;
    renderList(kind);
  } catch (e) { renderCrash(e); }
}
window.addEventListener('hashchange', route);

function renderCrash(e) {
  try { console.error(e); } catch (_) {}
  VIEW = 'crash'; CUR = null;
  app.innerHTML = `<main><div class="warn crash" role="alert">Something in the saved data stopped this screen opening. Your other sheets are safe. Hit Backup to keep a copy.</div>
    <div class="actions"><button class="btn pri" id="home">Back to setup sheets</button></div>
    <div class="tools"><button class="btn sec" id="bk">Backup</button></div></main>`;
  app.querySelector('#home').onclick = () => { if (location.hash === '#list=setup') { try { renderList('setup'); } catch (_) {} } else location.replace('#list=setup'); };
  app.querySelector('#bk').onclick = backup;
}

/* ---------- header lockup ---------- */
const modeBtn = () => `<button class="hbtn" id="mode" aria-label="${isDark() ? 'Switch to light mode' : 'Switch to dark mode'}">${isDark() ? ICON.sun : ICON.moon}</button>`;
function brandInner(sub, buttons = true) {
  const num = SET.number || '00', n = Math.min(4, Math.max(2, [...num].length));
  return `<div class="brand"><div class="num n${n}">${esc(num)}</div>
  <div class="bt"><h1 class="bt-t"><span class="vh">${esc(num)} </span>${esc(SET.team || 'Your team')}</h1><span>${esc(sub)}</span></div>
  <div class="stripes" aria-hidden="true"><i class="s1"></i><i class="s2"></i></div>
  ${buttons ? modeBtn() + (HAS_SETTINGS ? `<button class="hbtn" id="gear" aria-label="Settings">${ICON.gear}</button>` : '') : ''}</div>`;
}
const brand = kind => brandInner(KINDS[kind].sub);
// the app's own name in a slim strip above the team lockup (team-settings build only)
const appBar = () => CONFIG.appBar ? `<div class="appbar">${esc(APP_NAME)}</div>` : '';
// shrink a long team name until it fits, then let it trim
function fitBrand() {
  document.querySelectorAll('.bt-t').forEach(el => {
    let s = 18; el.style.fontSize = s + 'px';
    while (el.scrollWidth > el.clientWidth + 1 && s > 12) { s--; el.style.fontSize = s + 'px'; }
  });
}
let fitT; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitBrand, 100); });
const tabsHTML = kind => `<nav class="tabs" aria-label="Sections">${Object.entries(KINDS).map(([k, x]) =>
  `<button data-kind="${k}" class="${k === kind ? 'on' : ''}"${k === kind ? ' aria-current="page"' : ''}>${x.tab}</button>`).join('')}</nav>`;
function wireTop() {
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => location.replace('#list=' + b.dataset.kind));
  const g = app.querySelector('#gear');
  if (g) g.onclick = () => go('#settings');
  fitBrand();
}

/* ---------- list view ---------- */
const FILT = { cond: '', grip: '', lane: '' };
// sessions of a setup sheet where every picked condition is true at once
function matchSessions(s) {
  const on = COND.filter(c => FILT[c.k]);
  if (!on.length) return null;
  return SESS.filter((x, i) => on.every(c => ((s.v['trk.' + c.k] || [])[i] || '') === FILT[c.k]));
}
function renderList(kind) {
  VIEW = kind === 'car' ? 'car' : 'list';
  if (kind === 'car') return renderCar();

  const K = KINDS[kind];
  const all = Object.values(DB).filter(s => kindOf(s) === kind).sort((a, b) =>
    (b.date || '').localeCompare(a.date || '') || b.updated - a.updated);
  const filtering = kind === 'setup' && COND.some(c => FILT[c.k]);
  const hits = new Map(all.map(s => [s.id, kind === 'setup' ? matchSessions(s) : null]));
  const sheets = filtering ? all.filter(s => hits.get(s.id).length) : all;
  const filterBar = kind === 'setup' && (all.length || filtering) ? `
    <div class="fbar"><span id="flab">Filter by track</span>${filtering ? '<button class="fclear" id="fclear">Clear</button>' : ''}</div>
    <div class="filters" role="group" aria-labelledby="flab">${COND.map(c => `<select class="fsel${FILT[c.k] ? ' on' : ''}" data-f="${c.k}" aria-label="Filter by ${c.l.toLowerCase()}">
      <option value="">${c.l}</option>${c.o.map(o => `<option${FILT[c.k] === o ? ' selected' : ''}>${o}</option>`).join('')}</select>`).join('')}</div>` : '';
  const countLine = filtering
    ? `${sheets.length} of ${all.length} ${K.noun}s match. A match means one session had all of these.`
    : `${all.length} ${K.noun}${all.length === 1 ? '' : 's'} on this phone. Backup saves every tab.`;
  const t = x => (x || '').trim();
  const meta = s => kind === 'motor'
    ? [t(s.motor) && 'Motor ' + t(s.motor), s.meetlaps && s.meetlaps + ' laps this meeting', s.overlaps && s.overlaps + ' overall'].filter(Boolean).join('  ·  ')
    : [t(s.chassis) && 'Chassis ' + t(s.chassis), t(s.motor) && 'Motor ' + t(s.motor)].filter(Boolean).join('  ·  ');

  app.innerHTML = `
    <header class="top">${appBar()}${brand(kind)}${tabsHTML(kind)}</header>
    <main>
    ${banner('sheets')}
    ${HAS_SETTINGS && !SET.saved ? `<a class="nudge" href="#settings" id="nudge"><span><b>Make it yours</b>Set your car number, team name and colours</span>${ICON.right}</a>` : ''}
    <div class="actions"><button class="btn pri" id="new">${ICON.plus}${K.add}</button></div>
    <div class="tools">
      <button class="btn sec" id="bk">Backup</button>
      <button class="btn sec" id="rs">Restore</button>
      <input type="file" id="file" accept="application/json,.json" hidden>
    </div>
    ${filterBar}
    <div class="hint" role="status">${countLine}</div>
    <div class="list">
      ${sheets.length ? sheets.map(s => `
        <button class="item" data-id="${esc(s.id)}"><div class="body">
          <div class="d">${esc(dmy(s.date))}</div>
          <div class="n">${esc([t(s.track), t(s.event)].filter(Boolean).join(' · ') || 'No track or event yet')}</div>
          <div class="m">${esc(meta(s))}</div>
          ${filtering ? `<div class="match">Matched: ${hits.get(s.id).join(', ')}</div>` : ''}
        </div>${ICON.right}</button>`).join('')
      : `<div class="empty">${filtering ? 'No setup sheets match these conditions' : `No ${K.noun}s yet`}</div>`}
    </div></main>`;

  wireTop();
  const nudge = app.querySelector('#nudge');
  if (nudge) nudge.onclick = e => { e.preventDefault(); go('#settings'); };
  app.querySelectorAll('.fsel').forEach(f => f.onchange = () => {
    FILT[f.dataset.f] = f.value; renderList(kind);
    app.querySelector(`.fsel[data-f="${f.dataset.f}"]`)?.focus();
  });
  const fc = app.querySelector('#fclear');
  if (fc) fc.onclick = () => { COND.forEach(c => FILT[c.k] = ''); renderList(kind); app.querySelector('.fsel')?.focus(); };
  app.querySelector('#new').onclick = () => {
    if (creating) return;                         // a quick double tap makes one sheet, not two
    creating = true;
    const s = newSheet(kind); saveSheet(s); go('#s=' + s.id);
  };
  app.querySelectorAll('.item').forEach(b => b.onclick = () => go('#s=' + b.dataset.id));
  app.querySelector('#bk').onclick = backup;
  const f = app.querySelector('#file');
  app.querySelector('#rs').onclick = () => { f.value = ''; f.click(); };
  f.onchange = () => f.files[0] && restore(f.files[0], kind);
}

/* ---------- editor shell, shared by both sheet types ---------- */
function headHTML(defs, s) {
  return `<section class="card" id="sec-info" aria-labelledby="h-info"><h2 id="h-info">Event</h2><div class="in pad"><div class="hgrid">
    ${defs.map(h => {
      const attrs = h.type === 'date' ? 'type="date" min="1900-01-01" max="9999-12-31"'
        : h.num ? `placeholder=" " inputmode="${h.num}" pattern="[0-9]*" maxlength="6"` : `placeholder=" " maxlength="${LIMIT[h.k] || 80}"`;
      return `<div class="${h.full ? 'full' : ''}"><label class="lab" for="h-${h.k}">${h.l}</label>
      <input class="tx" id="h-${h.k}" ${attrs} data-h="${h.k}" value="${esc(s[h.k])}"></div>`; }).join('')}
  </div></div></section>`;
}
function shell(s, chips, body, keepScroll) {
  const K = KINDS[kindOf(s)];
  app.innerHTML = `
    <header class="top">
      <div class="bar"><button class="back" id="back" aria-label="Back to ${K.tab.toLowerCase()} list">${ICON.left}<span class="lbl">${K.tab}</span></button>
        <h1 class="title" id="ttl">${esc(sheetName(s))}</h1>
        <div class="saved${storeErr ? ' bad' : ''}" id="sv" role="status">${storeErr ? 'Not saving' : 'Saved'}</div>
        ${kindOf(s) === 'setup' ? `<button class="exp" id="exp" aria-haspopup="dialog">${ICON.download}<span class="lbl">Export</span></button>` : ''}</div>
      <nav class="chips" aria-label="Jump to">${chips.map(([id, l]) => `<a href="#" data-to="${id}">${l}</a>`).join('')}</nav>
    </header>
    <main>${banner('changes')}
    ${body}
    <div class="foot"><button class="btn del" id="del">Delete this ${K.noun}</button></div></main>`;

  VIEW = 'editor'; CUR = s; lastOpened = s.id;
  const ex = app.querySelector('#exp');
  if (ex) ex.onclick = () => openExport(s);
  const home = '#list=' + kindOf(s);
  app.querySelector('#back').onclick = () => { flush(); navBack(home); };
  app.querySelectorAll('.chips a').forEach(a => a.onclick = e => {
    e.preventDefault();
    const sec = document.getElementById('sec-' + a.dataset.to);
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sec.querySelector('input,select,textarea')?.focus({ preventScroll: true });
  });
  app.querySelector('#del').onclick = () => {
    if (confirm('Delete "' + sheetName(s) + '"? This can\'t be undone.')) {
      clearTimeout(saveT); dirty = false;
      removeSheet(s.id); lastOpened = null; CUR = null;
      navBack(home);
    }
  };
  if (!keepScroll) window.scrollTo(0, 0);
}
function renderEditor(s, keepScroll) { kindOf(s) === 'motor' ? renderMotor(s, keepScroll) : renderSetup(s, keepScroll); }

/* ---------- setup sheet editor ---------- */
function cellHTML(key, i, row, val) {
  if (row.o) {
    return `<select class="cell" required data-k="${key}" data-i="${i}" aria-label="${esc(row.l)} ${SESS[i]}">
      <option value=""></option>${row.o.map(o => `<option value="${esc(o)}"${o === val ? ' selected' : ''}>${esc(o.replace('-', '−'))}</option>`).join('')}</select>`;
  }
  return `<input class="cell" placeholder="–" maxlength="40" data-k="${key}" data-i="${i}" value="${esc(val)}" aria-label="${esc(row.l)} ${SESS[i]}">`;
}
function renderSetup(s, keepScroll) {
  const v = s.v;
  const get = (k, i) => (has(v, k) && v[k][i]) || '';
  const sections = SECTIONS.map(sec => {
    const grid = sec.rows.filter(r => !r.long && !r.cols);
    const long = sec.rows.filter(r => r.long || r.cols);
    const gridHTML = grid.length ? `
      <div class="row head" aria-hidden="true"><div></div>${SESS.map(x => `<div>${x}</div>`).join('')}</div>
      ${grid.map(r => { const k = sec.id + '.' + r.k; return `
        <div class="row"><div class="rl">${esc(r.l)}</div>
        ${[0, 1, 2, 3].map(i => cellHTML(k, i, r, get(k, i))).join('')}</div>`; }).join('')}` : '';
    const longHTML = long.map(r => { const k = sec.id + '.' + r.k; return r.cols ? `
      <div class="long"><div class="rl">${esc(r.l)}</div>
      <div class="srow head" aria-hidden="true"><div></div>${r.cols.map(c => `<div>${c.l}</div>`).join('')}</div>
      ${SESS.map((x, i) => `<div class="srow"><span>${x}</span>
        ${r.cols.map(c => cellHTML(sec.id + '.' + c.k, i, c, get(sec.id + '.' + c.k, i))).join('')}</div>`).join('')}
      </div>` : `
      <div class="long"><div class="rl">${esc(r.l)}</div>
      ${SESS.map((x, i) => `<div class="lr"><span>${x}</span>${r.long === 2
        ? `<textarea class="tx" placeholder=" " maxlength="2000" data-k="${k}" data-i="${i}" aria-label="${esc(r.l)} ${x}">${esc(get(k, i))}</textarea>`
        : `<input class="tx" placeholder=" " maxlength="200" data-k="${k}" data-i="${i}" value="${esc(get(k, i))}" aria-label="${esc(r.l)} ${x}">`}</div>`).join('')}
      </div>`; }).join('');
    return `<section class="card${sec.alt ? ' alt' : ''}" id="sec-${sec.id}" aria-labelledby="h-${sec.id}"><h2 id="h-${sec.id}">${sec.name}</h2>
      <div class="in">${longHTML}${long.length && grid.length ? '<div class="sub"></div>' : ''}${gridHTML}</div></section>`;
  }).join('');

  shell(s, [['info', 'Event'], ...SECTIONS.map(x => [x.id, x.short]), ['notes', 'Notes']], `
    ${headHTML(HEAD, s)}
    ${sections}
    <section class="card alt" id="sec-notes" aria-labelledby="h-notes"><h2 id="h-notes">Notes</h2><div class="in pad">
      <textarea class="tx" placeholder=" " maxlength="10000" data-h="notes" rows="5" aria-label="Notes">${esc(s.notes)}</textarea></div></section>`, keepScroll);
}

/* ---------- motor maintenance editor ---------- */
function renderMotor(s, keepScroll) {
  const v = s.v;
  const tables = MOTOR_TABLES.map(t => {
    const tpl = '40px ' + t.cols.map(c => c.w ? 'minmax(0,2fr)' : 'minmax(0,1fr)').join(' ');
    return `<section class="card${t.alt ? ' alt' : ''}" id="sec-${t.id}" aria-labelledby="h-${t.id}"><h2 id="h-${t.id}">${t.name}</h2><div class="in">
      <div class="mrow head" style="grid-template-columns:${tpl}" aria-hidden="true"><div>Cyl</div>${t.cols.map(c => `<div>${c.l}</div>`).join('')}</div>
      ${CYL.map(n => `<div class="mrow" style="grid-template-columns:${tpl}"><div class="cyl">${n}</div>
        ${t.cols.map(c => { const k = c.k + '.' + n; return `<input class="cell${c.w ? ' l' : ''}" placeholder="–" maxlength="40"
          ${c.num ? `inputmode="${c.num}"` : ''} data-k="${k}" value="${esc(has(v, k) ? v[k] : '')}" aria-label="${c.l} cylinder ${n}">`; }).join('')}</div>`).join('')}
    </div></section>`;
  }).join('');

  shell(s, [['info', 'Event'], ['valves', 'Valves'], ['springs', 'Springs'], ['plugs', 'Plugs'], ['notes', 'Comments']], `
    ${headHTML(MOTOR_HEAD, s)}
    ${tables}
    <section class="card" id="sec-notes" aria-labelledby="h-notes"><h2 id="h-notes">General comments</h2><div class="in pad">
      <textarea class="tx" placeholder=" " maxlength="10000" data-h="notes" rows="5" aria-label="General comments">${esc(s.notes)}</textarea></div></section>`, keepScroll);
}

/* ---------- one edit handler for whichever sheet is open ---------- */
let saveT, dirty = false, warnedFull = false;
function onEdit(e) {
  const s = CUR, el = e.target;
  if (!s || VIEW !== 'editor' || !app.contains(el)) return;
  if (el.dataset.h) {
    const k = el.dataset.h;
    let v = el.value;
    if (k === 'date') { if (v && !validDate(v)) return; }
    else if (LAPS.includes(k)) { const d = v.replace(/\D/g, '').slice(0, 6); if (d !== v) el.value = d; v = d; }
    else v = clean(v, LIMIT[k] || 80);
    if (s[k] === v) return;
    s[k] = v;
  } else if (el.dataset.k) {
    const key = el.dataset.k;
    if (el.dataset.i === undefined) { if (!has(MOTOR_KEYS, key)) return; s.v[key] = clean(el.value, 40); }
    else {
      const row = SETUP_ROWS[key]; if (!row) return;
      const arr = has(s.v, key) ? s.v[key] : (s.v[key] = ['', '', '', '']);
      const val = clean(el.value, cellMax(row));
      if (arr[+el.dataset.i] === val) return;
      arr[+el.dataset.i] = val;
    }
  } else return;
  delete s.fresh;
  s.updated = Date.now();
  const sv = document.getElementById('sv'), ttl = document.getElementById('ttl');
  if (ttl) ttl.textContent = sheetName(s);
  if (sv) { sv.textContent = 'Saving…'; sv.className = 'saved'; }
  dirty = true;
  clearTimeout(saveT);
  saveT = setTimeout(doSave, 250);
}
function doSave() {
  clearTimeout(saveT);
  if (!dirty || !CUR) { dirty = false; return; }
  dirty = false;
  const ok = saveSheet(CUR), el = document.getElementById('sv');
  if (el) { el.textContent = ok ? 'Saved' : 'Not saving'; el.className = 'saved' + (ok ? '' : ' bad'); }
  if (!ok && storeErr === 'full' && !warnedFull) { warnedFull = true; toast('Storage is full, so that change wasn\'t saved. Delete sheets you don\'t need, then Backup.'); }
  if (ok) warnedFull = false;
}
app.addEventListener('input', onEdit);
app.addEventListener('change', onEdit);
// flush only if an edit is still waiting to be written
function flush() { if (dirty) doSave(); flushHead(); }
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });


/* ---------- car maintenance tracker (one live tracker, not saved records) ---------- */
// [key, label, meetings before it's due] from his tracker sheet
const INTERVALS = [
  ['oil', 'Engine oil', 2], ['filter', 'Engine filter', 2], ['coolant', 'Coolant', 10],
  ['kingpins', 'Kingpins greased', 4], ['hubs', 'Hub bearings greased', 10],
  ['torsion', 'Torsion bars greased', 2], ['torqueball', 'Torque ball greased', 2],
  ['birdcage', 'Birdcage bearings greased', 4], ['driveline', 'Driveline greased', 4],
  ['fuelfilter', 'Clean fuel filter', 2],
];
const CHECKS = [
  'Clean transporter', 'Re-stock fluids', 'Check tear-off count', 'Fuel mule', 'Fuel generator',
  'Fuel heater', 'Wash racesuit and helmet', 'Wash car', 'Clean and oil air filter', 'Valve lash',
  'Clean injectors', 'Change bars if required', 'Square front end', 'Square rear end', 'Re-block car',
  'Check shocks', 'Check brake pads', 'Check brake fluid', 'Check P/S fluid', 'Change gear if required',
  'Check rear end oil', 'Check MSD cables', 'Fill fuel jugs', 'Fill car to 15 gallons', 'Bolt check',
  'Mount and groove tyres', 'Check all tools in mule', 'Check spares inventory',
].map(l => [l.toLowerCase().replace(/[^a-z0-9]+/g, '-'), l]);
const CAR_HEAD = [{ k: 'chassis', l: 'Chassis' }, { k: 'motor', l: 'Motor' }];

const carDefault = () => ({ head: { chassis: '', motor: '' }, counts: Object.fromEntries(INTERVALS.map(([k]) => [k, 0])), done: {}, updated: 0 });
function sanitizeCar(c) {
  if (!isObj(c)) return null;
  const o = carDefault(), cnt = isObj(c.counts) ? c.counts : {}, d = isObj(c.done) ? c.done : {}, h = isObj(c.head) ? c.head : {};
  INTERVALS.forEach(([k]) => { const n = Number(has(cnt, k) ? cnt[k] : 0); o.counts[k] = Number.isFinite(n) ? Math.max(0, Math.min(999, Math.floor(n))) : 0; });
  CHECKS.forEach(([k]) => { if (has(d, k) && d[k] === true) o.done[k] = true; });
  o.head.chassis = clean(h.chassis, 80); o.head.motor = clean(h.motor, 80);
  o.updated = ts(c.updated);
  return o;
}
const carPristine = c => !INTERVALS.some(([k]) => c.counts[k]) && !Object.keys(c.done).length && !c.head.chassis && !c.head.motor;
const loadCar = () => sanitizeCar(readJSON(CAR_KEY)) || carDefault();
let CAR = loadCar();
/* Every change reads the stored tracker first (another tab may have changed it), applies
   just this change, and only keeps it if it saved. A failed save leaves things as they were. */
function carMutate(fn) {
  const c = canRead ? loadCar() : JSON.parse(JSON.stringify(CAR));
  fn(c);
  c.updated = Date.now();
  if (writeKey(CAR_KEY, JSON.stringify(c)) || storeErr === 'blocked') { CAR = c; return true; }
  toast('Storage is full, so that wasn\'t saved. Delete sheets you don\'t need, then try again.');
  return false;
}
let headT, headPend = null;
function flushHead() {
  clearTimeout(headT);
  if (!headPend) return;
  const p = headPend; headPend = null;
  carMutate(c => Object.assign(c.head, p));
}

/* toast; car actions get an Undo that reverses just that action */
let toastT;
function clearToast() { clearTimeout(toastT); document.querySelector('.toast')?.remove(); }
function toast(msg, undo) {
  clearToast();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`;
  document.body.appendChild(t);
  if (undo) t.querySelector('button').onclick = () => { t.remove(); undo(); };
  toastT = setTimeout(() => t.remove(), 6000);
}
// which control had focus, so a redraw can put it back
function focusKey() {
  const a = document.activeElement;
  if (!a || !app.contains(a)) return null;
  for (const d of ['inc', 'reset', 'chk', 'carH']) if (a.dataset[d] !== undefined) return [d, a.dataset[d]];
  return a.id ? ['id', a.id] : null;
}
function refocus(key) {
  if (!key) return;
  const [d, v] = key, attr = d === 'carH' ? 'car-h' : d;
  const sel = d === 'id' ? '#' + CSS.escape(v) : `[data-${attr}="${CSS.escape(v)}"]`;
  let el = app.querySelector(sel);
  if (el && el.disabled) el = d === 'reset' ? app.querySelector(`[data-inc="${CSS.escape(v)}"]`)
    : v === 'resetall' ? app.querySelector('#addmeet') : v === 'clearall' ? app.querySelector('[data-chk]') : null;
  el?.focus({ preventScroll: true });
}
function carRedraw() { if (VIEW !== 'car') return; const k = focusKey(); renderCar(true); refocus(k); }
function carAction(msg, apply, revert) {
  if (!carMutate(apply)) return;
  carRedraw();
  toast(msg, () => { if (carMutate(revert)) carRedraw(); });
}
const clamp = n => Math.max(0, Math.min(999, n));

function renderCar(keepScroll) {
  VIEW = 'car';
  const c = CAR;
  const dueCount = INTERVALS.filter(([k, , n]) => c.counts[k] >= n).length;
  const doneCount = CHECKS.filter(([k]) => c.done[k]).length;

  const ivRows = INTERVALS.map(([k, label, n]) => {
    const v = c.counts[k], due = v >= n, over = v - n;
    const status = due ? (over > 0 ? `Overdue by ${over} meeting${over === 1 ? '' : 's'}` : 'Due now')
      : `${v} of ${n} meetings`;
    return `<div class="iv${due ? ' due' : ''}">
      <div class="iv-main"><div class="iv-name">${label}</div><div class="iv-st">${status}</div>
        <div class="boxes" style="grid-template-columns:repeat(${n},1fr)" aria-hidden="true">
          ${Array.from({ length: n }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="iv-btns"><button class="btn sec sm" data-inc="${k}" aria-label="Add a meeting to ${label}">+1</button>
        <button class="btn sec sm" data-reset="${k}" aria-label="Reset ${label}" ${v ? '' : 'disabled'}>Reset</button></div></div>`;
  }).join('');

  const checkRows = CHECKS.map(([k, label]) => `
    <label class="chk"><input type="checkbox" data-chk="${k}" ${c.done[k] ? 'checked' : ''}><span class="box">${ICON.check}</span><span>${label}</span></label>`).join('');

  app.innerHTML = `
    <header class="top">${appBar()}${brand('car')}${tabsHTML('car')}</header>
    <main>
    ${banner('the tracker')}
    <div id="car">
      <section class="card" id="sec-carinfo" aria-labelledby="h-carinfo"><h2 id="h-carinfo">Details</h2><div class="in pad"><div class="hgrid">
        ${CAR_HEAD.map(h => `<div><label class="lab" for="c-${h.k}">${h.l}</label>
          <input class="tx" id="c-${h.k}" placeholder=" " maxlength="80" data-car-h="${h.k}" value="${esc(headPend && has(headPend, h.k) ? headPend[h.k] : c.head[h.k])}"></div>`).join('')}
      </div></div></section>

      <section class="card" id="sec-iv" aria-labelledby="h-iv"><h2 id="h-iv">Service intervals<span class="h2m${dueCount ? ' hot' : ''}">${dueCount ? dueCount + ' due' : 'Nothing due'}</span></h2>
        <div class="in pad">
          <p class="note">Meetings since each job was last done. Add a meeting after every race night, and reset a line once the job's done.</p>
          <button class="btn pri" id="addmeet">${ICON.plus}Add a meeting to all</button>
          <div class="ivs">${ivRows}</div>
          <button class="btn sec wide" id="resetall" ${INTERVALS.some(([k]) => c.counts[k]) ? '' : 'disabled'}>Reset all</button>
        </div></section>

      <section class="card" id="sec-chk" aria-labelledby="h-chk"><h2 id="h-chk">Every meeting<span class="h2m">${doneCount} of ${CHECKS.length} done</span></h2>
        <div class="in pad"><div class="chks">${checkRows}</div>
          <button class="btn sec wide" id="clearall" ${doneCount ? '' : 'disabled'}>Clear all ticks</button></div></section>
    </div>
    <div class="tools foot-tools">
      <button class="btn sec" id="bk">Backup</button>
      <button class="btn sec" id="rs">Restore</button>
      <input type="file" id="file" accept="application/json,.json" hidden>
    </div>
    <div class="hint">Backup saves every tab, including this tracker.</div></main>`;

  wireTop();
  app.querySelector('#bk').onclick = backup;
  const f = app.querySelector('#file');
  app.querySelector('#rs').onclick = () => { f.value = ''; f.click(); };
  f.onchange = () => f.files[0] && restore(f.files[0], 'car');

  const root = app.querySelector('#car');
  root.addEventListener('input', e => {
    const k = e.target.dataset.carH;
    if (k === undefined) return;
    (headPend = headPend || {})[k] = clean(e.target.value, 80);
    clearTimeout(headT); headT = setTimeout(flushHead, 250);
  });
  root.addEventListener('change', e => {
    const k = e.target.dataset.chk;
    if (k === undefined) return;
    const on = e.target.checked;
    if (!carMutate(x => { if (on) x.done[k] = true; else delete x.done[k]; })) { e.target.checked = !on; return; }
    const n = CHECKS.filter(([x]) => CAR.done[x]).length;
    root.querySelector('#sec-chk .h2m').textContent = `${n} of ${CHECKS.length} done`;
    root.querySelector('#clearall').disabled = !n;
  });
  root.querySelector('#addmeet').onclick = () => carAction('Added a meeting to every counter',
    x => INTERVALS.forEach(([k]) => { x.counts[k] = clamp(x.counts[k] + 1); }),
    x => INTERVALS.forEach(([k]) => { x.counts[k] = clamp(x.counts[k] - 1); }));
  root.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => {
    const k = b.dataset.inc, label = INTERVALS.find(x => x[0] === k)[1];
    carAction(`Added a meeting to ${label.toLowerCase()}`, x => { x.counts[k] = clamp(x.counts[k] + 1); }, x => { x.counts[k] = clamp(x.counts[k] - 1); });
  });
  root.querySelector('#resetall').onclick = () => {
    let prev;
    carAction('Reset every counter to 0',
      x => { prev = { ...x.counts }; INTERVALS.forEach(([k]) => { x.counts[k] = 0; }); },
      x => INTERVALS.forEach(([k]) => { x.counts[k] = clamp(x.counts[k] + prev[k]); }));
  };
  root.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => {
    const k = b.dataset.reset, label = INTERVALS.find(x => x[0] === k)[1];
    let prev;
    carAction(`${label} reset to 0`, x => { prev = x.counts[k]; x.counts[k] = 0; }, x => { x.counts[k] = clamp(x.counts[k] + prev); });
  });
  root.querySelector('#clearall').onclick = () => {
    let prev;
    carAction('Cleared all ticks', x => { prev = Object.keys(x.done); x.done = {}; }, x => prev.forEach(k => { x.done[k] = true; }));
  };
  if (!keepScroll) window.scrollTo(0, 0);
}


/* =========================================================
   Team look: number, team name, colours. In the team-settings
   build these come from a photo and pickers; otherwise fixed.
   ========================================================= */
const DEFAULT_SET = { number: '00', team: 'Your team', c1: '#ff4f12', c2: '#1f8be8', swatches: [], photo: '', saved: false, updated: 0 };
const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
function sanitizeSettings(x) {
  if (!isObj(x)) return null;
  const o = { ...DEFAULT_SET, swatches: [] };
  o.number = clean(x.number, 4).trim();
  o.team = clean(x.team, 30).trim();
  if (typeof x.c1 === 'string' && HEX_RE.test(x.c1)) o.c1 = x.c1.toLowerCase();
  if (typeof x.c2 === 'string' && HEX_RE.test(x.c2)) o.c2 = x.c2.toLowerCase();
  if (Array.isArray(x.swatches)) o.swatches = [...new Set(x.swatches.filter(h => typeof h === 'string' && HEX_RE.test(h)).map(h => h.toLowerCase()))].slice(0, 6);
  if (typeof x.photo === 'string' && x.photo.length < 400000 && PHOTO_RE.test(x.photo)) o.photo = x.photo;
  o.saved = x.saved === true;
  o.updated = ts(x.updated);
  return o;
}
function loadSet() {
  if (!HAS_SETTINGS) return { ...DEFAULT_SET, ...CONFIG.fixed, saved: true };
  return sanitizeSettings(readJSON(SET_KEY)) || { ...DEFAULT_SET, swatches: [] };
}
let SET = loadSet();
function saveSet() {
  SET.saved = true; SET.updated = Date.now();
  const ok = writeKey(SET_KEY, JSON.stringify(SET));
  updateTitle();
  return ok || storeErr === 'blocked';
}
function updateTitle() {
  document.title = HAS_SETTINGS && SET.saved && SET.team ? SET.team + ' · ' + APP_NAME : APP_NAME;
}

/* ---- colour maths ---- */
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
function lum(c) {
  const a = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const WHITE = [255, 255, 255], INK = [23, 23, 23];
function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hsl2rgb(h, s, l) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
// walk a colour's lightness one way until ok() is happy (or it runs out of room)
function shiftL(c, dir, ok) {
  let [h, s, l] = rgb2hsl(c), x = c;
  for (let i = 0; i < 101 && !ok(x); i++) {
    l = Math.max(0, Math.min(1, l + dir * 0.01)); x = hsl2rgb(h, s, l).map(Math.round);   // judge the colour we'll actually use
    if (l === 0 || l === 1) break;
  }
  return x;
}
const LIGHT_SURF = [[255, 255, 255], [250, 250, 250], [244, 244, 245]], DARK_SURF = [[24, 24, 27], [15, 15, 16], [35, 35, 39]];
/* Button fill and its text, accent text, stripes, all from the team colours:
   - button text reads on the fill at 4.5:1 (white preferred, ink on light colours)
   - filled things stand out from every page surface at 3:1 (via an edge if the colour itself doesn't)
   - accent text reads at 4.5:1 on the page and cards */
function themeFrom(c1hex, c2hex, dark) {
  const c1 = hex2rgb(c1hex), S = dark ? DARK_SURF : LIGHT_SURF;
  let fill = c1, on = WHITE;
  if (contrast(c1, WHITE) < 4.5) {
    if (contrast(c1, INK) >= 7) on = INK;
    else fill = shiftL(c1, -1, c => contrast(c, WHITE) >= 4.5);
  }
  // the team colour stays as the fill; when it's too close to the page (white, yellow, navy at night)
  // filled things get a thin edge in a deeper or lighter shade that does stand out at 3:1
  const visible = c => S.every(x => contrast(c, x) >= 3);
  const edge = visible(fill) ? fill : shiftL(fill, dark ? 1 : -1, visible);
  const [h, s, l] = rgb2hsl(fill);
  const press = hsl2rgb(h, s, Math.max(0, l - (on === WHITE ? 0.06 : 0.08)));
  const T = dark ? DARK_SURF.slice(0, 2) : LIGHT_SURF.slice(0, 2);
  const text = shiftL(c1, dark ? 1 : -1, c => T.every(x => contrast(c, x) >= 4.5));
  const head = dark ? DARK_SURF[0] : WHITE;
  const stripe = hex => { const c = hex2rgb(hex); return contrast(c, head) >= 1.6 ? hex : rgb2hex(shiftL(c, dark ? 1 : -1, x => contrast(x, head) >= 1.6)); };
  return { ac: rgb2hex(fill), press: rgb2hex(press), on: rgb2hex(on), edge: rgb2hex(edge), text: rgb2hex(text), st1: stripe(c1hex), st2: stripe(c2hex) };
}
function applyTheme() {
  const t = themeFrom(SET.c1, SET.c2, isDark()), r = document.documentElement.style;
  r.setProperty('--ac', t.ac); r.setProperty('--ac-press', t.press); r.setProperty('--on-ac', t.on); r.setProperty('--ac-edge', t.edge);
  r.setProperty('--ac-text', t.text); r.setProperty('--st1', t.st1); r.setProperty('--st2', t.st2);
  updateTitle();
}

/* ---- palette from a photo: vivid colours only, weighted hard to the middle where the car usually is,
   and colours that run off the edge of the frame (grass, sky, fence) count for much less ---- */
const hueGap = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 1 - d); };
function paletteFrom(img) {
  const S = 160, k = Math.min(1, S / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
  const d = cx.getImageData(0, 0, w, h).data, bins = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, c = [d[i], d[i + 1], d[i + 2]], [hh, ss, ll] = rgb2hsl(c);
    if (ss < 0.35 || ll < 0.16 || ll > 0.9) continue;              // skip greys, black, white
    const dx = (x + 0.5) / w * 2 - 1, dy = (y + 0.5) / h * 2 - 1;
    const wt = ss * ss * (0.04 + Math.exp(-(dx * dx + dy * dy) / 0.2));
    const edge = x < w * 0.08 || x >= w * 0.92 || y < h * 0.08 || y >= h * 0.92;
    const key = (Math.floor(hh * 24) % 24) * 2 + (ll < 0.5 ? 0 : 1);
    const b = bins.get(key) || { n: 0, e: 0, w: 0, v: 0, r: 0, g: 0, b: 0 }, vv = ss ** 6;
    b.n++; if (edge) b.e++; b.w += wt; b.v += vv; b.r += c[0] * vv; b.g += c[1] * vv; b.b += c[2] * vv; bins.set(key, b);
  }
  // a colour lining a big share of the frame's border is the backdrop (grass, dirt, sky, wall), not the car
  let ring = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < w * 0.08 || x >= w * 0.92 || y < h * 0.08 || y >= h * 0.92) ring++;
  const min = w * h * 0.0025, out = [];
  [...bins.values()].filter(b => b.n >= min)
    .map(b => ({ w: b.w * ((1 - Math.min(1, b.e / ring / 0.3)) ** 2 + 0.01), c: [b.r / b.v, b.g / b.v, b.b / b.v] })).sort((a, b) => b.w - a.w)
    .forEach(it => {
      const hh = rgb2hsl(it.c)[0];
      if (out.length < 6 && out.every(o => hueGap(rgb2hsl(o)[0], hh) > 0.05)) out.push(it.c);
    });
  return out.map(rgb2hex);
}
function thumbFrom(img) {
  const S = 320, k = Math.min(1, S / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', 0.7);
}

/* ---- settings screen ---- */
const tidyName = (v, max) => clean(v, max).replace(/\s+/g, ' ').trim();
function renderSettings() {
  VIEW = 'settings'; CUR = null;
  const swatchRow = slot => {
    const cur = SET[slot].toLowerCase(), name = slot === 'c1' ? 'Main colour' : 'Second colour';
    const list = [...new Set([...SET.swatches, SET.c1, SET.c2, '#171717'].map(x => x.toLowerCase()))];
    return `<div class="sw-row" role="radiogroup" aria-label="${name}">
      ${list.map(hx => `<button class="sw${hx === cur ? ' on' : ''}" style="--c:${esc(hx)}" data-slot="${slot}" data-hex="${esc(hx)}" role="radio" aria-checked="${hx === cur}" aria-label="${esc(hx)}"></button>`).join('')}
      <label class="sw sw-own">${ICON.plus}<input type="color" data-own="${slot}" value="${esc(cur)}" aria-label="Pick your own ${name.toLowerCase()}"></label>
    </div>`;
  };
  app.innerHTML = `
    <header class="top">
      <div class="bar"><button class="back" id="back">${ICON.left}Back</button>
        <h1 class="title">Settings</h1><div class="saved${storeErr ? ' bad' : ''}" id="sv" role="status">${storeErr ? 'Not saving' : 'Saved'}</div>${modeBtn()}</div>
    </header>
    <main>${banner('settings')}
    <section class="card" aria-labelledby="h-prev"><h2 id="h-prev">Preview</h2><div class="in pad prev">
      <div class="prev-brand" id="prevbrand">${brandInner('Setup sheets', false)}</div>
      <div class="prev-row"><span class="prev-btn">${ICON.plus}New setup sheet</span><span class="prev-due">Due now</span></div>
    </div></section>
    <section class="card" aria-labelledby="h-drv"><h2 id="h-drv">Driver</h2><div class="in pad"><div class="hgrid">
      <div><label class="lab" for="s-number">Car number</label>
        <input class="tx" id="s-number" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder=" " value="${esc(SET.number)}"></div>
      <div><label class="lab" for="s-team">Team name</label>
        <input class="tx" id="s-team" maxlength="30" autocomplete="off" placeholder=" " value="${esc(SET.team)}"></div>
    </div></div></section>
    <section class="card" aria-labelledby="h-col"><h2 id="h-col">Colours</h2><div class="in pad">
      ${SET.photo ? `<img class="photo" src="${esc(SET.photo)}" alt="Car photo the colours came from">` : ''}
      <label class="btn sec wide photo-btn">${ICON.image}${SET.photo ? 'Choose a different photo' : 'Choose a photo of the car'}
        <input type="file" id="photo" accept="image/*" hidden></label>
      <p class="note">The app picks the strongest colours from the middle of the photo. Tap a different one below if it grabbed the wrong thing. The photo stays on this phone.</p>
      <div class="lab" id="l-c1">Main colour</div>${swatchRow('c1')}
      <div class="lab" id="l-c2">Second colour</div>${swatchRow('c2')}
      <button class="btn sec wide" id="reset">Back to default colours</button>
    </div></section></main>`;

  const sv = app.querySelector('#sv');
  const saved = () => { const ok = saveSet(); sv.textContent = ok ? 'Saved' : 'Not saving'; sv.className = 'saved' + (ok ? '' : ' bad'); return ok; };
  const repaint = () => { applyTheme(); app.querySelector('#prevbrand').innerHTML = brandInner('Setup sheets', false); fitBrand(); };
  // a colour change redraws the screen; put focus back on the same control
  const redraw = sel => { applyTheme(); renderSettings(); app.querySelector(sel)?.focus({ preventScroll: true }); };
  fitBrand();

  app.querySelector('#back').onclick = () => { flushSet(); navBack(backTo); };
  const bump = (k, v) => { SET[k] = v; repaint(); clearTimeout(setT); setPend = true; setT = setTimeout(flushSet, 250); };
  app.querySelector('#s-number').oninput = e => bump('number', tidyName(e.target.value, 4));
  app.querySelector('#s-team').oninput = e => bump('team', tidyName(e.target.value, 30));
  app.querySelectorAll('.sw[data-hex]').forEach(b => b.onclick = () => {
    const prev = SET[b.dataset.slot];
    SET[b.dataset.slot] = b.dataset.hex;
    if (!saved()) SET[b.dataset.slot] = prev;
    redraw(`.sw[data-slot="${b.dataset.slot}"][data-hex="${b.dataset.hex}"]`);
  });
  app.querySelectorAll('input[data-own]').forEach(inp => inp.onchange = () => {
    if (!HEX_RE.test(inp.value)) return;
    const prev = SET[inp.dataset.own];
    SET[inp.dataset.own] = inp.value.toLowerCase();
    if (!saved()) SET[inp.dataset.own] = prev;
    redraw(`input[data-own="${inp.dataset.own}"]`);
  });
  app.querySelector('#reset').onclick = () => {
    const p = [SET.c1, SET.c2];
    SET.c1 = DEFAULT_SET.c1; SET.c2 = DEFAULT_SET.c2;
    if (!saved()) [SET.c1, SET.c2] = p;
    redraw('#reset');
  };
  app.querySelector('#photo').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let pal, thumb;
      try { pal = paletteFrom(img); thumb = thumbFrom(img); }
      catch (err) { toast('Couldn\'t read that photo. Try another.'); return; }
      const before = { photo: SET.photo, swatches: SET.swatches, c1: SET.c1, c2: SET.c2 };
      SET.photo = thumb; SET.swatches = pal;
      if (pal.length) { SET.c1 = pal[0]; SET.c2 = pal[1] || '#171717'; }
      if (!saved()) {
        Object.assign(SET, before);
        redraw('.photo-btn');
        toast('Storage is full, so the photo wasn\'t kept. Delete sheets you don\'t need, then try again.');
        return;
      }
      redraw('.photo-btn');
      toast(!pal.length ? 'No strong colours in that photo. Pick your own below.'
        : pal.length > 1 ? 'Colours picked from the photo' : 'Only found one strong colour, so black is second. Change it below.');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('Couldn\'t open that photo. Try another.'); };
    img.src = url;
  };
  window.scrollTo(0, 0);
}
let setT, setPend = false;
function flushSet() { clearTimeout(setT); if (!setPend) return; setPend = false; const ok = saveSet(); const sv = document.getElementById('sv'); if (sv && VIEW === 'settings') { sv.textContent = ok ? 'Saved' : 'Not saving'; sv.className = 'saved' + (ok ? '' : ' bad'); } }
window.addEventListener('pagehide', flushSet);

// on paper the stripes and markers use the same contrast-checked colours as the app's light mode
const exportBrand = () => { const t = themeFrom(SET.c1, SET.c2, false); return { number: SET.number || '00', team: SET.saved && SET.team ? SET.team : 'Your team', c1: t.st1, c2: t.st2 }; };

/* =========================================================
   Export a setup sheet as PDF or Excel. Built on the phone,
   no internet, nothing sent anywhere but the file itself.
   ========================================================= */
{{WIDTHS}}
// PDF base fonts speak WinAnsi (Windows-1252). Anything outside it is drawn as a small picture instead.
const WIN_HI = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const WIN = {};
[...WIN_HI].forEach((ch, i) => { if (!/[\u0081\u008d\u008f\u0090\u009d]/.test(ch)) WIN[ch] = 0x80 + i; });
function winCode(ch) {
  const c = ch.codePointAt(0);
  if ((c >= 32 && c <= 126) || (c >= 0xa0 && c <= 0xff)) return c;
  return has(WIN, ch) ? WIN[ch] : -1;
}
const norm = t => String(t ?? '').normalize('NFC').replace(/[‐‑−]/g, '-')
  .replace(/[\t    ]/g, ' ').replace(/[​﻿]/g, '').replace(BAD, '');
const needsImg = t => { for (const ch of t) if (winCode(ch) < 0) return true; return false; };
const cssFont = (font, px) => `${font === 'F3' ? 'italic ' : ''}${font === 'F1' ? '' : 'bold '}${px}px Helvetica, Arial, sans-serif`;
let MCTX;
function textW(t, size, font) {
  t = String(t ?? '');
  if (needsImg(t)) {
    MCTX = MCTX || document.createElement('canvas').getContext('2d');
    MCTX.font = cssFont(font, 40); return MCTX.measureText(t).width * size / 40;
  }
  const a = font === 'F1' ? HELV : HELVB; let w = 0;
  for (const ch of t) { const c = winCode(ch); w += a[c - 32] || 556; }
  return w * size / 1000;
}
function pdfLit(t) {
  let out = '(';
  for (const ch of String(t)) {
    const c = winCode(ch);
    if (c < 0) out += '?';
    else if (ch === '\\' || ch === '(' || ch === ')') out += '\\' + ch;
    else if (c > 126) out += '\\' + c.toString(8);
    else out += ch;
  }
  return out + ')';
}
// cut a string to fit, ending in an ellipsis
function fitStr(t, maxW, size, font) {
  if (textW(t, size, font) <= maxW) return t;
  let a = [...t];
  while (a.length && textW(a.join('') + '…', size, font) > maxW) a.pop();
  return a.join('').trimEnd() + '…';
}
function breakWord(word, maxW, size, font) {
  const out = []; let cur = '', cw = 0;
  for (const ch of word) {
    const w = textW(ch, size, font);
    if (cur && cw + w > maxW) { out.push(cur); cur = ''; cw = 0; }
    cur += ch; cw += w;
  }
  if (cur) out.push(cur);
  return out;
}
function wrapText(t, maxW, size, font) {
  const out = [];
  String(t ?? '').split(/\r?\n/).forEach(par => {
    let line = '';
    par.split(/ +/).filter(Boolean).forEach(word => {
      if (textW(word, size, font) > maxW) {               // a word wider than the box gets broken
        if (line) { out.push(line); line = ''; }
        const parts = breakWord(word, maxW, size, font);
        line = parts.pop(); out.push(...parts); return;
      }
      const test = line ? line + ' ' + word : word;
      if (textW(test, size, font) <= maxW) line = test; else { if (line) out.push(line); line = word; }
    });
    out.push(line);
  });
  while (out.length > 1 && out[out.length - 1] === '') out.pop();
  return out.length ? out : [''];
}

const NUM_RE = /^[+-]?\d+(\.\d+)?$/;
function setupExportData(s) {
  const get = (k, i) => norm((has(s.v, k) && s.v[k][i]) || '');
  const sections = SECTIONS.map(sec => {
    const rows = [];
    sec.rows.forEach(r => {
      if (r.cols) r.cols.forEach(c => rows.push({ l: c.l, vals: [0, 1, 2, 3].map(i => get(sec.id + '.' + c.k, i)), num: false }));
      else rows.push({ l: r.l, k: r.k, vals: [0, 1, 2, 3].map(i => get(sec.id + '.' + r.k, i)), num: !!r.o && r.o.every(o => NUM_RE.test(o)), text: !!r.long });
    });
    return { id: sec.id, title: sec.name, rows };
  });
  return {
    head: [['Event', s.event], ['Date', validDate(s.date) ? dmy(s.date) : ''], ['Track', s.track],
           ['Chassis', s.chassis], ['Motor', s.motor], ['Headers', s.headers]].map(([l, v]) => [l, norm(v).trim()]),
    sections, notes: norm(s.notes),
  };
}
function exportName(s, ext) {
  let base = [validDate(s.date) ? s.date : '', s.track, s.event].map(x => (x || '').trim()).filter(Boolean).join(' ');
  base = base.replace(/[^\p{L}\p{N} ._-]+/gu, '').replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '').slice(0, 80).trim();
  return (base || 'Setup sheet') + '.' + ext;
}
const rgbPdf = hex => hex2rgb(HEX_RE.test(hex) ? hex : '#171717').map(v => (v / 255).toFixed(3)).join(' ');

/* ---------- PDF ---------- */
function buildPdf(s) {
  const D = setupExportData(s), B = exportBrand();
  const PW = 595.28, PH = 841.89, M = 32, W = PW - 2 * M, BOT = PH - M - 16;
  const pages = [], images = [], imgKey = new Map();
  let ops = [], y = M;
  const Y = v => (PH - v).toFixed(2), f2 = n => n.toFixed(2);
  const fill = hex => ops.push(rgbPdf(hex) + ' rg');
  const rect = (x, yy, w, h, hex) => { fill(hex); ops.push(`${f2(x)} ${Y(yy + h)} ${f2(w)} ${f2(h)} re f`); };
  const box = (x, yy, w, h, hex, lw = 0.6) => ops.push(`${rgbPdf(hex)} RG ${lw} w ${f2(x)} ${Y(yy + h)} ${f2(w)} ${f2(h)} re S`);
  const hline = (x1, x2, yy, hex, lw = 0.5) => ops.push(`${rgbPdf(hex)} RG ${lw} w ${f2(x1)} ${Y(yy)} m ${f2(x2)} ${Y(yy)} l S`);
  const vline = (x, y1, y2, hex) => ops.push(`${rgbPdf(hex)} RG 0.5 w ${f2(x)} ${Y(y1)} m ${f2(x)} ${Y(y2)} l S`);
  // text Helvetica can't print (emoji, Greek, Chinese, symbols): draw that line on a canvas and place it as a picture
  function textImg(x, yy, size, font, str, hex) {
    const key = [size, font, hex, str].join('\u0000');
    let i = imgKey.get(key);
    if (i === undefined) {
      const SC = 4, cv = document.createElement('canvas'), c = cv.getContext('2d');
      c.font = cssFont(font, size * SC);
      const w = Math.min(16000, Math.ceil(c.measureText(str).width) + 2 * SC), h = Math.ceil(size * 1.25 * SC);
      cv.width = w; cv.height = h;
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.font = cssFont(font, size * SC); c.fillStyle = hex; c.textBaseline = 'alphabetic';
      c.fillText(str, SC, size * 0.95 * SC);
      i = images.length; imgKey.set(key, i);
      images.push({ pw: w, ph: h, w: w / SC, h: h / SC, asc: size * 0.95, bin: atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]) });
    }
    const im = images[i];
    ops.push(`q ${f2(im.w)} 0 0 ${f2(im.h)} ${f2(x - 1)} ${Y(yy - im.asc + im.h)} cm /Im${i} Do Q`);
  }
  const text = (x, yy, size, font, str, hex = '#171717') => {
    str = String(str ?? ''); if (!str) return;
    if (needsImg(str)) return textImg(x, yy, size, font, str, hex);
    ops.push(`BT /${font} ${size} Tf ${rgbPdf(hex)} rg ${f2(x)} ${Y(yy)} Td ${pdfLit(str)} Tj ET`);
  };
  const textC = (cx, yy, size, font, str, hex) => text(cx - textW(str, size, font) / 2, yy, size, font, str, hex);
  const para = (x, yy, size, font, lines, hex, lh) => lines.forEach((l, i) => text(x, yy + i * lh, size, font, l, hex));
  const footer = () => text(M, PH - M + 8, 7, 'F1', fitStr(`Exported ${dmy(todayISO())}  ·  ${B.team} #${B.number}`, W, 7, 'F1'), '#8a8a8a');
  const newPage = () => {
    pages.push(ops.join('\n')); ops = []; y = M; footer();
    text(M, y + 10, 9, 'F2', fitStr(sheetName(s) + '  (continued)', W, 9, 'F2'), '#525252'); y += 22;
  };
  const room = () => BOT - y;
  footer();

  // header: number, team, stripes
  const num = norm(B.number);
  const numW = textW(num, 30, 'F3');
  if (needsImg(num)) text(M, y + 25, 30, 'F3', num);
  else {
    text(M + 2, y + 27, 30, 'F3', num, '#171717');                 // hard shadow
    ops.push(`BT /F3 30 Tf 2 Tr 1.6 w 1 1 1 rg 0.09 0.09 0.09 RG ${f2(M)} ${Y(y + 25)} Td ${pdfLit(num)} Tj ET 0 Tr`);
  }
  const nx = M + numW + 14, stripeX = PW - M - 100, teamMax = stripeX - nx - 6;
  const team = norm(B.team).toUpperCase();
  let tsz = 15;
  while (tsz > 8 && textW(team, tsz, 'F3') > teamMax) tsz -= 0.5;
  text(nx, y + 13, tsz, 'F3', fitStr(team, teamMax, tsz, 'F3'));
  text(nx, y + 27, 9.5, 'F1', 'Setup sheet', '#6b6b6b');
  const sk = 7, st = (x0, yy, w, h, hex) => { fill(hex); ops.push(`${f2(x0 + sk)} ${Y(yy)} m ${f2(x0 + w + sk)} ${Y(yy)} l ${f2(x0 + w)} ${Y(yy + h)} l ${f2(x0)} ${Y(yy + h)} l h f`); };
  st(PW - M - 86, y + 4, 70, 9, B.c1); st(PW - M - 96, y + 19, 82, 9, B.c2);
  y += 42;

  // event details, three across, up to two lines each
  const cw = W / 3;
  for (let r = 0; r < 2; r++) {
    const items = D.head.slice(r * 3, r * 3 + 3).map(([l, v]) => {
      let lines = wrapText(v || '-', cw - 8, 10, 'F2');
      if (lines.length > 2) lines = [lines[0], fitStr(lines[1] + '…', cw - 8, 10, 'F2')];
      return { l, v, lines };
    });
    const rows = Math.max(...items.map(it => it.lines.length));
    items.forEach((it, i) => {
      const cx = M + i * cw;
      text(cx, y + 8, 7, 'F1', it.l, '#6b6b6b');
      para(cx, y + 20, 10, 'F2', it.lines, it.v ? '#171717' : '#b0b0b0', 12);
    });
    y += 14 + rows * 12;
  }
  y += 2;
  hline(M, M + W, y, '#d4d4d8', 0.8); y += 10;

  // tables: rows that don't fit carry on over the page, with the table heading repeated
  const FS = 8.5, LH = 10, HDR = 30;
  const rowH = n => Math.max(12.5, n * LH + 3);
  const measure = (rows, colW) => rows.map(r => {
    const label = wrapText(r.l, colW[0] - 8, 8, 'F2');
    const cells = r.vals.map((v, i) => wrapText(v, colW[i + 1] - 8, FS, 'F1'));
    return { label, cells, n: Math.max(label.length, ...cells.map(c => c.length)) };
  });
  const gridHeight = (rows, colW) => HDR + measure(rows, colW).reduce((a, r) => a + rowH(r.n), 0);
  function drawGrid(x, title, heads, rows, colW, centre = true) {
    const w = colW.reduce((a, b) => a + b, 0), mr = measure(rows, colW);
    const xs = colW.map((_, i) => x + colW.slice(0, i).reduce((a, b) => a + b, 0));
    let segTop = y, first = true, firstRow = true;
    const start = () => {
      rect(x, y, 4, 11, B.c1);
      text(x + 9, y + 9.5, 10, 'F2', first ? title : title + ' (continued)');
      y += 16; segTop = y;
      rect(x, y, w, 14, '#f4f4f5');
      heads.forEach((h, i) => { if (!h) return; centre ? textC(xs[i] + colW[i] / 2, y + 10, 7.5, 'F2', h, '#525252') : text(xs[i] + 4, y + 10, 7.5, 'F2', h, '#525252'); });
      y += 14; first = false; firstRow = true;
    };
    const close = () => { box(x, segTop, w, y - segTop, '#d4d4d8'); xs.slice(1).forEach(cx => vline(cx, segTop, y, '#e4e4e7')); };
    const fresh = BOT - (M + 22) - HDR;                      // room for rows on a new page
    if (room() < HDR + Math.min(rowH(mr[0].n), 3 * LH + 3)) newPage();
    start();
    mr.forEach(r => {
      let from = 0;
      while (from < r.n) {
        const left = r.n - from;
        let take;
        if (rowH(left) <= room()) take = left;
        else if (from === 0 && rowH(left) <= fresh) { close(); newPage(); start(); continue; }
        else if (Math.floor((room() - 3) / LH) >= 2) take = Math.floor((room() - 3) / LH);
        else { close(); newPage(); start(); continue; }
        if (!firstRow) hline(x, x + w, y, '#e4e4e7');
        para(x + 4, y + 9, 8, 'F2', r.label.slice(from, from + take), '#171717', LH);
        r.cells.forEach((all, ci) => {
          const lines = all.slice(from, from + take), cx = xs[ci + 1], cwid = colW[ci + 1];
          const left2 = !centre || all.length > 1 || textW(all[0], FS, 'F1') > cwid - 8;
          lines.forEach((l, li) => left2 ? text(cx + 4, y + 9 + li * LH, FS, 'F1', l) : textC(cx + cwid / 2, y + 9 + li * LH, FS, 'F1', l));
        });
        y += rowH(take); from += take; firstRow = false;
        if (from < r.n) { close(); newPage(); start(); }
      }
    });
    close();
    return y;
  }
  // two tables side by side when they fit on one page, otherwise one after the other at full width
  const byId = Object.fromEntries(D.sections.map(x => [x.id, x]));
  const GAP = 14, half = (W - GAP) / 2, LW = 68, sw = (half - LW) / 4, HCOLS = [LW, sw, sw, sw, sw], HEADS = ['', ...SESS];
  const FCOLS = [LW + 20, ...Array(4).fill((W - LW - 20) / 4)];
  const fresh = BOT - (M + 22);
  function pair(a, b) {
    const h = Math.max(gridHeight(a.rows, HCOLS), gridHeight(b.rows, HCOLS));
    if (h <= fresh) {
      if (h > room()) newPage();
      const y0 = y; drawGrid(M, a.title, HEADS, a.rows, HCOLS);
      const ya = y; y = y0; drawGrid(M + half + GAP, b.title, HEADS, b.rows, HCOLS);
      y = Math.max(ya, y) + 10;
    } else {
      drawGrid(M, a.title, HEADS, a.rows, FCOLS); y += 10;
      drawGrid(M, b.title, HEADS, b.rows, FCOLS); y += 10;
    }
  }
  pair(byId.lf, byId.rf); pair(byId.lr, byId.rr); pair(byId.gen, byId.mot);

  // notes: a short note sits beside the track table; a long one runs full width and over pages
  function notesBox(x, w, lines) {
    let first = true, i = 0;
    while (i < lines.length) {
      if (room() < 16 + 12 + 2 * 12) newPage();
      rect(x, y, 4, 11, B.c1); text(x + 9, y + 9.5, 10, 'F2', first ? 'Notes' : 'Notes (continued)'); y += 16;
      const top = y, fit = Math.max(1, Math.floor((BOT - y - 12) / 12)), chunk = lines.slice(i, i + fit);
      box(x, top, w, chunk.length * 12 + 12, '#d4d4d8');
      para(x + 8, top + 14, 9, 'F1', chunk, D.notes.trim() ? '#171717' : '#b0b0b0', 12);
      y = top + chunk.length * 12 + 12; i += chunk.length; first = false;
      if (i < lines.length) newPage();
    }
  }
  const surf = byId.trk.rows.filter(r => !r.text);
  const nlHalf = wrapText(D.notes.trim() ? D.notes : '-', half - 16, 9, 'F1');
  if (nlHalf.length <= 16) {
    const h = Math.max(gridHeight(surf, HCOLS), 28 + nlHalf.length * 12);
    if (h > room()) newPage();
    const y0 = y; drawGrid(M, byId.trk.title, HEADS, surf, HCOLS);
    const ya = y; y = y0; notesBox(M + half + GAP, half, nlHalf);
    y = Math.max(ya, y) + 10;
  } else {
    if (gridHeight(surf, HCOLS) > room()) newPage();
    drawGrid(M, byId.trk.title, HEADS, surf, HCOLS); y += 10;
    notesBox(M, W, wrapText(D.notes, W - 16, 9, 'F1')); y += 10;
  }

  // handling and comments get the full width, one row per session
  const hand = byId.trk.rows.find(r => r.k === 'handling'), com = byId.trk.rows.find(r => r.k === 'comments');
  const tRows = SESS.map((x, i) => ({ l: x, vals: [hand.vals[i], com.vals[i]] }));
  if (tRows.some(r => r.vals[0] || r.vals[1])) {
    const TC = [LW, 170, W - LW - 170];
    drawGrid(M, 'Handling and comments', ['', 'Handling', 'Comments'], tRows, TC, false);
  }
  pages.push(ops.join('\n'));

  // assemble the file
  const objs = [];
  const add = str => { objs.push(str); return objs.length; };
  const catN = add(''), pagesN = add('');
  const font = base => `<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`;
  const f1 = add(font('Helvetica')), f2n = add(font('Helvetica-Bold')), f3 = add(font('Helvetica-BoldOblique'));
  const imgNums = images.map(im => add(`<< /Type /XObject /Subtype /Image /Width ${im.pw} /Height ${im.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bin.length} >>\nstream\n${im.bin}\nendstream`));
  const xo = images.length ? ` /XObject << ${imgNums.map((n, i) => `/Im${i} ${n} 0 R`).join(' ')} >>` : '';
  const kids = pages.map(content => {
    const co = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    return add(`<< /Type /Page /Parent ${pagesN} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2n} 0 R /F3 ${f3} 0 R >>${xo} >> /Contents ${co} 0 R >>`);
  });
  objs[catN - 1] = `<< /Type /Catalog /Pages ${pagesN} 0 R >>`;
  objs[pagesN - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const offs = [];
  objs.forEach((o, i) => { offs[i] = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  const title = exportName(s, 'pdf').slice(0, -4);
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catN} 0 R /Info << /Title ${needsImg(title) ? '(Setup sheet)' : pdfLit(title)} /Producer ${pdfLit(APP_NAME)} >> >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

/* ---------- Excel (.xlsx): a few XML files in a zip ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zipStore(files) {                       // files: [[name, string]] stored uncompressed
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5);
  files.forEach(([name, str]) => {
    const nb = enc.encode(name), data = enc.encode(str), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, tm, 2], [12, dt, 2], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, nb.length, 2], [28, 0, 2]]
      .forEach(([o, v, n]) => n === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, tm, 2], [14, dt, 2], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, nb.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]]
      .forEach(([o, v, n]) => n === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true));
    cen.push(new Uint8Array(c.buffer), nb);
    off += 30 + nb.length + data.length;
  });
  const cenSize = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cenSize, 4], [16, off, 4], [20, 0, 2]]
    .forEach(([o, v, n]) => n === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
// XML-safe text, inside Excel's 32,767 character cell limit
const xEsc = t => clean(String(t ?? ''), 32767).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function buildXlsx(s) {
  const D = setupExportData(s), B = exportBrand(), rows = [], merges = [];
  // styles: 0 plain, 1 bold label, 2 title, 3 section, 4 column head, 5 centred text, 6 wrapped text, 7 subtitle,
  //         8-10 numbers with 0/1/2 decimals, 11-13 the same with a + on positives
  const add = cells => rows.push(cells);
  add([[`${B.team}  #${B.number}`, 2]]); merges.push('A1:E1');
  add([['Setup sheet', 7]]);
  add([]);
  D.head.forEach(([l, v]) => add([[l, 1], [v || '', 0]]));
  D.sections.forEach(sec => {
    add([]);
    add([[sec.title, 3], ['', 3], ['', 3], ['', 3], ['', 3]]);
    add([['', 4], ...SESS.map(h => [h, 4])]);
    sec.rows.forEach(r => add([[r.l, 1], ...r.vals.map(v => [v, 5, r.num])]));
  });
  add([]);
  add([['Notes', 3], ['', 3], ['', 3], ['', 3], ['', 3]]);
  add([[D.notes || '', 6]]); merges.push(`A${rows.length}:E${rows.length}`);
  const col = i => 'ABCDE'[i];
  const sheet = rows.map((cells, ri) => {
    const r = ri + 1;
    const ht = cells.length && cells[0][1] === 6 && D.notes ? ` ht="${Math.min(409, 15 * Math.max(2, D.notes.split('\n').length + Math.ceil(D.notes.length / 90)))}" customHeight="1"` : '';
    return `<row r="${r}"${ht}>` + cells.map(([v, st, num], ci) => {
      const ref = col(ci) + r, t = String(v ?? '').trim();
      if (!t) return `<c r="${ref}" s="${st}"/>`;
      if (num && NUM_RE.test(t)) {                 // dropdown numbers stay numbers, shown exactly as picked
        const dec = Math.min(2, (t.split('.')[1] || '').length);
        return `<c r="${ref}" s="${(t[0] === '+' || t[0] === '-' ? 11 : 8) + dec}"><v>${Number(t)}</v></c>`;
      }
      return `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xEsc(v)}</t></is></c>`;
    }).join('') + '</row>';
  }).join('');
  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>
<cols><col min="1" max="1" width="20" customWidth="1"/><col min="2" max="5" width="16" customWidth="1"/></cols>
<sheetData>${sheet}</sheetData><mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>
<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait"/></worksheet>`;
  const c1 = (HEX_RE.test(B.c1) ? B.c1 : '#171717').replace('#', '').toUpperCase();
  const numXf = id => `<xf numFmtId="${id}" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="4"><numFmt numFmtId="164" formatCode="0.0"/><numFmt numFmtId="165" formatCode="+0;-0;0"/><numFmt numFmtId="166" formatCode="+0.0;-0.0;0.0"/><numFmt numFmtId="167" formatCode="+0.00;-0.00;0.00"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><i/><sz val="16"/><name val="Calibri"/></font><font><b/><sz val="12"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF6B6B6B"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4F4F5"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FF${c1}"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE4E4E7"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="14">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>
${numXf(1)}${numXf(164)}${numXf(2)}${numXf(165)}${numXf(166)}${numXf(167)}
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  return zipStore([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Setup" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', styles],
    ['xl/worksheets/sheet1.xml', sheetXml],
  ]);
}

/* ---------- hand the file over ---------- */
async function deliverFile(blob, name) {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && window.File && navigator.canShare) {          // iPhone home-screen apps can't download, the share sheet can save it
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Downloaded ' + name);
}
/* the export picker: Escape, Back, Cancel or a tap outside closes it; focus stays inside while open */
let MODAL = null;
function closeModal(restoreFocus = true) { if (MODAL) MODAL(restoreFocus); }
function openExport(s) {
  closeModal(false);
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="exp-h">
    <h3 id="exp-h">Export setup</h3><p class="note">${esc(sheetName(s))}</p>
    <button class="opt" data-fmt="pdf">${ICON.file}<span><b>PDF</b>Laid out like the paper sheet, ready to print or send</span></button>
    <button class="opt" data-fmt="xlsx">${ICON.grid}<span><b>Excel</b>Spreadsheet with the dropdown numbers as numbers</span></button>
    <button class="btn sec wide" data-fmt="">Cancel</button></div>`;
  document.body.appendChild(bg);
  app.inert = true;
  const keys = e => {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const f = [...bg.querySelectorAll('button')], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
  };
  document.addEventListener('keydown', keys, true);
  MODAL = restoreFocus => {
    MODAL = null; bg.remove(); app.inert = false;
    document.removeEventListener('keydown', keys, true);
    if (restoreFocus) document.getElementById('exp')?.focus();
  };
  bg.onclick = e => { if (e.target === bg) closeModal(); };
  bg.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => {
    const f = b.dataset.fmt; closeModal(); if (!f) return;
    flush();
    try { deliverFile(f === 'pdf' ? buildPdf(s) : buildXlsx(s), exportName(s, f)); }
    catch (e) { try { console.error(e); } catch (_) {} toast('Export failed. Try again, and Backup if it keeps happening.'); }
  });
  bg.querySelector('.opt').focus();
}


/* ---------- light / dark ---------- */
function isDark() { return document.documentElement.dataset.theme === 'dark'; }
function setMode(m, remember) {
  document.documentElement.dataset.theme = m;
  if (remember) { try { localStorage.setItem(MODE_KEY, m); } catch (e) {} }
  document.querySelector('meta[name=theme-color]').content = m === 'dark' ? '#18181b' : '#ffffff';
  applyTheme();
  // just swap the button; nothing else redraws, so focus and scroll stay put
  document.querySelectorAll('#mode').forEach(b => { b.innerHTML = isDark() ? ICON.sun : ICON.moon; b.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode'); });
}
document.addEventListener('click', e => { if (e.target.closest('#mode')) setMode(isDark() ? 'light' : 'dark', true); });
// follow the phone's setting until the user picks one themselves
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  let mine = null; try { mine = localStorage.getItem(MODE_KEY); } catch (_) {}
  if (mine !== 'dark' && mine !== 'light') setMode(e.matches ? 'dark' : 'light', false);
});

/* ---------- another tab (or the home-screen app and a browser tab) changed something ---------- */
window.addEventListener('storage', e => {
  if (e.storageArea !== localStorage) return;
  if (e.key === STORE || e.key === null) {
    DB = loadAll();
    if (VIEW === 'editor' && CUR) {
      const other = has(DB, CUR.id) ? DB[CUR.id] : null;
      if (other && !dirty && other.updated > CUR.updated && !app.contains(document.activeElement)) { CUR = other; renderEditor(other, true); }
      else if (other) DB[CUR.id] = CUR;
    } else if (VIEW === 'list') route();
  }
  if (e.key === CAR_KEY || e.key === null) {
    CAR = loadCar();
    if (VIEW === 'car' && !headPend) carRedraw();
  }
  if (HAS_SETTINGS && (e.key === SET_KEY || e.key === null)) {
    SET = loadSet(); applyTheme();
    if (VIEW === 'list' || VIEW === 'car') route();
  }
});

/* ---------- backup / restore ---------- */
function backup() {
  flush();
  const data = { app: CONFIG.id, version: 2, exported: new Date().toISOString(), sheets: DB, car: CAR };
  if (HAS_SETTINGS) data.settings = SET;
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const who = (HAS_SETTINGS && SET.saved && SET.team ? SET.team : APP_NAME).replace(/[^\p{L}\p{N} ._-]+/gu, '').replace(/^[\s.]+|[\s.]+$/g, '') || APP_NAME;
  a.download = who + ' backup ' + todayISO() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* Check everything first, then save it all in one go. If the phone runs out of room part-way,
   put everything back the way it was and say so; nothing half-restored. */
function restore(file, kind) {
  const notBackup = `That file isn't a backup from ${APP_NAME}.`;
  if (file.size > 20e6) return alert(notBackup + ' It\'s far too big.');
  const r = new FileReader();
  r.onerror = () => alert('Couldn\'t read that file. Try again.');
  r.onload = () => {
    let data;
    try { data = JSON.parse(r.result); } catch (e) { return alert(notBackup); }
    if (!isObj(data) || data.app !== CONFIG.id || !data.sheets || typeof data.sheets !== 'object') {
      const other = isObj(data) && CONFIG.others[data.app];
      return alert(other ? `That backup is from ${other}, not ${APP_NAME}. Nothing was changed.` : notBackup);
    }
    flush();
    const next = canRead ? loadAll() : { ...DB };
    let added = 0, updated = 0, kept = 0, skipped = 0;
    for (const raw of Object.values(data.sheets)) {
      const s = sanitizeSheet(raw);
      if (!s) { skipped++; continue; }
      delete s.fresh;
      if (!has(next, s.id)) { next[s.id] = s; added++; }
      else if (s.updated > next[s.id].updated) { next[s.id] = s; updated++; }
      else kept++;
    }
    const writes = [[STORE, next]], notes = [];
    const curCar = canRead ? loadCar() : CAR;
    let newCar = null, newSet = null;
    if (has(data, 'car')) {
      const c = sanitizeCar(data.car);
      if (!c) skipped++;
      else if (c.updated > curCar.updated || (carPristine(curCar) && !carPristine(c))) { newCar = c; writes.push([CAR_KEY, c]); notes.push('Car tracker restored.'); }
    }
    if (HAS_SETTINGS && has(data, 'settings')) {
      const x = sanitizeSettings(data.settings);
      if (!x) skipped++;
      else if (x.saved && (!SET.saved || x.updated > SET.updated)) { newSet = x; writes.push([SET_KEY, x]); notes.push('Team settings restored.'); }
    }
    const before = {};
    writes.forEach(([k]) => { try { before[k] = localStorage.getItem(k); } catch (e) { before[k] = null; } });
    for (const [k, v] of writes) {
      if (writeKey(k, JSON.stringify(v)) || storeErr === 'blocked') continue;
      writes.forEach(([kk]) => { try { before[kk] == null ? localStorage.removeItem(kk) : localStorage.setItem(kk, before[kk]); } catch (e) {} });
      storeErr = null;
      return alert('There isn\'t enough room on this phone to restore that backup, so nothing was changed. Delete sheets you don\'t need and try again.');
    }
    DB = next;
    if (newCar) CAR = newCar;
    if (newSet) { SET = newSet; applyTheme(); }
    const parts = [];
    if (added || updated) parts.push(`${added} new, ${updated} updated.`);
    else if (!notes.length) parts.push('Nothing new in that backup.');
    if (kept) parts.push(`${kept} already up to date on this phone.`);
    parts.push(...notes);
    if (skipped) parts.push(`${skipped} damaged item${skipped === 1 ? ' was' : 's were'} skipped.`);
    if (storeErr === 'blocked') parts.push('This browser is blocking storage, so it only lasts until you close the page.');
    alert('Restore done. ' + parts.join(' '));
    try { renderList(kind || 'setup'); } catch (e) { renderCrash(e); }
  };
  r.readAsText(file);
}

/* offline support: only works when served over https (GitHub Pages) or localhost */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // when a new version takes over, refresh once so it shows on this open, not the next one
  const hadController = !!navigator.serviceWorker.controller;
  let refreshed = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshed) return;
    refreshed = true; flush(); flushSet(); location.reload();
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

applyTheme();
route();
</script>
</body>
</html>
