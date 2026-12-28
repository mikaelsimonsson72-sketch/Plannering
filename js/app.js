/* ====== Min Planering – app ====== */
'use strict';

/* ---------- Hjälpfunktioner ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => new Date(s + 'T00:00:00');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const DAYS = ['Mån', 'Tis', 'Ons', 'Tors', 'Fre', 'Lör', 'Sön'];
const MONTHS = ['Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni', 'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'];
const dowIdx = d => (d.getDay() + 6) % 7; // måndag = 0
const opts = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(l)}</option>`).join('');

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ---------- Konton & lagring (localStorage + exportfiler) ---------- */
const LS_USERS = 'pp_users', LS_DATA = 'pp_data_', LS_SESSION = 'pp_session';
let user = null;   // inloggat användarnamn
let D = null;      // användarens data

const getUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || '{}');
const setUsers = u => localStorage.setItem(LS_USERS, JSON.stringify(u));

const defaults = () => ({
  todos: [], events: [], brain: [],
  lists: { food: [], home: [] }, meals: {}, customRecipes: [], focusLog: {}, favRecipes: [], savedOnline: {}, recipeView: { base: '', n: 0 },
  settings: { theme: 'auto', font: 'Quicksand', pomo: { focus: 25, short: 5, long: 15 } }
});
function loadData(u) {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(LS_DATA + u) || '{}'); } catch { /* korrupt data → börja om */ }
  const d = defaults();
  const out = { ...d, ...raw };
  out.lists = { ...d.lists, ...(raw.lists || {}) };
  out.settings = { ...d.settings, ...(raw.settings || {}) };
  out.settings.pomo = { ...d.settings.pomo, ...(out.settings.pomo || {}) };
  return out;
}
const save = () => localStorage.setItem(LS_DATA + user, JSON.stringify(D));

async function hashPw(pw, salt) {
  if (window.crypto && crypto.subtle) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return [...new Uint8Array(bits)].map(b => pad(b.toString(16))).join('');
  }
  // Reserv om webbläsaren saknar WebCrypto (t.ex. osäker kontext)
  let h = 5381; const s = salt + pw;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return 'weak' + h.toString(16);
}
const newSalt = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => pad(b.toString(16))).join('');

async function register(name, pw) {
  const users = getUsers();
  if (name.length < 2) throw new Error('Användarnamnet måste ha minst 2 tecken.');
  if (users[name]) throw new Error('Användarnamnet är upptaget på den här enheten.');
  if (pw.length < 6) throw new Error('Lösenordet måste ha minst 6 tecken.');
  const salt = newSalt();
  users[name] = { salt, hash: await hashPw(pw, salt) };
  setUsers(users);
  localStorage.setItem(LS_DATA + name, JSON.stringify(defaults()));
}
async function login(name, pw) {
  const rec = getUsers()[name];
  if (!rec || (await hashPw(pw, rec.salt)) !== rec.hash) throw new Error('Fel användarnamn eller lösenord.');
}
function startSession(name, remember) {
  sessionStorage.setItem(LS_SESSION, name);
  if (remember) localStorage.setItem(LS_SESSION, name); else localStorage.removeItem(LS_SESSION);
  enterApp(name);
}
function logout() {
  pomoStop(); sessionStorage.removeItem(LS_SESSION); localStorage.removeItem(LS_SESSION);
  user = null; D = null; showAuth();
}

function exportData() {
  const rec = getUsers()[user];
  const blob = new Blob([JSON.stringify({ app: 'planeringsapp', version: 1, username: user, salt: rec.salt, hash: rec.hash, data: D }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `planeringsapp-${user}-${iso(new Date())}.json`;
  a.click(); URL.revokeObjectURL(a.href);
  toast('Filen är sparad 💾 Lägg den gärna på ett säkert ställe.');
}
async function readFile(file) {
  const j = JSON.parse(await file.text());
  if (j.app !== 'planeringsapp' || !j.data) throw new Error('Det här verkar inte vara en fil från appen.');
  return j;
}

/* ---------- Teman ---------- */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
function autoTheme(now = new Date()) {
  const m = now.getMonth() + 1, d = now.getDate(), t = iso(now);
  const e = easter(now.getFullYear());
  if (t >= iso(addDays(e, -10)) && t <= iso(addDays(e, 1))) return 'easter';
  if ((m === 10 && d >= 15) || (m === 11 && d <= 1)) return 'halloween';
  if (m === 12 && d <= 26) return 'christmas';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}
const themeKey = () => (D && D.settings.theme !== 'auto' ? D.settings.theme : autoTheme());
let decorTheme = null;
function applyTheme(key) {
  document.body.dataset.theme = key === 'pink' ? 'pink' : key;
  if (decorTheme === key) return;
  decorTheme = key;
  const th = THEMES[key] || THEMES.pink;
  $('#brand-emoji').textContent = th.brand;
  const box = $('#decor'); box.innerHTML = '';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.textContent = th.emoji[i % th.emoji.length];
    s.style.left = Math.round(Math.random() * 96) + '%';
    s.style.fontSize = (14 + Math.random() * 18) + 'px';
    s.style.animationDuration = (14 + Math.random() * 18) + 's';
    s.style.animationDelay = (-Math.random() * 30) + 's';
    box.appendChild(s);
  }
}
/* ---------- Typsnitt ---------- */
const FONT_MAP = {};
FONT_GROUPS.forEach(([, items]) => items.forEach(([f, kind, w]) => { FONT_MAP[f] = { kind, w }; }));
const FONT_FALLBACK = { sans: "'Segoe UI', system-ui, sans-serif", serif: "Georgia, 'Times New Roman', serif", cursive: "'Comic Sans MS', cursive, sans-serif", monospace: "'Courier New', monospace" };
function applyFont(name) {
  const f = FONT_MAP[name] ? name : 'Quicksand';
  const m = FONT_MAP[f];
  const id = 'font-' + f.replace(/\s+/g, '-');
  if (m.w >= 0 && f !== 'Quicksand' && !document.getElementById(id)) {
    const l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f).replace(/%20/g, '+') + (m.w ? ':wght@400;700' : '') + '&display=swap';
    document.head.appendChild(l);
  }
  document.documentElement.style.setProperty('--font', "'" + f + "', " + FONT_FALLBACK[m.kind]);
  try { localStorage.setItem('pp_font', f); } catch (e) { /* ignorera */ }
}



/* ---------- Kalenderlogik ---------- */
const TYPES = { exam: '📝 Tentor', school: '🎓 Skolschema', free: '💖 Fritid', todo: '✅ Att göra (deadlines)' };
const cal = { y: new Date().getFullYear(), m: new Date().getMonth(), sel: iso(new Date()), filter: { exam: true, school: true, free: true, todo: true } };
let calPrefill = null;

function eventsOn(ds) {
  const wd = parse(ds).getDay();
  return D.events.filter(e => e.date === ds || (e.repeat === 'weekly' && e.date < ds && parse(e.date).getDay() === wd))
    .sort((a, b) => (a.start || '').localeCompare(b.start || ''));
}
function dayItems(ds, all) {
  const f = cal.filter, out = [];
  eventsOn(ds).forEach(e => { if (all || f[e.type]) out.push({ kind: e.type, title: e.title, time: e.start, id: e.id, ev: e }); });
  if (all || f.todo) D.todos.filter(t => !t.done && t.due === ds).forEach(t => out.push({ kind: 'todo', title: t.text, id: t.id }));
  return out;
}
const chip = it => `<span class="chip k-${it.kind}" title="${esc(it.title)}">${it.time ? esc(it.time) + ' ' : ''}${esc(it.title)}</span>`;

function nextExam() {
  const t = iso(new Date());
  const ex = D.events.filter(e => e.type === 'exam' && e.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!ex) return null;
  return { ev: ex, days: Math.round((parse(ex.date) - parse(t)) / 864e5) };
}

/* ---------- Pomodoro ---------- */
const pomo = { mode: 'focus', running: false, end: 0, left: 25 * 60, count: 0, task: '', timer: null };
const POMO_LABEL = { focus: '🎯 Fokus', short: '☕ Kort paus', long: '🛋️ Lång paus' };
const pomoLen = mode => D.settings.pomo[mode] * 60;
const fmtTime = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

function pomoSetMode(mode) { pomoStop(); pomo.mode = mode; pomo.left = pomoLen(mode); }
function pomoStop() { clearInterval(pomo.timer); pomo.timer = null; pomo.running = false; $('#mini-timer').classList.add('hidden'); document.title = 'Min Planering 💖'; }
function pomoToggle() {
  if (pomo.running) { pomoTick(); clearInterval(pomo.timer); pomo.running = false; }
  else { pomo.running = true; pomo.end = Date.now() + pomo.left * 1000; pomo.timer = setInterval(pomoTick, 500); }
  render();
}
function pomoTick() {
  if (!pomo.running) return;
  pomo.left = Math.max(0, Math.round((pomo.end - Date.now()) / 1000));
  pomoDom();
  if (pomo.left <= 0) pomoDone();
}
function pomoDom() {
  const t = fmtTime(pomo.left);
  const mini = $('#mini-timer');
  if (pomo.running) { mini.textContent = '⏱ ' + t; mini.classList.remove('hidden'); document.title = `${t} – ${POMO_LABEL[pomo.mode]}`; }
  const el = $('#pomo-time');
  if (el) { el.textContent = t; $('#pomo-ring').style.setProperty('--p', (360 * (1 - pomo.left / pomoLen(pomo.mode))) + 'deg'); }
}
function pomoDone() {
  const wasFocus = pomo.mode === 'focus';
  pomoStop(); beep();
  if (wasFocus) {
    pomo.count++;
    const k = iso(new Date()); D.focusLog[k] = (D.focusLog[k] || 0) + D.settings.pomo.focus; save();
    pomo.mode = pomo.count % 4 === 0 ? 'long' : 'short';
    toast('Bra jobbat! 🎉 Dags för paus.');
  } else { pomo.mode = 'focus'; toast('Pausen är slut – redo för nästa runda? 💪'); }
  pomo.left = pomoLen(pomo.mode);
  render();
}
function beep() {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    [0, .25, .5].forEach(t => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 660 + t * 400; o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(.15, c.currentTime + t); o.start(c.currentTime + t); o.stop(c.currentTime + t + .18);
    });
  } catch { /* ljud ej tillgängligt */ }
}
function focusStats() {
  const now = new Date(), today = D.focusLog[iso(now)] || 0;
  let week = 0; for (let i = 0; i < 7; i++) week += D.focusLog[iso(addDays(now, -i))] || 0;
  let streak = 0, d = now; if (!D.focusLog[iso(d)]) d = addDays(d, -1);
  while (D.focusLog[iso(d)]) { streak++; d = addDays(d, -1); }
  return { today, week, streak };
}

