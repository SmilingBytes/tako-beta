// Shows that play by themselves: a pointer moves over the real screens, presses what you would press, and says why.
'use strict';

const TOUR = ({ $, $$, UI, DO, calm, redraw, draw, toast, esc, size, getS, T }) => {
  const box = $('#tour'); let run = 0, now = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const text = (q, t) => $$(q).find(e => e.innerText.trim().startsWith(t));

  // where: what to point at. say: the words. press: false only points. type: what to type there. then: what to wait for.
  const my = () => T(getS().fast), lane = ws => my()?.tracks.find(t => t.ws === ws), rate = slow => { getS().slow = slow; };
  const SHOWS = {
    how: { name: 'How it works', steps: [
      { part: 'Create a task', go: () => { DO.restart(1); DO.go('tasks'); }, where: '.tasks .bar>.btn.p', say: 'One task, from your words to your main branch. It starts with New task, from any screen.' },
      { where: '#ask', type: 'Let customers add a gift note to an order', say: 'Say what you want in your own words. One line is enough.' },
      { where: '[data-do="nt type"]', press: false, say: 'You can press Start now. The Writer reads your words and picks the type, the priority and the workspaces.' },
      { part: 'Set it for one task', where: '[data-do="nt profile"]', say: 'Auto takes the profile from your settings. To use fewer tokens on this task, open it…' },
      { where: '[data-do="ntset profile economy"]', say: '…and pick Economy: smaller models and fewer stages, for this task only.' },
      { where: '[data-do="nt ask"]', say: 'The same for when Tako asks you.' },
      { where: '[data-do="ntset ask step"]', say: 'At every step: you read the written task before anyone starts on it.' },
      { where: '[data-do="nt more"]', say: 'Under More you can pick the workspaces yourself.' },
      { where: '[data-do="ntset ws api"]', say: 'This one needs the API…' },
      { where: '[data-do="ntset ws web"]', say: '…and the web pages.' },
      { go: () => { getS().fast = true; rate(false); UI.over.f.work = 'gift'; }, where: '#newtask footer .btn.p', say: 'Start. The Writer turns it into a short task.', then: () => my()?.state === 'asks', max: 9000 },
      { part: 'What Tako picks by itself', go: () => { UI.kind = 'all'; UI.need = getS().needs.find(n => n.task === my())?.id; DO.go('needs-you'); }, where: '.det h2', press: false, say: 'The task is written: a goal and two checks. It waits for you in Needs you.' },
      { where: '.rvl .og.ai', press: false, say: 'AI means that the Writer picked it: your words sound like a feature.' },
      { where: '.rvl .og.up', press: false, say: 'Inherited means that it comes from your settings. A feature goes through Standard Development.' },
      { where: '#f-rv-flow-api', choose: () => 'tdd', say: 'You can change the workflow for this task alone. In the API we want the tests first.' },
      { where: '.det .end .btn.p', say: 'Start. Now the agents take over.', then: () => my()?.tracks.length, max: 9000 },
      { part: 'Check its progress', go: () => { rate(true); DO.task(getS().fast); UI.tab = 'progress'; }, where: '.wcs', press: false, say: 'Its page shows who does what now. Each workspace has its own copy of the code and its own branch.' },
      { where: '.fc .flow', press: false, say: 'The API goes through TDD, as you picked. A green tick is a stage that is done.' },
      { where: '[data-do="ws 1"]', say: 'The web pages kept Standard Development. Pick a card to see its stages.' },
      { where: '.sd', press: false, say: 'Below the stages you read what happens in one: the agent, the time and every step.' },
      { where: '.meta button', say: 'On top are its profile and when Tako asks. Press one for more.' },
      { where: '#tset', press: false, say: 'Here Tako says where each value comes from. These two are set for this task.' },
      { go: () => { UI.type = 'feature'; DO.sec('types'); }, where: '#f-ty-flow', press: false, say: 'The defaults are in Settings. Each type of task has its workflow, its profile and when Tako asks.' },
      { where: '[data-do^="dial ty-prof 0"]', press: false, say: 'Auto takes the value above it. The nearest one wins: the task, its type, its project, then the global settings.' },
      { part: 'Look into a session', go: () => { DO.task(getS().fast); }, where: '[data-do^="opentask watch"]', say: 'To see an agent at work, press Watch, Attach or Terminal on the task.' },
      { where: '.pane.on .body', press: false, say: 'Watch reads like a chat: what the agent says, runs and changes. Nothing you press reaches it.' },
      { where: '[data-do="mode attach"]', say: 'Attach is the agent’s own terminal, live.' },
      { where: '.pane input:not([disabled])', type: 'Call the field “Gift note”', enter: true, say: 'You can type to the agent while it works, and it takes that in.' },
      { where: '[data-do="mode term"]', say: 'Terminal is a shell of your own, in the folder where this task’s code is.' },
      { where: '.pane input', type: 'git status', enter: true, say: 'Run any command there. What did the agent change so far?' },
      { where: '.pane input', type: 'make test', enter: true, say: 'Or run the tests yourself. In Tako it’s your real shell, so everything works.' },
      { where: '.pane.on .body', press: false, say: 'The agent goes on in its own session meanwhile.' },
      { part: 'The team finishes', go: () => { rate(false); UI.mode = 'attach'; DO.task(getS().fast); UI.tab = 'progress'; }, where: '.fc .flow', press: false, follow: true, say: 'Back to the task. We play the rest faster than it is.' },
      { go: () => { UI.tab = 'changes'; }, where: '.cm', press: false, say: 'Changes has every commit, the agent who made it and its diff. Your main branch hasn’t moved yet.' },
      { part: 'See the activity', go: () => { DO.aclear(); DO.go('activity'); }, where: '.feed', press: false, say: 'Activity is the story of all tasks: who did what, what they told each other, and what waits for you.' },
      { where: '#tm-developer', say: 'Press someone to see only their part.' },
      { where: '[data-do="amenu"]', say: 'Or filter by kind: messages, tests, finished work…' },
      { where: '[data-do="ak Tests"]', say: '…like only the tests that Developer ran.' },
      { part: 'Deliver it', go: () => { DO.aclear(); UI.need = getS().needs.find(n => n.task === my() && n.kind === 'merge')?.id; DO.go('needs-you'); }, where: '.det .box', press: false, say: 'The work is done. Tako tried the merge on a copy and ran your check there. Now it needs your yes.' },
      { where: '.det .end .btn.p', say: 'Merge. Or ask for changes, and it goes back to the developer with your note.', then: () => my()?.state === 'done', max: 6000 },
      { go: () => { DO.task(getS().fast); }, where: '.wc.dl', press: false, say: 'Delivered: it’s on main. A health check, a deploy and a tag can follow by themselves, if you set them in Projects.' },
    ] },
    setup: { name: 'The first setup', steps: [
      { go: () => DO.setup(), where: '.sh h1', press: false, say: 'The first time Tako opens, it asks you two things. First: how your agents work.' },
      { where: '[data-do="sset 0 0"]', say: 'Pick the AI tool they run on. Tako finds the ones on your computer.' },
      { where: '[data-do="sset 1 2"]', say: 'Token use sets how strong the models are. Performance is for hard work.' },
      { where: '[data-do="sset 1 1"]', say: 'Balanced is right for most work, so we take that.' },
      { where: '[data-do="sset 2 1"]', say: 'Tako can ask you only when stuck, before each merge, or at every step.' },
      { where: '[data-do=snext]', say: 'That was the first step. Next: where they work.' },
      { where: '[data-k="chose bookshop"]', say: 'Choose the folder with your code: one repository, or a folder of them.' },
      { where: '.sp0', press: false, say: 'Tako read it: the name and the short code are filled in. Tasks will be called BOOK-1, BOOK-2.' },
      { where: '[data-do="sopen web"]', say: 'Each repository becomes a workspace. Open one to change its branch or its check.' },
      { where: '#f-s-web-verify', press: false, say: 'The check has to pass before anything is merged. Tako found this one in the repo.' },
      { where: '[data-do=ssave]', say: 'Save, and that is all there is to set up.' },
      { where: '.pill', press: false, say: 'The Dashboard opens with your team. In your own project, you now hand in the first task.' },
    ] },
    flow: { name: 'Changing a workflow', steps: [
      { go: () => { DO.restart(1); DO.sec('workflows'); DO.wf('standard'); }, where: '.wr.on', press: false, say: 'A workflow is the way a task goes: its stages, and who does them. This one is for features.' },
      { where: '[data-do=dry]', say: 'A dry run shows the path. Each stage goes to the agent with that role.', then: () => !UI.dry, max: 6000 },
      { where: '[data-do=wcopy]', say: 'The built-in ones stay as they are. Make a copy, and that one is yours.' },
      { where: () => text('.wr.on .ws1', 'Review'), say: 'Say you want a second pair of eyes. Select Review…' },
      { where: '[data-do=wadd]', say: '…and add a stage after it.' },
      { where: () => text('.its button', 'Second Review'), say: 'A second review, this time by Lead.' },
      { where: '#f-wf-text', type: '\nLook at security first: input, sign-in and secrets.', say: 'Every stage has its own words. Add what this one should look at.' },
      { where: '[data-do=dry]', say: 'Run it dry once more. The new stage is in the path.', then: () => !UI.dry, max: 7000 },
      { where: '[data-do=wpub]', say: 'Publish it. Tasks that run already keep the old one.' },
      { go: () => { UI.type = 'feature'; DO.sec('types'); }, where: '#f-ty-flow', choose: () => UI.wf.id, say: 'Now features should use it.' },
      { go: () => DO.go('tasks'), where: '.tasks .bar>.btn.p', say: 'Time to try it with a real task.' },
      { where: '#ask', type: 'Let readers leave a short review under a book', say: 'Say what you want, in your own words.' },
      { go: () => { getS().fast = true; }, where: '#newtask footer .btn.p', say: 'Start. The Writer turns it into a task, and the team takes over.' },
      { go: () => DO.task(getS().fast), where: '.tt h1', press: false, say: 'The Writer writes it up. We play this part faster than it is.', then: () => T(getS().fast)?.tracks.length, max: 15000 },
      { go: () => { UI.tab = 'progress'; }, where: '.fc .flow', press: false, follow: true, say: 'Your workflow at work: seven stages, with Second Review in it.' },
      { where: '.askbar .btn.p', press: false, say: 'Every stage is done, and your main branch hasn’t moved. It waits for your yes. Press Merge, or look at its Changes.' },
    ] },
  };

  const view = (s, i, n) => { const o = s.steps[i]; box.hidden = false; if (!$('#ptr')) box.innerHTML = '<svg id="ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5l14 10.2-6.3 1-3.4 5.8z"/></svg><section id="cap" role="status"><p class="n"></p><p class="w"></p><div class="g"></div><div class="a"><button data-tour="stop">Stop</button><button data-tour="part" hidden>Next part</button><button data-tour="next">Next</button></div></section>'; $('.n', box).textContent = `${s.steps.slice(0, i + 1).filter(x => x.part).pop()?.part || s.name} · ${i + 1} of ${n}`; $('.w', box).textContent = o.say; $('[data-tour=part]', box).hidden = !s.steps.slice(i + 1).some(x => x.part); $('.g', box).innerHTML = s.steps.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'o' : ''}"></i>`).join(''); };
  // Waits, but goes on at once when Next is pressed.
  const hold = async (ms, id, ok) => { const t = Date.now(); while (Date.now() - t < ms && id === run && !now?.skip && (ok || !(now?.to > now?.i))) { if (ok && ok()) break; await sleep(60); } if (now) now.skip = false; };
  const find = w => typeof w === 'function' ? w() : $$(w).find(e => e.offsetParent !== null || e.getClientRects().length);
  function point(e) { const p = $('#ptr'), c = $('#cap'); if (!p || !e) return; const r = e.getBoundingClientRect(), big = r.width > 420 || r.height > 160, x = r.left + (big ? Math.min(r.width / 2, 260) : r.width * .6), y = r.top + (big ? Math.min(r.height * .5, 60) : r.height * .62); p.style.transform = `translate(${Math.max(4, Math.min(innerWidth - 20, x))}px,${Math.max(4, Math.min(innerHeight - 20, y))}px)`; $$('.aim').forEach(a => a !== e && a.classList.remove('aim')); 
    // The words stand where they hide neither the target nor the pointer.
    const w = c.offsetWidth, h = c.offsetHeight, W = innerWidth, H = innerHeight, ph = W < 640, b = ph ? 16 : 58, spots = ph ? [[12, H - h - b], null, null, null, [12, 64]] : [[(W - w) / 2, H - h - b], [24, H - h - b], [W - w - 24, H - h - b], [W - w - 24, 64], [(W - w) / 2, 64]], R = big ? { left: x - 30, top: r.top, right: x + 60, bottom: Math.min(r.bottom, y + 70) } : r, free = spots.findIndex(s => s && (s[0] > R.right + 14 || s[0] + w < R.left - 14 || s[1] > R.bottom + 14 || s[1] + h < R.top - 14)); c.className = `p${Math.max(0, free)}`; }

  async function show(k) {
    const id = ++run, s = SHOWS[k]; now = { k, skip: false }; document.body.classList.add('show'); UI.show = true; UI.over = null; UI.tour = false; UI.pm = false; if (getS().paused) DO.pause(); getS().fast = null; getS().slow = false;
    for (let i = 0; i < s.steps.length && id === run; i++) {
      const o = s.steps[i]; now.i = i; if (o.go) { o.go(); } draw(); await sleep(60); let e = find(o.where); for (let t = 0; !e && t < 40 && id === run; t++) { await sleep(100); e = find(o.where); } if (id !== run) return;
      view(s, i, s.steps.length); if (!e) continue;
      e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 40)); if (!t || !(e.contains(t) || t.closest('#tour')) || (innerWidth < 640 && r.bottom > innerHeight * .62)) e.scrollIntoView({ block: 'center', inline: 'nearest' }); } await sleep(30); point(e); const read = 900 + o.say.length * 42;
      if (o.follow) { await follow(id, o); continue; }
      await hold(calm.matches ? read : Math.max(read, 1700), id); if (id !== run) return; e = find(o.where); if (!e) continue; point(e);
      if (o.type) { e.focus(); const had = e.value; for (let j = 1; j <= o.type.length && id === run; j++) { e.value = had + o.type.slice(0, j); if (!now.skip && !(now.to > i)) await sleep(calm.matches ? 4 : 26); } if (e.dataset.reg) { e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); } if (o.enter) { await hold(350, id); if (id !== run) return; e.form?.requestSubmit(); draw(); await hold(1900, id); continue; } await hold(700, id); continue; }
      if (o.choose) { e.value = o.choose(); e.dispatchEvent(new Event('change', { bubbles: true })); press(); await hold(1500, id); continue; }
      if (o.press !== false) { press(); await sleep(190); if (id !== run) return; const b = find(o.where); b?.click(); draw(); await hold(650, id); if (o.then) await hold(o.max, id, o.then); } else if (o.then) await hold(o.max, id, o.then);
    }
    if (id === run) { $('.w', box).textContent += ''; $('[data-tour=next]', box).textContent = 'Done'; now.last = true; $('#ptr')?.classList.add('off'); setTimeout(() => id === run && stop(), 9000); }
  }
  // Stays with a task while it goes through its stages.
  async function follow(id, o) {
    const key = getS().fast, t0 = Date.now(); let last = '';
    while (id === run && Date.now() - t0 < 120000) { const t = T(key); if (!t || /merge|done|archived|merging/.test(t.state) || now.skip || now.to > now.i) break; const tr = t.tracks[0], s = tr?.cur; if (s && s.name !== last) { last = s.name; UI.stage = null; UI.ws = 0; draw(); $('.w', box).textContent = `${s.name}: ${{ Analyze: 'the code comes first.', Plan: 'the same agent plans, in the same session.', 'Write Tests': 'a test comes first, and it has to fail.', Build: 'Developer writes the change and its test.', Test: 'another agent tries to break it.', Review: 'someone who didn’t write it reads the change.', 'Second Review': 'here is the stage you added, with Lead on it.', Validate: 'the last check of every line you asked for.' }[s.name] || 'the next stage is at work.'}`; } const i = tr?.at ?? 0, e = $$('.fc .stg')[i]; if (e) point(e.querySelector('.ring') || e); await sleep(250); }
    if (now) now.skip = false; const t = T(key); for (let n = 0; id === run && t && t.state !== 'merge' && n < 400; n++) { await sleep(100); if (t.state === 'done') break; }
  }
  const press = () => { const p = $('#ptr'); if (!p) return; p.classList.remove('tap'); void p.getBoundingClientRect(); p.classList.add('tap'); };
  function stop() { run++; now = null; document.body.classList.remove('show'); UI.show = false; getS().calm = false; box.hidden = true; box.innerHTML = ''; getS().fast = null; getS().slow = false; redraw(); }

  box.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b) return; if (b.dataset.tour === 'stop' || now?.last) stop(); else if (now && b.dataset.tour === 'part') { now.to = SHOWS[now.k].steps.findIndex((x, i) => i > Math.max(now.i, (now.to || 0) - 1) && x.part); } else if (now) now.skip = true; });
  // The visitor takes over by pressing anything else.
  document.addEventListener('pointerdown', e => { if (now && e.isTrusted && !e.target.closest('#tour')) { stop(); toast('You have the controls.'); } }, true);
  document.addEventListener('keydown', e => { if (!now || !e.isTrusted) return; if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (now.last) stop(); else now.skip = true; } else if (e.key === 'Escape') { e.stopPropagation(); stop(); } }, true);
  Object.assign(DO, { tourhow() { show('how'); }, toursetup() { show('setup'); }, tourflow() { show('flow'); } });
  return { show, stop, get on() { return !!now; } };
};
