/* ============================================================
   Aquarium Assistant — UI
   (login, nav, sync, More, PIN and logins are the template's proven code;
   Home, Tank, Buy check, Sick fish and the forms are this app's own)
   ============================================================ */
(function () {
'use strict';

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

/* ---------------------------------------------- helpers */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inr(n) {
  n = Number(n) || 0;
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(n % 10000000 === 0 ? 0 : 2) + ' Cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 2) + ' L';
  return '₹' + n.toLocaleString('en-IN');
}
const inrFull = n => '₹' + (Number(n) || 0).toLocaleString('en-IN');

const todayStr = () => todayISO();
function daysFrom(dateStr) {
  if (!dateStr) return null;
  const a = new Date(String(dateStr).slice(0, 10) + 'T00:00:00');
  const b = new Date(todayStr() + 'T00:00:00');
  if (isNaN(a)) return null;
  return Math.round((a - b) / 86400000);
}
function prettyDate(d) {
  if (!d) return '—';
  const n = daysFrom(d);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  const dt = new Date(String(d).slice(0, 10) + 'T00:00:00');
  if (isNaN(dt)) return d;
  const sameYear = dt.getFullYear() === new Date().getFullYear();
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: sameYear ? undefined : '2-digit' });
}
function longDate(d) {
  const dt = d ? new Date(String(d).slice(0, 10) + 'T00:00:00') : new Date();
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
function prettyTime(iso) {
  const dt = new Date(iso);
  if (isNaN(dt)) return '';
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' · ' +
         dt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const sum = (arr, k = 'amount') => arr.reduce((s, x) => s + (Number(x[k]) || 0), 0);

const ICON = {
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 8-8 3 3-3 3-2-2-2 2"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.4 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.4-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.8 1.1z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 10h-1.3A7 7 0 1 0 5 16"/><path d="M12 12v9M8 17l4 4 4-4"/></svg>'
};

/* ---------------------------------------------- toast */
let toastT;
function toast(msg, kind) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast on' + (kind ? ' ' + kind : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.className = 'toast', 2600);
}

/* ---------------------------------------------- bottom sheet */
let sheetLocked = false;
function openSheet(html, locked) {
  sheetLocked = !!locked;
  $('#sheetBody').innerHTML = html;
  $('#sheet').scrollTop = 0;
  $('#sheetBg').classList.add('on');
  $('#sheet').classList.add('on');
}
function closeSheet() {
  sheetLocked = false;
  $('#sheetBg').classList.remove('on');
  $('#sheet').classList.remove('on');
}
$('#sheetBg').addEventListener('click', () => { if (!sheetLocked) closeSheet(); });

/* ============================================================
   LOGIN
   ============================================================ */
let pin = '';
function renderPinpad() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  $('#pinPad').innerHTML = keys.map(k =>
    k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('');
  $('#pinPad').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (k === '⌫') pin = pin.slice(0, -1);
    else if (pin.length < 6) pin += k;
    drawDots();
    if (navigator.vibrate) navigator.vibrate(8);
  };
  drawDots();
}
function drawDots() {
  $('#pinDots').innerHTML = Array.from({ length: 6 },
    (_, i) => `<span class="pindot${i < pin.length ? ' on' : ''}"></span>`).join('');
}

async function doLogin() {
  const u = $('#loginUser').value.trim();
  const btn = $('#loginBtn');
  $('#loginMsg').textContent = '';
  if (!u) { $('#loginMsg').textContent = 'Enter your username.'; return; }
  if (pin.length < 4) { $('#loginMsg').textContent = 'Enter your 4-digit PIN.'; return; }
  if (!Store.configured()) { $('#loginMsg').textContent = 'API_URL is not set in js/config.js yet.'; return; }
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>';
  try {
    const typed = pin;
    const r = await Store.login(u, pin);
    pin = ''; drawDots();
    await enterApp();
    if (r.mustChangePin) changePin(typed);
  } catch (err) {
    // Chrome says "Failed to fetch", Safari "Load failed", Firefox "NetworkError…"
    const network = err instanceof TypeError || /fetch|load failed|network/i.test(err.message);
    $('#loginMsg').textContent = network
      ? 'Cannot reach the server (' + err.message + '). Tap "Run connection check" below.'
      : err.message;
    $('#netCheckBtn').classList.toggle('hidden', !network);
    pin = ''; drawDots();
  } finally {
    btn.disabled = false; btn.textContent = 'Sign in';
  }
}
$('#loginBtn').addEventListener('click', doLogin);

// Step-by-step test of the path to the Apps Script server, so a failing phone can
// show which hop breaks. Sends no PIN or token — only the public "ping".
async function connectionCheck() {
  const out = $('#netCheck');
  out.classList.remove('hidden');
  const lines = [];
  const show = () => { out.textContent = lines.join('\n'); };
  const step = async (label, fn) => {
    lines.push('… ' + label); show();
    const t0 = Date.now();
    try { const r = await fn(); lines[lines.length - 1] = '✔ ' + label + ' — ' + r + ' (' + (Date.now() - t0) + ' ms)'; }
    catch (e) { lines[lines.length - 1] = '✘ ' + label + ' — ' + (e.name || 'Error') + ': ' + e.message + ' (' + (Date.now() - t0) + ' ms)'; }
    show();
  };
  lines.push('App v' + CFG.VERSION + ' · online: ' + navigator.onLine + ' · ' + (matchMedia('(display-mode: standalone)').matches ? 'installed app' : 'browser tab'));
  lines.push(navigator.userAgent);
  lines.push('Server: …' + String(CFG.API_URL).slice(-16));
  await step('Read server (GET)', async () => {
    const r = await fetch(CFG.API_URL, { method: 'GET', redirect: 'follow', cache: 'no-store' });
    const t = await r.text(); return r.status + ' ' + t.slice(0, 40);
  });
  await step('Send to server (POST ping)', async () => {
    const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping' }), redirect: 'follow', cache: 'no-store' });
    const t = await r.text(); return r.status + ' ' + t.slice(0, 40);
  });
  lines.push('', 'Take a screenshot of this box and send it to support.');
  show();
}
$('#netCheckBtn').addEventListener('click', connectionCheck);
$('#loginUser').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.addEventListener('keydown', e => {
  if ($('#login').classList.contains('hidden')) return;
  if (document.activeElement === $('#loginUser')) return;
  if (/^\d$/.test(e.key) && pin.length < 6) { pin += e.key; drawDots(); }
  if (e.key === 'Backspace') { pin = pin.slice(0, -1); drawDots(); }
  if (e.key === 'Enter') doLogin();
});

/* ============================================================
   NAVIGATION
   ============================================================ */
let current = 'home';
function go(screen) {
  current = screen;
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + screen));
  $$('.nav button[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === screen));
  window.scrollTo({ top: 0 });
  render();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) go(g.dataset.go);
});
window.addEventListener('scroll', () => {
  $$('.topbar').forEach(t => t.classList.toggle('scrolled', window.scrollY > 6));
});

/* ============================================================
   DATA HELPERS
   ============================================================ */
const SP = id => window.SPECIES_BY_ID[id] || { id, name: id, cm: 0, t: [0, 0], ph: [0, 0] };
const tankById = id => Store.tanks.find(t => t.id === id);
const aliveFish = tankId => Store.fish.filter(f => f.tankId === tankId && (f.status || 'alive') === 'alive' && Number(f.count) > 0);
const tankLogs = tankId => Store.logs.filter(l => l.tankId === tankId).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)));
const lastTest = tankId => tankLogs(tankId).find(l => l.type === 'test');
const stockOf = tankId => aliveFish(tankId).map(f => ({ speciesId: f.speciesId, count: Number(f.count) }));
const fishCount = tankId => aliveFish(tankId).reduce((t, f) => t + Number(f.count), 0);
const tankCheck = t => Rules.checkStock(t, stockOf(t.id), Store.logs);
const sortedTanks = () => Store.tanks.slice().sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
const LOG_LABEL = { test: 'Water test', waterchange: 'Water change', filter: 'Filter rinse', feed: 'Fed', note: 'Note', death: 'Fish died', added: 'Fish added' };
const levelWord = { ok: 'Looks good', warn: 'Some warnings', bad: 'Problems' };
const dueWord = d => d < 0 ? `${-d} day${d === -1 ? '' : 's'} late` : d === 0 ? 'Due today' : `in ${d} day${d === 1 ? '' : 's'}`;
const dueCls = d => d < 0 ? 'late' : d === 0 ? 'today' : '';
const fmtN = v => (v === '' || v == null) ? '—' : String(v);

