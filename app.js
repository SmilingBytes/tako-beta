// The screens of the demo. Every screen is a function that returns HTML; morph() changes only what differs, so motion goes on.
'use strict';
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const ICON = { dashboard: 'f0a1d', inbox: 'f1274', tasks: 'f1487', sessions: 'f07b7', watch: 'f06d0', activity: 'f0430', projects: 'f0256', agents: 'f000f', settings: 'f1542', side: 'f10aa', updown: 'f054f', back: 'f0141', forward: 'f0142', down: 'f0140', check: 'f012c', search: 'f0349', plus: 'f0415', close: 'f0156', moon: 'f0594', sun: 'f05a8', clock: 'f0150', branch: 'f062c', commit: 'f0718', merge: 'f062d', person: 'f0004', play: 'f040a', refresh: 'f0450', attach: 'f0741', grid: 'f0570', columns: 'f0bcc', rows: 'f0bcb', main: 'f056d', list: 'f0572', zoom: 'f0293', filter: 'f0232', sort: 'f04ba', sparkles: 'f0674', bug: 'f00e4', wrench: 'f05b7', question: 'f02d7', pencil: 'f03eb', lock: 'f033e', timer: 'f051f', message: 'f0369', flag: 'f023b', tag: 'f04f9', right: 'f0054', hand: 'f0e47', speed: 'f04c5', flask: 'f0093', eye: 'f0208', doc: 'f0219', usage: 'f154e', up: 'f0143', theme: 'f050e', keyboard: 'f097b', book: 'f00ba', flame: 'f0238', bulb: 'f0335', broom: 'f00e2', database: 'f01bc', server: 'f048b', truck: 'f129d', archive: 'f003c', shield: 'f0498', layers: 'f0328', undo: 'f054c', redo: 'f044e', chart: 'f012a', cog: 'f08bb', folder_open: 'f0770', folder_add: 'f0b9d', leaf: 'f032a', scale: 'f05d1', fast: 'f0211', rocket: 'f14de', palette: 'f03d8', money: 'f01c1', model: 'f01a6', intake: 'f0120', delete: 'f01b4', save: 'f0193', monitor: 'f0379', alert: 'f0026', info: 'f02fc', auto: 'f0068', font: 'f06d6', link: 'f0339', pull: 'f04c2', person_add: 'f0014', rules: 'f09ed', puzzle: 'f0431', key: 'f0306', command: 'f140b', edit: 'f03eb', history: 'f02da', collaborate: 'f04e1' };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const md = s => esc(s).replace(/`(.+?)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const ic = (n, c = '') => `<i class="i ${c}" aria-hidden="true">&#x${ICON[n]};</i>`;
const kbd = k => `<kbd>${k}</kbd>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const A = SIM.agent, NAME = id => id === 'you' ? 'You' : id === 'tako' ? 'Tako' : esc(A[id].name);
const size = () => innerWidth < 640 ? 'phone' : innerWidth < 1100 ? 'half' : 'full';
const ago = at => { const m = (Date.now() - at) / 60000; return m < .25 ? 'now' : m < 1 ? '<1m' : m < 60 ? `${m | 0}m` : m < 1440 ? `${m / 60 | 0}h` : `${m / 1440 | 0}d`; };
const agoW = at => { const a = ago(at); return a === 'now' ? 'now' : `${a} ago`; };
const mins = ms => ms < 60000 ? '<1m' : `${ms / 60000 | 0}m`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const DOING = { Reproduce: 'reproducing', Analyze: 'analyzing', Plan: 'planning', Build: 'building', Test: 'testing', Review: 'reviewing', Validate: 'validating', 'Analyze Bug': 'analyzing', 'Regression Test': 'testing', Fix: 'fixing', Investigate: 'looking', 'Write Tests': 'testing', 'Pin Behaviour': 'testing', 'Run Checks': 'testing', 'Second Review': 'reviewing', 'Review Code': 'reviewing', 'Analyze Changes': 'analyzing', 'Write Feedback': 'writing', 'Human Approval': 'asking' };

const UI = { page: 'dashboard', pick: null, task: null, tab: 'progress', ws: 0, stage: null, need: null, panes: [], focus: 0, mode: 'attach', layout: 0, zoom: false, list: false, card: null, find: '', wsf: null,
  af: null, ak: new Set(), ag: 'Time', ao: 'new', aq: '', amenu: false, more: 60, chart: 'time', over: null, leader: '', side: false, note: '', commit: null, kind: 'all', hover: null, tried: new Set(), tour: false, shell: {}, agent: null, sec: 'general', row: 0, map: {}, themes: {}, texts: {}, tests: {}, wf: { id: 'standard', p: 'balanced', i: 0, edge: false, tab: 't' } };
let S = SIM.fresh();

// ---- small pieces
const av = (id, n = 24, o = {}) => id === 'you' ? `<span class="av me" style="--n:${n}px">${ic('person')}</span>` : id === 'tako' ? `<span class="av tk" style="--n:${n}px"><img src="assets/logo.svg" alt=""></span>`
  : `<span class="av ${o.c || ''}" style="--n:${n}px;--k:${A[id].col}"><img src="assets/${A[id].pic}.webp" alt="" width="${n}" height="${n}">${o.cli ? `<img class="cli" src="assets/${A[id].cli}.svg" alt="${CLIS[A[id].cli]}">` : ''}${o.dot ? `<i class="dot ${o.dot}"></i>` : ''}</span>`;
const chip = ws => `<span class="ws w-${ws}">${ws}</span>`;
const typeIcon = t => `<span class="ty" style="--k:${TYPES[t.type].col}">${ic(TYPES[t.type].icon)}</span>`;
const btn = (label, act, o = {}) => `<button class="btn ${o.c || ''}" data-do="${act}" ${o.k ? `aria-keyshortcuts="${o.k}"` : ''}>${o.i ? ic(o.i) : ''}<span>${label}</span>${o.k ? kbd(o.k) : ''}</button>`;
const strip = tr => `<span class="strip" role="img" aria-label="${tr.stages.filter(s => s.state === 'done').length} of ${tr.stages.length} stages done">${tr.stages.map(s => `<i class="${s.state}"></i>`).join('')}</span>`;
const lively = (text, c = '') => `<span class="ell ${c}" data-k="${esc(text)}" data-in="up">${esc(text)}</span>`;

const running = () => S.tasks.filter(t => t.state === 'run' || t.state === 'trying');
const needOf = t => S.needs.find(n => n.task === t);
const liveTracks = id => S.tasks.flatMap(t => t.tracks.filter(tr => tr.cur && tr.cur.agent === id && tr.cur.state !== 'done'));
function stateOf(id) {
  if (S.needs.some(n => n.agent === id)) return ['you', 'Waits for you'];
  const tr = liveTracks(id), ts = new Set(tr.map(x => x.task));
  if (ts.size > 1) return ['busy', `On ${ts.size} tasks`];
  if (ts.size) return ['busy', tr[0].cur.name];
  if (id === 'writer' && S.tasks.some(t => t.state === 'writing')) return ['busy', 'Writes a task'];
  return ['free', 'Free'];
}
const progress = t => { const s = t.tracks.flatMap(tr => tr.stages); return t.state === 'done' ? 100 : s.length ? Math.round(s.filter(x => x.state === 'done').length / (s.length + 1) * 100) : 0; };
const stateWord = t => ({ backlog: ['', 'In the backlog'], queue: ['', t.after && t.after.state !== 'done' ? `Waits for ${t.after.key}` : 'Starts next'], run: needOf(t) ? ['you', 'Asks you'] : ['busy', 'Running'], trying: ['busy', 'Trying the merge on a copy'], merge: ['you', 'Merge waits for you'], merging: ['busy', 'Merging'], done: ['ok', 'Merged'], asks: ['you', 'Asks you'], writing: ['busy', 'Writer writes it'], archived: ['', 'Archived'] }[t.state]);

// ---- the line of stages
function flow(tr, o = {}) {
  const n = tr.stages.length, bi = tr.stages.findIndex(SIM.isBuild), fi = tr.back ? tr.stages.findIndex(s => s.name === tr.back.from) : -1, to = fi < 0 ? n - 1 : fi;
  return `<div class="flow ${tr.back ? 'sent' : ''}" style="--c:${n}">${tr.back ? `<span class="arc" style="left:${(bi + .5) / n * 100}%;width:${(to - bi) / n * 100}%"><em>Sent back</em></span>` : ''}${tr.stages.map((s, i) => {
    const role = s.agent || SIM.first(s.role), wait = s.state === 'wait', sel = o.sel === i;
    const inner = `<span class="ring">${av(role, 44)}${s.state === 'done' ? `<b class="ck">${ic('check')}</b>` : ''}</span><b>${s.name}</b><small>${s.state === 'done' ? `${NAME(role)} · ${mins(s.end - s.start)}` : wait ? 'Waits for you' : s.state === 'run' ? `${NAME(role)} · ${mins(Date.now() - s.start)}` : NAME(role)}</small>`;
    return `<${o.act ? 'button' : 'div'} class="stg ${s.state} ${sel ? 'sel' : ''}" style="--k:${A[role].col}" ${o.act ? `data-do="stage ${i}" aria-pressed="${sel}"` : ''}>${i ? `<i class="ln"></i>` : ''}${inner}</${o.act ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}

// ---- Dashboard
function mapTasks() {
  const at = Object.fromEntries(AGENTS.map((a, i) => [a.id, i]));
  return running().map(t => { const x = t.tracks.filter(tr => tr.cur || tr.session).map(tr => at[(tr.cur || tr.session).agent]); return { t, x: x.reduce((a, b) => a + b, 0) / x.length }; }).sort((a, b) => a.x - b.x || a.t.no - b.t.no).map(o => o.t);
}
function picked() {
  const ts = mapTasks(); return ts.find(t => t.key === UI.pick) || ts.find(needOf) || ts[ts.length - 1];
}
const DAYS = (() => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; return Array.from({ length: 7 }, (_, d) => AGENTS.slice(1, 5).map(a => [a.id, 12 + r() * 46 * (d === 5 ? .5 : 1)])); })();
function taskCard(t, on) {
  const one = t.tracks.length < 2, tr0 = t.tracks[0], next = tr0.stages[tr0.at + 1], n = needOf(t);
  return `<div class="card tc ${on ? 'on' : ''} ${t.state}" data-k="${t.key}" data-f="${t.key}" data-hov="t ${t.key}" role="button" tabindex="0" data-do="pick ${t.key}" aria-pressed="${on}">
    ${t.tracks.map((tr, i) => { const s = tr.cur || tr.stages[tr.stages.length - 1], o = t.tracks[1 - i]?.cur; if (i && size() === 'half' && o && o.agent === s.agent && o.name === s.name) return ''; return `<span class="tab" data-tab="${t.key}-${tr.ws}" style="--k:${A[s.agent].col};left:${(i + 1) / (t.tracks.length + 1) * (one ? 100 : 110) - (one ? 0 : 5)}%">${tr.done ? 'Done' : s.name}</span>`; }).join('')}
    <div class="h">${typeIcon(t)}<span class="mono">${t.key}</span><em>${mins(Date.now() - t.started)}</em></div><b class="t">${esc(t.title)}</b>
    ${t.tracks.map(tr => { const s = tr.session, w = tr.wait; return `<div class="l">${chip(tr.ws)}${strip(tr)}</div><div class="do ${w ? 'you' : ''}">${av(s.agent, 18)}${lively(tr.done ? 'Done, waits for the other workspace' : s.doing)}</div>`; }).join('')}
    ${one ? `<p class="nx">${t.state === 'trying' ? 'Tako tries the merge on a copy' : next ? `Next: ${next.name}` : n ? '' : 'Next: your yes to merge'}</p>` : ''}</div>`;
}
function needCard(n, o = {}) {
  const q = n.kind === 'question' ? QUESTIONS[n.q] : null, on = o.on;
  const acts = q ? `${q.options.map((x, i) => btn(esc(x[0]), `answer ${n.id} ${i}`, { k: on ? String(i + 1) : '' })).join('')}${btn('Write an answer', `write ${n.id}`, { k: on ? 'n' : '' })}`
    : `${btn('Merge', `merge ${n.id}`, { c: 'p', i: o.big ? 'check' : '', k: on ? 'a' : '' })}${btn('Ask for changes', `changes ${n.id}`, { k: on ? 'c' : '' })}${btn('Reject', `reject ${n.id}`, { c: 'bad', k: on ? 'x' : '' })}`;
  return `<div class="need ${q ? 'q' : 'm'} ${on ? 'on' : ''}" data-k="n${n.id}" data-f="n${n.id}" data-in="up" role="button" tabindex="0" data-do="need ${n.id}"><span class="ico">${ic(q ? 'question' : 'merge')}</span><div><b>${q ? q.text : `Merge ${n.task.key}${o.big ? ' into main' : ''}?`}</b><small><i>${q ? 'Question' : 'Merge'}</i> <span class="mono">${n.task.key}</span> ${q ? `${NAME(n.agent)}${o.big ? ' waits' : ''}` : o.big ? esc(n.task.title) : ''}</small></div><em>${ic('clock')}${ago(n.at)}</em>${o.big || on ? `<div class="acts">${acts}</div>` : ''}</div>`;
}
function selNeed() { return S.needs.find(n => n.id === UI.need) || S.needs[0]; }
const figure = (name, val, bars, col, sub = '') => `<div class="fig"><small>${name}</small><b>${val}${sub ? ` <i>${sub}</i>` : ''}</b><span class="sp" style="--c:${col}">${bars.map(b => `<i style="height:${Math.max(8, b * 100)}%"></i>`).join('')}</span></div>`;

function dashboard() {
  const ts = mapTasks(), busy = AGENTS.filter(a => stateOf(a.id)[0] !== 'free'), p = picked(), wait = S.needs.find(n => n.agent), sn = selNeed(), ph = size() === 'phone';
  const shown = ts, h = S.time / 3600000;
  const head = `<div class="hi"><h1>${busy.length ? `${plural(busy.length, 'agent')} on ${plural(ts.length, 'task')}` : 'All quiet'}</h1>${wait ? `<button class="say" data-do="neednav ${wait.id}">${NAME(wait.agent)} waits for your answer on ${wait.task.key}</button>` : `<p class="say no">${S.needs.length ? `${plural(S.needs.length, 'merge')} ${S.needs.length > 1 ? 'wait' : 'waits'} for your yes` : 'Nothing waits for you'}</p>`}</div>`;
  const figs = `<div class="figs">${figure('Tasks running', ts.length, [], '', `of ${M.P.max}`).replace('<span class="sp" style="--c:"></span>', `<span class="sp slots">${Array.from({ length: M.P.max }, (_, i) => i).map(i => `<i class="${i < ts.length ? 'on' : ''}"></i>`).join('')}</span>`)}${figure('Done this week', `<span data-k="${S.week}" data-in="pop">${S.week}</span>`, S.key === 'BOOK' || S.week ? [.5, .3, 1, .6, .6, .7, .4] : [], 'var(--green)')}${figure('Agent time today', `${h | 0}h ${String((h % 1) * 60 | 0).padStart(2, '0')}m`, S.time > 36e5 ? [.5, .3, .8, .45, .6, .7, 1] : [], 'var(--blue)')}${figure('Tokens today', `${(S.tokens / 1e6).toFixed(2)}M`, S.time > 36e5 ? [.1, .1, .1, .1, .1, .1, 1] : [], 'var(--afg)')}</div>`;
  const pill = `<div class="pill" id="pill"><img src="assets/logo.svg" alt="">Tako</div>`;
  const agentCell = (a, c = '') => { const [c2, w] = stateOf(a.id); return `<button class="ag ${c2} ${c}" data-k="${a.id}" data-hov="a ${a.id}" data-do="agent ${a.id}" style="--k:${a.col}">${av(a.id, 46, { dot: c2 === 'free' ? '' : c2 })}<span><b>${a.name}</b><small>${w}</small></span></button>`; };
  const map = !ts.length ? `<div class="map quiet">${pill}<h2>${S.needs.length ? 'Your turn' : 'Everyone rests'}</h2><p>${S.needs.length ? 'The agents did all they can without you. Say yes, and the next task starts.' : 'Nothing is running. Hand in a task and watch the team pick it up.'}</p>${btn('New task', 'new', { c: 'p', i: 'plus' })}</div>`
    : ph ? `<div class="map tree">${pill}${busy.map(a => `<div class="branch" data-k="${a.id}" style="--k:${a.col}">${agentCell(a, 'wide')}${ts.filter(t => t.tracks.some(tr => (tr.cur || tr.session).agent === a.id)).map(t => taskCard(t, t === p)).join('')}</div>`).join('')}</div>`
    : `<div class="map" id="map"><svg id="arms" data-own aria-hidden="true"></svg>${pill}<div class="ags" style="--n:${AGENTS.length}">${AGENTS.map(a => agentCell(a)).join('')}</div><div class="tcs" style="--c:${shown.length + (ts.length > shown.length)}">${shown.map(t => taskCard(t, t === p)).join('')}${ts.length > shown.length ? `<button class="card more" data-k="more" data-do="go tasks"><b>${ts.length - shown.length} more</b>Open Tasks</button>` : ''}</div></div>`;
  const wf = p ? `<section class="card wf" id="wf"><header><div><h2>${esc(p.title)}</h2><p>${p.key} · ${p.flow} · ${PROFILES[p.profile][0]}</p></div>${btn('Open task', `task ${p.key}`, { k: 'Enter' })}${btn('Watch', `watchtask ${p.key}`, { i: 'eye', k: 'w' })}</header>${p.tracks.map(tr => { const s = tr.session; return `<div class="trk" data-k="${tr.ws}">${chip(tr.ws)}${flow(tr)}<div class="now ${tr.wait ? 'you' : ''}">${av(s.agent, 24)}<b>${NAME(s.agent)}</b>${lively(s.doing)}<button data-do="${tr.wait ? `neednav ${needOf(p).id}` : `session ${s.id}`}">${tr.wait ? 'Answer' : 'Session'}</button></div></div>`; }).join('')}</section>` : '';
  const nd = `<section class="card nds"><h3 class="y">${ic('inbox')}Needs you <small>${S.needs.length}</small><em>${S.needs.length > 1 ? 'Longest wait first' : ''}</em></h3>${S.needs.length ? S.needs.slice(0, 4).map(n => needCard(n, { on: n === sn })).join('') : `<p class="none">${ic('check')}Nothing waits for you. Tako asks here when an agent has a question or a task is ready to merge.</p>`}${S.needs.length > 4 ? `<button class="lnk" data-do="go needs-you">${S.needs.length - 4} more</button>` : ''}</section>`;
  const tot = DAYS.map(d => d.reduce((n, x) => n + x[1], 0)), mx = Math.max(...tot), day = i => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('en', { weekday: 'short' }), k = UI.chart === 'time' ? 1 : 1.35, sum = tot.reduce((a, b) => a + b, 0);
  const old = S.tasks.some(t => t.state === 'done' && !t.commits.length), week = !old ? `<section class="card"><h3>${ic('activity')}Last 7 days</h3><p class="none">This project is new. Agent time and tokens show here as the team works.</p>${btn('Usage', 'go usage', { i: 'usage' })}</section>` : `<section class="card"><h3>${ic('activity')}Last 7 days<span class="seg sm">${[['time', 'Time'], ['tokens', 'Tokens']].map(x => `<button data-do="chart ${x[0]}" aria-pressed="${UI.chart === x[0]}">${x[1]}</button>`).join('')}</span></h3><p class="big">${UI.chart === 'time' ? `${sum / 60 | 0}h ${sum % 60 | 0}m of agent work` : `${(sum * .0101).toFixed(1)}M tokens`}</p><div class="chart" role="img" aria-label="Agent work on each of the last 7 days, by agent">${DAYS.map((d, i) => `<span class="${i === 6 ? 'on' : ''}"><span>${d.map(([id, v], j) => `<i style="height:${v * (UI.chart === 'time' ? 1 : [1.4, .8, 1.1, .8][j] / 1.08) / mx * 96}%;background:${A[id].col}"></i>`).join('')}</span>${day(i)}</span>`).join('')}</div><p class="leg">${AGENTS.slice(1, 6).map(a => `<span><i style="background:${a.col}"></i>${a.name}</span>`).join('')}</p></section>`;
  const q = S.tasks.filter(t => t.state === 'queue' || t.state === 'writing');
  const up = `<section class="card"><h3>${ic('clock')}Up next <small>${q.length}</small><button class="lnk" data-do="go tasks">All in Tasks</button></h3>${q.map(t => `<button class="li" data-k="${t.key}" data-do="task ${t.key}"><span class="mono">${t.key}</span><b>${esc(t.title)}</b><em class="${t.after && t.after.state !== 'done' ? '' : 's'}">${ic(t.state === 'writing' ? 'pencil' : t.after && t.after.state !== 'done' ? 'lock' : 'play')}${stateWord(t)[1]}</em></button>`).join('') || '<p class="none">The queue is empty. Start one from the backlog, or hand in your own.</p>'}<div class="foot">${btn('New task', 'new', { i: 'plus', k: 'n' })}</div></section>`;
  const latest = S.events.filter(e => !/run|stage/.test(e.kind)).slice(-6).reverse();
  const lt = `<section class="card"><h3>${ic('activity')}Latest<button class="lnk" data-do="go activity">All in Activity</button></h3>${latest.map(e => `<button class="lt" data-k="e${e.id}" data-in="up" data-do="task ${e.task.key}">${av(e.agent, 22)}<span class="ell">${sentence(e, true)}</span><em>${ago(e.at)}</em></button>`).join('')}</section>`;
  return `<div class="page dash">${M.banner()}<div class="top">${head}${figs}</div>${map}<div class="r2">${wf || '<span></span>'}${nd}</div><div class="r3">${week}${up}${lt}</div></div>`;
}

// The arms of Tako: from the logo to its agents, and from each agent to the work it has in hand.
function arms() {
  const svg = $('#arms'), map = $('#map'); if (!svg || !map) return;
  const at = (e, y) => { let x = e.offsetWidth / 2, t = y ? e.offsetHeight : 0; for (let n = e; n && n !== map; n = n.offsetParent) { x += n.offsetLeft; t += n.offsetTop; } return [x, t]; };
  const pill = $('#pill'), [px, py] = at(pill, 1), out = [], hov = UI.hover, p = picked();
  const line = (x1, y1, x2, y2) => { const m = (y2 - y1) * .55; return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${x1.toFixed(1)} ${(y1 + m).toFixed(1)} ${x2.toFixed(1)} ${(y2 - m).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  const arm = (id, d, col, o = {}) => out.push(`<g data-k="${id}" class="arm ${o.c || ''}"><path d="${d}" style="stroke:${col}" ${o.w ? `stroke-width="${o.w}"` : ''}/>${o.light && !calm.matches ? `<circle r="8" fill="${col}" opacity=".3"><animateMotion dur="${o.light}s" begin="${o.b || 0}s" repeatCount="indefinite" path="${d}"/></circle><circle r="3.2" class="lt"><animateMotion dur="${o.light}s" begin="${o.b || 0}s" repeatCount="indefinite" path="${d}"/></circle>` : ''}</g>`);
  const ags = $$('.ag', map), mid = (ags.length - 1) / 2;
  ags.forEach((e, i) => {
    const a = AGENTS[i], [st] = stateOf(a.id), [x, y] = at($('.av', e)), dim = hov && !(hov[0] === 'a' ? hov[1] === a.id : mapTasks().find(t => t.key === hov[1])?.tracks.some(tr => tr.cur?.agent === a.id));
    arm('p' + a.id, line(px + (i - mid) * 9, py - 2, x, y), st === 'free' ? 'var(--wire)' : st === 'you' ? 'var(--orange)' : a.col, { c: `${st} ${dim ? 'dim' : ''}`, light: st === 'busy' ? 3.4 : 0, b: -i * .9, w: st === 'free' ? 1.5 : 2.5 });
  });
  const from = {}; mapTasks().forEach(t => t.tracks.forEach(tr => { const c = tr.cur; if (c) (from[c.agent] ||= []).push([t, tr]); }));
  for (const id in from) { const e = ags[AGENTS.findIndex(a => a.id === id)], [x, y] = at(e, 1); from[id].forEach(([t, tr], i) => {
    const tab = $(`[data-tab="${t.key}-${tr.ws}"]`) || $(`[data-tab^="${t.key}-"]`); if (!tab) return; const [tx, ty] = at(tab), n = from[id].length, ok = tr.cur.state === 'done', dim = hov && !(hov[0] === 'a' ? hov[1] === id : hov[1] === t.key);
    arm(`t${t.key}${tr.ws}`, line(x + (i - (n - 1) / 2) * 14, y, tx, ty + 2), ok ? 'var(--green)' : tr.wait ? 'var(--orange)' : A[id].col, { c: dim ? 'dim' : '', light: tr.wait ? 0 : ok ? .9 : 2.6, b: -i * .7 });
  }); }
  const wf = $('#wf'), c = p && $(`.tc[data-k="${p.key}"]`, map);
  if (wf && c) { const [cx, cy] = at(c, 1), wx = Math.min(cx, wf.offsetLeft + wf.offsetWidth - 60 - map.offsetLeft), wy = wf.offsetTop + ($('.r2').offsetTop - map.offsetTop) * (wf.offsetParent === $('.r2') ? 1 : 0) + (wf.offsetParent === $('.r2') ? 0 : -map.offsetTop); arm('wf', line(cx, cy, wx, wy), 'var(--ring)', { w: 2.5 }); }
  const box = document.createElement('template'); box.innerHTML = `<svg>${out.join('')}</svg>`; kids(svg, box.content.firstChild);
}

// ---- Needs you
function needsPage() {
  const all = S.needs, f = UI.kind, list = all.filter(n => f === 'all' || f === n.kind), n = list.find(x => x === selNeed()) || list[0], num = k => all.filter(x => x.kind === k).length;
  let side = '';
  if (n && n.kind === 'merge') {
    const t = n.task, files = {}; t.commits.forEach(c => c.edits.forEach(([p, , d]) => { const o = files[p] ||= [0, 0]; d.forEach(l => { if (l[0] === '+') o[0]++; if (l[0] === '-') o[1]++; }); }));
    const plus = Object.values(files).reduce((a, x) => a + x[0], 0), minus = Object.values(files).reduce((a, x) => a + x[1], 0);
    side = `<header><span class="kind">Merge</span> <span class="mono">${t.key}</span>${btn('Open task', `task ${t.key}`, { k: 'Enter', c: 'flat' })}</header><h2>Merge ${t.key} into main?</h2><p>Tako tried the merge on a copy first. Your branch hasn’t moved.</p>
      <div class="box"><h4>What you’re approving</h4><div><i class="ok">${ic('check')}</i>Merges cleanly<em class="mono">${t.commits.length ? t.commits[t.commits.length - 1].id : ''} into main</em></div><div><i class="ok">${ic('check')}</i>${esc(M.P.ws[t.workspaces[0]]?.verify || 'The check')} passed</div><div><i class="ok">${ic('check')}</i>${t.criteria.length} of ${t.criteria.length} criteria met</div><div><i class="inf">${ic('commit')}</i>${plural(t.commits.length, 'commit')}, ${plural(Object.keys(files).length, 'file')}<em class="mono"><u>+${plus}</u> <s>−${minus}</s></em></div></div>
      <div class="box"><h4>Files<button class="lnk" data-do="diff ${t.key}">Open diff</button></h4>${Object.entries(files).map(([p, c]) => `<div><i class="m">M</i><span class="mono ell">${p}</span><em class="mono"><u>+${c[0]}</u>${c[1] ? ` <s>−${c[1]}</s>` : ''}</em></div>`).join('')}</div>
      <div class="end"><label class="vh" for="note">What should change?</label><textarea id="note" rows="2" placeholder="What should change?"></textarea><p class="hint"><b>Merge</b> moves main and finishes the task. <b>Ask for changes</b> sends your note to the developer, who starts again from Build. <b>Reject</b> archives the task and merges nothing.</p><div class="acts">${btn('Reject', `reject ${n.id}`, { c: 'bad', k: 'x' })}${btn('Ask for changes', `changes ${n.id}`, { k: 'c' })}${btn('Merge', `merge ${n.id}`, { c: 'p', k: 'a' })}</div></div>`;
  } else if (n && n.q === 'task') side = M.review(n);
  else if (n) {
    const q = QUESTIONS[n.q];
    side = `<header><span class="kind q">Question</span> <span class="mono">${n.task.key}</span>${btn('Open task', `task ${n.task.key}`, { k: 'Enter', c: 'flat' })}</header><h2>${q.text}</h2><div class="asks">${av(n.agent, 40, { cli: 1 })}<div><b>${NAME(n.agent)}</b> <small>${agoW(n.at)}</small><p>${esc(q.why)}</p></div></div>
      <div class="end"><label class="vh" for="note">Your answer</label><textarea id="note" rows="2" placeholder="Write an answer, or pick one below"></textarea><div class="acts">${q.options.map((x, i) => btn(esc(x[0]), `answer ${n.id} ${i}`, { k: String(i + 1) })).join('')}${btn('Send', `send ${n.id}`, { c: 'p' })}</div><p class="hint">${NAME(n.agent)} goes on as soon as you answer. Everyone else kept working meanwhile.</p></div>`;
  }
  return `<div class="page two"><header class="bar"><h1>Needs you</h1><p>${all.length ? `${all.length} waiting, the oldest for ${ago(all[0].at)}` : 'Nothing waits for you'}</p><div class="seg">${[['all', 'All', all.length], ['question', 'Questions', num('question')], ['merge', 'Merges', num('merge')]].map(x => `<button data-do="kind ${x[0]}" aria-pressed="${f === x[0]}">${x[1]} <small>${x[2]}</small></button>`).join('')}</div></header>
    <div class="col">${list.map(x => needCard(x, { big: 1, on: x === n })).join('') || `<div class="empty">${av('tako', 64)}<h2>All clear</h2><p>The agents go on by themselves. When one has a question, or a task is ready to merge, it waits here.</p></div>`}${S.decided.length ? `<h3 class="sub">Decided</h3>${S.decided.slice(0, 5).map(d => `<button class="li" data-k="d${d.id}" data-do="task ${d.task.key}"><span class="mono">${d.task.key}</span><b>${d.kind === 'merge' ? esc(d.task.title) : QUESTIONS[d.q].text}</b><em class="${/Merged/.test(d.what) ? 'g' : ''}">${esc(d.what)}</em></button>`).join('')}` : ''}</div><aside class="det" data-k="det${n ? n.id : ''}" data-in="up">${side}</aside></div>`;
}

// ---- Tasks
const COLS = [['Backlog', 'var(--fg3)', t => t.state === 'backlog'], ['Queued', 'var(--afg)', t => t.state === 'queue' || t.state === 'writing'], ['Running', 'var(--blue)', t => /^(run|trying|merging)$/.test(t.state)], ['Needs you', 'var(--orange)', t => t.state === 'merge' || t.state === 'asks'], ['Done', 'var(--green)', t => t.state === 'done']];
function board() {
  const f = UI.find.toLowerCase(), hit = t => (!f || `${t.key} ${t.title}`.toLowerCase().includes(f)) && (!UI.wsf || t.workspaces.includes(UI.wsf));
  return COLS.map(([name, col, is], i) => [name, col, S.tasks.filter(t => is(t) && hit(t)).sort((a, b) => i === 4 ? b.doneAt - a.doneAt : i === 1 ? (b.mine || 0) - (a.mine || 0) || a.priority - b.priority || a.no - b.no : a.priority - b.priority || a.no - b.no)]);
}
function tasksPage() {
  const cols = board(), total = S.tasks.filter(t => t.state !== 'archived').length, act = cols[2][2].length + cols[3][2].length;
  const foot = t => { const [c, w] = stateWord(t), who = [...new Set(t.tracks.flatMap(tr => tr.stages.filter(s => s.agent).map(s => s.agent)))].slice(-4), tr = t.tracks.find(x => x.cur), n = needOf(t);
    const text = t.state === 'done' ? `Merged ${agoW(t.doneAt)}` : n && n.kind === 'question' ? `${NAME(n.agent)} asks a question` : t.state === 'run' && tr ? `${tr.cur.name}, ${NAME(tr.cur.agent)}` : w;
    return t.state === 'backlog' ? `<div class="ft">${btn('Start', `start ${t.key}`, { i: 'play', k: t.key === UI.card ? 'a' : '' })}</div>` : `<div class="ft ${n ? 'you' : c}">${ic(t.state === 'done' ? 'check' : n ? (n.kind === 'merge' ? 'merge' : 'question') : /Waits for B/.test(w) ? 'lock' : t.state === 'writing' ? 'pencil' : 'play')}<span class="ell">${text}</span>${t.state === 'done' ? '' : `<span class="who">${who.map(id => av(id, 20)).join('')}</span>`}</div>`; };
  const card = t => `<div class="card kc ${needOf(t) && t.state !== 'run' ? 'you' : ''} ${t.key === UI.card ? 'sel' : ''}" data-k="${t.key}" data-f="${t.key}" role="button" tabindex="0" data-do="task ${t.key}" ${/backlog|queue/.test(t.state) ? 'draggable="true"' : ''}><div class="h">${typeIcon(t)}<span class="mono">${t.key}</span><span class="pr p${t.priority}">P${t.priority}</span><span class="wss">${t.workspaces.map(chip).join('')}</span></div><b class="t">${esc(t.title)}</b>${t.tracks.length && t.state !== 'done' ? t.tracks.map(tr => `<div class="l">${t.tracks.length > 1 ? `<small class="wt w-${tr.ws}">${tr.ws}</small>` : ''}${strip(tr)}</div>`).join('') : ''}${foot(t)}</div>`;
  const body = UI.list ? `<div class="lst">${cols.map(([n, c, ts]) => ts.length ? `<h3 style="--c:${c}"><i class="d"></i>${n} <small>${ts.length}</small></h3>${ts.map(t => `<button class="lr ${t.key === UI.card ? 'sel' : ''}" data-k="${t.key}" data-do="task ${t.key}">${typeIcon(t)}<span class="mono">${t.key}</span><b class="ell">${esc(t.title)}</b><span class="wss">${t.workspaces.map(chip).join('')}</span><span class="pr p${t.priority}">P${t.priority}</span><em class="${stateWord(t)[0]}">${t.state === 'done' ? `Merged ${agoW(t.doneAt)}` : stateWord(t)[1]}</em></button>`).join('')}` : '').join('')}</div>`
    : `<div class="board">${cols.map(([n, c, ts]) => `<section data-k="${n}" data-drop="${n}"><h3 style="--c:${c}"><i class="d"></i>${n} <small>${ts.length}</small></h3><div class="cs">${ts.map(card).join('') || '<p class="none">Nothing here</p>'}</div></section>`).join('')}</div>`;
  return `<div class="page tasks"><header class="bar"><h1 class="vh">Tasks</h1><div class="seg"><button data-do="list 0" aria-pressed="${!UI.list}">${ic('main')}Board</button><button data-do="list 1" aria-pressed="${UI.list}">${ic('list')}List</button></div><label class="srch">${ic('search')}<input id="find" type="search" placeholder="Filter by key or title" aria-label="Filter by key or title" value="${esc(UI.find)}">${kbd('/')}</label>${Object.keys(WORKSPACES).length > 1 ? `<div class="seg wsfs"><button data-do="wsf" aria-pressed="${!UI.wsf}">All</button>${Object.keys(WORKSPACES).map(k => `<button data-do="wsf ${k}" aria-pressed="${UI.wsf === k}"><i class="d w-${k}"></i>${esc(WORKSPACES[k])}</button>`).join('')}</div>` : ''}<p>${total} tasks · ${act} active</p>${btn('New task', 'new', { c: 'p', i: 'plus', k: 'n' })}</header>${body}</div>`;
}

// ---- one task
function stepRow(x) {
  const [a, b, c] = x.a, row = (i, t, cls = '') => `<div class="sr ${cls}" data-k="s${x.id}" data-in="up"><i class="si">${ic(i)}</i><span>${t}</span><em>${agoW(x.at)}</em></div>`;
  switch (x.k) {
    case 'say': return row('message', md(a)); case 'think': return row('message', `<i class="th">${esc(a)}</i>`); case 'read': return row('eye', `Read <code>${a}</code>`);
    case 'bash': return row('sessions', `Ran <code>${esc(a)}</code>`); case 'tests': return row('sessions', b ? 'The new test fails, as it should' : 'Tests passed', b ? 'bad' : 'ok'); case 'edit': return row('pencil', `Edited <code>${a}</code>`);
    case 'commit': return row('commit', `Committed “${esc(a)}”`); case 'msg': return row('message', `To ${NAME(a)}: ${esc(b)}`); case 'from': return row('message', `From ${NAME(a)}: ${esc(b)}`);
    case 'question': return row('question', `Asked you: ${QUESTIONS[a].text}`, 'you'); case 'you': return row('person', `You: ${esc(a)}`); case 'done': return row('check', md(a), 'ok'); case 'stage': return row('play', b ? `Got the work from ${NAME(b)}` : `Started ${a}`);
  } return '';
}
const diffHtml = (from, lines) => { let n = from, out = ''; for (const l of lines) out += `<span class="${l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : ''}"><i>${l[0] === '-' ? '' : n++}</i>${esc(l)}\n</span>`; return `<pre class="diff">${out}</pre>`; };
function taskPage() {
  const t = S.tasks.find(t => t.key === UI.task); if (!t) return dashboard();
  const pc = progress(t), [sc, sw] = stateWord(t), n = needOf(t), trs = t.tracks, tr = trs[Math.min(UI.ws, trs.length - 1)], evs = S.events.filter(e => e.task === t);
  const lead = trs.find(x => x.cur) || trs[0], head = lead && t.state === 'run' ? `<span class="by">${av(lead.session.agent, 18)}${NAME(lead.session.agent)}: ${lively(lead.session.doing)}</span>` : '';
  const q = n && n.kind === 'question' ? QUESTIONS[n.q] : null;
  const ask = n ? `<div class="askbar">${ic(q ? 'question' : 'merge')}<b>${q ? q.text : `Merge ${t.key} into main? Tako tried it on a copy, and all tests pass.`}</b><div class="acts">${q ? q.options.map((x, i) => btn(esc(x[0]), `answer ${n.id} ${i}`)).join('') : `${btn('Reject', `reject ${n.id}`, { c: 'bad' })}${btn('Ask for changes', `changes ${n.id}`)}${btn('Merge', `merge ${n.id}`, { c: 'p', k: 'a' })}`}</div></div>` : '';
  const wsCards = trs.length ? `<div class="wcs">${trs.map((x, i) => { const s = x.session, st = x.cur || x.stages[x.stages.length - 1]; return `<button class="card wc ${x === tr && UI.tab === 'progress' ? 'on' : ''}" data-k="${x.ws}" data-do="ws ${i}"><div class="h">${chip(x.ws)}<b>${WORKSPACES[x.ws]}</b><em>${x.stages.filter(s => s.state === 'done').length} of ${x.stages.length}</em></div>${strip(x)}<div class="do ${x.wait ? 'you' : ''}">${av(s.agent, 22)}<b>${x.done ? 'Done' : st.name}</b>${lively(s.doing)}</div></button>`; }).join('')}<div class="card wc dl"><div class="h">${ic('merge')}<b>Delivery</b><em>${t.state === 'done' ? '3' : t.state === 'merge' || t.state === 'merging' ? '2' : t.state === 'trying' ? '1' : '0'} of 3</em></div><span class="strip">${['trying', 'merge', 'done'].map((s, i) => { const at = ['trying', 'merge', 'done'].indexOf(t.state === 'merging' ? 'merge' : t.state); return `<i class="${at > i || t.state === 'done' ? 'done' : at === i ? (s === 'merge' ? 'wait' : 'run') : ''}"></i>`; }).join('')}</span><p>${t.state === 'done' ? `Merged into main ${agoW(t.doneAt)}` : /trying/.test(t.state) ? 'Trying the merge on a copy' : /merge/.test(t.state) ? 'Checked. It waits for your yes' : t.state === 'merging' ? 'Merging into main' : 'Comes when the work is done'}</p></div></div>` : '';
  const none = (h, p) => `<div class="empty">${av('tako', 56)}<h2>${h}</h2><p>${p}</p>${t.state === 'backlog' ? btn('Start it', `start ${t.key}`, { c: 'p', i: 'play', k: 'a' }) : ''}</div>`;
  const notYet = t.state === 'done' ? none('Done before you came', 'This one was finished earlier in the week, so the demo keeps only its title. Open a running task to see the work itself.') : none(t.state === 'backlog' ? 'Not started yet' : t.state === 'asks' ? 'The Writer has a question first' : t.state === 'writing' ? 'The Writer is on it' : 'Next in the queue', t.state === 'backlog' ? 'Start it, and Lead looks at the code first.' : 'The team picks it up as soon as it can.');
  let body = '';
  if (UI.tab === 'overview') body = `${wsCards}<div class="g2"><section class="card"><h3>The ask</h3><p class="ask">${esc(t.goal)}</p></section><section class="card"><h3>Acceptance criteria <small>${t.met} of ${t.criteria.length}</small></h3>${t.criteria.map((c, i) => `<p class="crit ${i < t.met ? 'ok' : ''}"><i>${i < t.met ? ic('check') : ''}</i>${esc(c)}</p>`).join('')}</section></div>${trs.some(x => x.stages.some(s => s.summary)) ? `<section class="card"><h3>What each stage found</h3>${trs.flatMap(x => x.stages.filter(s => s.summary).map(s => `<div class="fd" data-k="${x.ws}${s.name}">${av(s.agent, 26)}<div><b>${s.name}</b> ${chip(x.ws)}<p>${md(s.summary)}</p></div></div>`)).join('')}</section>` : ''}<section class="card tov"><div><h4>Workspaces</h4>${M.taskSpaces(t)}</div><div><h4>Agents</h4>${S.sessions.filter(s => s.task === t).sort((a, b) => (a.state === 'done') - (b.state === 'done') || b.last - a.last).map(s => `<button class="tag0" data-k="${s.id}" data-do="session ${s.id} 1">${av(s.agent, 28, { cli: 1 })}<span><b class="mono ${s.ws ? `w-${s.ws}` : ''}">${s.agent}@${t.key}${s.ws ? '.' + s.ws : ''}</b><small class="ell">${esc(s.doing)}</small></span><em class="${s.state === 'run' ? 'busy' : s.state === 'wait' ? 'you' : ''}">${s.state === 'run' ? 'Running' : s.state === 'wait' ? 'Asks you' : 'Finished'}</em></button>`).join('') || '<p class="none">They join when the task starts.</p>'}</div>${M.taskSet(t)}</section>`;
  else if (!trs.length) body = notYet;
  else if (UI.tab === 'progress') {
    const i = UI.stage != null && tr.stages[UI.stage] ? UI.stage : tr.at, st = tr.stages[i], ss = st.agent && S.sessions.find(s => s.task === t && s.ws === tr.ws && s.agent === st.agent);
    const steps = ss ? ss.steps.filter(x => st.state === 'todo' ? 0 : x.at >= st.start - 5 && x.at <= (st.end || Infinity) + 5).slice(-9).reverse() : [], got = ss && ss.steps.filter(x => x.k === 'stage' && x.a[0] === st.name).pop();
    body = `${wsCards}<section class="card fc"><h3>${esc(tr.flow || t.flow)} <small>${PROFILES[t.profile][0]}</small></h3>${flow(tr, { act: 1, sel: i })}</section><section class="card sd ${st.state}" data-k="sd${tr.ws}${i}" data-in="up"><header>${av(st.agent || SIM.first(st.role), 48)}<div><h2>${st.name} <span class="tagc ${st.state}">${{ todo: 'Not yet', run: 'Running', wait: 'Asks you', done: 'Done' }[st.state]}</span></h2><p>${WORKSPACES[tr.ws]}${st.tries > 1 ? ` · try ${st.tries}` : ''}</p></div>${ss && st.state !== 'todo' ? btn('Session', `session ${ss.id}`, { i: 'sessions' }) : ''}</header><dl><div><dt>Agent</dt><dd>${NAME(st.agent || SIM.first(st.role))}</dd></div><div><dt>Runs on</dt><dd>${CLIS[A[st.agent || SIM.first(st.role)].cli]}</dd></div><div><dt>Time</dt><dd>${st.state === 'todo' ? 'Not started' : st.state === 'done' ? mins(st.end - st.start) : `${mins(Date.now() - st.start)} so far`}</dd></div><div><dt>Session</dt><dd class="mono">${st.agent ? `${st.agent}@${t.key}.${tr.ws}` : 'none yet'}</dd></div></dl>
      <div class="g2 flat"><div><h4>${st.state === 'done' ? 'What happened' : 'What happens now'}</h4>${steps.map(stepRow).join('') || `<p class="none">${tr.stages[i - 1] ? `Starts when ${tr.stages[i - 1].name} is done.` : 'Starts soon.'}</p>`}</div><div>${got && got.a[1] ? `<div class="got">${av(got.a[1], 30)}<div><b>${NAME(got.a[1])}</b> <small>to ${NAME(st.agent)} ${agoW(got.at)}</small><p>${md(got.a[2] || '')}</p></div></div>` : ''}${st.summary && st.state === 'done' ? `<div class="res"><b>${ic('check')}Result</b><p>${md(st.summary)}</p></div>` : ''}</div></div></section>`;
  } else if (UI.tab === 'changes') {
    const sel = t.commits.find(c => c.id === UI.commit) || t.commits[t.commits.length - 1];
    body = t.commits.length ? trs.map(x => { const cs = t.commits.filter(c => c.ws === x.ws).reverse(); return cs.length ? `<section class="card cm" data-k="${x.ws}"><h3>${chip(x.ws)}${WORKSPACES[x.ws]}<span class="br">${ic('branch')}main ${ic('right')} <span class="mono">tako/${t.key}</span></span><small>${cs.length} ahead</small></h3>${cs.map(c => `<div class="ci ${c === sel ? 'on' : ''}" data-k="${c.id}" data-in="up"><button data-do="commit ${c.id}" aria-expanded="${c === sel}"><i class="cd"></i><span><b>${esc(c.text)}</b><small>${av(c.agent, 18)}${NAME(c.agent)}${c.tries > 1 ? `, try ${c.tries}` : ''}</small></span><em class="mono">${c.id}</em><em>${ago(c.at)}</em></button>${c === sel ? c.edits.map(([p, from, d]) => `<div class="fl"><b class="mono">${p}</b>${diffHtml(from, d)}</div>`).join('') : ''}</div>`).join('')}</section>` : ''; }).join('') : none('No commits yet', 'They show up here with their diffs, while your main branch stays as it is.');
  } else {
    const who = [...new Set(trs.flatMap(x => x.stages.filter(s => s.agent).map(s => s.agent)))], t0 = t.started, t1 = trs.some(x => x.cur) ? Date.now() : Math.max(...trs.flatMap(x => x.stages.map(s => s.end || 0))), W = v => Math.min(100, Math.max(0, (v - t0) / (t1 - t0) * 100));
    body = `<section class="card"><h3>Who worked when</h3><div class="gantt">${who.map(id => `<div data-k="${id}"><span>${av(id, 26)}${NAME(id)}</span><div style="--r:${trs.length}">${trs.flatMap((x, r) => x.stages.map((s, i) => s.agent === id && s.start ? `<button style="--k:${A[id].col};left:${W(s.start)}%;width:${Math.max(1.5, W(s.end || t1) - W(s.start))}%;top:${r * 26}px" data-do="gostage ${r} ${i}" title="${s.name} in ${WORKSPACES[x.ws]}" class="${s.end ? '' : 'live'}"><span>${s.name}</span></button>` : '')).join('')}</div></div>`).join('')}</div><p class="ax"><span>${agoW(t0)}</span><span>${trs.some(x => x.cur) ? 'now' : agoW(t1)}</span></p></section><div class="feed">${feed(evs.slice().reverse().slice(0, 60), true)}</div>`;
  }
  const tabs = [['overview', 'Overview'], ['progress', 'Progress'], ['changes', 'Changes', t.commits.length], ['activity', 'Activity', evs.length]];
  return `<div class="page task"><header class="thd"><button class="bk" data-do="back" aria-label="Back">${ic('back')}</button><span class="pring" style="--p:${pc}"><b>${pc}<small>%</small></b></span><div class="tt"><p><span class="mono">${t.key}</span><span class="st8 ${sc}">${sw}</span>${head}</p><h1>${esc(t.title)}</h1></div><div class="acts">${trs.length ? `${btn('Attach', `opentask attach ${t.key}`, { i: 'attach', k: 't' })}${btn('Watch', `opentask watch ${t.key}`, { i: 'eye', k: 'w' })}${btn('Terminal', `opentask term ${t.key}`, { i: 'sessions', k: 'S' })}` : t.state === 'backlog' ? btn('Start', `start ${t.key}`, { c: 'p', i: 'play', k: 'a' }) : ''}</div><p class="meta"><span>${ic('flag')}P${t.priority}</span><span>${ic('tag')}${esc(TYPES[t.type].name)}</span><button data-do="tset" title="Its profile">${ic('speed')}${PROFILES[t.profile || SIM.rules.profile(t)][0]}, ${esc(M.fromOf(t, 'profile'))}${ic('down')}</button><button data-do="tset" title="When Tako asks you">${ic('hand')}${{ stuck: 'Asks when stuck', merge: 'Asks before merge', step: 'Asks at every step' }[SIM.rules.ask(t)]}${ic('down')}</button><span class="mono">${ic('branch')}tako/${t.key}</span>${t.started ? `<span>${ic('clock')}Started ${agoW(t.started)}</span>` : ''}</p>${ask}<nav class="tabs" aria-label="Parts of the task">${tabs.map(x => `<button data-do="tab ${x[0]}" aria-current="${UI.tab === x[0] ? 'page' : 'false'}">${x[1]}${x[2] ? `<small>${x[2]}</small>` : ''}</button>`).join('')}</nav></header><div class="tb">${body}</div></div>`;
}

// ---- Sessions
const alive = () => S.sessions.filter(s => s.state !== 'done').sort((a, b) => b.last - a.last);
function fillPanes() {
  const ok = id => S.sessions.find(s => s.id === id); UI.panes = UI.panes.filter(ok);
  if (!UI.panes.length || (!UI.pin && !UI.panes.some(id => ok(id).state !== 'done'))) { const want = ['book-16.web.developer', 'book-16.api.tester', 'book-15.api.reviewer', 'book-17.api.lead'], l = alive().map(s => s.id); UI.panes = [...want.filter(x => l.includes(x)), ...l.filter(x => !want.includes(x))].slice(0, size() === 'full' ? 4 : size() === 'half' ? 2 : 1); UI.focus = 0; }
  UI.focus = Math.max(0, Math.min(UI.focus, UI.panes.length - 1));
}
const head1 = s => { const c = A[s.agent].cli; return `<div class="cl"><img src="assets/${c}.svg" alt=""><span><b>${CLIS[c]}</b>\n${s.ws || esc(M.P.name.toLowerCase())}\n~/.tako/wt/${s.task.key.toLowerCase()}${s.ws ? '/' + s.ws : ''}</span></div>\n`; };
function termHtml(s) {
  const tool = (name, arg, out, bad) => `<b class="${bad ? 'r' : 'g'}">●</b> <b>${name}</b>(${esc(arg)})\n${out.map((l, i) => `<span class="o ${bad ? 'r' : ''}">${i ? '   ' : '⎿  '}${l}</span>`).join('\n')}\n\n`, say = x => `● ${md(x)}\n\n`;
  const one = x => { const [a, b, c] = x.a; switch (x.k) {
    case 'stage': return `<span class="u">› You are ${NAME(s.agent)} on ${s.task.key}. ${esc(a)}${b && c ? `. From ${NAME(b)}: ${esc(c).replace(/[`*]/g, '')}` : ''}</span>\n\n`;
    case 'say': return say(a); case 'think': return `<i class="th">✻ ${esc(a)}</i>\n\n`; case 'read': return tool('Read', a, [`Read <b>${b}</b> lines`]);
    case 'bash': return tool('Bash', a, b.map(esc)); case 'tests': return tool('Bash', 'make test', a.map(esc), b);
    case 'edit': return `<b class="g">●</b> <b>${b === 1 ? 'Write' : 'Update'}</b>(${a})\n${diffHtml(b, c)}\n`;
    case 'status': return tool('Bash', `tako status '${a}'`, [`${s.agent}@${s.task.key}: ${esc(a)}`]); case 'commit': return tool('Bash', `git commit -am "${a}"`, [`[tako/${s.task.key}] ${esc(a)}`]);
    case 'msg': return tool('Bash', `tako ask ${a} "${b}"`, ['sent, the answer comes here']); case 'from': return `<span class="u">› [from ${a}] ${esc(b)}</span>\n\n`;
    case 'question': return tool('Bash', `tako approval clarify "${QUESTIONS[a].text}"`, ['asked, the answer comes here']); case 'you': return `<span class="u me">› ${esc(a)}</span>\n\n`; case 'done': return tool('Bash', `tako stage done "${a.length > 70 ? a.slice(0, 67) + '…' : a}"`, ['noted']);
  } return ''; };
  return `<div class="term">${head1(s)}\n${s.steps.slice(-34).map(x => { const h = one(x); return h ? `<div data-k="s${x.id}" data-in="up">${h}</div>` : ''; }).join('')}${s.state === 'run' ? `<div class="sp1" data-k="live"><span data-spin></span> ${esc((DOING[s.stage] || 'working').replace(/^./, c => c.toUpperCase()))}… <small>(${(Date.now() - s.last) / 1000 | 0}s · ↑ ${s.tokens.toFixed(1)}k tokens)</small></div>` : ''}</div>`;
}
function watchHtml(s) {
  const line = (i, t, e, c = '') => `<div class="wl ${c}"><i class="si">${ic(i)}</i><span class="ell">${t}</span><em>${e}</em></div>`, ok = ic('check', 'ok');
  const bub = (id, to, text, at, mine) => `<div class="bub ${mine ? 'mine' : ''}" style="--k:${id === 'you' ? 'var(--fg3)' : A[id].col}">${av(id, 32, { cli: 1 })}<div><small><b>${NAME(id)}</b> to ${to} ${agoW(at)}</small><p>${md(text)}</p></div></div>`;
  const one = x => { const [a, b, c] = x.a; switch (x.k) {
    case 'stage': return `<div class="stc" style="--k:${A[s.agent].col}"><b>${a}</b><small>${s.task.key} ${esc(s.task.title)}</small>${c ? `<p>${b && b !== s.agent ? `${NAME(b)}: ` : ''}${md(c)}</p>` : ''}</div>`;
    case 'say': return `<div class="sy">${av(s.agent, 32, { cli: 1 })}<div><small><b>${NAME(s.agent)}</b> ${agoW(x.at)}</small><p>${md(a)}</p></div></div>`;
    case 'think': return `<p class="wth">${esc(a)}</p>`; case 'read': return line('eye', `Read <code>${a}</code>`, ok); case 'bash': return line('sessions', `<code>${esc(a)}</code>`, ok);
    case 'tests': return line('sessions', `<code>make test</code> ${b ? 'The new test fails, as it should' : ''}`, b ? ic('close', 'r') : ok, b ? 'bad' : ''); case 'edit': { const n = c.filter(l => l[0] === '+').length, m = c.filter(l => l[0] === '-').length; return line('pencil', `Edited <code>${a}</code>`, `<u>+${n}</u>${m ? ` <s>−${m}</s>` : ''} ${ok}`, 'ed'); }
    case 'status': return `<p class="wst"><span><b>Status</b> ${esc(a)}</span></p>`; case 'commit': return line('commit', `Committed “${esc(a)}”`, ok); case 'msg': return bub(s.agent, NAME(a), b, x.at, 1); case 'from': return bub(a, NAME(s.agent), b, x.at); case 'you': return bub('you', NAME(s.agent), a, x.at);
    case 'question': return `<div class="wq"><small><b>${NAME(s.agent)} asks you</b> ${agoW(x.at)}</small><p>${QUESTIONS[a].text}</p>${(n => n ? `<div class="acts">${QUESTIONS[a].options.map((o, i) => btn(esc(o[0]), `answer ${n.id} ${i}`)).join('')}</div>` : '<small>Answered</small>')(S.needs.find(n => n.q === a && n.task === s.task))}</div>`; case 'done': return `<div class="res"><b>${ic('check')}Result</b><p>${md(a)}</p></div>`;
  } return ''; };
  return `<div class="watch">${s.steps.slice(-40).map(x => { const h = one(x); return h ? `<div data-k="w${x.id}" data-in="up">${h}</div>` : ''; }).join('')}${s.state === 'run' ? `<div class="wl live" data-k="live"><span class="bars"><i></i><i></i><i></i></span><span>Working</span></div>` : ''}</div>`;
}
const seen = s => [...s.task.commits.filter(c => c.ws === s.ws).flatMap(c => c.edits), ...(s.task.tracks.find(t => t.ws === s.ws)?.edits || [])];
const SHELL = {
  help: () => 'This is a small stand-in for a real shell. Try: ls, git status, git log, git diff, git branch, make test, cat <file>, grep <word>, echo, pwd',
  ls: s => s.ws === 'web' ? 'Makefile  README.md  package.json  src  test' : 'Makefile  README.md  shop  tests', pwd: s => `/home/sam/.tako/wt/${s.task.key.toLowerCase()}/${s.ws || ''}`,
  'git branch': s => `  main\n* tako/${s.task.key}`, whoami: () => 'sam', date: () => new Date().toString().slice(0, 24), echo: (s, v) => v.slice(5).replace(/^(["'])(.*)\1$/, '$2'),
  cat: (s, v) => { const f = v.slice(4).trim(), w = SIM.workOf({ task: s.task, ws: s.ws || s.task.workspaces[0] }), e = seen(s).filter(x => x[0] === f).pop(); return e ? e[2].filter(l => l[0] !== '-').map(l => l.slice(1)).join('\n') : [w.read[0], w.code[0], w.proof[0]].includes(f) ? '(as it is on main, nothing changed yet)' : `cat: ${f || '…'}: no such file`; },
  grep: (s, v) => { const q = (v.match(/["']([^"']+)["']/) || [0, v.split(/\s+/).slice(1).find(x => x[0] !== '-' && x !== '.') || ''])[1]; return seen(s).flatMap(e => e[2].filter(l => l[0] !== '-' && q && l.includes(q)).map(l => `${e[0]}:${l.slice(1).trim()}`)).join('\n') || '(no match in what changed so far)'; },
  'git diff --stat': s => seen(s).map(e => ` ${e[0]} | ${e[2].filter(l => /^[+-]/.test(l)).length} ${e[2].map(l => l[0]).join('').replace(/[^+-]/g, '').slice(0, 14)}`).join('\n') || '(no changes)',
  'git status': s => { const tr = s.task.tracks.find(t => t.ws === s.ws); return `On branch tako/${s.task.key}\n${tr && tr.edits.length ? 'Changes not staged for commit:\n' + tr.edits.map(e => `        modified:   ${e[0]}`).join('\n') : 'nothing to commit, working tree clean'}`; },
  'git log': s => s.task.commits.filter(c => c.ws === s.ws).reverse().map(c => `${c.id} ${c.text}`).concat('ada9997 The shop as it was').join('\n'), 'git diff': s => { const tr = s.task.tracks.find(t => t.ws === s.ws), e = tr && tr.edits[tr.edits.length - 1]; return e ? `--- a/${e[0]}\n+++ b/${e[0]}\n${e[2].join('\n')}` : '(no changes)'; },
  'make test': s => SIM.workOf(s).tests.join('\n'),
};
const shellHtml = s => `<div class="term">${(UI.shell[s.id] ||= ['<span class="o">A shell in the folder where this agent works. Type help.</span>']).join('\n')}</div>`;
function pane(id, i) {
  const s = S.sessions.find(x => x.id === id), on = i === UI.focus, st = s.state === 'run' ? ['busy', s.doing] : s.state === 'wait' ? ['you', 'Asks you'] : ['ok', 'Finished'], n = s.state === 'wait' && S.needs.find(n => n.task === s.task && n.agent === s.agent), tr = s.task.tracks.find(t => t.ws === s.ws), nx = s.state === 'done' && tr && tr.session !== s && tr.session;
  const field = UI.mode === 'watch' ? '' : `<form class="pin" data-type="${id}"><span>${UI.mode === 'term' ? '$' : '›'}</span><input id="in-${id.replace(/\W/g, '-')}" autocomplete="off" spellcheck="false" aria-label="${UI.mode === 'term' ? 'Type a command' : `Type to ${NAME(s.agent)}`}" placeholder="${UI.mode === 'term' ? 'help' : s.state === 'done' ? 'This session is finished' : `Type to ${NAME(s.agent)}`}" ${UI.mode === 'attach' && s.state === 'done' ? 'disabled' : ''}></form>`;
  return `<section class="pane ${on ? 'on' : ''}" data-k="${id}" data-f="p${id}" data-in="up" data-do="focus ${i}" style="--k:${A[s.agent].col}" aria-label="${NAME(s.agent)} on ${s.task.key}"><header>${av(s.agent, 30, { cli: 1 })}<b>${NAME(s.agent)}</b><i class="d ${st[0]}"></i><span class="ell ${st[0]}">${esc(st[1])}</span><span class="mono">${s.task.key}</span><button class="ib" data-do="zoom ${i}" aria-label="${UI.zoom ? 'Show all' : 'Show only this one'}">${ic('zoom')}</button><button class="ib" data-do="off ${i}" aria-label="Take off the screen">${ic('close')}</button><kbd class="num">${i + 1}</kbd></header>
    ${n ? `<div class="pb you"><span>It asked you something</span>${QUESTIONS[n.q].options.slice(0, 2).map((o, j) => btn(esc(o[0]), `answer ${n.id} ${j}`)).join('')}</div>` : nx ? `<div class="pb"><span>Finished. ${nx.agent === s.agent ? '' : `${NAME(nx.agent)} has the work now.`}</span>${btn(`Show ${NAME(nx.agent)}`, `swap ${i} ${nx.id}`)}</div>` : ''}<div class="body" data-stick="${id}" tabindex="-1">${UI.mode === 'watch' ? watchHtml(s) : UI.mode === 'term' ? shellHtml(s) : termHtml(s)}</div>${field}</section>`;
}
function sessionsPage() {
  fillPanes();
  const ts = S.tasks.filter(t => /^(run|asks|writing|trying|merge)$/.test(t.state) && S.sessions.some(s => s.task === t)).sort((a, b) => (a.state === 'merge') - (b.state === 'merge') || a.no - b.no);
  const line = ts.map(t => { const ss = S.sessions.filter(s => s.task === t).sort((a, b) => a.start - b.start); return `<div class="chain" data-k="${t.key}"><button class="ct" data-do="alltask ${t.key}" title="Show all its agents">${t.workspaces.map(w => `<i class="d w-${w}"></i>`).join('')}<span class="ell">${esc(t.title)}</span></button><div>${ss.map((s, j) => { const p = UI.panes.indexOf(s.id), w = s.state === 'run' ? 'Working' : s.state === 'wait' ? 'Asks you' : 'Done'; return `${j ? `<i class="ar ${s.state !== 'run' ? 'ok' : ''}">${ic('forward')}</i>` : ''}<button class="nd ${s.state} ${p >= 0 ? 'in' : ''} ${p === UI.focus ? 'on' : ''}" data-k="${s.id}" data-do="session ${s.id}" title="${NAME(s.agent)}: ${esc(s.doing)}" aria-label="${NAME(s.agent)} on ${t.key}, ${w}">${av(s.agent, 36)}${s.state === 'done' ? `<b class="ck">${ic('check')}</b>` : ''}${p >= 0 || s.state === 'wait' ? `<span><b>${NAME(s.agent)}</b><small>${w}</small></span>` : ''}${p >= 0 ? `<kbd class="num">${p + 1}</kbd>` : ''}</button>`; }).join('')}</div></div>`; }).join('');
  const L = ['grid', 'columns', 'rows', 'main'], ps = UI.zoom || size() === 'phone' ? [[UI.panes[UI.focus], UI.focus]] : UI.panes.map((p, i) => [p, i]);
  return `<div class="page sess"><header class="sbar"><h1 class="vh">Sessions</h1><div class="chains">${line}</div><div class="tools">${btn('Add', 'add', { i: 'plus', k: 'v' })}<div class="seg ic3">${[['watch', 'eye', 'Watch'], ['attach', 'attach', 'Attach'], ['term', 'sessions', 'Terminal']].map(x => `<button data-do="mode ${x[0]}" aria-pressed="${UI.mode === x[0]}" title="${x[2]}" aria-label="${x[2]}">${ic(x[1])}</button>`).join('')}</div><div class="seg ic3 lay">${L.map((x, i) => `<button data-do="layout ${i}" aria-pressed="${UI.layout === i}" aria-label="Layout: ${x}" title="Layout: ${x}">${ic(x)}</button>`).join('')}</div></div></header>
    ${ps.length && ps[0][0] ? `<div class="panes ${L[UI.layout]} n${ps.length}">${ps.map(([p, i]) => pane(p, i)).join('')}</div>` : `<div class="empty">${av('tako', 64)}<h2>No agent is at work</h2><p>Answer what waits in Needs you, or hand in a task.</p>${btn('New task', 'new', { c: 'p', i: 'plus' })}</div>`}</div>`;
}

// ---- Activity
function sentence(e, short) {
  const b = x => `<b>${x}</b>`, w = NAME(e.agent), f = p => `<b>${p.split('/').pop()}</b>`, h = t => short ? ` <i>${t}</i>` : '';
  switch (e.kind) {
    case 'edit': return `${b(w)} edited ${f(e.file)}`; case 'run': return `${b(w)} ran <code>${esc(e.text)}</code>`; case 'tests': return `${b(w)} ran the tests: ${e.bad ? '<span class="r">one fails, as it should</span>' : '<span class="g">all pass</span>'}`; case 'commit': return `${b(w)} committed ${b(esc(e.text))}`; case 'met': return `${b(w)} marked ${b(e.text)} acceptance criteria as met`;
    case 'message': return `${b(w)} to ${b(NAME(e.to))}: ${esc(e.text)}`; case 'handoff': return e.agent === 'you' ? `${b('You')} sent it back to ${b(NAME(e.to))}` : e.back ? `${b(w)} <i class="r">sent it back to</i> ${b(NAME(e.to))}` : `${b(w)} <i class="wire" style="--a:${A[e.agent].col};--b:${A[e.to].col}"></i> ${short ? '' : av(e.to, 22)} ${b(NAME(e.to))} goes on with ${b(e.stage)}`; case 'stage': return `${b(w)} started ${b(e.stage)}`; case 'start': return `${b('Tako')} started ${b(e.task.key)}`; case 'ready': return `${b(w)} finished the last stage in ${esc(WORKSPACES[e.ws])}`;
    case 'question': return `${b(w)} asks you${short ? h(esc(e.text)) : `: ${esc(e.text)}`}`; case 'merge?': return `${b('Tako')} tried the merge on a copy. ${b(e.task.key)} is ready for your yes`; case 'answer': return `${b('You')} answered ${b(NAME(e.to))}: ${esc(e.text)}`; case 'approved': return `${b('You')} said yes to ${b(e.task.key)}`; case 'merged': return `<span class="g">${b(e.task.key)} is on main</span>`; case 'changes': return `${b('You')} asked for changes: ${esc(e.text)}`; case 'rejected': return `${b('You')} rejected ${b(e.task.key)}`; case 'queued': return `${b('You')} started ${b(e.task.key)}`; case 'asked': return `${b('You')} handed in a task: ${esc(e.text)}`; case 'came': return `${b('Tako')} brought in ${b(esc(e.task.title))} from ${esc(e.text)}`; case 'alone': return `${b('Tako')} merges ${b(e.task.key)} by itself: every check passed`; case 'ship': return `${b('Tako')}: ${esc(e.text)}`; case 'written': return `${b('Writer')} wrote up ${b(esc(e.task.title))}`; case 'told': return `${b('You')} to ${b(NAME(e.to))}: ${esc(e.text)}`;
  } return '';
}
const KINDS = { Messages: 'message told', 'Handed on': 'handoff start ready', 'Work done': 'edit run commit met stage written', Tests: 'tests', 'Needs you': 'question merge? answer approved merged changes rejected queued asked came alone ship' };
function feed(evs, one) {
  const out = []; for (let i = 0; i < evs.length; i++) {
    const e = evs[i], ref = one ? '' : `<button class="ref" data-do="task ${e.task.key}"><span class="mono">${e.task.key}</span><span class="ell">${esc(e.task.title)}</span></button>`;
    if (e.kind === 'message') {
      const g = [e]; while (evs[i + 1] && evs[i + 1].kind === 'message' && evs[i + 1].task === e.task && [e.agent, e.to].includes(evs[i + 1].agent) && [e.agent, e.to].includes(evs[i + 1].to)) g.push(evs[++i]);
      g.sort((a, b) => a.at - b.at); const a = g[0].agent, b = g[0].to;
      out.push(`<article class="talk" data-k="t${g[0].id}" data-in="up"><header><span class="duo">${av(a, 28)}${av(b, 28)}</span><p><b>${NAME(a)}</b> and <b>${NAME(b)}</b> talked</p>${ref}<em>${agoW(e.at)}</em></header>${g.map(m => `<div class="bub ${m.agent === a ? '' : 'mine'}" data-k="m${m.id}" data-in="up" style="--k:${A[m.agent].col}">${av(m.agent, 36, { cli: 1 })}<div><small><b>${NAME(m.agent)}</b> ${agoW(m.at)}<i>${ic('check')}${m.state}</i></small><p>${esc(m.text)}</p></div></div>`).join('')}</article>`); continue;
    }
    const n = /question|merge\?/.test(e.kind) && S.needs.find(n => n.task === e.task && (e.kind === 'question') === (n.kind === 'question'));
    out.push(`<article class="ev ${n ? 'you' : ''} ${e.kind === 'merged' ? 'win' : ''}" data-k="e${e.id}" data-in="up">${av(e.agent, 36, { cli: 1 })}<div><p>${sentence(e)}${e.plus ? ` <span class="mono"><u>+${e.plus}</u>${e.minus ? ` <s>−${e.minus}</s>` : ''}</span>` : ''}</p>${e.kind === 'handoff' && e.text ? `<small class="ell">${esc(e.text).replace(/[`*]/g, '')}</small>` : ''}${n ? `<div class="acts">${n.kind === 'merge' ? btn('Merge', `merge ${n.id}`, { c: 'p' }) + btn('Look first', `neednav ${n.id}`) : QUESTIONS[n.q].options.map((o, j) => btn(esc(o[0]), `answer ${n.id} ${j}`)).join('')}</div>` : ''}</div>${ref}<em>${agoW(e.at)}</em></article>`);
  } return out.join('');
}
function activityPage() {
  const kinds = [...UI.ak].flatMap(k => KINDS[k].split(' ')), q = UI.aq.toLowerCase();
  let evs = S.events.filter(e => (!UI.af || e.agent === UI.af || e.to === UI.af) && (!kinds.length || kinds.includes(e.kind)) && (!q || `${e.task.key} ${e.task.title} ${e.text || ''} ${e.file || ''} ${NAME(e.agent)}`.toLowerCase().includes(q)));
  if (UI.ao === 'new') evs.reverse(); const all = evs.length; evs = evs.slice(0, UI.more);
  const now = Date.now(), key = e => UI.ag === 'Time' ? (now - e.at < 9e5 ? 'Last 15 minutes' : now - e.at < 36e5 ? 'Last hour' : 'Earlier today') : UI.ag === 'Task' ? `${e.task.key} ${e.task.title}` : NAME(e.agent), groups = []; evs.forEach(e => { const k = key(e); let g = UI.ag === 'Time' ? groups[groups.length - 1] : groups.find(g => g[0] === k); if (!g || g[0] !== k) groups.push(g = [k, []]); g[1].push(e); });
  const cell = (id, name, st) => `<button class="tm ${st[0]} ${UI.af === id ? 'on' : ''} ${UI.af && UI.af !== id ? 'off' : ''}" data-k="${id}" id="tm-${id}" data-do="who ${id}" aria-pressed="${UI.af === id}">${av(id, size() === 'phone' ? 34 : 50, { cli: 1 })}<b>${name}</b><small>${st[1]}</small></button>`;
  const nf = UI.ak.size + (UI.af ? 1 : 0);
  return `<div class="page act"><div class="in"><header class="bar"><h1>Activity <button class="off" data-do="go usage">Usage ${kbd('t')}</button></h1><label class="srch">${ic('search')}<input id="aq" type="search" placeholder="Search activity" aria-label="Search activity" value="${esc(UI.aq)}">${kbd('/')}</label></header>
    <div class="team" id="team" style="--n:${AGENTS.length + 1}"><svg id="talks" data-own aria-hidden="true"></svg>${AGENTS.map(a => cell(a.id, a.name, stateOf(a.id))).join('')}${cell('you', 'You', S.needs.length ? ['you', `${S.needs.length} wait for you`] : ['free', 'All clear'])}</div>
    <div class="fbar"><div class="pop"><button class="btn ${nf ? 'act' : ''}" data-do="amenu" aria-expanded="${UI.amenu}">${ic('filter')}<span>Filter</span>${nf ? `<small class="cnt">${nf}</small>` : kbd('f')}</button>${UI.amenu ? `<div class="menu">${Object.keys(KINDS).map(k => `<button data-do="ak ${k}" role="checkbox" aria-checked="${UI.ak.has(k)}"><i class="bx">${UI.ak.has(k) ? ic('check') : ''}</i>${k}</button>`).join('')}<button class="lnk" data-do="aclear">Show everything</button></div>` : ''}</div>${UI.af ? `<button class="fchip" data-do="who ${UI.af}">${av(UI.af, 20)}${NAME(UI.af)}${ic('close')}</button>` : ''}${[...UI.ak].map(k => `<button class="fchip" data-do="ak ${k}">${k}${ic('close')}</button>`).join('')}<span class="gap"></span><button class="tgl" data-do="agroup">${ic('clock')}Group by <b>${UI.ag}</b></button><button class="tgl" data-do="aorder">${ic('sort')}<b>${UI.ao === 'new' ? 'Newest first' : 'Oldest first'}</b></button></div>
    <div class="feed">${groups.map(([k, es]) => `<h3 class="sep" data-k="g${esc(k)}"><span>${esc(k)}</span></h3>${feed(es, UI.ag === 'Task')}`).join('') || `<div class="empty">${av('tako', 56)}<h2>Nothing matches</h2><p>Take a filter off to see more.</p>${btn('Show everything', 'aclear')}</div>`}</div>${all > evs.length ? `<p class="foot">${btn(`Show older (${all - evs.length})`, 'more')}</p>` : ''}</div></div>`;
}
function talks() {
  const svg = $('#talks'), team = $('#team'); if (!svg || !team) return;
  const top = id => { const e = $(`#tm-${id} .av`); return e && [e.offsetLeft + e.offsetWidth / 2 + e.offsetParent.offsetLeft * (e.offsetParent === team ? 0 : 1), e.offsetTop + (e.offsetParent === team ? 0 : e.offsetParent.offsetTop)]; }, seen = new Set(), out = [];
  for (const e of S.events.filter(e => /message|told|answer|handoff/.test(e.kind) && Date.now() - e.at < 36e5).reverse()) { const a = e.agent, b = e.to, k = [a, b].sort().join('-'); if (seen.has(k) || a === b || seen.size > 7) continue; seen.add(k); const p = top(a), q = top(b); if (!p || !q) continue; out.push(`<path data-k="${k}" id="arc-${k}" d="M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${Math.min(p[1], q[1]) - 18 - Math.abs(p[0] - q[0]) * .12} ${q[0]} ${q[1]}" style="stroke:${a === 'you' ? 'var(--fg3)' : A[a].col};opacity:${UI.af && a !== UI.af && b !== UI.af ? .12 : Math.max(.25, 1 - (Date.now() - e.at) / 12e5)}"/>`); }
  const box = document.createElement('template'); box.innerHTML = `<svg>${out.join('')}</svg>`; kids(svg, box.content.firstChild); return top;
}
// A message flies from one agent to the other.
function fly(e) {
  const team = $('#team'); if (!team || calm.matches || document.hidden) return; const top = talks(); const p = top(e.agent), q = top(e.to); if (!p || !q) return;
  const d = document.createElement('span'); d.className = 'flyer'; d.dataset.fly = '1'; d.style.setProperty('--k', e.agent === 'you' ? 'var(--fg3)' : A[e.agent].col); d.textContent = (e.text || '').replace(/[`*]/g, '').split(' ').slice(0, 5).join(' ') + '…'; $('#fly').append(d);
  const r = team.getBoundingClientRect(), h = 18 + Math.abs(p[0] - q[0]) * .06, pt = k => { const x = p[0] + (q[0] - p[0]) * k, y = p[1] - Math.sin(k * Math.PI) * h; return `translate(${r.left + x}px,${r.top + y}px) translate(-50%,-60%)`; };
  d.animate([0, .15, .3, .5, .7, .85, 1].map((k, i) => ({ transform: pt(k) + ` scale(${k === 0 || k === 1 ? .3 : 1})`, opacity: k === 0 || k === 1 ? 0 : 1, offset: k })), { duration: 2400, easing: 'ease-in-out' }).onfinish = () => d.remove();
}

// ---- around the screens
const MORE_NAV = [['projects', 'Projects', 'projects', 'p'], ['agents', 'Agents', 'agents', 'a'], ['settings', 'Settings', 'settings', ',']];
const WORK_NAV = [['dashboard', 'Dashboard', 'dashboard', 'd'], ['needs-you', 'Needs you', 'inbox', 'i'], ['tasks', 'Tasks', 'tasks', 't'], ['sessions', 'Sessions', 'sessions', 's'], ['activity', 'Activity', 'activity', 'e']];
function sidebar() {
  const on = UI.page === 'task' ? UI.from || 'tasks' : UI.page === 'usage' ? 'activity' : UI.page, nav = x => `<button class="nv ${on === x[0] ? 'on' : ''}" data-do="${x[0] === 'agents' ? 'ag' : `go ${x[0]}`}" ${on === x[0] ? 'aria-current="page"' : ''} title="${x[1]}">${ic(x[2])}<span>${x[1]}</span>${x[0] === 'needs-you' && S.needs.length && CFG['ui.count'] ? `<b class="bdg" data-k="${S.needs.length}" data-in="pop">${S.needs.length}</b>` : x[0] === 'settings' && M.U.at ? '<i class="updot"></i>' : kbd('g ' + x[3])}</button>`, P = M.P, n = Object.keys(P.ws).length;
  return `<div class="lights" aria-hidden="true"><i></i><i></i><i></i></div><div class="pjw"><button class="proj" data-do="pm" aria-expanded="${!!UI.pm}" title="${esc(P.name)}"><img src="assets/logo.svg" alt=""><span><b>${esc(P.name)}</b><small>${esc(P.key)} · ${plural(n, 'workspace')}</small></span>${ic('updown')}</button>${M.switcher()}</div><h4>Work</h4>${WORK_NAV.map(nav).join('')}
    <h4>Manage</h4>${MORE_NAV.map(nav).join('')}
    <h4>Workspaces</h4>${Object.keys(P.ws).map(k => `<button class="wh" data-do="space ${k}"><i class="sq w-${k}"></i><span>${esc(P.ws[k].name)}</span><em class="mono w-${k}">${k}</em><em>${S.tasks.filter(t => t.workspaces.includes(k) && t.state !== 'archived').length || ''}</em></button>`).join('')}
    <h4>Agents<button class="ib" data-do="agnew" aria-label="New agent">${ic('plus')}</button></h4>${[...AGENTS.filter(a => a.role !== 'write'), ...AGENTS.filter(a => a.role === 'write')].map(a => { const [c, w] = stateOf(a.id), tr = liveTracks(a.id)[0]; return `<button class="wh ${UI.page === 'agents' && UI.agent === a.id ? 'on' : ''}" data-do="ag ${a.id}">${av(a.id, 24, { c: 'sm', dot: c })}<span>${esc(a.name)}</span><em class="${c}">${a.off ? 'off' : c === 'free' ? 'idle' : c === 'you' ? 'asks you' : tr ? DOING[tr.cur.name] || 'working' : 'writing'}</em></button>`; }).join('')}`;
}
function commands() {
  const n = selNeed(), ts = mapTasks(), step = (l, x, d) => l[(l.indexOf(x) + d + l.length) % l.length], out = [], add = (k, label, run, ks) => out.push({ k, label, run, ks: (ks || k).split(' ') });
  const needKeys = n => { if (!n) return; if (n.kind === 'merge') { add('a', 'merge', () => DO.merge(n.id)); add('c', 'ask for changes', () => DO.changes(n.id)); add('x', 'reject', () => DO.reject(n.id)); } else { QUESTIONS[n.q].options.forEach((o, i, l) => add(String(i + 1), i ? '' : 'answer', () => DO.answer(n.id, i), `1-${l.length}`)); add('n', 'write an answer', () => DO.write(n.id)); } };
  if (UI.page === 'dashboard') {
    if (ts.length) { add('h', '', () => DO.pick(step(ts, picked(), -1).key)); add('l', 'next task', () => DO.pick(step(ts, picked(), 1).key), 'h l'); add('Enter', 'open', () => DO.task(picked().key)); add('w', 'watch', () => DO.watchtask(picked().key)); }
    if (S.needs.length > 1) { add('j', 'next that waits', () => UI.need = step(S.needs, n, 1).id, 'j k'); add('k', '', () => UI.need = step(S.needs, n, -1).id); } needKeys(n); add('m', 'time or tokens', () => DO.chart(UI.chart === 'time' ? 'tokens' : 'time')); if (!out.some(c => c.k === 'n')) add('n', 'new task', DO.new);
  } else if (UI.page === 'needs-you') { if (n) { add('j', 'next', () => UI.need = step(S.needs, n, 1).id, 'j k'); add('k', '', () => UI.need = step(S.needs, n, -1).id); add('Enter', 'open task', () => DO.task(n.task.key)); needKeys(n); if (n.kind === 'merge') add('d', 'diff', () => DO.diff(n.task.key)); } }
  else if (UI.page === 'tasks') {
    const cols = board().map(c => c[2]), flat = cols.flat(), cur = flat.find(t => t.key === UI.card), ci = Math.max(0, cols.findIndex(c => c.includes(cur))), ri = Math.max(0, cols[ci].indexOf(cur)), set = t => { if (t) { UI.card = t.key; after(() => $('.sel')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })); } }, side = d => { for (let i = ci + d; cols[i]; i += d) if (cols[i].length) return set(cols[i][Math.min(ri, cols[i].length - 1)]); };
    add('h', '', () => side(-1)); add('l', 'column', () => side(1), 'h l'); add('j', 'card', () => set(cur ? cols[ci][ri + 1] : flat[0]), 'j k'); add('k', '', () => set(cols[ci][ri - 1])); if (cur) { add('Enter', 'open', () => DO.task(cur.key)); if (cur.state === 'backlog') add('a', 'start', () => DO.start(cur.key)); if (cur.state === 'queue') add('b', 'to backlog', () => { SIM.unqueue(cur); }); } add('v', 'board or list', () => UI.list = !UI.list); add('/', 'filter', () => focusOn('#find')); add('n', 'new task', DO.new);
  } else if (UI.page === 'task') {
    const t = S.tasks.find(t => t.key === UI.task), tr = t.tracks[UI.ws] || t.tracks[0], nn = needOf(t); ['overview', 'progress', 'changes', 'activity'].forEach((x, i) => add(String(i + 1), i ? '' : 'tabs', () => DO.tab(x), '1-4'));
    if (tr) { const i = UI.stage ?? tr.at; add('h', '', () => { UI.tab = 'progress'; UI.stage = Math.max(0, i - 1); }); add('l', 'stage', () => { UI.tab = 'progress'; UI.stage = Math.min(tr.stages.length - 1, i + 1); }, 'h l'); if (t.tracks.length > 1) add('j', 'workspace', () => DO.ws((UI.ws + 1) % t.tracks.length)); add('w', 'watch', () => DO.opentask('watch', t.key)); add('t', 'attach', () => DO.opentask('attach', t.key)); add('S', 'terminal', () => DO.opentask('term', t.key)); } add('P', 'profile', DO.tset); add('A', 'when Tako asks', DO.tset); if (nn && nn.kind === 'merge') add('a', 'merge', () => DO.merge(nn.id)); if (t.state === 'backlog') add('a', 'start', () => DO.start(t.key)); add('Escape', 'back', DO.back);
  } else if (UI.page === 'sessions') {
    const c = UI.panes.length; if (c > 1) { add('h', '', () => UI.focus = (UI.focus + c - 1) % c); add('l', 'agent', () => UI.focus = (UI.focus + 1) % c, 'h l'); } for (let i = 1; i <= c; i++) add(String(i), '', () => UI.focus = i - 1); add('v', 'add', DO.add); add('w', 'watch', () => DO.mode('watch')); add('t', 'attach', () => DO.mode('attach')); add('S', 'terminal', () => DO.mode('term')); if (UI.mode !== 'watch') add('i', 'type', () => focusOn('.pane.on input')); add('L', 'layout', () => DO.layout((UI.layout + 1) % 4)); add('Z', 'zoom', () => UI.zoom = !UI.zoom); add('q', 'take off', () => DO.off(UI.focus));
  } else if (UI.page === 'activity') { add('f', 'filter', DO.amenu); add('o', 'order', DO.aorder); add('G', 'group', DO.agroup); add('/', 'search', () => focusOn('#aq')); add('t', 'usage', () => DO.go('usage')); } else M.keys(add);
  const m = UI.map[UI.page]; if (m) for (const c of out) { c.ks = c.ks.map(k => m[k] || k); c.k = m[c.k] || c.k; }
  return out;
}
const KEYNAME = { Enter: 'Enter', Escape: 'Esc', ArrowUp: '↑' };
function status() {
  const runs = S.sessions.filter(s => s.state !== 'done').length, shown = commands().filter(c => c.label).map(c => `<button data-do="key ${c.k}">${c.ks.map(k => kbd(esc(KEYNAME[k] || k))).join('')}${c.label}</button>`);
  return `<b class="nm">${document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && UI.over?.kind !== 'new' ? 'INSERT' : UI.over?.kind === 'new' ? 'NEW TASK' : UI.page === 'setup' ? 'SETUP' : 'NORMAL'}</b><div class="ksl"><button data-do="leader">${kbd('Space')}all keys</button>${shown.join('')}</div><span><i class="d ok"></i>demo</span>${S.needs.length ? `<button class="you" data-do="go needs-you">${ic('inbox')}${S.needs.length} ${S.needs.length > 1 ? 'need' : 'needs'} you</button>` : ''}<span class="hide">${plural(runs, 'live session')}</span>`;
}
const TOURS = [['how', 'See how it works'], ['setup', 'See the first setup'], ['flow', 'See a workflow change']];
const TRY = [['answer', 'Answer a question', 'needs-you'], ['merge', 'Approve a merge', 'needs-you'], ['watch', 'Watch an agent', 'sessions'], ['task', 'Hand in a task', 'new']];
const tried = k => { if (!UI.tried.has(k)) { UI.tried.add(k); if (UI.tried.size === TRY.length) toast('That was all four. This is how Tako works on your own code.'); } };
function topbar() {
  const shows = TOURS.map(([k, l]) => `<button data-do="tour${k}">${ic('play')}${l}</button>`).join(''), n = UI.tried.size, items = TRY.map(([k, l]) => `<button class="${UI.tried.has(k) ? 'ok' : ''}" data-do="try ${k}"><i>${UI.tried.has(k) ? ic('check') : ''}</i>${l}</button>`).join('');
  return `<a class="brand" href="https://github.com/smilingbytes/tako-beta"><img src="assets/logo.svg" alt=""><span><b>Tako demo</b><small>Made-up shop, scripted agents</small></span></a><div class="shows">${shows}</div><div class="try"><span>Try it</span>${items}</div><div class="tryp"><button class="btn" data-do="tour" aria-expanded="${UI.tour}">Try it <small class="cnt">${n}/${TRY.length}</small></button>${UI.tour ? `<div class="menu"><div class="sm"><h4>Watch</h4>${shows}</div><h4>Try it yourself</h4>${items}<button data-do="setup">${ic('rocket')}Set Tako up</button></div>` : ''}</div><div class="rt"><button class="ib" data-do="pause" aria-label="${S.paused ? 'Go on' : 'Pause'}" title="${S.paused ? 'Go on' : 'Pause'}">${S.paused ? ic('play') : '<i class="pz"></i>'}</button><button class="ib" data-do="restart" aria-label="Start over" title="Start over">${ic('refresh')}</button><button class="ib" data-do="theme" aria-label="Dark or light" title="Dark or light">${ic(dark() ? 'sun' : 'moon')}</button><a class="btn p get" href="https://github.com/smilingbytes/tako-beta">Tako on GitHub</a></div>`;
}
function over() {
  const o = UI.over; if (UI.leader) {
    const cs = commands().filter(c => c.label), list = UI.leader === 'g' ? [...WORK_NAV, ...MORE_NAV].map(x => [x[3], x[1]]) : null;
    return `<div class="lead" role="dialog" aria-label="Keys">${list ? `<div><h4>Go to</h4>${list.map(x => `<button data-do="lkey ${x[0]}">${kbd(x[0])}${x[1]}</button>`).join('')}</div>` : `<div><h4>On this screen</h4><div class="ks">${cs.map(c => `<button data-do="key ${c.k}">${kbd(esc(KEYNAME[c.k] || c.k))}${c.label}</button>`).join('')}</div></div><div><h4>Everywhere</h4><div class="ks">${[['g', 'go to…'], ['N', 'new task'], ['p', 'find anything'], ['y', 'dark or light']].map(x => `<button data-do="lkey ${x[0]}">${kbd(x[0])}${x[1]}</button>`).join('')}</div></div>`}</div>`;
  }
  if (!o) return '';
  const own = M.dialog(o); if (own) return `<div class="veil" data-do="shut"></div>${own}`;
  const mine = M.items(o); if (mine) mine[1] = mine[1].filter(x => `${x[2]} ${x[3]} ${x[4]}`.toLowerCase().includes(o.q.toLowerCase()));
  const items = mine ? mine[1] : o.kind === 'add' ? S.sessions.filter(s => `${NAME(s.agent)} ${s.task.key} ${s.task.title}`.toLowerCase().includes(o.q.toLowerCase())).sort((a, b) => (a.state === 'done') - (b.state === 'done') || b.last - a.last).slice(0, 30).map(s => [`toggle ${s.id}`, av(s.agent, 28), NAME(s.agent), `${s.task.key} ${s.task.title}`, UI.panes.includes(s.id) ? 'On screen' : s.state === 'done' ? 'Finished' : s.state === 'wait' ? 'Asks you' : 'Working'])
    : [...WORK_NAV.map(x => [`go ${x[0]}`, ic(x[2]), x[1], '', 'Screen']), ...MORE_NAV.map(x => [x[0] === 'agents' ? 'ag' : `go ${x[0]}`, ic(x[2]), x[1], '', 'Screen']), ['go usage', ic('usage'), 'Usage', '', 'Screen'], ['setup', ic('rocket'), 'First-time setup', '', 'Command'], ['create', ic('plus'), 'Create project', '', 'Command'], ...[['general', 'General'], ['automation', 'Automation'], ['sessions', 'Sessions'], ['keys', 'Keybindings'], ['themes', 'Themes'], ['data', 'Data and daemon'], ['updates', 'Updates'], ['types', 'Task types'], ['workflows', 'Workflows'], ['templates', 'Prompt templates'], ['clis', 'Agent CLIs']].map(x => [`sec ${x[0]}`, ic('settings'), x[1], 'Settings', 'Settings']), ['new', ic('plus'), 'New task', '', 'Command'], ['theme', ic('sun'), 'Dark or light', '', 'Command'], ['restart', ic('refresh'), 'Start the demo over', '', 'Command'], ...S.tasks.map(t => [`task ${t.key}`, typeIcon(t), t.title, t.key, 'Task']).reverse(), ...AGENTS.map(a => [`ag ${a.id}`, av(a.id, 22), a.name, '', 'Agent'])].filter(x => `${x[2]} ${x[3]} ${x[4]}`.toLowerCase().includes(o.q.toLowerCase())).slice(0, 12);
  o.items = items; o.at = Math.max(0, Math.min(o.at, items.length - 1));
  return `<div class="veil" data-do="shut"></div><div class="dlg pal" role="dialog" aria-modal="true" aria-label="${mine ? mine[0] : o.kind === 'add' ? 'Add a session' : 'Find anything'}"><label class="srch">${ic('search')}<input id="pq" autocomplete="off" placeholder="${mine ? mine[0] : o.kind === 'add' ? 'Add a session to the screen' : 'Find a screen, task, agent or command'}" aria-label="Search"></label><div class="its">${items.map((x, i) => `<button class="${i === o.at ? 'on' : ''}" data-k="${esc(x[0])}" data-do="run ${i}">${x[1]}<b class="ell">${esc(x[2])}</b><span class="ell">${esc(x[3])}</span><em>${x[4]}</em></button>`).join('') || '<p class="none">Nothing found</p>'}</div></div>`;
}

// ---- drawing: change only what differs
const inNew = [];
function patch(a, b) {
  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && !(a.dataset.own != null && t.name === 'style')) a.removeAttribute(t.name);
  for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value) { a.setAttribute(t.name, t.value); if (t.name === 'value' && a.tagName === 'INPUT' && a !== document.activeElement) a.value = t.value; }
  if (a.tagName === 'TEXTAREA' && a.dataset.reg && a !== document.activeElement && a.value !== b.textContent) a.value = b.textContent;
  if (a.tagName === 'SELECT' && a.dataset.reg && a !== document.activeElement) { const v = b.querySelector('option[selected]'); if (v && a.value !== v.value) a.value = v.value; }
  if (a.dataset.own == null && a.dataset.spin == null) kids(a, b);
}
function kids(a, b) {
  const keyed = new Map(); for (const c of a.children) if (c.dataset.k) keyed.set(c.dataset.k, c);
  let cur = a.firstChild;
  for (const n of [...b.childNodes]) {
    const k = n.nodeType === 1 && n.dataset.k; let m = k ? keyed.get(k) : cur && !(cur.nodeType === 1 && cur.dataset.k) && cur.nodeName === n.nodeName ? cur : null;
    if (m && m.nodeName !== n.nodeName) m = null;
    if (m) { if (m === cur) cur = cur.nextSibling; else a.insertBefore(m, cur); if (k) keyed.delete(k); if (m.nodeType === 3) { if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue; } else if (m.nodeType === 1) patch(m, n); } else { a.insertBefore(n, cur); if (n.nodeType === 1) { if (n.dataset.in) inNew.push(n); inNew.push(...$$('[data-in]', n)); } }
  }
  while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
}
const morph = (el, html) => { const t = document.createElement('template'); t.innerHTML = html; kids(el, t.content); };
const IN = { up: [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], pop: [{ transform: 'scale(.6)' }, { transform: 'scale(1.35)' }, { transform: 'none' }] };
const later = []; const after = f => later.push(f);
const PAGES = { dashboard, 'needs-you': needsPage, tasks: tasksPage, task: taskPage, sessions: sessionsPage, activity: activityPage };
let lastPage = '', dirty = false;
function draw() {
  dirty = false; const main = $('#main'), where = UI.page + UI.task + (UI.page === 'agents' ? UI.agent : UI.page === 'settings' ? UI.sec : UI.page === 'setup' ? UI.setup?.step : ''), nav = lastPage !== where, move = !nav && !calm.matches, was = new Map();
  if (move) $$('[data-f]', main).forEach(e => was.set(e.dataset.f, e.getBoundingClientRect()));
  const stuck = new Map($$('[data-stick]', main).map(e => [e.dataset.stick, e.scrollHeight - e.scrollTop - e.clientHeight < 60]));
  document.body.dataset.size = size(); document.body.dataset.page = UI.page; document.body.classList.toggle('side', UI.side); document.body.classList.toggle('keys', !!UI.leader);
  inNew.length = 0; morph($('#top'), topbar()); morph($('#side'), sidebar()); morph(main, PAGES[UI.page]()); morph($('#stat'), status()); morph($('#over'), over());
  if (nav) { main.scrollTop = 0; const d = $('.dt', main); if (d) d.scrollTop = 0; const on = $('.lc .lci.on', main); if (on && size() === 'phone') on.parentElement.scrollLeft = on.offsetLeft - 60; lastPage = where; const w = [...WORK_NAV, ...MORE_NAV, ['usage', 'Usage'], ['setup', 'Setup']].find(x => x[0] === UI.page); document.title = `${w ? w[1] : UI.task} · Tako demo`; }
  $$('[data-stick]', main).forEach(e => { if (stuck.get(e.dataset.stick) !== false) e.scrollTop = e.scrollHeight; });
  if (move) { inNew.forEach(e => e.isConnected && e.animate(IN[e.dataset.in], { duration: e.dataset.in === 'pop' ? 500 : 320, easing: 'cubic-bezier(.2,.8,.3,1)' })); $$('[data-f]', main).forEach(e => { const o = was.get(e.dataset.f); if (!o) return; const r = e.getBoundingClientRect(), x = o.left - r.left, y = o.top - r.top; if (Math.abs(x) + Math.abs(y) > 3) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' }); }); }
  if (UI.page === 'dashboard') arms(); if (UI.page === 'activity') talks(); if (/setup|agents|settings/.test(UI.page)) M.wires();
  spin(); later.splice(0).forEach(f => f());
}
const redraw = () => { if (!dirty) { dirty = true; requestAnimationFrame(draw); } };
let sp = 0; const spin = () => $$('[data-spin]').forEach(e => e.textContent = '·✢✳✻✽✻✳✢'[sp % 8]);
// Draws at once, so that the next key already goes into the field.
function focusOn(q) { queueMicrotask(() => { draw(); const e = $(q); e?.focus(); if (e?.matches('input.fld')) e.select(); }); }
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 4200); }
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };

// ---- what a press does
const need = id => S.needs.find(n => n.id === +id), T = key => S.tasks.find(t => t.key === key), noteText = () => ($('#note')?.value || '').trim();
const DO = {
  go(p) { UI.side = UI.pin = false; UI.over = null; UI.leader = ''; UI.tour = UI.pm = false; if (p !== 'setup') UI.setup = null; UI.page = p; UI.task = null; if (p === 'sessions') tried('watch'); hashTo(p === 'agents' && UI.agent ? `agent-${UI.agent}` : p === 'settings' && UI.sec !== 'general' ? `settings-${UI.sec}` : p); }, tried(k) { tried(k); },
  task(k) { if (UI.page !== 'task') UI.from = UI.page; UI.over = null; UI.side = false; UI.page = 'task'; UI.task = k; UI.tab = T(k).tracks.length ? 'progress' : 'overview'; UI.stage = null; UI.ws = 0; UI.commit = null; hashTo(k.toLowerCase()); },
  back() { DO.go(UI.from || 'tasks'); }, diff(k) { DO.task(k); UI.tab = 'changes'; },
  pick(k) { if (UI.pick === k) return DO.task(k); UI.pick = k; if (size() === 'phone') after(() => $('#wf')?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' })); },
  need(id) { const again = UI.need === +id; UI.need = +id; if (size() === 'phone' && UI.page === 'needs-you' && !again) after(() => $('.det')?.scrollIntoView({ behavior: 'smooth' })); }, neednav(id) { UI.need = +id; DO.go('needs-you'); },
  answer(id, i) { const n = need(id); if (!n) return; const o = QUESTIONS[n.q].options[i]; tried('answer'); UI.pick = n.task.key; SIM.answer(n, o[0], o[1]); toast(o[1] === 'back' ? `${NAME(n.agent)} sends it back to Developer with your answer.` : `${NAME(n.agent)} goes on with your answer.`); },
  write(id) { UI.need = +id; if (UI.page !== 'needs-you') DO.go('needs-you'); focusOn('#note'); }, send(id) { const n = need(id), t = noteText(); if (!n) return; if (!t) return focusOn('#note'); tried('answer'); $('#note').value = ''; SIM.answer(n, t, 'go'); toast(`${NAME(n.agent)} goes on with your answer.`); },
  merge(id) { const n = need(id); if (!n) return; tried('merge'); SIM.merge(n); toast(`Merging ${n.task.key} into main.`); }, reject(id) { const n = need(id); if (!n) return; SIM.reject(n); toast(`${n.task.key} is archived. Nothing was merged.`); },
  changes(id) { const n = need(id); if (!n) return; const t = UI.page === 'needs-you' ? noteText() : ''; if (!t) { UI.need = +id; if (UI.page !== 'needs-you') DO.go('needs-you'); toast('Say what should change, then press Ask for changes.'); return focusOn('#note'); } $('#note').value = ''; SIM.changes(n, t); toast(`Developer starts again on ${n.task.key} with your note.`); },
  chart(x) { UI.chart = x; }, kind(x) { UI.kind = x; }, list(x) { UI.list = !!+x; }, start(k) { const t = T(k); if (t.state !== 'backlog') return; SIM.queue(t); toast(`${k} is in the queue.`); }, wsf(w) { UI.wsf = w && UI.wsf !== w ? w : null; },
  tab(x) { UI.tab = x; }, tset() { UI.tab = 'overview'; after(() => $('#tset')?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' })); }, ws(i) { UI.ws = +i; UI.stage = null; UI.tab = 'progress'; }, stage(i) { UI.stage = +i; }, gostage(r, i) { UI.ws = +r; UI.stage = +i; UI.tab = 'progress'; }, commit(id) { UI.commit = id; },
  agent(id) { const l = alive().filter(s => s.agent === id); if (!l.length) { const d = S.sessions.filter(s => s.agent === id).sort((a, b) => b.last - a.last)[0]; return d ? DO.session(d.id, 1) : DO.ag(id); } UI.panes = l.slice(0, 4).map(s => s.id); UI.focus = 0; UI.zoom = false; DO.go('sessions'); },
  session(id, only) { const at = UI.panes.indexOf(id); if (UI.page === 'sessions') { if (at >= 0) UI.focus = at; else if (size() !== 'phone' && UI.panes.length < 6 && !only) { UI.panes.push(id); UI.focus = UI.panes.length - 1; } else UI.panes[UI.focus] = id; } else { if (at < 0) UI.panes = [id, ...UI.panes.filter(x => alive().some(s => s.id === x))].slice(0, 1); UI.focus = Math.max(0, UI.panes.indexOf(id)); DO.go('sessions'); UI.pin = true; } },
  watchtask(k) { DO.opentask('watch', k); }, opentask(mode, k) { const l = S.sessions.filter(s => s.task.key === k), a = l.filter(s => s.state !== 'done'); UI.panes = (a.length ? a : l.slice(-1)).filter((s, i, x) => mode !== 'term' || x.findIndex(y => y.ws === s.ws) === i).map(s => s.id); UI.focus = 0; UI.zoom = false; UI.mode = mode; DO.go('sessions'); UI.pin = true; }, alltask(k) { const l = S.sessions.filter(s => s.task.key === k); UI.panes = l.slice(-4).map(s => s.id); UI.focus = UI.panes.length - 1; UI.zoom = false; },
  focus(i) { UI.focus = +i; }, off(i) { UI.panes.splice(+i, 1); UI.zoom = false; }, zoom(i) { UI.focus = +i; UI.zoom = !UI.zoom; }, swap(i, id) { const p = UI.panes.indexOf(id); if (p >= 0) { UI.panes.splice(+i, 1); UI.focus = UI.panes.indexOf(id); } else UI.panes[+i] = id; }, mode(m) { UI.mode = m; $$('[data-stick]').forEach(e => e.scrollTop = e.scrollHeight); after(() => $$('[data-stick]').forEach(e => e.scrollTop = e.scrollHeight)); }, layout(i) { UI.layout = +i; UI.zoom = false; }, add() { UI.over = { kind: 'add', q: '', at: 0 }; focusOn('#pq'); },
  toggle(id) { const p = UI.panes.indexOf(id); if (p >= 0) UI.panes.splice(p, 1); else if (size() === 'phone') { UI.panes = [id]; UI.over = null; } else { if (UI.panes.length > 5) UI.panes.shift(); UI.panes.push(id); UI.focus = UI.panes.length - 1; } },
  who(id) { UI.af = UI.af === id ? null : id; UI.more = 60; }, amenu() { UI.amenu = !UI.amenu; }, ak(...k) { k = k.join(' '); UI.ak.has(k) ? UI.ak.delete(k) : UI.ak.add(k); }, aclear() { UI.ak.clear(); UI.af = null; UI.aq = ''; UI.amenu = false; const q = $('#aq'); if (q) q.value = ''; }, agroup() { const g = ['Time', 'Task', 'Agent']; UI.ag = g[(g.indexOf(UI.ag) + 1) % 3]; }, aorder() { UI.ao = UI.ao === 'new' ? 'old' : 'new'; }, more() { UI.more += 60; },
  new() { UI.side = false; UI.tour = false; UI.leader = ''; UI.over = { kind: 'new' }; focusOn('#ask'); }, shut() { UI.over = null; }, run(i) { const x = UI.over?.items?.[i], add = UI.over?.kind === 'add'; if (!x) return; if (!add) UI.over = null; act(x[0]); }, find() { UI.leader = ''; UI.over = { kind: 'find', q: '', at: 0 }; focusOn('#pq'); },
  menu() { UI.side = !UI.side; }, leader() { UI.leader = UI.leader ? '' : ' '; }, lkey(k) { leaderKey(k); }, key(k) { UI.leader = ''; commands().find(c => c.k === k)?.run(); },
  tour() { UI.tour = !UI.tour; }, try(k) { UI.tour = false; if (k === 'task') return DO.new(); if (k === 'watch') { UI.mode = 'attach'; return DO.go('sessions'); } const n = S.needs.find(n => (k === 'merge') === (n.kind === 'merge')); if (n) UI.need = n.id; else toast(k === 'merge' ? 'Nothing is ready to merge yet. The next one comes soon.' : 'No agent has a question right now.'); DO.go('needs-you'); },
  pause() { S.paused = !S.paused; toast(S.paused ? 'Paused. Nothing moves until you go on.' : 'On we go.'); }, restart(calmer) { S = SIM.fresh(calmer); M.restart(); Object.assign(UI, { pick: null, need: null, panes: [], focus: 0, zoom: false, mode: 'attach', af: null, aq: '', find: '', wsf: null, shell: {}, card: null, over: null, leader: '' }); UI.ak.clear(); UI.tried.clear(); DO.go('dashboard'); toast('The demo starts over.'); },
  theme() { const t = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('tako-demo-theme', t); } catch { /* private mode */ } UI.follow = false; M.look(); },
};
const M = MANAGE({ $, $$, UI, DO, ic, av, btn, kbd, esc, md, A, size, toast, focusOn: q => focusOn(q), after: f => after(f), calm, stateOf, plural, agoW, getS: () => S, setS: s => { S = s; }, commands: () => commands(), dark: () => dark(), redraw: () => redraw(), kids, KEYNAME });
Object.assign(PAGES, M.pages);
const act = s => { const [f, ...a] = s.split(' '); DO[f]?.(...a); redraw(); };
let hashed = ''; function hashTo(h) { hashed = h; if (location.hash.slice(1) !== h) location.hash = h; }
function fromHash() { const h = location.hash.slice(1).toLowerCase(); if (h === hashed && lastPage) return; hashed = h; const t = T(h.toUpperCase()); if (t) DO.task(t.key); else if (h.startsWith('agent-') && A[h.slice(6)]) DO.ag(h.slice(6)); else if (h === 'agents') DO.ag(); else if (h.startsWith('settings')) DO.sec(h.slice(9) || 'general'); else if (h === 'setup') DO.setup(); else if (h === 'show-setup') DO.toursetup(); else if (h === 'show-how') DO.tourhow(); else if (h === 'show-workflow') DO.tourflow(); else if (PAGES[h] && h !== 'task') DO.go(h); else if (!lastPage) UI.page = 'dashboard'; redraw(); }
function leaderKey(k) { const l = UI.leader; UI.leader = ''; if (l === 'g') { const x = [...WORK_NAV, ...MORE_NAV].find(x => x[3] === k); if (x) x[0] === 'agents' ? DO.ag() : DO.go(x[0]); } else if (k === 'g') UI.leader = 'g'; else if (k === 'N') DO.new(); else if (k === 'p') DO.find(); else if (k === 'y') DO.theme(); else commands().find(c => c.k === k)?.run(); redraw(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) { if (UI.leader || UI.amenu || UI.tour || UI.pm) { if (!e.target.closest('.lead,.menu')) { UI.leader = ''; UI.amenu = UI.tour = UI.pm = false; redraw(); } } return; }
  if (b.dataset.do.startsWith('focus') && e.target.closest('input')) { UI.focus = +b.dataset.do.split(' ')[1]; return redraw(); }
  if (b.dataset.do.startsWith('focus') && String(getSelection())) return;
  if (b.tagName === 'BUTTON' && b.type === 'submit' && b.form) e.preventDefault(); act(b.dataset.do);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'newtask') { const v = $('#ask').value.trim(); if (!v) { toast('Type what you want done first.'); return $('#ask').focus(); } UI.nf = UI.over?.f; UI.over = null; const o = UI.nf || {}, t = SIM.handIn(v, { ...o, waits: (o.waits || '').toUpperCase().split(/[\s,]+/).map(k => T(k)).filter(Boolean) }); tried('task'); UI.card = t.key; DO.go('tasks'); toast(o.first ? `${t.key} started. Analyst has a question for you first.` : `${t.key} started. Writer writes it up.`); after(() => $('.sel')?.scrollIntoView({ block: 'nearest', inline: 'center' })); return redraw(); }
  const s = S.sessions.find(s => s.id === f.dataset.type), i = $('input', f), v = i.value.trim(); if (!v) return; i.value = '';
  if (UI.mode === 'term') { const c = Object.keys(SHELL).find(c => v === c || v.startsWith(c + ' ')); (UI.shell[s.id] ||= []).push(`<b>$ ${esc(v)}</b>`, esc(c ? SHELL[c](s, v) : `${v.split(' ')[0]}: not in this demo. Try help.`)); } else { if (s.state === 'wait') tried('answer'); SIM.type(s, v); }
  const body = f.previousElementSibling; body.scrollTop = body.scrollHeight; redraw();
});
document.addEventListener('input', e => { const v = e.target.value; if (e.target.id === 'find') UI.find = v; else if (e.target.id === 'aq') { UI.aq = v; UI.more = 60; } else if (e.target.id === 'pq' && UI.over) { UI.over.q = v; UI.over.at = 0; } else return; redraw(); });
document.addEventListener('keydown', e => {
  const f = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), o = UI.over;
  if ((e.ctrlKey || e.metaKey) && /^[pk]$/.test(e.key)) { e.preventDefault(); DO.find(); return redraw(); }
  if (UI.rebind && !f && !/^(Control|Shift|Alt|Meta|Tab)$/.test(e.key)) { e.preventDefault(); const [w, k] = UI.rebind; if (e.key !== 'Escape') { const clash = KEYS[w].find(x => x[0] !== k && (UI.map[w]?.[x[0]] || x[0]) === e.key); if (clash || /^( |g|p)$/.test(e.key) && /^( |g)$/.test(e.key)) { toast(clash ? `That key does “${clash[1]}” here already.` : 'That key works everywhere, so it stays.'); return; } (UI.map[w] ||= {})[k] = e.key; if (e.key === k) delete UI.map[w][k]; toast('Changed. Try it on that screen.'); } UI.rebind = null; return redraw(); }
  if (e.key === 'Escape') { if (o) UI.over = null; else if (UI.leader || UI.amenu || UI.tour || UI.side || UI.pm) { UI.leader = ''; UI.amenu = UI.tour = UI.side = UI.pm = false; } else if (f) e.target.blur(); else commands().find(c => c.k === 'Escape')?.run(); return draw(); }
  if (o) { if (o.items) { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); o.at = (o.at + d + o.items.length) % o.items.length; after(() => $('.its .on')?.scrollIntoView({ block: 'nearest' })); redraw(); } else if (e.key === 'Enter' && e.target.id === 'pq') { e.preventDefault(); DO.run(o.at); redraw(); } } if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && o.kind === 'new') $('#newtask').requestSubmit();
    if (e.key === 'Tab') { const l = $$('.dlg button,.dlg input,.dlg textarea,.dlg select'), x = l.indexOf(document.activeElement), n = x + (e.shiftKey ? -1 : 1); if (n < 0 || n >= l.length) { e.preventDefault(); l[(n + l.length) % l.length].focus(); } } return; }
  if (f) { if (e.key === 'Enter' && e.target.id === 'note' && (e.ctrlKey || e.metaKey)) { const n = selNeed(); n && (n.kind === 'merge' ? DO.changes(n.id) : DO.send(n.id)); redraw(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (UI.leader) { if (e.key.length === 1 || e.key === 'Enter') { e.preventDefault(); if (e.key === ' ') UI.leader = ''; else leaderKey(e.key); redraw(); } return; }
  const onBtn = e.target.closest?.('button,a,[role=button]'); if (onBtn && (e.key === 'Enter' || e.key === ' ')) { if (onBtn.tagName === 'DIV') { e.preventDefault(); act(onBtn.dataset.do); } return; }
  if (e.key === ' ') { e.preventDefault(); UI.leader = ' '; return redraw(); } if (e.key === 'g') { UI.leader = 'g'; return redraw(); }
  const k = { ArrowLeft: 'h', ArrowRight: 'l', ArrowDown: 'j', ArrowUp: 'k' }[e.key] || e.key, c = commands().find(c => c.k === k); if (c) { e.preventDefault(); c.run(); redraw(); }
});
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const h = e.target.closest?.('[data-hov]'), v = h ? h.dataset.hov.split(' ') : null; if (String(v) !== String(UI.hover)) { UI.hover = v; if (UI.page === 'dashboard') arms(); } });
let dragging; document.addEventListener('dragstart', e => { const c = e.target.closest?.('.kc'); if (c) { dragging = c.dataset.k; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragging); } });
const dropOn = e => dragging && e.target.closest?.('[data-drop="Backlog"],[data-drop="Queued"],[data-drop="Running"]');
document.addEventListener('dragover', e => { const d = dropOn(e); $$('.drop').forEach(x => x.classList.toggle('drop', x === d)); if (d) { e.preventDefault(); d.classList.add('drop'); } });
document.addEventListener('drop', e => { const d = dropOn(e); if (!d) return; e.preventDefault(); const t = T(dragging); dragging = null; if (d.dataset.drop === 'Backlog') { if (t.state === 'queue') SIM.unqueue(t); } else if (t.state === 'backlog') DO.start(t.key); redraw(); });
document.addEventListener('dragend', () => { dragging = null; $$('.drop').forEach(x => x.classList.remove('drop')); });
document.addEventListener('focusin', redraw); document.addEventListener('focusout', redraw);
addEventListener('hashchange', fromHash); addEventListener('resize', redraw); calm.addEventListener('change', redraw); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { M.look(); redraw(); });
document.fonts?.ready.then(redraw);

SIM.on({ change: redraw, event(e) {
  if (/message|told|answer/.test(e.kind) && UI.page === 'activity') requestAnimationFrame(() => requestAnimationFrame(() => fly(e)));
  if (e.kind === 'merged') toast(`${e.task.key} is on main.`); if (e.kind === 'merge?' && UI.page !== 'needs-you') toast(`${e.task.key} is ready. It waits for your yes.`);
} });
try { const t = localStorage.getItem('tako-demo-theme'); if (t) document.documentElement.dataset.theme = t; } catch { /* private mode */ }
M.look(); new MutationObserver(() => { M.look(); redraw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const tour = TOUR({ $, $$, UI, DO, calm, redraw, draw: () => draw(), toast, esc, size, getS: () => S, T: k => T(k) });
fromHash(); setInterval(() => { if (!document.hidden) { SIM.tick(); M.upTick(); sp++; spin(); } }, 250); setInterval(() => { if (!document.hidden) redraw(); }, 1000);
}