/* ---------- Vyer ---------- */
const TABS = [['dash', '🏠 Översikt'], ['brain', '🧠 Tankar'], ['cal', '📅 Kalender'], ['todo', '✅ Att göra'],
  ['food', '🛒 Mat & veckan'], ['home', '🧺 Hemmet'], ['rec', '🍲 Recept'], ['study', '📚 Studiezon'], ['set', '⚙️ Inställningar']];
let tab = 'dash';
const ui = { todoFilter: 'open', brainMode: 'cat', recQ: '', recTag: '', recFav: false, pep: '' };

const views = {};

/* Översikt */
views.dash = () => {
  const now = new Date(), key = themeKey(), th = THEMES[key] || THEMES.pink;
  const hr = now.getHours(), greet = hr < 5 ? 'God natt' : hr < 10 ? 'God morgon' : hr < 18 ? 'Hej' : 'God kväll';
  const mon = addDays(now, -dowIdx(now)), todayStr = iso(now);
  const open = D.todos.filter(t => !t.done).length, ex = nextExam(), fs = focusStats();
  const tip = TIPS[Math.floor(now / 864e5) % TIPS.length];
  const week = DAYS.map((n, i) => {
    const d = addDays(mon, i), ds = iso(d), items = dayItems(ds, true), meal = (D.meals[i] || {}).dinner;
    return `<div class="wday${ds === todayStr ? ' today' : ''}"><h4>${n} ${d.getDate()}/${d.getMonth() + 1}</h4>${items.map(chip).join('') || '<span class="muted small">Ledigt ✨</span>'}${meal ? `<div class="meal">🍽 ${esc(meal)}</div>` : ''}</div>`;
  }).join('');
  return `
  <div class="banner"><h2>${greet}, ${esc(user)}! ${th.brand}</h2><p>${th.sub}</p></div>
  <div class="stats">
    <div class="card stat"><b>${open}</b>saker kvar att göra</div>
    <div class="card stat"><b>${ex ? (ex.days === 0 ? 'Idag!' : ex.days) : '–'}</b>${ex ? `dagar till ${esc(ex.ev.title)}` : 'ingen tenta inlagd'}</div>
    <div class="card stat"><b>${fs.today}</b>min fokus idag</div>
    <div class="card stat"><b>${fs.streak} 🔥</b>dagars fokusstreak</div>
  </div>
  <div class="card"><h3>📆 Min vecka i en blick</h3>
    <div class="legend small"><span style="color:var(--exam)">■ Tenta</span><span style="color:var(--school)">■ Skola</span><span style="color:var(--free)">■ Fritid</span><span style="color:var(--todo)">■ Deadline</span></div>
    <div class="week">${week}</div></div>
  <div class="grid" style="margin-top:1rem">
    <div class="card"><h3>🧠 Snabb hjärndump</h3><p class="muted small">Skriv allt som snurrar – en sak per rad. Sortera sen under Tankar.</p>
      <form data-form="brain"><textarea name="text" placeholder="t.ex.&#10;läsa kapitel 3&#10;köpa mjölk&#10;städa badrummet"></textarea><button class="btn primary wide">Släpp tankarna 💭</button></form></div>
    <div class="card tip"><h3>${tip[0]} Dagens tips: ${esc(tip[1])}</h3><p>${esc(tip[2])}</p></div>
  </div>`;
};