function issuesList(list) {
  return `<ul class="issues">${list.map(i => `<li class="${i.level}">${esc(i.text)}</li>`).join('')}</ul>`;
}
function meter(pct) {
  const cls = pct > 115 ? 'bad' : pct > 85 ? 'warn' : '';
  return `<div class="meter ${cls}"><i style="width:${Math.min(pct, 100)}%"></i></div>`;
}

/* ============================================================
   HOME — tanks, what is due, alerts
   ============================================================ */
function renderHome() {
  const u = Store.user || {};
  $('#greetName').textContent = 'Hello, ' + String(u.name || '').split(' ')[0];
  $('#greetSub').textContent = longDate() + (Store.queue.length ? ' · ' + Store.queue.length + ' unsynced' : '');
  $('#homeAvatar').textContent = initials(u.name);
  $('#homeBanner').innerHTML = syncBanner();

  const tanks = sortedTanks();
  if (!tanks.length) {
    $('#homeBody').innerHTML = `
      <div class="hero"><div class="label">Welcome</div>
        <div class="value" style="font-size:24px">Let's keep your fish alive</div>
        <div class="note">Most fish die in the first weeks from a tank that is not ready, wrong tankmates or a missed routine. This app checks all three.</div></div>
      <div class="sec">
        <button class="btn" id="firstTank">+ Add my tank</button>
        <button class="btn ghost" data-go="check" style="margin-top:10px">Check fish before I buy</button>
      </div>
      <div class="sec">${goldenRules()}</div>`;
    $('#firstTank').onclick = () => openTankForm(null);
    return;
  }

  // what is due across all tanks
  const due = [];
  tanks.forEach(t => Rules.dueTasks(t, Store.logs, fishCount(t.id) > 0).forEach(d => { if (d.dueIn <= 1) due.push(Object.assign({ tank: t }, d)); }));
  due.sort((a, b) => a.dueIn - b.dueIn);

  // alerts from latest water test
  const alerts = [];
  tanks.forEach(t => {
    const lt = lastTest(t.id);
    if (!lt) return;
    Rules.waterAlerts(lt, aliveFish(t.id).map(f => f.speciesId)).filter(a => a.level !== 'ok')
      .forEach(a => alerts.push({ level: a.level, text: (tanks.length > 1 ? t.name + ': ' : '') + a.text }));
  });

  $('#homeBody').innerHTML = `
    ${alerts.length ? `<div class="sec"><div class="card">${issuesList(alerts)}</div></div>` : ''}
    <div class="sec">
      <div class="sec-head"><h2>Due now</h2></div>
      <div class="card">${due.length ? due.map(d => dueRow(d, tanks.length > 1)).join('') : '<p style="margin:0;font-size:14px;color:var(--text-2)">Nothing due today. 🐟</p>'}</div>
    </div>
    <div class="sec">
      <div class="sec-head"><h2>My tanks</h2><span class="link" id="addTankLink">+ Add tank</span></div>
      ${tanks.map(tankCard).join('')}
    </div>`;
  $('#addTankLink').onclick = () => openTankForm(null);
}

function dueRow(d, showTank) {
  return `<div class="due">
    <div class="tx"><b>${esc(d.label)}${showTank ? ' · ' + esc(d.tank.name) : ''}</b><span>${d.last ? 'Last: ' + esc(prettyDate(d.last)) : 'Not logged yet'} · every ${d.every} days</span></div>
    <span class="when ${dueCls(d.dueIn)}">${dueWord(d.dueIn)}</span>
    <button class="btn sm" data-done="${esc(d.type)}" data-tank="${esc(d.tank.id)}">Done</button>
  </div>`;
}

function tankCard(t) {
  const chk = tankCheck(t);
  const cyc = Rules.cycleInfo(t, Store.logs);
  const n = fishCount(t.id);
  return `<button class="tankcard" data-tank-open="${esc(t.id)}">
    <div class="t1"><b>${esc(t.name)}</b>
      ${cyc.stage < 4 ? '<span class="pill info">Cycling · day ' + cyc.day + '</span>' : ''}
      <span class="pill ${chk.verdict}">${levelWord[chk.verdict]}</span></div>
    <div class="t2">${esc(t.litres)} L · ${n} fish · stocking ${chk.loadPct}%</div>
    ${meter(chk.loadPct)}
  </button>`;
}

document.addEventListener('click', e => {
  const o = e.target.closest('[data-tank-open]');
  if (o) { openTank(o.dataset.tankOpen); return; }
  const d = e.target.closest('[data-done]');
  if (d) { quickDone(d.dataset.done, d.dataset.tank); }
});

function quickDone(type, tankId) {
  if (type === 'test') { openLogForm('test', tankId); return; }
  if (type === 'waterchange') { openLogForm('waterchange', tankId); return; }
  Store.saveRecord('log', { tankId, date: todayStr(), type, notes: '' });
  toast(LOG_LABEL[type] + ' logged', 'ok');
  render();
}

/* ============================================================
   ONE TANK
   ============================================================ */
let tankId = null;
function openTank(id) { tankId = id; go('tank'); }

