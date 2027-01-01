// The engine of the demo: it plays the story step by step, and lets the visitor answer, approve and hand in tasks.
// A step is an array: its kind first, then what belongs to it (see play()).
'use strict';

const SIM = (() => {
  const MIN = 60000, PACE = 3;
  const agent = Object.fromEntries(AGENTS.map(a => [a.id, a]));
  let S, hooks = { event() {}, change() {} };
  // What the settings say. The screens fill these in.
  const rules = { ask: () => 'merge', max: () => CFG.max, profile: () => 'balanced', flowId: (t, ws) => t.own?.flow?.[ws] && WORKFLOWS[t.own.flow[ws]] ? t.own.flow[ws] : TYPES[t.type].flow, flow: (t, p, ws) => WORKFLOWS[rules.flowId(t, ws)][p], after() {} };
  const workOf = tr => WORK[tr.task.work][tr.ws] || Object.values(WORK[tr.task.work])[0], isBuild = s => s.name === 'Build' || s.name === 'Fix';

  // The same "random" numbers on every visit, so the pictures and the page agree.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = () => Array.from({ length: 7 }, () => '0123456789abcdef'[Math.floor(rnd() * 16)]).join('');

  // Stages that work like another one.
  const AS = { 'Analyze Bug': 'Analyze', 'Analyze Changes': 'Analyze', Investigate: 'Analyze', Fix: 'Build', 'Run Checks': 'Test', 'Review Code': 'Review', 'Second Review': 'Review' }, EARLY = ['Write Tests', 'Regression Test', 'Pin Behaviour'];
  const cost = { think: 2, say: 2.4, read: 1.8, bash: 2.8, tests: 3.4, edit: 3.2, commit: 1.6, msg: 1.4, from: 4.5, status: .8, met: .8, question: .5 };

  // ---- what an agent does in one stage
  function stageScript(tr, stage, again) {
    const t = tr.task, w = workOf(tr), lang = tr.ws === 'api' ? 'api' : 'web';
    const test = bad => ['tests', bad ? pyTests(w.tests[2].match(/\d+/)[0] | 0, bad) : w.tests, !!bad];
    const files = [w.code, w.proof].map(c => [c[0], c[2].filter(l => l[0] === '+').length, c[2].filter(l => l[0] === '-').length]);
    const stat = ['bash', 'git diff main --stat', [...files.map(f => ` ${f[0]} | ${f[1] + f[2]} ${'+'.repeat(Math.min(9, f[1]))}${'-'.repeat(Math.min(5, f[2]))}`), ` ${files.length} files changed, ${files[0][1] + files[1][1]} insertions(+)`]];
    if (again) return ({
      Build: [['say', again.say], ['read', w.code[0], w.read[1] + 8], ['edit', again.file, 30, again.diff], ['tests', w.tests], ['commit', again.commit, [again.file]], ['done', again.built]],
      Test: [['status', 'trying the new part'], ['tests', w.tests], ['say', 'The new part works, and everything from before still holds.'], ['done', 'The new part works, and everything from before still holds.']],
      Review: [stat, ['say', "That was the missing part. I'm happy with it."], ['done', 'The missing part is there. Good to merge.']],
      Validate: [['tests', w.tests], ['say', 'I checked every line of the request against the committed work.'], ['done', 'Everything that was asked for holds on the committed work.']],
    })[AS[stage] || stage] || [['status', 'looking at what changed'], ['done', 'Nothing else has to change here.']];
    const early = [['status', 'writing the test first'], ['edit', ...w.proof], test(lang === 'api' ? `FAIL: ${(w.proof[2].join(' ').match(/test_\w+/) || ['test_new'])[0]}` : ''), ['commit', 'Add a test for it', [w.proof[0]]], ['done', 'The new test fails for the right reason. Now it can be built.']], had = tr.stages.some(s => EARLY.includes(s.name) && s.state === 'done');
    return (EARLY.includes(stage) ? early : {
      Reproduce: [['status', 'trying it as the customer did'], ['bash', "python3 -c \"from shop.cart import Line, total; print(total([Line('Dune', 2000)], discount=0.1))\"", ['1620']], ['say', 'A cart of 20.00 with 10% off costs 16.20. It should be 18.00.'], ['done', '20.00 with 10% off costs 16.20 in place of 18.00.']],
      Analyze: [['read', ...w.read], ...(w.grep ? [['bash', ...w.grep]] : []), ['say', w.find], ['think', lang === 'api' ? 'Nothing else calls it, so the change can stay in one place.' : 'The styles are shared, so I should look at the other pages too.'], ['done', w.find]],
      Plan: [['think', 'What is the smallest change that does all of it?'], ['say', w.plan], ['status', 'writing the plan'], ['done', w.plan]],
      Build: t.work === 'csv' && tr.ws === 'web' ? [
        ['status', 'adding the button'], ['read', ...w.read], ['say', "The button needs the export's address. The API side is being built right now, so I'll ask instead of guessing."],
        ['msg', 'lead', 'What is the address of the export? I want to link to it from the orders page.'],
        ['from', 'lead', 'GET /orders/export?day=2026-05-02. It answers text/csv, so a plain link works.'],
        ['say', 'A plain link it is, no script needed.'], ['edit', ...w.code], ['edit', ...w.proof], ['tests', w.tests],
        ['say', "The button downloads the day that is open. I'm checking how it looks on a narrow screen before I commit."], ['bash', 'node tools/shot.js orders --width 400', ['wrote /tmp/orders-400.png']], ['met', t.criteria.length], ['commit', w.commit, [w.code[0], w.proof[0]]], ['done', w.built]]
        : had ? [['status', 'writing the fix'], ['read', ...w.read], ['edit', ...w.code], ['tests', w.tests], ['met', 1], ['commit', w.commit, [w.code[0]]], ['say', w.built], ['done', w.built]]
        : [['status', tr.ws === 'api' ? 'writing the test first' : 'building it'], ['edit', ...w.proof], test(lang === 'api' ? `FAIL: ${(w.proof[2].join(' ').match(/test_\w+/) || ['test_new'])[0]}` : ''), ['say', lang === 'api' ? 'The new test fails for the right reason. Now the code.' : 'Now the page itself.'], ['edit', ...w.code], ['tests', w.tests], ['met', 1], ['commit', w.commit, [w.code[0], w.proof[0]]], ['say', w.built], ['done', w.built]],
      Test: t.work === 'csv' && tr.ws === 'api' ? [
        ['status', 'trying a day with 40,000 orders'], ['tests', w.tests], ['bash', "python3 - <<'PY' …", ['40,000 orders: 0.2 s, 0.2 MB at most']],
        ['say', 'A busy day is fast and stays small. Next: names with quotes and line breaks in them.'], ['bash', 'python3 tools/try_names.py', ['"Lind, Karin"   ok', '"O\'Neill ""Jo"""   ok']],
        ['msg', 'developer', 'An empty day gives a file with the header only. Is that what the page expects?'], ['from', 'developer', 'Yes. The button is always there, and an empty day is an empty file.'],
        ['say', w.saw], ['met', 1], ['done', w.saw]]
        : [['status', 'trying to break it'], ['tests', w.tests], ['bash', tr.ws === 'api' ? 'python3 tools/try_edges.py' : 'node tools/shot.js --all', [tr.ws === 'api' ? '12 cases, 12 ok' : '6 pages, 3 widths: nothing overlaps']], ['say', w.saw], ['met', t.criteria.length], ['done', w.saw]],
      Review: t.work === 'lock' ? [
        stat, ['read', ...w.read], ['say', 'The lock itself is right, and the clock is passed in, so the tests are quick.'],
        ['say', "One thing the task doesn't say: someone else can now lock a customer out on purpose. The customer should probably hear about it, so I'm asking before I pass this."], ['question', 'email'],
        ['say', 'Good, then the page is enough and this can pass.'], ['done', 'Good to merge. No email, as you decided.']]
        : [['status', 'reading the change'], stat, ['think', 'Would I understand this in a year?'], ['say', w.look], ['done', w.look]],
      Validate: [['tests', w.tests], ['say', 'I checked every line of the request against the committed work.'], ['met', t.criteria.length], ['done', 'Everything that was asked for holds on the committed work.']],
      'Write Feedback': [['status', 'writing it down'], ['say', 'Three notes, the one that matters most first.'], ['done', 'The feedback is written, and nothing in it stops the merge.']],
      'Human Approval': [['question', 'gate'], ['done', 'You said yes.']],
    }[AS[stage] || stage] || [['status', stage.toLowerCase()], ['read', ...w.read], ['say', 'Done as the stage says.'], ['done', 'Done as the stage says.']]).filter(s => s[0] !== 'tests' || s[1]);
  }

  // ---- records
  const emit = e => { e.id = ++S.ids; S.events.push(e); if (S.live) hooks.event(e); };
  function session(task, ws, who, at) {
    const id = [task.key, ws || 'task', who].join('.').toLowerCase();
    let s = S.sessions.find(s => s.id === id);
    if (!s) S.sessions.push(s = { id, task, ws, agent: who, steps: [], start: at, state: 'run', doing: '', tokens: 9 });
    return s;
  }
  const log = (s, step, at) => { s.steps.push({ id: ++S.ids, at, k: step[0], a: step.slice(1) }); s.last = at; };
  const busy = id => S.tasks.reduce((n, t) => n + t.tracks.filter(tr => tr.cur && tr.cur.agent === id && tr.cur.state !== 'done').length, 0);
  const who = role => AGENTS.filter(a => a.role === role && !a.off).sort((a, b) => a.rank - b.rank).map(a => a.id), first = role => who(role)[0] || who('lead')[0] || 'lead';
  // The other tasks an agent has in its hands. It takes no more than its sessions allow, and one less while a show plays.
  const hands = (id, t) => S.tasks.filter(x => x !== t && x.tracks.some(tr => tr.cur && tr.cur.agent === id && tr.cur.state !== 'done')).length;
  const room = (id, t) => hands(id, t) < (S.fast && S.fast !== t.key ? 1 : agent[id].live);
  const free = (role, t) => who(role).find(id => room(id, t)) || (who(role).length ? null : first(role));
  const pick = role => { const l = who(role); return l.find(id => !busy(id)) || l.find(id => busy(id) < agent[id].live) || first(role); };

  function startStage(tr, i, at, again) {
    const before = tr.stages[i - 1], st = tr.stages[i];
    const who = again && st.agent ? st.agent : st.joined && before.agent ? before.agent : S.live && free(st.role, tr.task) || pick(st.role);
    Object.assign(st, { agent: who, state: 'run', start: at, end: 0, tries: st.tries + 1 });
    tr.at = i; tr.cur = st; tr.script = stageScript(tr, st.name, tr.again); tr.i = 0; tr.next = at + 900 * PACE;
    const s = session(tr.task, tr.ws, who, at); Object.assign(s, { state: 'run', stage: st.name, doing: 'Reading the task', end: 0 }); tr.session = s;
    const from = again ? again.from : before && before.agent, note = again ? again.note : before && before.summary;
    log(s, ['stage', st.name, from, note], at);
    if (from && from !== who) emit({ at, kind: 'handoff', agent: from, to: who, task: tr.task, ws: tr.ws, stage: st.name, text: note, back: !!again });
    else emit({ at, kind: 'stage', agent: who, task: tr.task, ws: tr.ws, stage: st.name });
  }

  const nextNo = () => S.tasks.reduce((n, t) => Math.max(n, t.no), 0) + 1;
  function need(n) { S.needs.push({ id: ++S.ids, ...n }); S.needs.sort((a, b) => a.at - b.at); }

  // ---- one step of a track
  function play(tr, at) {
    const s = tr.session, t = tr.task, [k, ...a] = tr.extra.length ? tr.extra.shift() : tr.script[tr.i++];
    const ev = o => emit({ at, agent: s.agent, task: t, ws: tr.ws, ...o });
    s.tokens += 1 + rnd() * 3; if (S.live) S.tokens += 1500 + rnd() * 4200;
    if (k !== 'done' && k !== 'from') log(s, [k, ...a], at);
    if (k === 'say') s.doing = a[0].replace(/[`*]/g, '');
    else if (k === 'think') s.doing = 'Thinking';
    else if (k === 'status') s.doing = a[0][0].toUpperCase() + a[0].slice(1);
    else if (k === 'read') s.doing = `Reading ${a[0]}`;
    else if (k === 'bash') { s.doing = `Running ${a[0].split(' ').slice(0, 3).join(' ')}`; ev({ kind: 'run', text: a[0] }); }
    else if (k === 'tests') { s.doing = 'Running make test'; ev({ kind: 'tests', bad: a[1], text: a[0].find(l => /Ran|tests/.test(l)).replace('ℹ ', '').replace(/ in .*/, '') }); }
    else if (k === 'edit') { s.doing = `Editing ${a[0]}`; ev({ kind: 'edit', file: a[0], plus: a[2].filter(l => l[0] === '+').length, minus: a[2].filter(l => l[0] === '-').length }); tr.edits.push(a); }
    else if (k === 'commit') { const c = { id: hash(), text: a[0], at, agent: s.agent, ws: tr.ws, edits: tr.edits.splice(0), tries: tr.cur.tries }; t.commits.push(c); s.doing = 'Committed'; ev({ kind: 'commit', text: a[0], hash: c.id }); }
    else if (k === 'met') { const n = Math.min(t.criteria.length, Math.max(t.met, a[0])); if (n > t.met || a[0] >= t.criteria.length) { const up = n > t.met; t.met = n; if (up) ev({ kind: 'met', text: `${n} of ${t.criteria.length}` }); } }
    else if (k === 'msg') {
      s.doing = `Asked ${agent[a[0]].name} something`; tr.sent = { at, kind: 'message', agent: s.agent, to: a[0], task: t, ws: tr.ws, text: a[1], state: 'Delivered' }; emit(tr.sent);
      const other = S.sessions.find(o => o.task === t && o.agent === a[0]); if (other) log(other, ['from', s.agent, a[1]], at);
    } else if (k === 'from') {
      if (tr.sent) tr.sent.state = 'Read';
      log(s, [k, ...a], at); s.doing = 'Reading the answer'; emit({ at, kind: 'message', agent: a[0], to: s.agent, task: t, ws: tr.ws, text: a[1], state: 'Read' });
      const other = S.sessions.find(o => o.task === t && o.agent === a[0]); if (other) log(other, ['msg', s.agent, a[1]], at);
    } else if (k === 'question') {
      s.state = tr.cur.state = 'wait'; s.doing = 'Asks: ' + QUESTIONS[a[0]].text; tr.wait = true;
      need({ kind: 'question', q: a[0], task: t, ws: tr.ws, agent: s.agent, tr, at }); ev({ kind: 'question', text: QUESTIONS[a[0]].text });
    } else if (k === 'done') return finish(tr, a[0], at);
    const next = tr.extra[0] || tr.script[tr.i];
    tr.next = at + (next ? (cost[next[0]] || 1) * (.75 + rnd() * .6) * 1000 * PACE * (S.fast === t.key ? S.slow ? .9 : .13 : t.mine ? .6 : 1) : 0);
  }

  function finish(tr, text, at) {
    Object.assign(tr.cur, { state: 'done', end: at, summary: text });
    log(tr.session, ['done', text], at); Object.assign(tr.session, { state: 'done', end: at, doing: text.replace(/[`*]/g, '') });
    if (tr.cur.name === 'Plan' && S.live && rules.ask(tr.task) === 'step') {
      const s = tr.session; tr.wait = true; s.state = 'wait'; s.doing = 'Asks: ' + QUESTIONS.plan.text; log(s, ['question', 'plan'], at);
      need({ kind: 'question', q: 'plan', task: tr.task, ws: tr.ws, agent: s.agent, tr, at }); emit({ at, kind: 'question', agent: s.agent, task: tr.task, ws: tr.ws, text: QUESTIONS.plan.text }); return;
    }
    if (tr.at + 1 < tr.stages.length) { tr.goes = at + (S.fast === tr.task.key ? 700 : 1100); return; }
    tr.done = true; tr.cur = null;
    emit({ at, kind: 'ready', agent: tr.session.agent, task: tr.task, ws: tr.ws });
    if (tr.task.tracks.every(x => x.done)) { tr.task.state = 'trying'; tr.task.tryAt = at + 2600; }
  }

  function askMerge(t, at) {
    if (S.live && rules.ask(t) === 'stuck') { t.met = t.criteria.length; t.state = 'merging'; t.mergeAt = at + 1500; t.alone = true; return emit({ at, kind: 'alone', agent: 'tako', task: t }); }
    t.state = 'merge'; t.met = t.criteria.length; need({ kind: 'merge', task: t, agent: null, at });
    emit({ at, kind: 'merge?', agent: 'tako', task: t });
  }

  function makeTask([no, title, type, priority, work, ws, goal, criteria], x = {}) {
    return { no, key: `${S.key}-${no}`, title, type, priority, work, workspaces: ws, goal, criteria, met: 0, state: 'backlog', tracks: [], commits: [], created: Date.now(), ...x };
  }
  function start(t, at) {
    t.state = 'run'; t.started = at; t.profile = S.live ? rules.profile(t) : 'balanced'; t.flow = WORKFLOWS[rules.flowId(t, t.workspaces[0])].name;
    t.tracks = t.workspaces.map(ws => ({ task: t, ws, at: 0, flow: WORKFLOWS[rules.flowId(t, ws)].name, stages: rules.flow(t, t.profile, ws).map(([name, role, joined]) => ({ name, role, joined, state: 'todo', tries: 0 })), edits: [], extra: [], i: 0 }));
    emit({ at, kind: 'start', agent: 'tako', task: t });
    t.tracks.forEach((tr, i) => startStage(tr, 0, at + i * 400));
  }

  // ---- what happened before the visitor came
  function rewind(t, ago, stops) {
    const now = Date.now(); start(t, now - ago * MIN);
    t.tracks.forEach((tr, x) => {
      const [stage, steps] = stops[x]; let at = now - ago * MIN + 3000, end = now - 9000 - x * 4000;
      // Times run evenly through the stages that are done, and the open stage ends just now.
      const total = tr.stages.slice(0, stage).reduce((n, st) => n + stageScript(tr, st.name).length, 0) + steps, gap = (end - at) / (total + 1);
      for (let i = 0; i <= stage && !tr.done; i++) {
        if (i) startStage(tr, i, at);
        const n = i < stage ? tr.script.length : Math.min(steps, tr.script.length);
        for (let j = 0; j < n; j++) { at += gap * (.7 + rnd() * .6); play(tr, Math.min(at, end)); }
      }
      tr.goes = 0; if (!tr.done) tr.next = now + 1500 + x * 1700 + rnd() * 1500;
    });
  }

  function fresh(calmer) {
    seed = 7; const now = Date.now();
    S = { key: 'BOOK', ids: 0, tasks: [], sessions: [], events: [], needs: [], decided: [], live: false, calm: !!calmer, paused: false, tokens: 2.1e6, time: 3.25 * 60 * MIN, more: true, week: 13, last: now, begun: now, queueAt: now + 6000, later: 0 };
    DONE.forEach((title, i) => S.tasks.push(makeTask([i + 1, title, /^(Fix|Stop|Round)/.test(title) ? 'bug' : 'feature', 3, 'small', [i % 4 === 1 ? 'web' : 'api'], title + '.', [title + '.']], { state: 'done', met: 1, doneAt: now - (DONE_DAYS[i] * 24 * 60 + 56 + i * 7) * MIN })));
    TASKS.forEach(t => S.tasks.push(makeTask(t)));
    const T = n => S.tasks.find(t => t.no === n);
    rewind(T(14), 66, [[5, 99]]); T(14).state = 'run';
    shift(T(14), 38); askMerge(T(14), now - 38 * MIN); S.needs = S.needs.filter(n => n.kind === 'merge');
    rewind(T(15), 52, [[4, 5]]); shift(T(15), 35); S.needs.find(n => n.q).at = now - 35 * MIN;
    rewind(T(16), 41, [[3, 4], [2, 10]]);
    rewind(T(17), 9, [[0, 3], [0, 2]]);
    if (!calmer) { rewind(T(19), 21, [[2, 4]]); rewind(T(20), 13, [[1, 1]]); }
    const t = T(18); t.state = 'asks'; t.started = now - 36 * MIN; const w = session(t, null, 'writer', t.started);
    [['stage', 'Write the task', null, 'Email customers a receipt after they pay'], ['bash', "grep -rn 'mail' shop | head -3; git ls-files shop", ['shop/auth.py', 'shop/books.py', 'shop/cart.py', 'shop/orders.py']], ['say', "Nothing here sends mail yet, so I can't tell who sends the receipt. I'll ask."], ['question', 'sender']].forEach((s, i) => log(w, s, t.started + i * 12000));
    Object.assign(w, { state: 'wait', doing: 'Asks: ' + QUESTIONS.sender.text, stage: 'Write' });
    need({ kind: 'question', q: 'sender', task: t, agent: 'writer', at: now - 34 * MIN }); emit({ at: now - 34 * MIN, kind: 'question', agent: 'writer', task: t, text: QUESTIONS.sender.text });
    T(24).state = 'queue'; T(25).state = 'queue'; T(25).after = T(17);
    S.events.sort((a, b) => a.at - b.at); S.live = true;
    return S;
  }
  // A project with no tasks yet.
  function empty(key) { const now = Date.now(), old = S; S = { key, ids: 0, tasks: [], sessions: [], events: [], needs: [], decided: [], live: true, paused: false, tokens: 0, time: 0, week: 0, last: now, begun: now, queueAt: now, later: 99 }; const s = S; S = old; return s; }
  // Moves all that a task did into the past, by so many minutes.
  function shift(t, min) {
    const d = min * MIN, first = t.started, span = Date.now() - first, k = (span - d) / span, f = v => v && Math.round(first + (v - first) * k);
    S.events.filter(e => e.task === t).forEach(e => e.at = f(e.at)); t.commits.forEach(c => c.at = f(c.at));
    S.sessions.filter(s => s.task === t).forEach(s => { s.start = f(s.start); s.end = f(s.end); s.last = f(s.last); s.steps.forEach(x => x.at = f(x.at)); });
    t.tracks.forEach(tr => tr.stages.forEach(st => { st.start = f(st.start); st.end = f(st.end); }));
  }

  // Takes a small task that was done long ago off the board, so that the page doesn't grow for ever.
  function forget(t) { S.tasks = S.tasks.filter(x => x !== t); S.sessions = S.sessions.filter(s => s.task !== t); S.events = S.events.filter(e => e.task !== t); }

  // ---- the clock
  function tick() {
    const now = Date.now(), d = Math.min(now - S.last, 2000), slept = now - S.last - d; S.last = now; let moved = false;
    // A page in the background stands still: everything that was due moves on by the time it slept.
    const late = slept > 0 || S.paused ? (S.paused ? now - S.last + 250 : slept) : 0;
    if (late) { S.queueAt += late; S.tasks.forEach(t => { if (t.tryAt) t.tryAt += late; if (t.mergeAt) t.mergeAt += late; if (t.writeAt) t.writeAt += late; t.tracks.forEach(tr => { tr.next += late; if (tr.goes) tr.goes += late; }); }); }
    if (S.paused) return;
    for (const t of S.tasks) {
      if (t.writeAt && now > t.writeAt) { t.writeAt = 0; written(t, now); moved = true; }
      if (t.state === 'trying' && now > t.tryAt) { askMerge(t, now); moved = true; }
      if (t.state === 'merging' && now > t.mergeAt) { t.state = 'done'; t.doneAt = now; S.week++; emit({ at: now, kind: 'merged', agent: t.alone ? 'tako' : 'you', task: t }); rules.after(t, now); moved = true; }
      if (t.state === 'run') for (const tr of t.tracks) {
        if (tr.done || tr.wait) continue;
        S.time += d;
        if (tr.goes) { if (now > tr.goes && tr.back0) { if (room(tr.back0[0], t)) { const go = tr.back0[1]; tr.back0 = null; tr.goes = 0; go(now); } else tr.goes = now + 900; moved = true; } else if (now > tr.goes) { const nx = tr.stages[tr.at + 1]; if (!nx.joined && !free(nx.role, t)) { tr.goes = now + 900; tr.holds = first(nx.role); tr.session.doing = `${nx.name} waits for ${agent[tr.holds].name}`; } else { tr.goes = 0; tr.holds = null; startStage(tr, tr.at + 1, now); } moved = true; } } else if (now > tr.next) { play(tr, now); moved = true; }
      }
    }
    if (now > S.queueAt) {
      S.queueAt = now + 5000;
      const run = S.tasks.filter(t => t.state === 'run').length, ready = t => { while (t.after && /done|archived/.test(t.after.state)) t.after = t.waits?.shift(); return !t.after; }, queue = S.tasks.filter(t => t.state === 'queue').sort((a, b) => (b.mine || 0) - (a.mine || 0) || a.priority - b.priority);
      const next = queue.find(t => ready(t) && (S.fast !== t.key ? !S.calm && t.workspaces.every(w => free(rules.flow(t, rules.profile(t), w)[0][1], t)) : true));
      if (next && (run < rules.max() || S.fast === next.key)) { start(next, now); moved = true; }
      else if (!S.calm && S.more && !queue.some(ready) && run < rules.max()) { const [title, type, work, ws] = LATER[S.later++ % LATER.length], old = S.tasks.find(t => t.title === title); if (old && old.state === 'done') forget(old); if (!old || old.state === 'done') S.tasks.push(makeTask([nextNo(), title, type, 4, work, ws, title + '.', [title + '.']], { state: 'queue', own: { ask: 'stuck' } })); moved = true; }
    }
    if (moved) hooks.change();
  }

  // ---- what the visitor does
  const you = (o) => emit({ at: Date.now(), agent: 'you', ...o });
  function settle(n, what) { S.needs = S.needs.filter(x => x !== n); S.decided.unshift({ ...n, what, when: Date.now() }); }
  function sendBack(t, tr, note, x) {
    const now = Date.now(), from = x.from, i = Math.max(0, tr.stages.findIndex(isBuild));
    tr.stages.forEach((s, j) => { if (j >= i) s.state = 'todo'; }); tr.done = tr.wait = false; tr.back = { from: x.stage, note }; t.state = 'run';
    const w = workOf(tr), file = w.code[0];
    tr.again = { say: x.say, file, diff: x.diff, commit: x.commit, built: x.built };
    const dev = tr.stages[i].agent || first(tr.stages[i].role), go = at => startStage(tr, i, at, { from, note });
    if (room(dev, t)) return go(now);
    tr.at = Math.max(0, i - 1); tr.cur = tr.stages[tr.at]; tr.cur.state = 'done'; tr.goes = now + 900; tr.back0 = [dev, go]; tr.session.doing = `Sent back. Waits for ${agent[dev].name}`;
  }
  function answer(n, text, then) {
    const now = Date.now(), t = n.task; settle(n, text); you({ kind: 'answer', to: n.agent, task: t, ws: n.ws, text, about: QUESTIONS[n.q].text });
    if (n.q === 'task') { const skip = then === 'skip', w = S.sessions.find(s => s.task === t && s.agent === n.agent); if (w) { log(w, ['you', text], now); Object.assign(w, { state: 'done', end: now, doing: 'The task is written' }); } t.state = skip ? 'backlog' : 'queue'; t.started = 0; S.queueAt = now + 1500; }
    else if (n.q === 'goal') { const a = S.sessions.find(s => s.task === t && s.agent === 'analyst'); log(a, ['you', text], now); Object.assign(a, { state: 'done', end: now, doing: 'The goal is clear' }); t.goal += `\n${text}`; t.state = 'writing'; t.writeAt = now + 3600; S.sessions.find(s => s.task === t && s.agent === 'writer').doing = 'Writing the task'; }
    else if (n.q === 'plan') {
      const tr = n.tr; log(tr.session, ['you', text], now); Object.assign(tr.session, { state: 'done', end: now, doing: 'The plan is fine' }); tr.wait = false; tr.goes = now + 900; if (text !== QUESTIONS.plan.options[0][0]) tr.cur.summary += ` You added: ${text}`;
    } else if (n.q === 'gate') { const tr = n.tr; log(tr.session, ['you', text], now); tr.wait = false; tr.cur.state = tr.session.state = 'run'; tr.session.doing = 'Reading your answer'; tr.next = now + 1200; }
    else if (n.q === 'sender') {
      const w = S.sessions.find(s => s.task === t && s.agent === 'writer'); log(w, ['you', text], now);
      const skip = /skip/i.test(text); log(w, ['say', skip ? "Fine, I'll leave this one in the backlog." : `Thanks. Receipts come from ${/customer/i.test(text) ? "the customer's own shop" : text}. The task is written.`], now + 1);
      Object.assign(w, { state: 'done', end: now, doing: 'The task is written' }); t.state = skip ? 'backlog' : 'queue'; t.started = 0; S.queueAt = now + 2500;
      emit({ at: now + 1, kind: 'written', agent: 'writer', task: t });
    } else {
      const tr = n.tr; log(tr.session, ['you', text], now);
      if (then === 'back') {
        const note = 'Send the customer an email when their account is locked.'; tr.cur.summary = note;
        log(tr.session, ['say', "Right. That's a small addition, so I'm sending it back to Developer with your answer."], now + 1); Object.assign(tr.session, { state: 'done', end: now, doing: 'Sent it back with your answer' }); tr.cur.state = 'done'; tr.cur.end = now;
        sendBack(t, tr, note, { from: n.agent, stage: 'Review', say: 'One more thing for the lock: the customer should hear about it. I can send it right where the account locks.', commit: 'Email the customer when their account locks', built: 'The customer gets one email when their account is locked, with what to do next.', diff: ['         if account.wrong_tries >= TRIES:', '             account.locked_until = now + LOCKED_FOR', '+            mail.send(account.email, LOCKED, until=account.locked_until)'] });
      } else {
        if (text !== QUESTIONS[n.q].options[1][0]) { tr.script = [['say', `Understood: ${text}`], ['done', 'Good to merge, with your answer kept on the task.']]; tr.i = 0; }
        tr.wait = false; tr.cur.state = tr.session.state = 'run'; tr.session.doing = 'Reading your answer'; tr.next = now + 1800;
      }
    }
    hooks.change();
  }
  function merge(n) { settle(n, 'Merged'); n.task.state = 'merging'; n.task.mergeAt = Date.now() + 1500; you({ kind: 'approved', task: n.task }); S.queueAt = Date.now() + 3000; hooks.change(); }
  function changes(n, note) {
    const t = n.task, tr = t.tracks[0], text = note || 'Please add a comment that says why.'; settle(n, 'Asked for changes'); you({ kind: 'changes', to: (tr.stages.find(isBuild) || tr.stages[0]).agent, task: t, ws: tr.ws, text });
    sendBack(t, tr, text, { from: 'you', stage: 'Merge', say: `You asked: ${text} I'm on it.`, commit: 'Do what the review asked for', built: 'Your change is in, and every test still passes.', diff: [(tr.ws === 'api' ? '+# ' : '+// ') + text.slice(0, 70)] });
    hooks.change();
  }
  function reject(n) { settle(n, 'Rejected'); n.task.state = 'archived'; you({ kind: 'rejected', task: n.task }); hooks.change(); }
  function queue(t) { t.state = 'queue'; S.queueAt = Math.min(S.queueAt, Date.now() + 2500); you({ kind: 'queued', task: t }); hooks.change(); }
  function unqueue(t) { t.state = 'backlog'; hooks.change(); }
  // A task that came in from outside, such as an issue.
  function bring([title, type, ws], from, skip) { const t = makeTask([nextNo(), title, type, 3, 'small', ws.filter(w => WORKSPACES[w]).length ? ws.filter(w => WORKSPACES[w]) : [Object.keys(WORKSPACES)[0]], title + '.', [title + '.']], { state: skip ? 'queue' : 'backlog', from }); S.tasks.push(t); emit({ at: Date.now(), kind: 'came', agent: 'tako', task: t, text: from }); hooks.change(); return t; }
  function handIn(text, o = {}) {
    const now = Date.now(), line = text.trim().split('\n')[0].replace(/[.!]+$/, '').slice(0, 72), no = nextNo();
    const known = o.work && WORK[o.work].words;
    const t = makeTask([no, line[0].toUpperCase() + line.slice(1), o.type || (/\b(fix|bug|broken|wrong|crash)/i.test(text) ? 'bug' : 'feature'), o.pri ?? 2, known ? o.work : 'yours', o.ws?.length ? o.ws : [WORKSPACES.web ? 'web' : Object.keys(WORKSPACES)[0]], known ? known[0] : text.trim().slice(0, 400), known ? known[1] : ['It does what the request says.', 'What worked before still works.']], { by: { type: o.type ? 'you' : 'ai', pri: o.pri != null ? 'you' : 'ai', ws: o.ws?.length ? 'you' : 'ai' }, state: 'writing', mine: 1, started: now, writeAt: now + (S.fast ? 2600 : 5200), own: { profile: o.profile, ask: o.ask }, waits: (o.waits || []).slice() }); t.after = t.waits.shift();
    if (S.fast) S.fast = t.key;
    S.tasks.push(t); const w = session(t, null, 'writer', now); log(w, ['stage', 'Write the task', 'you', text.trim().slice(0, 400)], now); log(w, ['read', 'README.md', 12], now + 1); Object.assign(w, { doing: 'Reading your request', stage: 'Write' });
    you({ kind: 'asked', to: 'writer', task: t, text: text.trim().slice(0, 400) });
    if (o.first) { const a = session(t, null, 'analyst', now); log(a, ['stage', 'Settle the goal', 'you', text.trim().slice(0, 400)], now); log(a, ['question', 'goal'], now + 1); Object.assign(a, { state: 'wait', stage: 'Ask', doing: 'Asks: ' + QUESTIONS.goal.text }); w.doing = 'Waits for your answer'; t.state = 'asks'; t.writeAt = 0; need({ kind: 'question', q: 'goal', task: t, agent: 'analyst', at: now + 1 }); emit({ at: now + 1, kind: 'question', agent: 'analyst', task: t, text: QUESTIONS.goal.text }); }
    hooks.change(); return t;
  }
  function written(t, now) {
    const w = S.sessions.find(s => s.task === t && s.agent === 'writer');
    log(w, ['say', 'Your request is clear, so I have no question. I wrote it up with a goal and two things to check.'], now); Object.assign(w, { state: 'done', end: now, doing: 'The task is written' });
    t.started = 0; emit({ at: now, kind: 'written', agent: 'writer', task: t });
    if (rules.ask(t) === 'step') { t.state = 'asks'; w.state = 'wait'; w.doing = 'Asks: ' + QUESTIONS.task.text; log(w, ['question', 'task'], now); need({ kind: 'question', q: 'task', task: t, agent: 'writer', at: now }); emit({ at: now + 1, kind: 'question', agent: 'writer', task: t, text: QUESTIONS.task.text }); }
    else { t.state = 'queue'; S.queueAt = now + 1500; }
  }
  // Words typed into an agent's terminal.
  function type(s, text) {
    const now = Date.now(), n = S.needs.find(n => n.kind === 'question' && n.task === s.task && n.agent === s.agent);
    if (n) { const i = QUESTIONS[n.q].options.findIndex(o => o[0].toLowerCase().startsWith(text.toLowerCase().slice(0, 3))); return answer(n, text, i >= 0 ? QUESTIONS[n.q].options[i][1] : 'go'); }
    log(s, ['you', text], now); you({ kind: 'told', to: s.agent, task: s.task, ws: s.ws, text });
    const tr = s.task.tracks.find(tr => tr.session === s && !tr.done && !tr.goes); if (tr) { tr.extra.push(['say', `Got it: "${text}" I'll take that in and carry on.`]); tr.next = Math.min(tr.next, now + 1600); } else log(s, ['say', `Got it: "${text}" I'll pass that on with the work.`], now + 1);
    hooks.change();
  }

  return { agent, rules, workOf, isBuild, first, who, empty, bring, use(s) { S = s; }, log: (t, kind, text) => emit({ at: Date.now(), agent: 'tako', task: t, kind, text }), busy, fresh, tick, answer, merge, changes, reject, queue, unqueue, handIn, type, get S() { return S; }, on: h => hooks = h };
})();