/* Tankar / hjärndump */
const BRAIN_COLS = {
  cat: [['inbox', '📥 Osorterat'], ['plugg', '📚 Plugg'], ['inkop', '🛒 Inköp'], ['hem', '🏠 Hem'], ['fritid', '💖 Fritid']],
  q: [['inbox', '📥 Osorterat'], ['nu', '🔥 Gör nu (viktigt + brådskande)'], ['plan', '🗓️ Planera (viktigt)'], ['snabbt', '⚡ Snabbt (brådskande)'], ['slapp', '🍃 Släpp det']]
};
function guessCat(t) {
  if (/tenta|plugg|läs|uppsats|labb|föreläs|kurs|inlämning|studera|skola|seminarium|rapport/i.test(t)) return 'plugg';
  if (/köp|handla|mjölk|ägg|bröd|inköp|matlåda/i.test(t)) return 'inkop';
  if (/städ|tvätt|disk|damm|lägenhet|hyra|räkning|bädda|hemma/i.test(t)) return 'hem';
  if (/träna|gym|vän|fika|fest|middag|film|resa|träff|ring|kompis/i.test(t)) return 'fritid';
  return 'inbox';
}
views.brain = () => {
  const field = ui.brainMode === 'cat' ? 'cat' : 'q', cols = BRAIN_COLS[field];
  const board = cols.map(([k, name]) => {
    const cards = D.brain.filter(b => (b[field] || 'inbox') === k).map(b => `
      <div class="note"><div>${esc(b.text)}</div><div class="tools">
        <select data-change="brain-move" data-id="${b.id}" title="Flytta">${opts(cols, b[field] || 'inbox')}</select>
        <button class="icon-btn" data-act="brain-todo" data-id="${b.id}" title="Gör om till att-göra">✅</button>
        <button class="icon-btn" data-act="brain-cal" data-id="${b.id}" title="Lägg i kalendern">📅</button>
        ${b.cat === 'inkop' ? `<button class="icon-btn" data-act="brain-shop" data-id="${b.id}" title="Till inköpslistan">🛒</button>` : ''}
        <button class="icon-btn" data-act="brain-del" data-id="${b.id}" title="Ta bort">🗑</button></div></div>`).join('');
    return `<div class="col" data-col="${k}"><h4>${name} <span class="muted small">(${D.brain.filter(b => (b[field] || 'inbox') === k).length})</span></h4>${cards}</div>`;
  }).join('');
  return `<h2>🧠 Tankar – få ordning i huvudet</h2>
  <div class="card"><p class="muted">1) Skriv av allt som snurrar, en tanke per rad. 2) Appen gissar en kategori. 3) Flytta korten till rätt ställe och gör om dem till att-göra eller kalenderhändelser.</p>
    <form data-form="brain"><textarea name="text" placeholder="Allt får plats här – oordning är okej!"></textarea><button class="btn primary">Släpp tankarna 💭</button></form></div>
  <div class="cal-head" style="margin-top:1rem"><h3 style="margin:0">Mitt tankebräde</h3>
    <select data-change="brain-mode">${opts([['cat', 'Sortera efter område'], ['q', 'Sortera efter prioritet (matris)']], ui.brainMode)}</select></div>
  <div class="board">${board}</div>`;
};

/* Kalender */
views.cal = () => {
  const { y, m } = cal, offset = dowIdx(new Date(y, m, 1)), days = new Date(y, m + 1, 0).getDate(), today = iso(new Date());
  let cells = DAYS.map(d => `<div class="cal-dow">${d}</div>`).join('') + '<div class="cal-cell empty"></div>'.repeat(offset);
  for (let d = 1; d <= days; d++) {
    const ds = iso(new Date(y, m, d)), items = dayItems(ds);
    cells += `<div class="cal-cell${ds === today ? ' today' : ''}${ds === cal.sel ? ' sel' : ''}" data-act="cal-sel" data-date="${ds}">
      <span class="num">${d}</span>${items.slice(0, 3).map(chip).join('')}${items.length > 3 ? `<div class="more">+${items.length - 3} till</div>` : ''}</div>`;
  }
  const filters = Object.entries(TYPES).map(([k, n]) => `<label style="border-color:var(--${k === 'todo' ? 'todo' : k})"><input type="checkbox" data-change="cal-filter" data-k="${k}"${cal.filter[k] ? ' checked' : ''}> ${n}</label>`).join('');
  const items = dayItems(cal.sel, true);
  const dayList = items.map(it => `<div class="day-item"><span class="dot" style="background:var(--${it.kind})"></span><span class="grow">${it.time ? `<b>${esc(it.time)}${it.ev && it.ev.end ? '–' + esc(it.ev.end) : ''}</b> ` : ''}${esc(it.title)}${it.ev && it.ev.repeat === 'weekly' ? ' <span class="tag">varje vecka</span>' : ''}${it.ev && it.ev.note ? `<br><span class="muted small">${esc(it.ev.note)}</span>` : ''}</span>
    ${it.ev ? `<button class="icon-btn" data-act="event-del" data-id="${it.id}" title="${it.ev.repeat === 'weekly' ? 'Tar bort hela serien' : 'Ta bort'}">🗑</button>` : '<span class="tag">att göra</span>'}</div>`).join('') || '<p class="muted">Inget inplanerat den här dagen ✨</p>';
  const pf = calPrefill || {}; calPrefill = null;
  return `<h2>📅 Kalender</h2>
  <div class="filters">${filters}</div>
  <div class="card"><div class="cal-head"><button class="btn small" data-act="cal-prev">◀</button><h3 style="margin:0">${MONTHS[m]} ${y}</h3>
    <span><button class="btn small" data-act="cal-today">Idag</button> <button class="btn small" data-act="cal-next">▶</button></span></div>
    <div class="cal-grid">${cells}</div></div>
  <div class="grid" style="margin-top:1rem">
    <div class="card"><h3>${DAYS[dowIdx(parse(cal.sel))]} ${parse(cal.sel).getDate()} ${MONTHS[parse(cal.sel).getMonth()].toLowerCase()}</h3>${dayList}</div>
    <div class="card"><h3>➕ Ny händelse</h3>
      <form data-form="event">
        <label>Titel<input name="title" required value="${esc(pf.title || '')}" placeholder="t.ex. Statistik föreläsning"></label>
        <div class="row"><label>Datum<input type="date" name="date" required value="${cal.sel}"></label>
          <label>Typ<select name="type">${opts(Object.entries(TYPES).slice(0, 3), 'school')}</select></label></div>
        <div class="row"><label>Start<input type="time" name="start"></label><label>Slut<input type="time" name="end"></label>
          <label>Upprepa<select name="repeat">${opts([['none', 'Aldrig'], ['weekly', 'Varje vecka']], 'none')}</select></label></div>
        <label>Anteckning (sal, material…)<input name="note"></label>
        <button class="btn primary wide">Spara i kalendern</button>
      </form><p class="muted small">Tips: Lägg in ditt skolschema som "Varje vecka" – då slipper du skriva in det om och om igen.</p></div>
  </div>`;
};