function renderTank() {
  const t = tankById(tankId);
  if (!t) { go('home'); return; }
  $('#tankTitle').textContent = t.name;
  const chk = tankCheck(t);
  const cyc = Rules.cycleInfo(t, Store.logs);
  const fish = aliveFish(t.id);
  const lt = lastTest(t.id);
  const due = Rules.dueTasks(t, Store.logs, fish.length > 0);
  const logs = tankLogs(t.id).slice(0, 12);

  $('#tankBody').innerHTML = `
    <div class="sec">
      <div class="verdict ${chk.verdict}"><div class="big">${chk.verdict === 'ok' ? '✅' : chk.verdict === 'warn' ? '⚠️' : '⛔'}</div>
        <div><b>${levelWord[chk.verdict]}</b><span>${esc(t.litres)} L · day ${Rules.ageDays(t)} · stocking ${chk.loadPct}%${chk.temp ? ' · keep ' + chk.temp[0] + '-' + chk.temp[1] + ' °C' : ''}</span></div></div>
      ${chk.issues.length ? `<div class="card">${issuesList(chk.issues)}</div>` : ''}
    </div>

    ${cyc.stage < 4 ? `<div class="sec"><div class="card">
      <div class="card-title">New tank · ${esc(cyc.title)}</div>
      <p style="margin:4px 0 8px;font-size:14px;line-height:1.5">${esc(cyc.text)}</p>
      <p style="margin:0;font-size:12px;color:var(--text-3)">Cycling usually takes 4-6 weeks. Tick "Tank is cycled" in Edit tank once tests show ammonia 0, nitrite 0 and some nitrate.</p>
    </div></div>` : ''}

    <div class="sec">
      <div class="sec-head"><h2>Care</h2></div>
      <div class="card">${due.map(d => dueRow(Object.assign({ tank: t }, d), false)).join('')}
        <p style="margin:10px 0 0;font-size:12px;color:var(--text-3)">Feed once or twice a day, only what is eaten in 2 minutes. Skip one day a week.</p></div>
    </div>

    <div class="sec">
      <div class="sec-head"><h2>Last water test</h2><span class="link" data-log-new="test">+ Test</span></div>
      <div class="card">${lt ? `
        <div style="font-size:12.5px;color:var(--text-2);margin-bottom:6px">${esc(prettyDate(lt.date))}</div>
        <div class="spec"><span>Ammonia ${fmtN(lt.ammonia)}</span><span>Nitrite ${fmtN(lt.nitrite)}</span><span>Nitrate ${fmtN(lt.nitrate)}</span><span>pH ${fmtN(lt.ph)}</span><span>${fmtN(lt.tempC)} °C</span></div>
        <div style="margin-top:8px">${issuesList(Rules.waterAlerts(lt, fish.map(f => f.speciesId)))}</div>`
        : '<p style="margin:0;font-size:14px;color:var(--text-2)">No test yet. A liquid test kit (ammonia, nitrite, nitrate, pH) is the best ₹1,500 you can spend on fish.</p>'}</div>
    </div>

    <div class="sec">
      <div class="sec-head"><h2>Fish (${fishCount(t.id)})</h2><span class="link" id="tankAddFish">+ Add fish</span></div>
      <div class="card">${fish.length ? fish.map(f => {
        const s = SP(f.speciesId);
        return `<div class="prow" data-fish="${esc(f.id)}">
          <div class="nm"><b>${esc(f.count)} × ${esc(s.name)}</b><span>since ${esc(prettyDate(f.addedOn))} · ${s.cm} cm adult</span></div>
          <span class="arrow">${ICON.chev}</span></div>`;
      }).join('') : '<p style="margin:0;font-size:14px;color:var(--text-2)">No fish yet. Use Buy check before you buy.</p>'}</div>
    </div>

    <div class="sec">
      <div class="sec-head"><h2>History</h2></div>
      <div class="card">${logs.length ? logs.map(l => `<div class="prow" data-log="${esc(l.id)}">
          <div class="nm"><b>${esc(LOG_LABEL[l.type] || l.type)}</b><span>${esc(prettyDate(l.date))}${logSummary(l) ? ' · ' + esc(logSummary(l)) : ''}</span></div></div>`).join('')
        : '<p style="margin:0;font-size:14px;color:var(--text-2)">Nothing logged yet.</p>'}</div>
    </div>`;
  $('#tankAddFish').onclick = () => { plan.tankId = t.id; plan.add = []; go('check'); };
}
function logSummary(l) {
  if (l.type === 'test') return ['NH3 ' + fmtN(l.ammonia), 'NO2 ' + fmtN(l.nitrite), 'NO3 ' + fmtN(l.nitrate), 'pH ' + fmtN(l.ph)].join(' · ');
  if (l.type === 'waterchange') return (l.changePct ? l.changePct + '%' : '') + (l.notes ? ' ' + l.notes : '');
  return l.notes || '';
}
$('#tankEdit').addEventListener('click', () => openTankForm(tankId));
document.addEventListener('click', e => {
  const n = e.target.closest('[data-log-new]');
  if (n) { openLogForm(n.dataset.logNew, tankId); return; }
  const f = e.target.closest('[data-fish]');
  if (f) { fishSheet(f.dataset.fish); return; }
  const l = e.target.closest('[data-log]');
  if (l) { logSheet(l.dataset.log); }
});

function fishSheet(id) {
  const f = Store.fish.find(x => x.id === id); if (!f) return;
  const s = SP(f.speciesId);
  openSheet(`
    <h3>${esc(f.count)} × ${esc(s.name)}</h3>
    <p class="sub">In ${esc((tankById(f.tankId) || {}).name || '')} since ${esc(longDate(f.addedOn))}</p>
    ${speciesFacts(s)}
    <div class="field" style="margin-top:14px"><label>How many died / left?</label>${num('fsN', 1, '1', 'min="1" max="' + f.count + '"')}</div>
    <div class="field"><label>Cause (if known)</label>
      <select id="fsCause"><option>Unknown</option>${causeNames().map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
    <div class="btn-row" style="display:flex;gap:10px">
      <button class="btn danger" id="fsDied" style="flex:1">Died</button>
      <button class="btn ghost" id="fsGone" style="flex:1">Given away</button>
    </div>
    <button class="btn ghost" id="fsHelp" style="margin-top:10px">Not sure why? Use Sick fish</button>
    <button class="btn ghost sm" id="fsEdit" style="margin-top:10px">Fix the count</button>
  `);
  const end = status => {
    const n = Math.max(1, Math.min(Number($('#fsN').value) || 1, Number(f.count)));
    const cause = $('#fsCause').value;
    const left = Number(f.count) - n;
    Store.saveRecord('fish', Object.assign({}, f, left > 0 ? { count: left } : { status, endedOn: todayStr(), cause: status === 'died' ? cause : '' }));
    Store.saveRecord('log', { tankId: f.tankId, date: todayStr(), type: status === 'died' ? 'death' : 'note',
      notes: `${n} × ${s.name} ${status === 'died' ? 'died · ' + cause : 'given away'}` });
    closeSheet(); toast('Saved', 'ok'); render();
  };
  $('#fsDied').onclick = () => end('died');
  $('#fsGone').onclick = () => end('rehomed');
  $('#fsHelp').onclick = () => { closeSheet(); help.tankId = f.tankId; go('help'); };
  $('#fsEdit').onclick = () => {
    const v = prompt('How many ' + s.name + ' are in the tank now?', f.count);
    if (v === null) return;
    const c = Math.max(0, Math.floor(Number(v) || 0));
    Store.saveRecord('fish', Object.assign({}, f, c ? { count: c } : { count: 0, status: 'rehomed', endedOn: todayStr() }));
    closeSheet(); render();
  };
}

function logSheet(id) {
  const l = Store.logs.find(x => x.id === id); if (!l) return;
  openSheet(`
    <h3>${esc(LOG_LABEL[l.type] || l.type)}</h3>
    <p class="sub">${esc(longDate(l.date))}</p>
    <div class="card">
      ${l.type === 'test' ? kv('Ammonia', fmtN(l.ammonia)) + kv('Nitrite', fmtN(l.nitrite)) + kv('Nitrate', fmtN(l.nitrate)) + kv('pH', fmtN(l.ph)) + kv('Temperature', fmtN(l.tempC) + ' °C') : ''}
      ${l.type === 'waterchange' ? kv('Changed', fmtN(l.changePct) + '%') : ''}
      ${kv('Notes', l.notes || '—')}
    </div>
    ${['test', 'waterchange'].includes(l.type) ? `<button class="btn" data-act="logedit" data-id="${esc(l.id)}" style="margin-top:14px">${ICON.edit} Edit</button>` : ''}
    <button class="btn ghost" data-act="logdel" data-id="${esc(l.id)}" style="margin-top:10px;color:var(--danger)">${ICON.trash} Delete</button>`);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id;
  if (a.dataset.act === 'logedit') { const l = Store.logs.find(x => x.id === id); closeSheet(); openLogForm(l.type, l.tankId, l); }
  if (a.dataset.act === 'logdel') { if (!confirm('Delete this entry?')) return; Store.deleteRecord('log', id); closeSheet(); toast('Deleted', 'ok'); render(); }
});

/* ============================================================
   BEFORE I BUY — plan fish for a tank and check it
   ============================================================ */
const plan = { tankId: '', litres: 60, heater: true, cycled: false, add: [] };

function planTank() {
  const t = plan.tankId && tankById(plan.tankId);
  if (t) return t;
  return { id: '_plan', name: 'Planned tank', litres: plan.litres, heater: plan.heater, cycled: plan.cycled, setupDate: todayStr() };
}

function renderCheck() {
  if (plan.tankId && !tankById(plan.tankId)) plan.tankId = '';
  if (!plan.tankId && Store.tanks.length && plan._init !== true) plan.tankId = sortedTanks()[0].id;
  plan._init = true;
  const t = planTank();
  const existing = plan.tankId ? stockOf(plan.tankId) : [];
  const res = Rules.checkStock(t, existing.concat(plan.add), Store.logs);

  $('#checkBody').innerHTML = `
    <div class="sec"><div class="card">
      <div class="field" style="margin-bottom:8px"><label>Tank</label>
        <select id="cTank">${sortedTanks().map(x => `<option value="${esc(x.id)}"${x.id === plan.tankId ? ' selected' : ''}>${esc(x.name)} · ${esc(x.litres)} L</option>`).join('')}
          <option value=""${!plan.tankId ? ' selected' : ''}>A tank I am planning…</option></select></div>
      ${plan.tankId ? '' : `
        <div class="row2">
          <div class="field" style="margin-bottom:8px"><label>Size (litres)</label>${num('cLitres', plan.litres, '60')}</div>
          <div class="field" style="margin-bottom:8px"><label>Help with size</label><button class="btn ghost sm" id="cCalc" style="width:100%">L × W × H in cm</button></div>
        </div>
        <div style="display:flex;gap:16px;font-size:13.5px;color:var(--text-2)">
          <label style="display:flex;gap:8px;align-items:center"><span class="switch${plan.heater ? ' on' : ''}" id="cHeater"></span>Heater</label>
          <label style="display:flex;gap:8px;align-items:center"><span class="switch${plan.cycled ? ' on' : ''}" id="cCycled"></span>Already cycled</label>
        </div>`}
      ${existing.length ? `<div class="card-title" style="margin-top:12px">Already in the tank</div>
        <div style="font-size:13.5px;color:var(--text-2)">${existing.map(x => `${x.count} × ${esc(SP(x.speciesId).name)}`).join(', ')}</div>` : ''}
    </div></div>

    <div class="sec">
      <div class="sec-head"><h2>Fish I want to buy</h2><span class="link" id="cPick">+ Add fish</span></div>
      <div class="card">${plan.add.length ? plan.add.map((x, i) => {
        const s = SP(x.speciesId);
        return `<div class="prow"><div class="nm" data-info="${esc(s.id)}"><b>${esc(s.name)}</b><span>${s.cm} cm adult · ${s.group > 1 ? 'group of ' + s.group + '+' : 'can live alone'}</span></div>
          <div class="stepper"><button data-step="${i}" data-d="-1">−</button><b>${x.count}</b><button data-step="${i}" data-d="1">+</button></div></div>`;
      }).join('') : '<p style="margin:0;font-size:14px;color:var(--text-2)">Tap “+ Add fish” and pick what the shop is offering.</p>'}</div>
    </div>

    ${(existing.length || plan.add.length) ? `<div class="sec">
      <div class="verdict ${res.verdict}"><div class="big">${res.verdict === 'ok' ? '✅' : res.verdict === 'warn' ? '⚠️' : '⛔'}</div>
        <div><b>${res.verdict === 'ok' ? 'Good to go' : res.verdict === 'warn' ? 'OK with care' : 'Do not buy this mix'}</b>
        <span>Stocking ${res.loadPct}%${res.temp ? ' · keep ' + res.temp[0] + '-' + res.temp[1] + ' °C' : ''}${res.ph ? ' · pH ' + res.ph[0] + '-' + res.ph[1] : ''}</span></div></div>
      ${meter(res.loadPct)}
      ${res.issues.length ? `<div class="card" style="margin-top:10px">${issuesList(res.issues)}</div>` : ''}
      ${plan.tankId && plan.add.length ? '<button class="btn" id="cBought" style="margin-top:14px">I bought them → add to my tank</button>' : ''}
      ${!Store.tanks.length && plan.add.length ? '<button class="btn" id="cMakeTank" style="margin-top:14px">Save this as my tank</button>' : ''}
    </div>` : ''}

    <div class="sec"><div class="card"><div class="card-title">At the shop</div>
      <ul class="rules">
        <li>Ask the adult size. Many “small” fish (pleco, oscar, silver shark, tinfoil barb) grow to 30 cm+.</li>
        <li>Do not buy from a tank with dead or sick fish in it.</li>
        <li>Buy a few fish at a time, not the whole list at once.</li>
        <li>At home: float the bag 15-20 min, mix in tank water slowly, then net the fish in.</li>
      </ul></div></div>`;

  $('#cTank').onchange = e => { plan.tankId = e.target.value; renderCheck(); };
  $('#cPick').onclick = () => pickSpecies(false);
  if ($('#cLitres')) {
    $('#cLitres').oninput = e => { plan.litres = Number(e.target.value) || 0; clearTimeout(plan._t); plan._t = setTimeout(renderCheckKeepFocus, 500); };
    $('#cHeater').onclick = () => { plan.heater = !plan.heater; renderCheck(); };
    $('#cCycled').onclick = () => { plan.cycled = !plan.cycled; renderCheck(); };
    $('#cCalc').onclick = litresCalc;
  }
  if ($('#cBought')) $('#cBought').onclick = () => {
    if (res.verdict === 'bad' && !confirm('The check found problems. Add these fish anyway?')) return;
    plan.add.forEach(x => {
      Store.saveRecord('fish', { tankId: plan.tankId, speciesId: x.speciesId, count: x.count, addedOn: todayStr(), status: 'alive', cause: '', endedOn: '', notes: '' });
    });
    Store.saveRecord('log', { tankId: plan.tankId, date: todayStr(), type: 'added', notes: plan.add.map(x => x.count + ' × ' + SP(x.speciesId).name).join(', ') });
    const id = plan.tankId;
    plan.add = [];
    toast('Fish added. Acclimatise them slowly!', 'ok');
    openTank(id);
  };
  if ($('#cMakeTank')) $('#cMakeTank').onclick = () => openTankForm(null, { litres: plan.litres, heater: plan.heater, cycled: plan.cycled });
}
function renderCheckKeepFocus() {
  renderCheck();
  const el = $('#cLitres'); if (el) { el.focus(); const v = el.value; el.value = ''; el.value = v; }
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-step]');
  if (s) {
    const x = plan.add[Number(s.dataset.step)];
    x.count += Number(s.dataset.d);
    if (x.count <= 0) plan.add.splice(Number(s.dataset.step), 1);
    renderCheck(); return;
  }
  const i = e.target.closest('[data-info]');
  if (i && !e.target.closest('[data-pick]')) speciesInfo(i.dataset.info);
});

function litresCalc() {
  openSheet(`<h3>Tank size</h3><p class="sub">Measure inside the glass, in centimetres.</p>
    <div class="row3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <div class="field"><label>Length</label>${num('lL', 60)}</div>
      <div class="field"><label>Width</label>${num('lW', 30)}</div>
      <div class="field"><label>Height</label>${num('lH', 35)}</div></div>
    <p style="font-size:15px;font-weight:700" id="lOut"></p>
    <button class="btn" id="lUse">Use this size</button>`);
  const calc = () => Math.round(Number($('#lL').value) * Number($('#lW').value) * Number($('#lH').value) / 1000) || 0;
  const show = () => { $('#lOut').textContent = '≈ ' + calc() + ' litres'; };
  ['#lL', '#lW', '#lH'].forEach(s => $(s).oninput = show); show();
  $('#lUse').onclick = () => {
    const v = calc();
    if ($('#tLitres')) $('#tLitres').value = v; else plan.litres = v;
    closeSheet(); if (current === 'check') renderCheck();
  };
}