/* Att göra */
const TODO_CATS = ['Plugg', 'Hem', 'Fritid', 'Övrigt'], PRIO = [['1', '🔴 Hög'], ['2', '🟡 Medel'], ['3', '🟢 Låg']];
views.todo = () => {
  const today = iso(new Date()), f = ui.todoFilter;
  let list = D.todos.filter(t => f === 'all' || (f === 'open' && !t.done) || (f === 'done' && t.done) || (f === 'today' && !t.done && t.due && t.due <= today));
  list.sort((a, b) => (a.done - b.done) || String(a.prio).localeCompare(String(b.prio)) || (a.due || '9').localeCompare(b.due || '9'));
  const done = D.todos.filter(t => t.done).length, pct = D.todos.length ? Math.round(done / D.todos.length * 100) : 0;
  const rows = list.map(t => `<div class="item${t.done ? ' done' : ''}"><input type="checkbox" data-act="todo-toggle" data-id="${t.id}"${t.done ? ' checked' : ''}>
    <span class="t">${esc(t.text)}</span><span class="tag">${esc(t.cat)}</span>${t.due ? `<span class="tag${!t.done && t.due < today ? ' red' : ''}">📅 ${esc(t.due)}</span>` : ''}
    <span title="Prioritet">${{ 1: '🔴', 2: '🟡', 3: '🟢' }[t.prio] || ''}</span><button class="icon-btn" data-act="todo-del" data-id="${t.id}">🗑</button></div>`).join('') || '<p class="muted">Inget här – njut! 🌸</p>';
  return `<h2>✅ Att göra</h2>
  <div class="card"><form data-form="todo"><div class="row"><label style="flex:3 1 220px">Vad ska göras?<input name="text" required></label>
    <label>Område<select name="cat">${opts(TODO_CATS.map(c => [c, c]), 'Plugg')}</select></label>
    <label>Prioritet<select name="prio">${opts(PRIO, '2')}</select></label>
    <label>Senast<input type="date" name="due"></label><button class="btn primary">Lägg till</button></div></form></div>
  <div class="card" style="margin-top:1rem"><div class="cal-head"><div style="flex:1;min-width:180px"><b>${done} av ${D.todos.length} klara (${pct}%)</b><div class="progress"><div style="width:${pct}%"></div></div></div>
    <select data-change="todo-filter">${opts([['open', 'Ej klara'], ['today', 'Förfaller idag/försenade'], ['done', 'Klara'], ['all', 'Alla']], f)}</select>
    <button class="btn small" data-act="todo-clear">Rensa klara</button></div>${rows}</div>`;
};

/* Inköpslistor (mat & hem) */
const LISTS = {
  food: { title: '🛒 Matinköpslista', cats: FOOD_LIST_CATS, quick: QUICK_FOOD },
  home: { title: '🧺 Hemmainköp', cats: HOME_LIST_CATS, quick: QUICK_HOME }
};
function listCard(key) {
  const L = LISTS[key], items = D.lists[key];
  const groups = L.cats.map((c, i) => {
    const its = items.filter(x => (x.cat >= 0 && x.cat < L.cats.length ? x.cat : L.cats.length - 1) === i);
    return its.length ? `<div class="catname">${c}</div>${its.map(x => `<div class="item${x.done ? ' done' : ''}"><input type="checkbox" data-act="list-toggle" data-list="${key}" data-id="${x.id}"${x.done ? ' checked' : ''}>
      <span class="t">${esc(x.name)}${x.qty ? ` <span class="muted">– ${esc(x.qty)}</span>` : ''}</span><button class="icon-btn" data-act="list-del" data-list="${key}" data-id="${x.id}">🗑</button></div>`).join('')}` : '';
  }).join('');
  const done = items.filter(x => x.done).length;
  return `<div class="card"><h3>${L.title} <span class="muted small">${done}/${items.length}</span></h3>
    <form data-form="listadd"><input type="hidden" name="list" value="${key}"><div class="row">
      <label style="flex:2 1 140px">Vara<input name="name" required></label><label>Antal<input name="qty" placeholder="2 st"></label>
      <label>Avdelning<select name="cat">${opts(L.cats.map((c, i) => [i, c]), L.cats.length - 1)}</select></label><button class="btn primary">+</button></div></form>
    <div class="quick">${L.quick.map(([n, c]) => `<button class="btn" data-act="list-quick" data-list="${key}" data-name="${esc(n)}" data-cat="${c}">+ ${esc(n)}</button>`).join('')}</div>
    ${groups || '<p class="muted">Listan är tom.</p>'}
    <div class="row" style="margin-top:.8rem"><button class="btn small" data-act="list-clear-done" data-list="${key}">Ta bort avprickade</button>
      <button class="btn small danger" data-act="list-clear-all" data-list="${key}">Töm listan</button></div></div>`;
}
views.food = () => {
  const rows = DAYS.map((d, i) => { const m = D.meals[i] || {};
    return `<tr><td>${d}</td><td><input data-change="meal" data-day="${i}" data-slot="lunch" value="${esc(m.lunch || '')}" placeholder="Matlåda"></td>
      <td><input data-change="meal" data-day="${i}" data-slot="dinner" value="${esc(m.dinner || '')}" placeholder="Middag"></td></tr>`; }).join('');
  return `<h2>🛒 Mat & veckohandling</h2>
  <div class="grid"><div class="card"><h3>🍽️ Veckomeny</h3><p class="muted small">Planera veckan, handla en gång och laga matlådor på söndagen. Hämta idéer under <a href="#" data-act="goto" data-tab="rec">Recept</a>.</p>
    <table class="meal-table"><tr><th></th><th>Lunch / matlåda</th><th>Middag</th></tr>${rows}</table>
    <button class="btn small danger" data-act="meals-clear">Rensa veckan</button></div>${listCard('food')}</div>`;
};
views.home = () => `<h2>🧺 Hemmet</h2><div class="grid">${listCard('home')}
  <div class="card tip"><h3>🏡 Tips</h3><p>Lägg in "Städa badrum" och "Tvätta" som återkommande händelser (varje vecka) i kalendern, så blir hemmet en vana och inte en stressfaktor.</p></div></div>`;

/* Recept */
const allRecipes = () => [...RECIPES, ...D.customRecipes, ...Object.values(D.savedOnline)];
const findRecipe = id => allRecipes().find(r => r.id === id) || online.list.find(r => r.id === id);