/* ---------------- species picker & info ---------------- */
function pickSpecies(browseOnly) {
  openSheet(`<h3>${browseOnly ? 'Fish guide' : 'Pick a fish'}</h3>
    <div class="search" style="margin:6px 0 10px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>
      <input id="spQ" placeholder="Search guppy, tetra, goldfish…" autocomplete="off"></div>
    <div id="spList"></div>`);
  const draw = () => {
    const q = $('#spQ').value.trim().toLowerCase();
    const list = window.SPECIES.filter(s => !q || (s.name + ' ' + (s.alt || '')).toLowerCase().includes(q));
    $('#spList').innerHTML = list.map(s => `<div class="prow">
      <div class="nm" data-info="${esc(s.id)}"><b>${esc(s.name)}</b><span>${s.cm} cm · ${s.minL} L+ · ${esc(s.temper)} · ${esc(s.care)}</span></div>
      ${browseOnly ? `<span class="arrow" data-info="${esc(s.id)}">${ICON.chev}</span>` : `<button class="btn sm" data-pick="${esc(s.id)}">Add</button>`}</div>`).join('')
      || '<p style="color:var(--text-2)">Not in the list yet. Ask the shop for the adult size and compare with a similar fish.</p>';
  };
  $('#spQ').oninput = draw; draw();
  $('#spList').onclick = e => {
    const p = e.target.closest('[data-pick]'); if (!p) return;
    const s = SP(p.dataset.pick);
    const ex = plan.add.find(x => x.speciesId === s.id);
    if (ex) ex.count += 1; else plan.add.push({ speciesId: s.id, count: Math.max(1, s.group || 1) });
    closeSheet(); renderCheck();
    toast(s.name + ' added' + (s.group > 1 ? ' (as a group of ' + s.group + ')' : ''), 'ok');
  };
}
function speciesFacts(s) {
  return `<div class="spec">
      <span>Adult ${s.cm} cm</span><span>Tank ${s.minL} L+</span><span>${s.group > 1 ? 'Group of ' + s.group + '+' : 'Can live alone'}</span>
      <span>${s.t[0]}-${s.t[1]} °C</span><span>pH ${s.ph[0]}-${s.ph[1]}</span><span>${esc(s.temper)}</span><span>${esc(s.zone)} swimmer</span><span>Care: ${esc(s.care)}</span>
      ${s.cold ? '<span>No heater needed</span>' : ''}${s.nipper ? '<span>Fin nipper</span>' : ''}${s.sensitive ? '<span>Mature tank only</span>' : ''}${s.max1 ? '<span>One per tank</span>' : ''}
    </div>
    <p style="font-size:14px;line-height:1.5;margin:10px 0 0">${esc(s.tip)}</p>`;
}
function speciesInfo(id) {
  const s = SP(id);
  openSheet(`<h3>${esc(s.name)}</h3>${s.alt ? `<p class="sub">${esc(s.alt)}</p>` : ''}${speciesFacts(s)}
    ${current === 'check' && !plan.add.some(x => x.speciesId === s.id) ? `<button class="btn" id="siAdd" style="margin-top:14px">Add to my buy list</button>` : ''}`);
  if ($('#siAdd')) $('#siAdd').onclick = () => { plan.add.push({ speciesId: s.id, count: Math.max(1, s.group || 1) }); closeSheet(); renderCheck(); };
}

/* ============================================================
   SICK / DEAD FISH
   ============================================================ */
const help = { tankId: '', symptoms: [], when: '', many: false, result: null };
const causeNames = () => ['Ammonia / nitrite poisoning (new or dirty tank)', 'Chlorine from tap water / temperature shock at water change',
  'Transport stress / not acclimatised at purchase', 'Disease brought in with new fish', 'White spot (Ich)', 'Fin rot (bacterial)',
  'Bullying / fin nipping by tankmates', 'Fungus / columnaris', 'Overfeeding / bloat / dropsy', 'Low oxygen / too hot',
  'Old water / high nitrate (water changes skipped)', 'Too many / too big fish for the tank', 'Jumped out', 'Swim bladder problem', 'Old age'];