/* --- Nya recept från nätet (TheMealDB, gratis och öppet API) --- */
const API = 'https://www.themealdb.com/api/json/v1/1/';
const online = { list: [], seen: {}, loading: false, status: '', token: 0, timer: null };
const apiGet = async (path, retry = true) => {
  try { const r = await fetch(API + path); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  catch (e) { if (!retry) throw e; await new Promise(res => setTimeout(res, 500)); return apiGet(path, false); }
};
const mealList = j => (j && Array.isArray(j.meals) ? j.meals : []);
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function shopCat(n) {
  n = n.toLowerCase();
  if (/frozen/.test(n)) return 4;
  if (/chicken|beef|lamb|fish|salmon|cod|tuna|mince|turkey|haddock|mackerel|trout|duck|steak/.test(n)) return 2;
  if (/milk|cheese|cream|butter|yogh?urt|egg|paneer|feta|halloumi|mozzarella|parmesan|cheddar/.test(n)) return 1;
  if (/bread|bun|tortilla|pita|naan|bagel|wrap/.test(n)) return 5;
  if (/onion|garlic|tomato|potato|carrot|pepper|lemon|lime|spinach|mushroom|ginger|celery|cucumber|lettuce|parsley|coriander|cilantro|basil|apple|banana|broccoli|cabbage|courgette|zucchini|aubergine|leek|herb|mint|chilli|chili|avocado|pumpkin|kale|beetroot/.test(n)) return 0;
  if (/rice|pasta|flour|sugar|oil|stock|sauce|bean|lentil|chickpea|spice|salt|vinegar|noodle|oat|cumin|paprika|cinnamon|turmeric|honey|tin|can|spaghetti|couscous|coconut/.test(n)) return 3;
  return 6;
}
function mealAllowed(m) {
  if (m.strCategory === 'Pork' || FORBIDDEN_EN.test(m.strMeal || '')) return false;
  for (let i = 1; i <= 20; i++) if (FORBIDDEN_EN.test(m['strIngredient' + i] || '')) return false;
  return true;
}
function mealToRecipe(m) {
  const ing = [];
  for (let i = 1; i <= 20; i++) { const n = (m['strIngredient' + i] || '').trim(); if (n) ing.push([n, (m['strMeasure' + i] || '').trim(), shopCat(n)]); }
  let steps = (m.strInstructions || '').split(/\r?\n+/).map(s => s.trim()).filter(s => s.length > 2 && !/^(step\s*)?\d+[.:]?$/i.test(s));
  if (!steps.length) steps = ['Se originalreceptet för instruktioner.'];
  let src = { name: 'TheMealDB', url: 'https://www.themealdb.com/meal/' + m.idMeal };
  if (/^https?:\/\//i.test(m.strSource || '')) { try { src = { name: new URL(m.strSource).hostname.replace(/^www\./, ''), url: m.strSource }; } catch { /* behåll standardkälla */ } }
  return { id: 'web' + m.idMeal, online: true, title: m.strMeal, emoji: '🌐', img: /^https?:\/\//.test(m.strMealThumb || '') ? m.strMealThumb : '', time: '', cost: 0,
    tags: [API_CAT_SV[m.strCategory] || m.strCategory || 'Övrigt', 'Live från nätet'], ing, steps, src };
}

// Vilket slags nätsökning passar nuvarande filter? 'query' = kategori/sökord, 'random' = slumpade recept, null = inget
function onlineMode() {
  const q = ui.recQ.trim();
  if (q || TAG_TO_API[ui.recTag]) return 'query';
  if (!ui.recTag || ui.recTag === 'Från nätet') return 'random';
  return null;
}
async function candidateIds(q) {
  const cat = TAG_TO_API[ui.recTag], jobs = [];
  const run = async path => mealList(await apiGet(path)).map(m => m.idMeal);
  const catIds = cat ? await run('filter.php?c=' + cat) : null;
  let qIds = null;
  if (q) {
    const words = q.toLowerCase().split(/\s+/).map(w => SV_EN[w] || w), en = words.join(' ');
    if (SV_CAT[q.toLowerCase()]) jobs.push(run('filter.php?c=' + SV_CAT[q.toLowerCase()]));
    jobs.push(run('search.php?s=' + encodeURIComponent(en)));
    jobs.push(run('filter.php?i=' + encodeURIComponent(words[0].replace(/ /g, '_'))));
    const got = await Promise.allSettled(jobs);
    if (got.every(g => g.status === 'rejected')) throw got[0].reason;
    qIds = [...new Set(got.filter(g => g.status === 'fulfilled').flatMap(g => g.value))];
  }
  if (catIds && qIds) { const both = qIds.filter(id => catIds.includes(id)); return both.length ? both : catIds; }
  return catIds || qIds || [];
}
async function loadOnline() {
  const mode = onlineMode(), my = ++online.token;
  if (!mode) { online.list = []; online.status = ''; online.loading = false; renderKeep(); return; }
  online.loading = true; online.status = 'Hämtar nya recept från nätet…'; renderKeep();
  try {
    const key = mode === 'random' ? '*' : `${ui.recTag}|${ui.recQ.trim().toLowerCase()}`;
    const seen = online.seen[key] ||= new Set();
    let metas;   // [{id, meal?}]
    if (mode === 'random') {
      const res = await Promise.all(Array.from({ length: 12 }, () => apiGet('random.php').then(j => mealList(j)[0]).catch(() => null)));
      if (res.every(m => !m)) throw new Error('offline');
      metas = [...new Map(res.filter(m => m && m.strCategory !== 'Dessert').map(m => [m.idMeal, m])).values()];
    } else {
      metas = (await candidateIds(ui.recQ.trim())).map(id => ({ idMeal: id }));
    }
    if (my !== online.token) return;
    let fresh = metas.filter(m => !seen.has(m.idMeal));
    let restarted = false;
    if (!fresh.length && metas.length) { seen.clear(); fresh = metas; restarted = true; }
    const pick = shuffle(fresh).slice(0, 12);
    const full = await Promise.all(pick.map(m => m.strMeal ? m : apiGet('lookup.php?i=' + m.idMeal).then(j => mealList(j)[0]).catch(() => null)));
    if (my !== online.token) return;
    if (metas.length && full.every(m => !m)) throw new Error('offline');
    const shown = [];
    for (let i = 0; i < pick.length && shown.length < 6; i++) {   // bara sådant som visats eller sorterats bort räknas som sett
      seen.add(pick[i].idMeal);
      if (full[i] && mealAllowed(full[i])) shown.push(full[i]);
    }
    online.list = shown.map(mealToRecipe);
    online.status = online.list.length ? (restarted ? 'Du har sett alla recept här – visar dem igen från början.' : '') : 'Hittade inga (fläsk- och skaldjursfria) recept för det här. Prova ett annat sökord eller en annan typ.';
  } catch {
    if (my !== online.token) return;
    online.status = 'Kunde inte hämta recept från nätet just nu (är du online?). Dina sparade recept visas som vanligt.';
  }
  online.loading = false; renderKeep();
}
function renderKeep() {   // rendera om utan att tappa markören i sökrutan
  if (tab !== 'rec') return;
  const a = document.activeElement, keep = a && a.id === 'rec-q', pos = keep ? a.selectionStart : 0;
  render();
  if (keep) { const q = $('#rec-q'); q.focus(); q.setSelectionRange(pos, pos); }
}
function scheduleOnline(delay = 600) {
  clearTimeout(online.timer); online.token++;
  if (ui.recFav || !onlineMode() || (onlineMode() === 'random')) { online.list = []; online.status = ''; online.loading = false; return; }
  online.timer = setTimeout(loadOnline, delay);
}

// Receptförslagen byts ut den första måndagen varje månad. "Nya recept"-knappen visar nästa omgång.
const REC_PAGE = 10;
function firstMonday(y, m) { const d = new Date(y, m, 1); return addDays(d, (8 - d.getDay()) % 7); }
function recipeCycle(now = new Date()) {
  let fm = firstMonday(now.getFullYear(), now.getMonth());
  if (iso(now) < iso(fm)) fm = firstMonday(now.getFullYear(), now.getMonth() - 1);
  return { base: iso(fm), next: iso(firstMonday(fm.getFullYear(), fm.getMonth() + 1)) };
}
function seededOrder(arr, seed) {
  let h = 2166136261;
  for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function recipePage() {
  const { base, next } = recipeCycle();
  if (D.recipeView.base !== base) { D.recipeView = { base, n: 0 }; save(); }
  const order = seededOrder(RECIPES, base);
  return { next, list: Array.from({ length: Math.min(REC_PAGE, order.length) }, (_, i) => order[(D.recipeView.n * REC_PAGE + i) % order.length]) };
}

views.rec = () => {
  const tags = [...new Set([...allRecipes().flatMap(r => r.tags || []), 'Pasta', 'Lamm'])];
  const q = ui.recQ.toLowerCase().trim(), filtering = q || ui.recTag || ui.recFav;
  const page = recipePage();
  // Sök/filter gäller alla recept; annars visas månadens urval + egna recept
  const list = filtering
    ? allRecipes().filter(r => (!ui.recTag || (r.tags || []).includes(ui.recTag)) && (!ui.recFav || D.favRecipes.includes(r.id))
      && (!q || (r.title + ' ' + r.ing.map(i => i[0]).join(' ')).toLowerCase().includes(q)))
    : [...page.list, ...D.customRecipes];
  const slots = DAYS.flatMap((d, i) => [[`${i}:lunch`, `${d} – lunch`], [`${i}:dinner`, `${d} – middag`]]);
  const cardOf = r => {
    const bad = r.ing.some(i => FORBIDDEN.test(i[0]) || (r.online && FORBIDDEN_EN.test(i[0]))), fav = D.favRecipes.includes(r.id);
    return `<div class="card recipe">${r.img ? `<img class="thumb" src="${esc(r.img)}/preview" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<h3><span>${r.emoji || '🍽️'} ${esc(r.title)}</span><span><button class="icon-btn" style="opacity:1" data-act="rec-fav" data-id="${r.id}" title="${fav ? 'Ta bort från favoriter' : 'Spara som favorit'}">${fav ? '⭐' : '☆'}</button>${r.custom ? `<button class="icon-btn" data-act="rec-del" data-id="${r.id}">🗑</button>` : ''}</span></h3>
    <div>${(r.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <p class="muted small">${r.time ? '⏱ ' + esc(r.time) + ' · ' : ''}${r.cost ? `ca ${r.cost} kr/portion` : ''}</p>
    ${r.online ? `<p class="muted small">🌐 Hämtat från nätet (på engelska) · <a href="${esc(r.src.url)}" target="_blank" rel="noopener noreferrer">${esc(r.src.name)}</a></p>`
      : r.src ? `<p class="muted small">Receptidé från <a href="${esc(r.src.url)}" target="_blank" rel="noopener noreferrer">${esc(r.src.name)}</a> – omskriven</p>` : ''}
    ${bad ? '<div class="warn">⚠️ Innehåller något som kan vara fläsk/skaldjur – kolla ingredienserna!</div>' : ''}
    <details><summary>Ingredienser & gör så här</summary><ul>${r.ing.map(i => `<li>${esc(i[0])}${i[1] ? ` – ${esc(i[1])}` : ''}</li>`).join('')}</ul>
      <ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>
    <div class="actions"><button class="btn small primary" data-act="rec-shop" data-id="${r.id}">🛒 Till inköpslistan</button>
      <select data-change="rec-plan" data-id="${r.id}"><option value="">📅 Lägg i veckomenyn…</option>${opts(slots, '')}</select></div></div>`;
  };
  const onlineShown = ui.recFav ? [] : online.list.filter(r => !list.some(x => x.id === r.id));
  const cards = list.map(cardOf).join('') || (onlineShown.length || online.loading ? '' : '<p class="muted">Inga sparade recept matchar.</p>');
  const onlineHtml = (onlineShown.length || online.loading || online.status)
    ? `<h3 style="margin-top:1.2rem">🌐 Nya förslag från nätet</h3>${online.status ? `<p class="muted">${esc(online.status)}</p>` : ''}<div class="recipes">${onlineShown.map(cardOf).join('')}</div>` : '';
  return `<h2>🍲 Billiga matlådsrecept</h2>
  <p class="muted">Alla färdiga recept är utan fläsk och skaldjur. Kolla alltid buljong, korv och färdigmat så att det inte smugit sig in fläsk.</p>
  <div class="row" style="margin-bottom:.6rem"><input id="rec-q" placeholder="Sök på receptnamn eller ingrediens…" value="${esc(ui.recQ)}">
    <select data-change="rec-tag">${opts([['', 'Alla typer']].concat(tags.map(t => [t, t])), ui.recTag)}</select>
    <button class="btn${ui.recFav ? ' primary' : ''}" data-act="rec-favfilter">⭐ Favoriter (${D.favRecipes.length})</button>
    <button class="btn" data-act="rec-refresh"${online.loading ? ' disabled' : ''}>🔄 Nya recept</button></div>
  <p class="muted small" style="margin-bottom:1rem">${filtering ? `${list.length} träffar bland alla ${allRecipes().length} recept.` : `Visar ${page.list.length} av ${RECIPES.length} recept. Nya förslag varje första måndag i månaden (nästa: ${page.next}) – eller tryck 🔄. Välj en typ (t.ex. Fisk, Frukost, Kyckling) eller sök på något – då hämtar knappen nya recept från nätet inom just det.`}</p>
  <div class="recipes">${cards}</div>${onlineHtml}
  <details class="card" style="margin-top:1rem"><summary><b>➕ Lägg till eget recept</b></summary>
    <form data-form="recipe"><label>Namn<input name="title" required></label>
      <label>Ingredienser (en per rad)<textarea name="ing" required></textarea></label>
      <label>Gör så här (ett steg per rad)<textarea name="steps"></textarea></label>
      <div class="row"><label>Tid<input name="time" placeholder="30 min"></label><label>Kostnad kr/portion<input name="cost" type="number" min="0"></label></div>
      <button class="btn primary">Spara recept</button></form></details>`;
};

/* Studiezon */
views.study = () => {
  const s = D.settings.pomo, fs = focusStats(), ex = nextExam();
  const cards = TIPS.map(t => `<div class="tip"><b>${t[0]} ${esc(t[1])}</b> <span class="tag">${esc(t[3])}</span><br>${esc(t[2])}</div>`).join('');
  return `<h2>📚 Studiezon</h2>
  <div class="grid"><div class="card center"><h3>⏱️ Pomodoro</h3>
    <div class="mode-btns">${['focus', 'short', 'long'].map(m => `<button class="btn${pomo.mode === m ? ' active' : ''}" data-act="pomo-mode" data-mode="${m}">${POMO_LABEL[m]}</button>`).join('')}</div>
    <div class="ring" id="pomo-ring" style="--p:${360 * (1 - pomo.left / pomoLen(pomo.mode))}deg"><div class="ring-in"><div id="pomo-time">${fmtTime(pomo.left)}</div><div class="muted">${POMO_LABEL[pomo.mode]}</div></div></div>
    <input id="pomo-task" placeholder="Jag fokuserar på… (t.ex. kapitel 3)" value="${esc(pomo.task)}" style="width:100%">
    <p><button class="btn primary" data-act="pomo-toggle">${pomo.running ? '⏸ Pausa' : '▶ Starta'}</button> <button class="btn" data-act="pomo-reset">↺ Nollställ</button></p>
    <div class="dots">${[0, 1, 2, 3].map(i => `<span class="${i < pomo.count % 4 ? 'on' : ''}"></span>`).join('')}</div>
    <p class="muted small">${pomo.count} avklarade rundor i den här sessionen</p>
    <details><summary>Ändra tider</summary><form data-form="pomoset" class="row"><label>Fokus (min)<input type="number" name="focus" min="1" max="120" value="${s.focus}"></label>
      <label>Kort paus<input type="number" name="short" min="1" max="60" value="${s.short}"></label><label>Lång paus<input type="number" name="long" min="1" max="60" value="${s.long}"></label><button class="btn">Spara</button></form></details></div>
  <div class="stack"><div class="card center"><h3>💌 Peppning</h3><div class="pep">${esc(ui.pep || 'Behöver du en puff?')}</div><button class="btn primary" data-act="pep">Ge mig peppning ✨</button></div>
    <div class="card"><h3>📈 Min fokus</h3><p>Idag: <b>${fs.today} min</b><br>Senaste 7 dagarna: <b>${fs.week} min</b><br>Streak: <b>${fs.streak} dagar 🔥</b></p>
      ${ex ? `<p>📝 <b>${ex.days}</b> dagar kvar till <b>${esc(ex.ev.title)}</b>. Planera baklänges!</p>` : '<p class="muted">Lägg in dina tentor i kalendern för att få en nedräkning.</p>'}</div></div></div>
  <h3 style="margin-top:1.2rem">💡 Knep som funkar</h3><div class="grid">${cards}</div>`;
};

/* Inställningar */
views.set = () => `<h2>⚙️ Inställningar</h2><div class="grid">
  <div class="card"><h3>🔤 Typsnitt</h3><p class="muted small">Välj hur texten ser ut i hela appen. Typsnittet hämtas från nätet första gången du väljer det.</p>
    <select data-change="font">${FONT_GROUPS.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map(([f]) => `<option value="${esc(f)}"${f === D.settings.font ? ' selected' : ''} style="font-family:'${esc(f)}'">${esc(f)}${f === 'Quicksand' ? ' (standard)' : ''}</option>`).join('')}</optgroup>`).join('')}</select>
    <p class="font-preview">Så här ser texten ut 💖<br>Åäö – tentaplugg &amp; fika 0123456789</p></div>
  <div class="card"><h3>🎨 Tema</h3><p class="muted small">Automatiskt tema byter utseende efter årstid, påsk, Halloween och jul.</p>
    <select data-change="theme">${opts([['auto', `Automatiskt (nu: ${THEMES[autoTheme()].name})`]].concat(Object.entries(THEMES).map(([k, v]) => [k, v.name])), D.settings.theme)}</select></div>
  <div class="card"><h3>💾 Data i filer</h3><p class="muted small">Din planering sparas i den här webbläsaren under användarnamnet <b>${esc(user)}</b>. Exportera en fil för backup eller för att flytta till en annan enhet.</p>
    <button class="btn primary" data-act="export">Exportera min data</button>
    <p><label>Importera fil (ersätter nuvarande data)<input type="file" accept=".json,application/json" data-change="import"></label></p></div>
  <div class="card"><h3>🔑 Konto</h3><button class="btn" data-act="logout">Logga ut</button>
    <button class="btn danger" data-act="delete-account">Radera mitt konto</button></div></div>`;

/* ---------- Rendering ---------- */
function render() {
  if (!D) return;
  applyTheme(themeKey());
  $('#nav').innerHTML = TABS.map(([k, n]) => `<button data-act="goto" data-tab="${k}" class="${k === tab ? 'active' : ''}">${n}</button>`).join('');
  $('#view').innerHTML = views[tab]();
  pomoDom();
}
function goto(t) { tab = t; render(); window.scrollTo({ top: 0 }); }

function enterApp(name) {
  user = name; D = loadData(name);
  $('#auth').classList.add('hidden'); $('#app').classList.remove('hidden');
  $('#whoami').textContent = '👤 ' + name;
  online.list = []; online.seen = {}; online.status = ''; online.loading = false; online.token++;
  applyFont(D.settings.font);
  tab = 'dash'; pomo.mode = 'focus'; pomo.left = pomoLen('focus'); pomo.count = 0; pomo.task = '';
  render();
}
function showAuth() {
  $('#app').classList.add('hidden'); $('#auth').classList.remove('hidden');
  decorTheme = null; applyTheme(autoTheme()); $('#auth-pass').value = '';
}

/* ---------- Händelsehantering ---------- */
const addTodo = (text, cat, prio, due) => D.todos.push({ id: uid(), text, cat: cat || 'Övrigt', prio: prio || '2', due: due || '', done: false });
const addListItem = (key, name, qty, cat) => {
  if (D.lists[key].some(x => !x.done && x.name.toLowerCase() === name.toLowerCase())) return false;
  D.lists[key].push({ id: uid(), name, qty: qty || '', cat: Number(cat), done: false }); return true;
};
const byId = (arr, id) => arr.find(x => x.id === id);

const actions = {
  goto: el => goto(el.dataset.tab),
  logout, export: exportData,
  'delete-account': () => {
    if (!confirm('Radera kontot och all data för ' + user + '? Det går inte att ångra.')) return;
    const u = getUsers(); delete u[user]; setUsers(u); localStorage.removeItem(LS_DATA + user); logout();
  },
  'cal-prev': () => { cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } render(); },
  'cal-next': () => { cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } render(); },
  'cal-today': () => { const n = new Date(); cal.y = n.getFullYear(); cal.m = n.getMonth(); cal.sel = iso(n); render(); },
  'cal-sel': el => { cal.sel = el.dataset.date; render(); },
  'event-del': el => {
    const e = byId(D.events, el.dataset.id);
    if (e && (e.repeat !== 'weekly' || confirm('Det här är en återkommande händelse. Ta bort hela serien?'))) { D.events = D.events.filter(x => x.id !== e.id); save(); render(); }
  },
  'todo-toggle': el => { const t = byId(D.todos, el.dataset.id); t.done = el.checked; save(); render(); },
  'todo-del': el => { D.todos = D.todos.filter(t => t.id !== el.dataset.id); save(); render(); },
  'todo-clear': () => { D.todos = D.todos.filter(t => !t.done); save(); render(); },
  'list-toggle': el => { byId(D.lists[el.dataset.list], el.dataset.id).done = el.checked; save(); render(); },
  'list-del': el => { D.lists[el.dataset.list] = D.lists[el.dataset.list].filter(x => x.id !== el.dataset.id); save(); render(); },
  'list-quick': el => { addListItem(el.dataset.list, el.dataset.name, '', el.dataset.cat); save(); render(); },
  'list-clear-done': el => { D.lists[el.dataset.list] = D.lists[el.dataset.list].filter(x => !x.done); save(); render(); },
  'list-clear-all': el => { if (confirm('Tömma hela listan?')) { D.lists[el.dataset.list] = []; save(); render(); } },
  'meals-clear': () => { if (confirm('Rensa hela veckomenyn?')) { D.meals = {}; save(); render(); } },
  'brain-del': el => { D.brain = D.brain.filter(b => b.id !== el.dataset.id); save(); render(); },
  'brain-todo': el => {
    const b = byId(D.brain, el.dataset.id), cat = { plugg: 'Plugg', hem: 'Hem', fritid: 'Fritid' }[b.cat] || 'Övrigt';
    addTodo(b.text, cat, b.q === 'nu' ? '1' : b.q === 'slapp' ? '3' : '2');
    D.brain = D.brain.filter(x => x.id !== b.id); save(); toast('Flyttad till Att göra ✅'); render();
  },
  'brain-shop': el => {
    const b = byId(D.brain, el.dataset.id); addListItem('food', b.text, '', 6);
    D.brain = D.brain.filter(x => x.id !== b.id); save(); toast('Lagd på inköpslistan 🛒'); render();
  },
  'brain-cal': el => {
    const b = byId(D.brain, el.dataset.id); calPrefill = { title: b.text };
    D.brain = D.brain.filter(x => x.id !== b.id); save(); goto('cal'); toast('Välj datum och spara händelsen 📅');
  },
  'rec-shop': el => {
    const r = findRecipe(el.dataset.id); let n = 0;
    r.ing.forEach(i => { if (addListItem('food', i[0], i[1], i[2] ?? 6)) n++; });
    save(); toast(`${n} ingredienser tillagda på inköpslistan 🛒`);
  },
  'rec-del': el => { if (confirm('Ta bort receptet?')) { D.customRecipes = D.customRecipes.filter(r => r.id !== el.dataset.id); D.favRecipes = D.favRecipes.filter(id => id !== el.dataset.id); save(); render(); } },
  'rec-fav': el => {
    const id = el.dataset.id, i = D.favRecipes.indexOf(id), r = findRecipe(id);
    if (i >= 0) { D.favRecipes.splice(i, 1); delete D.savedOnline[id]; }
    else { D.favRecipes.push(id); if (r && r.online) D.savedOnline[id] = r; }
    save(); render(); toast(i >= 0 ? 'Borttaget från favoriter' : 'Sparat bland favoriterna ⭐');
  },
  'rec-favfilter': () => { ui.recFav = !ui.recFav; scheduleOnline(300); render(); },
  'rec-refresh': () => {
    ui.recFav = false; clearTimeout(online.timer);
    if (!ui.recQ.trim() && !ui.recTag) { D.recipeView.n++; save(); }   // utan filter: nästa omgång av de inbyggda också
    if (onlineMode()) loadOnline();
    else { render(); toast('Den här typen finns bara bland de inbyggda. Välj t.ex. Fisk, Kyckling eller Frukost för nya recept från nätet.'); }
  },
  'pomo-toggle': pomoToggle,
  'pomo-reset': () => { pomoSetMode(pomo.mode); render(); },
  'pomo-mode': el => { pomoSetMode(el.dataset.mode); render(); },
  pep: () => { ui.pep = PEP[Math.floor(Math.random() * PEP.length)]; render(); }
};

const changes = {
  meal: el => { const d = el.dataset.day; D.meals[d] = { ...(D.meals[d] || {}), [el.dataset.slot]: el.value.trim() }; save(); },
  theme: el => { D.settings.theme = el.value; save(); render(); },
  font: el => { D.settings.font = el.value; applyFont(el.value); save(); render(); },

  'cal-filter': el => { cal.filter[el.dataset.k] = el.checked; render(); },
  'todo-filter': el => { ui.todoFilter = el.value; render(); },
  'brain-mode': el => { ui.brainMode = el.value; render(); },
  'brain-move': el => { byId(D.brain, el.dataset.id)[ui.brainMode === 'cat' ? 'cat' : 'q'] = el.value; save(); render(); },
  'rec-tag': el => { ui.recTag = el.value; scheduleOnline(300); render(); },
  'rec-plan': el => {
    if (!el.value) return;
    const [day, slot] = el.value.split(':'), r = findRecipe(el.dataset.id);
    D.meals[day] = { ...(D.meals[day] || {}), [slot]: r.title }; save(); toast(`${r.title} lades i veckomenyn 📅`); render();
  },
  import: async el => {
    try {
      const j = await readFile(el.files[0]);
      if (!confirm('Ersätta din nuvarande data med innehållet i filen?')) return;
      D = { ...defaults(), ...j.data }; save(); toast('Importen lyckades 💖'); render();
    } catch (e) { toast(e.message); }
  }
};

const forms = {
  brain: (d, f) => {
    const lines = d.text.split('\n').map(s => s.trim()).filter(Boolean);
    lines.forEach(t => D.brain.unshift({ id: uid(), text: t, cat: guessCat(t), q: 'inbox' }));
    save(); if (lines.length) toast(`${lines.length} tankar sorterade 💭`);
    if (tab === 'dash') goto('brain'); else render();
  },
  event: d => {
    D.events.push({ id: uid(), title: d.title.trim(), date: d.date, type: d.type, start: d.start, end: d.end, repeat: d.repeat, note: d.note.trim() });
    cal.sel = d.date; const dt = parse(d.date); cal.y = dt.getFullYear(); cal.m = dt.getMonth(); save(); render();
  },
  todo: d => { addTodo(d.text.trim(), d.cat, d.prio, d.due); save(); render(); },
  listadd: d => { addListItem(d.list, d.name.trim(), d.qty.trim(), d.cat); save(); render(); },
  recipe: d => {
    const ing = d.ing.split('\n').map(s => s.trim()).filter(Boolean).map(s => [s, '', 6]);
    D.customRecipes.push({ id: uid(), custom: true, title: d.title.trim(), emoji: '🍽️', time: d.time, cost: Number(d.cost) || 0, tags: ['Eget'], ing, steps: d.steps.split('\n').map(s => s.trim()).filter(Boolean) });
    save(); render(); toast('Receptet är sparat 🍲');
  },
  pomoset: d => {
    ['focus', 'short', 'long'].forEach(k => { D.settings.pomo[k] = Math.min(120, Math.max(1, Number(d[k]) || D.settings.pomo[k])); });
    save(); pomoSetMode(pomo.mode); render(); toast('Tiderna är sparade ⏱');
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !D && !['logout'].includes(el.dataset.act)) return;
  if (el.tagName === 'A') e.preventDefault();
  if (el.type === 'checkbox') { actions[el.dataset.act]?.(el); return; }
  actions[el.dataset.act]?.(el);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.act && el.type === 'checkbox') return; // hanteras i click
  if (el.dataset.change) changes[el.dataset.change]?.(el);
});
document.addEventListener('input', e => {
  if (e.target.id === 'pomo-task') pomo.task = e.target.value;
  if (e.target.id === 'rec-q') {
    ui.recQ = e.target.value; scheduleOnline(); renderKeep();
  }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (!f.dataset.form) return;
  e.preventDefault();
  forms[f.dataset.form](Object.fromEntries(new FormData(f)), f);
});

/* ---------- Inloggningsskärm ---------- */
let authMode = 'login';
function setAuthMode(m) {
  authMode = m;
  $('#tab-login').classList.toggle('active', m === 'login'); $('#tab-register').classList.toggle('active', m === 'register');
  $('#auth-submit').textContent = m === 'login' ? 'Logga in' : 'Skapa konto';
  $('#auth-pass').autocomplete = m === 'login' ? 'current-password' : 'new-password';
  $('#auth-msg').textContent = '';
}
$('#tab-login').onclick = () => setAuthMode('login');
$('#tab-register').onclick = () => setAuthMode('register');
$('#auth-form').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#auth-user').value.trim().toLowerCase(), pw = $('#auth-pass').value, msg = $('#auth-msg');
  msg.className = 'msg'; msg.textContent = '';
  try {
    if (authMode === 'register') await register(name, pw); else await login(name, pw);
    startSession(name, $('#auth-remember').checked);
  } catch (err) { msg.textContent = err.message; }
});
$('#auth-import').addEventListener('change', async e => {
  const msg = $('#auth-msg');
  try {
    const j = await readFile(e.target.files[0]);
    if (!j.username || !j.salt || !j.hash) throw new Error('Filen saknar kontouppgifter.');
    const users = getUsers();
    if (users[j.username] && !confirm(`Användaren "${j.username}" finns redan här. Ersätta med filens data?`)) return;
    users[j.username] = { salt: j.salt, hash: j.hash }; setUsers(users);
    localStorage.setItem(LS_DATA + j.username, JSON.stringify(j.data));
    setAuthMode('login'); $('#auth-user').value = j.username;
    msg.className = 'msg ok'; msg.textContent = 'Importerat! Logga in med ditt vanliga lösenord.';
  } catch (err) { msg.className = 'msg'; msg.textContent = err.message; }
  e.target.value = '';
});

/* ---------- Start ---------- */
(function init() {
  applyFont(localStorage.getItem('pp_font') || 'Quicksand');
  applyTheme(autoTheme());
  const s = sessionStorage.getItem(LS_SESSION) || localStorage.getItem(LS_SESSION);
  if (s && getUsers()[s]) enterApp(s); else showAuth();
})();