function renderHelp() {
  if (help.tankId && !tankById(help.tankId)) help.tankId = '';
  if (!help.tankId && Store.tanks.length && help._init !== true) help.tankId = sortedTanks()[0].id;
  help._init = true;
  const t = help.tankId && tankById(help.tankId);
  const lt = t && lastTest(t.id);
  $('#helpBody').innerHTML = `
    <div class="sec"><div class="card">
      ${Store.tanks.length ? `<div class="field"><label>Which tank?</label>
        <select id="hTank">${sortedTanks().map(x => `<option value="${esc(x.id)}"${x.id === help.tankId ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}<option value=""${!help.tankId ? ' selected' : ''}>Not in the app</option></select></div>` : ''}
      ${t ? `<p style="margin:0 0 6px;font-size:12.5px;color:var(--text-2)">${lt ? 'Uses your water test of ' + esc(prettyDate(lt.date)) + '.' : 'No water test logged: testing the water is the fastest way to know.'} <span class="link" data-log-new-help="test">Log a test</span></p>` : ''}
      <div class="card-title" style="margin-top:8px">What do you see? (pick all)</div>
      <div class="quick" id="hSym">${Rules.SYMPTOMS.map(([k, l]) => `<button data-sym="${k}" class="${help.symptoms.includes(k) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
      <div class="card-title" style="margin-top:14px">When did it start?</div>
      <div class="quick" id="hWhen">${Rules.WHEN.map(([k, l]) => `<button data-when="${k}" class="${help.when === k ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
      <div class="card-title" style="margin-top:14px">How many fish?</div>
      <div class="quick"><button data-many="0" class="${!help.many ? 'on' : ''}">Just one</button><button data-many="1" class="${help.many ? 'on' : ''}">Several</button></div>
      <button class="btn" id="hGo" style="margin-top:16px">Find the likely cause</button>
    </div></div>
    <div id="hOut">${help.result ? helpResult() : ''}</div>
    <div class="sec">${goldenRules()}</div>`;

  if ($('#hTank')) $('#hTank').onchange = e => { help.tankId = e.target.value; help.result = null; renderHelp(); };
  $('#hGo').onclick = () => {
    if (!help.symptoms.length && !help.when) { toast('Pick at least one sign or when it started', 'err'); return; }
    const t2 = help.tankId && tankById(help.tankId);
    const extra = t2 ? { loadPct: tankCheck(t2).loadPct, tankAge: Rules.ageDays(t2), conflicts: tankCheck(t2).issues.some(i => i.level === 'bad' && /attack|eat|nips|fight/.test(i.text)) } : null;
    help.result = Rules.diagnose(help, t2 ? lastTest(t2.id) : null, extra);
    $('#hOut').innerHTML = helpResult();
    $('#hOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
}
function helpResult() {
  const r = help.result || [];
  if (!r.length) return `<div class="sec"><div class="card"><p style="margin:0;font-size:14px">Not enough to go on. Test the water (ammonia, nitrite, nitrate, pH) and try again: bad water causes most deaths.</p></div></div>`;
  return `<div class="sec"><div class="sec-head"><h2>Likely causes</h2></div>
    ${r.map(c => `<div class="card cause"><span class="pill ${c.level === 'Most likely' ? 'bad' : c.level === 'Likely' ? 'warn' : 'info'}">${esc(c.level)}</span>
      <h4 style="margin-top:6px">${esc(c.name)}</h4>${c.why.length ? `<div class="why">Because ${esc(c.why.join('; '))}.</div>` : ''}
      <ol>${c.fix.map(f => `<li>${esc(f)}</li>`).join('')}</ol></div>`).join('')}
    <p style="font-size:12px;color:var(--text-3);margin:0 4px">A guide, not a vet. Act on water quality first: it is safe and fixes most problems.</p></div>`;
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-sym]');
  if (s) { const k = s.dataset.sym; help.symptoms = help.symptoms.includes(k) ? help.symptoms.filter(x => x !== k) : help.symptoms.concat(k); s.classList.toggle('on'); return; }
  const w = e.target.closest('[data-when]');
  if (w) { help.when = help.when === w.dataset.when ? '' : w.dataset.when; $$('#hWhen button').forEach(b => b.classList.toggle('on', b.dataset.when === help.when)); return; }
  const m = e.target.closest('[data-many]');
  if (m) { help.many = m.dataset.many === '1'; m.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === m)); return; }
  const lt = e.target.closest('[data-log-new-help]');
  if (lt) openLogForm('test', help.tankId);
});

function goldenRules() {
  return `<details class="acc card"><summary>7 rules that keep fish alive</summary><div class="acc-body"><ol class="rules">
    <li><b>Cycle the tank first.</b> Run the filter 4-6 weeks before adding many fish. Fish in a brand-new tank are poisoned by their own waste.</li>
    <li><b>Always dechlorinate</b> tap water with a water conditioner.</li>
    <li><b>Change 20-30% water every week</b>, same temperature.</li>
    <li><b>Feed little:</b> what is eaten in 2 minutes, once or twice a day.</li>
    <li><b>Never wash the filter under the tap.</b> Rinse it in old tank water.</li>
    <li><b>Check adult size and tankmates before buying</b> (Buy check).</li>
    <li><b>Add fish slowly</b>: a few at a time, acclimatised 20 minutes.</li></ol></div></details>`;
}

/* ============================================================
   + BUTTON — quick log
   ============================================================ */
$('#addBtn').addEventListener('click', () => {
  if (!Store.tanks.length) { openTankForm(null); return; }
  const tid = current === 'tank' && tankId ? tankId : sortedTanks()[0].id;
  openSheet(`<h3>Log</h3>
    ${Store.tanks.length > 1 ? `<div class="field"><label>Tank</label><select id="qTank">${sortedTanks().map(x => `<option value="${esc(x.id)}"${x.id === tid ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : ''}
    ${[['test', '🧪', 'Water test'], ['waterchange', '💧', 'Water change'], ['filter', '🧽', 'Filter rinsed'], ['death', '🐟', 'A fish died'], ['tank', '＋', 'Add another tank']].map(([k, i, l]) =>
      `<button class="listrow" data-quick="${k}" style="width:100%"><div class="ic" style="font-size:20px">${i}</div><div class="tx"><b>${l}</b></div><span class="arrow">${ICON.chev}</span></button>`).join('')}`);
});
document.addEventListener('click', e => {
  const q = e.target.closest('[data-quick]'); if (!q) return;
  const tid = $('#qTank') ? $('#qTank').value : sortedTanks()[0].id;
  const k = q.dataset.quick;
  closeSheet();
  if (k === 'tank') openTankForm(null);
  else if (k === 'filter') { Store.saveRecord('log', { tankId: tid, date: todayStr(), type: 'filter', notes: '' }); toast('Filter rinse logged', 'ok'); render(); }
  else if (k === 'death') {
    const f = aliveFish(tid);
    if (!f.length) { toast('No fish recorded in this tank', 'err'); return; }
    openSheet(`<h3>Which fish died?</h3>${f.map(x => `<button class="listrow" data-fish="${esc(x.id)}" style="width:100%"><div class="tx"><b>${esc(x.count)} × ${esc(SP(x.speciesId).name)}</b></div><span class="arrow">${ICON.chev}</span></button>`).join('')}`);
  }
  else openLogForm(k, tid);
});

/* ============================================================
   FORMS — tank, water test, water change
   ============================================================ */
let formSave = null;
function showForm(title, html, onSave) {
  $('#formTitle').textContent = title;
  $('#formBody').innerHTML = html;
  formSave = onSave;
  $('#form').classList.add('on');
  $('#form').scrollTop = 0;
}
function closeForm() { $('#form').classList.remove('on'); }
$('#formClose').addEventListener('click', closeForm);
$('#formSave').addEventListener('click', () => { if (formSave && formSave() !== false) closeForm(); });

const sel = (id, opts, val, extra = '') => `<select id="${id}" ${extra}>${opts.map(o => `<option value="${esc(o)}"${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const num = (id, val, ph = '0', extra = '') => `<input id="${id}" type="number" inputmode="decimal" step="any" value="${esc(val === '' || val == null ? '' : val)}" placeholder="${ph}" ${extra}>`;
const swOn = id => $('#' + id).classList.contains('on');

function openTankForm(id, preset) {
  const src = id ? tankById(id) : null;
  const t = Object.assign({ name: Store.tanks.length ? 'Tank ' + (Store.tanks.length + 1) : 'My tank', litres: '', setupDate: todayStr(), cycled: false, heater: true, waterChangeDays: 7, notes: '' }, preset || {}, src || {});
  showForm(id ? 'Edit tank' : 'New tank', `
    <div class="field"><label>Name</label><input id="tName" value="${esc(t.name)}"></div>
    <div class="row2">
      <div class="field"><label>Size (litres) *</label>${num('tLitres', t.litres, 'e.g. 60')}</div>
      <div class="field"><label>&nbsp;</label><button class="btn ghost sm" id="tCalc" type="button" style="width:100%">Calculate from cm</button></div>
    </div>
    <div class="field"><label>Set up on (first filled with water)</label><input id="tSetup" type="date" value="${esc(t.setupDate)}"></div>
    <div class="field"><label>Water change every (days)</label>${sel('tWc', ['3', '5', '7', '10', '14'], String(t.waterChangeDays || 7))}</div>
    <div class="listrow" style="width:100%"><div class="tx"><b>Heater</b><span>Most tropical fish need 24-28 °C in winter</span></div><span class="switch${t.heater === true || String(t.heater).toUpperCase() === 'TRUE' ? ' on' : ''}" id="tHeater"></span></div>
    <div class="listrow" style="width:100%"><div class="tx"><b>Tank is cycled</b><span>Filter has run 4-6+ weeks, tests show ammonia 0 and nitrite 0</span></div><span class="switch${t.cycled === true || String(t.cycled).toUpperCase() === 'TRUE' ? ' on' : ''}" id="tCycled"></span></div>
    <div class="field" style="margin-top:12px"><label>Notes (filter, lights, plants…)</label><textarea id="tNotes" rows="2">${esc(t.notes)}</textarea></div>
    ${id ? '<button class="btn ghost" id="tDel" type="button" style="margin-top:10px;color:var(--danger)">Delete this tank</button>' : ''}
  `, () => {
    const rec = Object.assign({}, src || {}, {
      name: $('#tName').value.trim() || 'My tank', litres: Number($('#tLitres').value) || 0, setupDate: $('#tSetup').value || todayStr(),
      waterChangeDays: Number($('#tWc').value) || 7, heater: swOn('tHeater'), cycled: swOn('tCycled'), notes: $('#tNotes').value.trim()
    });
    if (!rec.litres) { toast('Enter the tank size in litres', 'err'); return false; }
    const saved = Store.saveRecord('tank', rec);
    toast('Tank saved', 'ok');
    if (!id) { plan.tankId = saved.id; openTank(saved.id); } else render();
  });
  $('#tCalc').onclick = litresCalc;
  ['tHeater', 'tCycled'].forEach(k => $('#' + k).onclick = () => $('#' + k).classList.toggle('on'));
  if ($('#tDel')) $('#tDel').onclick = () => {
    if (!confirm('Delete "' + t.name + '" with its fish and logs? (They stay in the Sheet, marked deleted.)')) return;
    Store.fish.filter(f => f.tankId === id).forEach(f => Store.deleteRecord('fish', f.id));
    Store.logs.filter(l => l.tankId === id).forEach(l => Store.deleteRecord('log', l.id));
    Store.deleteRecord('tank', id);
    closeForm(); toast('Tank deleted', 'ok'); go('home');
  };
}

const QUICK = { ammonia: [0, 0.25, 0.5, 1, 2, 4, 8], nitrite: [0, 0.25, 0.5, 1, 2, 5], nitrate: [0, 5, 10, 20, 40, 80, 160], ph: [6.0, 6.4, 6.6, 6.8, 7.0, 7.2, 7.6, 8.0, 8.2], tempC: [20, 22, 24, 25, 26, 27, 28, 30] };
function openLogForm(type, tid, src) {
  tid = tid || (sortedTanks()[0] || {}).id;
  if (!tid) { openTankForm(null); return; }
  const t = tankById(tid);
  const l = Object.assign({ tankId: tid, date: todayStr(), type, ammonia: '', nitrite: '', nitrate: '', ph: '', tempC: '', changePct: 25, notes: '' }, src || {});
  const testField = (k, label) => `<div class="field"><label>${label}</label>${num('l_' + k, l[k], 'not tested')}
    <div class="quick" data-for="l_${k}">${QUICK[k].map(v => `<button type="button" data-q="${v}" class="${String(l[k]) === String(v) ? 'on' : ''}">${v}</button>`).join('')}</div></div>`;
  const body = type === 'test' ? `
      <p style="font-size:13px;color:var(--text-2);margin:0 0 12px">Match each tube's colour to the kit's card. Leave blank what you did not test.</p>
      ${testField('ammonia', 'Ammonia NH₃ (ppm)')}${testField('nitrite', 'Nitrite NO₂ (ppm)')}${testField('nitrate', 'Nitrate NO₃ (ppm)')}${testField('ph', 'pH')}${testField('tempC', 'Temperature (°C)')}`
    : `<div class="field"><label>How much water changed (%)</label>${num('l_changePct', l.changePct, '25')}
        <div class="quick" data-for="l_changePct">${[10, 20, 25, 30, 50].map(v => `<button type="button" data-q="${v}" class="${String(l.changePct) === String(v) ? 'on' : ''}">${v}%</button>`).join('')}</div></div>
       <p style="font-size:13px;color:var(--text-2)">Did you add water conditioner and match the temperature? Both prevent most water-change deaths.</p>`;
  showForm((src ? 'Edit ' : '') + LOG_LABEL[type] + ' · ' + t.name, `
    <div class="field"><label>Date</label><input id="l_date" type="date" value="${esc(l.date)}"></div>
    ${body}
    <div class="field"><label>Notes</label><textarea id="l_notes" rows="2">${esc(l.notes)}</textarea></div>`, () => {
    const rec = Object.assign({}, l, { date: $('#l_date').value || todayStr(), notes: $('#l_notes').value.trim() });
    const val = k => { const v = $('#l_' + k).value.trim(); return v === '' ? '' : Number(v); };
    if (type === 'test') {
      ['ammonia', 'nitrite', 'nitrate', 'ph', 'tempC'].forEach(k => rec[k] = val(k));
      if (['ammonia', 'nitrite', 'nitrate', 'ph', 'tempC'].every(k => rec[k] === '')) { toast('Enter at least one reading', 'err'); return false; }
    } else rec.changePct = val('changePct');
    Store.saveRecord('log', rec);
    if (type === 'test') {
      const al = Rules.waterAlerts(rec, aliveFish(tid).map(f => f.speciesId));
      setTimeout(() => openSheet(`<h3>Water test result</h3><p class="sub">${esc(t.name)} · ${esc(prettyDate(rec.date))}</p><div class="card">${issuesList(al.length ? al : [{ level: 'ok', text: 'Saved.' }])}</div>
        <button class="btn" style="margin-top:14px" onclick="document.getElementById('sheetBg').click()">OK</button>`), 250);
    } else toast('Saved', 'ok');
    render();
  });
  $('#formBody').onclick = e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const box = b.closest('[data-for]');
    $('#' + box.dataset.for).value = b.dataset.q;
    box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  };
}

/* ============================================================
   MORE
   ============================================================ */
function renderMore() {
  const u = Store.user || {};
  $('#moreAvatar').textContent = initials(u.name);
  $('#moreName').textContent = u.name || '—';
  $('#moreRole').textContent = (u.role || 'Staff') + ' · @' + (u.username || '');
  $('#verLabel').textContent = CFG.APP_NAME + ' v' + CFG.VERSION +
    (Store.lastSync ? ' · synced ' + prettyTime(Store.lastSync) : '');

  const isAdmin = u.role === 'Admin';
  const dark = document.documentElement.dataset.theme === 'dark';
  const items = [
    { k: 'sync', i: ICON.cloud, t: 'Sync now', s: Store.queue.length ? Store.queue.length + ' pending change(s)' : 'Everything is up to date' },
    { k: 'guide', i: ICON.inbox, t: 'Fish guide', s: window.SPECIES.length + ' common freshwater fish' },
    { k: 'export', i: ICON.down, t: 'Export my logs (CSV)', s: 'Water tests, water changes, deaths' },
    isAdmin ? { k: 'staff', i: ICON.users, t: 'Logins & PINs', s: Store.users.length + ' login' + (Store.users.length === 1 ? '' : 's') } : null,
    { k: 'pin', i: ICON.key, t: 'Change my PIN', s: 'Keep your account secure' },
    { k: 'theme', i: ICON.moon, t: 'Dark mode', s: dark ? 'On' : 'Follows your phone', toggle: dark },
    isAdmin && CFG.SHEET_URL ? { k: 'sheet', i: ICON.sheet, t: 'Open Google Sheet', s: 'The database behind this app' } : null
  ].filter(Boolean);

  $('#moreMenu').innerHTML = items.map(it => `
    <button class="listrow" data-more="${it.k}" style="width:100%">
      <div class="ic">${it.i}</div>
      <div class="tx"><b>${esc(it.t)}</b><span>${esc(it.s)}</span></div>
      ${it.toggle === undefined ? `<span class="arrow">${ICON.chev}</span>` : `<span class="switch${it.toggle ? ' on' : ''}"></span>`}
    </button>`).join('');
}

document.addEventListener('click', async e => {
  const m = e.target.closest('[data-more]'); if (!m) return;
  const k = m.dataset.more;
  if (k === 'sync') { await doSync(); }
  if (k === 'export') exportCSV();
  if (k === 'guide') pickSpecies(true);
  if (k === 'staff') editStaff();
  if (k === 'pin') changePin();
  if (k === 'sheet') window.open(CFG.SHEET_URL, '_blank');
  if (k === 'theme') {
    const dark = document.documentElement.dataset.theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem(LS.THEME, dark ? 'light' : 'dark'); } catch (err) {}
    renderMore();
  }
});

/* ---------------- logins & PINs (Admin) ---------------- */
function editStaff() {
  const users = JSON.parse(JSON.stringify(Store.users));
  const baseline = users.map(u => u.username);
  openSheet(`
    <h3>Logins & PINs</h3>
    <p class="sub">Usernames that can open this app. Keep at least one Admin. A PIN you set here is temporary — the person must choose their own the first time they sign in.</p>
    <div id="staffList">${users.map(u => staffRow(u, false)).join('')}</div>
    <button class="btn ghost sm" id="addStaff" style="margin-top:6px">+ Add login</button>
    <button class="btn" id="saveStaff" style="margin-top:14px">Save logins</button>
  `);
  $('#addStaff').onclick = () => $('#staffList').insertAdjacentHTML('beforeend',
    staffRow({ username: '', name: '', role: 'Staff', active: true }, true));
  $('#staffList').addEventListener('click', ev => {
    const d = ev.target.closest('.del');
    if (d) {
      const un = d.closest('.card').querySelector('[data-u]').value.trim().toLowerCase();
      if (un && un === (Store.user || {}).username) { toast('You cannot remove your own login', 'err'); return; }
      d.closest('.card').remove();
    }
    const sw = ev.target.closest('.switch'); if (sw) sw.classList.toggle('on');
  });
  $('#saveStaff').onclick = () => {
    const out = [];
    for (const c of $$('#staffList .card')) {
      const u = {
        username: c.querySelector('[data-u]').value.trim().toLowerCase(),
        name: c.querySelector('[data-n]').value.trim(),
        pin: c.querySelector('[data-p]').value.trim(),
        role: c.querySelector('[data-r]').value,
        active: c.querySelector('.switch').classList.contains('on'),
        isNew: c.dataset.new === '1'
      };
      if (!u.username && !u.name) continue;
      if (!u.username || !u.name) { toast('Every login needs a name and a username', 'err'); return; }
      if (!/^[a-z0-9._-]+$/.test(u.username)) { toast('Username "' + u.username + '": letters and numbers only', 'err'); return; }
      if (u.isNew && !u.pin) { toast('Set a temporary PIN for ' + u.name, 'err'); return; }
      if (u.pin && !/^\d{4,6}$/.test(u.pin)) { toast('PIN for ' + u.name + ' must be 4-6 digits', 'err'); return; }
      if (out.some(x => x.username === u.username)) { toast('Username "' + u.username + '" is used twice', 'err'); return; }
      out.push(u);
    }
    if (!out.some(u => u.role === 'Admin' && u.active)) { toast('Keep at least one active Admin', 'err'); return; }
    Store.saveUsers(out, baseline);
    closeSheet(); toast('Logins saved', 'ok'); render();
  };
}
function staffRow(u, isNew) {
  return `<div class="card" style="margin-bottom:10px" data-new="${isNew ? 1 : 0}">
    <div class="row2">
      <div class="field" style="margin-bottom:8px"><label>Name</label><input data-n value="${esc(u.name)}"></div>
      <div class="field" style="margin-bottom:8px"><label>Username</label><input data-u value="${esc(u.username)}" autocapitalize="none" ${isNew ? '' : 'readonly'}></div>
    </div>
    <div class="row2">
      <div class="field" style="margin-bottom:8px"><label>${isNew ? 'Temporary PIN' : 'Reset PIN'}</label><input data-p inputmode="numeric" maxlength="6" placeholder="${isNew ? '4-6 digits' : 'Leave blank to keep'}"></div>
      <div class="field" style="margin-bottom:8px"><label>Role</label>
        <select data-r><option${u.role !== 'Admin' ? ' selected' : ''}>Staff</option><option${u.role === 'Admin' ? ' selected' : ''}>Admin</option></select></div>
    </div>
    <div style="display:flex;align-items:center;gap:10px">
      <span style="font-size:13px;color:var(--text-2);flex:1">Active${u.mustChangePin ? ' · <em>has a temporary PIN</em>' : ''}</span>
      <span class="switch${u.active !== false ? ' on' : ''}"></span>
      <button class="del" style="width:36px;height:36px;border-radius:11px;background:var(--surface-2);color:var(--danger);display:grid;place-items:center">${ICON.trash}</button>
    </div>
  </div>`;
}

/* ---------------- change PIN ---------------- */
// forcedOld: set when signing in with a temporary PIN — the sheet cannot be dismissed.
function changePin(forcedOld) {
  const forced = typeof forcedOld === 'string';
  openSheet(`
    <h3>${forced ? 'Choose your own PIN' : 'Change PIN'}</h3>
    <p class="sub">${forced ? 'You signed in with a temporary PIN. Pick a new 4 to 6 digit PIN to continue.' : 'Use 4 to 6 digits.'}</p>
    ${forced ? '' : '<div class="field"><label>Current PIN</label><input id="pOld" inputmode="numeric" type="password"></div>'}
    <div class="field"><label>New PIN</label><input id="pNew" inputmode="numeric" type="password" maxlength="6"></div>
    <div class="field"><label>Confirm new PIN</label><input id="pNew2" inputmode="numeric" type="password" maxlength="6"></div>
    <button class="btn" id="pSave">Update PIN</button>
  `, forced);
  $('#pSave').onclick = async () => {
    const o = forced ? forcedOld : $('#pOld').value.trim(), n = $('#pNew').value.trim(), n2 = $('#pNew2').value.trim();
    if (!/^\d{4,6}$/.test(n)) { toast('PIN must be 4-6 digits', 'err'); return; }
    if (n !== n2) { toast('New PINs do not match', 'err'); return; }
    if (n === o) { toast('Pick a PIN different from the old one', 'err'); return; }
    try {
      const r = await Store.api('changePin', { oldPin: o, newPin: n });
      if (r.ok) {
        if (r.token) Store.setSession(r.token, Store.user);
        closeSheet(); toast('PIN updated', 'ok');
      }
      else toast(r.message || 'Could not update PIN', 'err');
    } catch (err) {
      if (String(err.message) === 'SESSION_EXPIRED') { closeSheet(); showLogin(); toast('Session expired, sign in again', 'err'); }
      else toast('Needs internet connection', 'err');
    }
  };
}

/* ---------------- export ---------------- */
function exportCSV() {
  const rows = Store.logs.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (!rows.length) { toast('Nothing to export', 'err'); return; }
  const head = ['Date', 'Tank', 'Type', 'Ammonia', 'Nitrite', 'Nitrate', 'pH', 'Temp C', 'Change %', 'Notes'];
  const body = rows.map(x => [x.date, (tankById(x.tankId) || {}).name || '', LOG_LABEL[x.type] || x.type, x.ammonia, x.nitrite, x.nitrate, x.ph, x.tempC, x.changePct, x.notes]);
  const csv = [head, ...body].map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = CFG.STORAGE_PREFIX + '-logs-' + todayStr() + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('CSV downloaded', 'ok');
}

/* ============================================================
   SYNC
   ============================================================ */
// Shown on Home (and in an empty list) so a slow or failed sync is never
// mistaken for "no data".
function syncBanner() {
  if (Store.syncing && !Store.tanks.length) return `<div class="banner sync">${ICON.cloud}Loading… this can take a few seconds.</div>`;
  if (!Store.lastError) return '';
  const when = Store.lastSync ? 'showing data saved ' + prettyTime(Store.lastSync) : 'nothing saved on this phone yet';
  return `<div class="banner offline">${ICON.cloud}Couldn't sync: ${esc(Store.lastError)} — ${when}. Tap ↻ to try again.</div>`;
}

async function doSync() {
  const btn = $('#syncBtn');
  btn.style.opacity = '.5';
  const r = await Store.sync({ full: true });
  btn.style.opacity = '';
  if (r.offline) toast('You are offline — will sync later');
  else if (r.ok) {
    if (r.failed && r.failed.length) toast(r.failed[0], 'err');
    else toast(r.pushed ? 'Synced ' + r.pushed + ' change(s)' : 'Up to date', 'ok');
  }
  else if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); }
  else if (!r.skipped) toast(r.error || 'Sync failed', 'err');
  render();
}
$('#syncBtn').addEventListener('click', doSync);
window.addEventListener('online', () => { toast('Back online — syncing'); doSync(); });
window.addEventListener('offline', () => { toast('Offline — changes saved on this phone'); render(); });

/* ============================================================
   BOOT
   ============================================================ */
function render() {
  if (current === 'home') renderHome();
  if (current === 'tank') renderTank();
  if (current === 'check') renderCheck();
  if (current === 'help') renderHelp();
  if (current === 'more') renderMore();
}
Store.on(() => { if (!$('#app').classList.contains('hidden')) render(); });

function showLogin() {
  $('#login').classList.remove('hidden');
  $('#app').classList.add('hidden');
}

async function enterApp() {
  $('#login').classList.add('hidden');
  $('#app').classList.remove('hidden');
  go('home');
  const r = await Store.sync({ full: true });   // full load on open picks up hand edits in the Sheet
  if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); return; }
  render();
}

$('#logoutBtn').addEventListener('click', () => {
  if (Store.queue.length && !confirm('You have unsynced changes. Sign out anyway?')) return;
  Store.clearSession();
  showLogin();
});

(function boot() {
  try {
    const th = localStorage.getItem(LS.THEME);
    if (th) document.documentElement.dataset.theme = th;
  } catch (e) {}

  Store.load();
  renderPinpad();

  if (Store.token && Store.user) enterApp();
  else showLogin();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // Push pending changes and pull everyone else's every minute while the app is open.
  const bgSync = async () => {
    if (!Store.token || !navigator.onLine || document.hidden) return;
    const r = await Store.sync({ silent: true });
    if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); }
  };
  setInterval(bgSync, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) bgSync(); });
})();

})();
