// Shows that play by themselves: a pointer moves over the real screens, presses what you would press, and says why.
'use strict';

const TOUR = ({ $, $$, UI, DO, calm, redraw, draw, toast, esc, size, getS, T }) => {
  const box = $('#tour'); let run = 0, now = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const text = (q, t) => $$(q).find(e => e.innerText.trim().startsWith(t));

  // where: what to point at. say: the words. press: false only points. type: what to type there. then: what to wait for.
  const SHOWS = {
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
      { go: () => { DO.sec('workflows'); DO.wf('standard'); }, where: '.wr.on', press: false, say: 'A workflow is the way a task goes: its stages, and who does them. This one is for features.' },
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

  const view = (s, i, n) => { const o = s.steps[i]; box.hidden = false; if (!$('#ptr')) box.innerHTML = '<svg id="ptr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5l14 10.2-6.3 1-3.4 5.8z"/></svg><section id="cap" role="status"><p class="n"></p><p class="w"></p><div class="g"></div><div class="a"><button data-tour="stop">Stop</button><button data-tour="next">Next</button></div></section>'; $('.n', box).textContent = `${s.name} · ${i + 1} of ${n}`; $('.w', box).textContent = o.say; $('.g', box).innerHTML = s.steps.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'o' : ''}"></i>`).join(''); };
  // Waits, but goes on at once when Next is pressed.
  const hold = async (ms, id, ok) => { const t = Date.now(); while (Date.now() - t < ms && id === run && !now?.skip) { if (ok && ok()) break; await sleep(60); } if (now) now.skip = false; };
  const find = w => typeof w === 'function' ? w() : $$(w).find(e => e.offsetParent !== null || e.getClientRects().length);
  function point(e) { const p = $('#ptr'), c = $('#cap'); if (!p || !e) return; const r = e.getBoundingClientRect(), big = r.width > 420 || r.height > 160, x = r.left + (big ? Math.min(r.width / 2, 260) : r.width * .6), y = r.top + (big ? Math.min(r.height * .5, 60) : r.height * .62); p.style.transform = `translate(${Math.max(4, Math.min(innerWidth - 20, x))}px,${Math.max(4, Math.min(innerHeight - 20, y))}px)`; $$('.aim').forEach(a => a !== e && a.classList.remove('aim')); 
    // The words stand where they hide neither the target nor the pointer.
    const w = c.offsetWidth, h = c.offsetHeight, W = innerWidth, H = innerHeight, ph = W < 640, b = ph ? 16 : 58, spots = ph ? [[12, H - h - b], null, null, null, [12, 64]] : [[(W - w) / 2, H - h - b], [24, H - h - b], [W - w - 24, H - h - b], [W - w - 24, 64], [(W - w) / 2, 64]], R = big ? { left: x - 30, top: r.top, right: x + 60, bottom: Math.min(r.bottom, y + 70) } : r, free = spots.findIndex(s => s && (s[0] > R.right + 14 || s[0] + w < R.left - 14 || s[1] > R.bottom + 14 || s[1] + h < R.top - 14)); c.className = `p${Math.max(0, free)}`; }

  async function show(k) {
    const id = ++run, s = SHOWS[k]; now = { k, skip: false }; document.body.classList.add('show'); UI.over = null; UI.tour = false; UI.pm = false; if (getS().paused) DO.pause(); getS().fast = null;
    for (let i = 0; i < s.steps.length && id === run; i++) {
      const o = s.steps[i]; if (o.go) { o.go(); } draw(); await sleep(60); let e = find(o.where); for (let t = 0; !e && t < 40 && id === run; t++) { await sleep(100); e = find(o.where); } if (id !== run) return;
      view(s, i, s.steps.length); if (!e) continue;
      e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 40)); if (!t || !(e.contains(t) || t.closest('#tour')) || (innerWidth < 640 && r.bottom > innerHeight * .62)) e.scrollIntoView({ block: 'center', inline: 'nearest' }); } await sleep(30); point(e); const read = 900 + o.say.length * 42;
      if (o.follow) { await follow(id, o); continue; }
      await hold(calm.matches ? read : Math.max(read, 1700), id); if (id !== run) return; e = find(o.where); if (!e) continue; point(e);
      if (o.type) { e.focus(); const had = e.value; for (let j = 1; j <= o.type.length && id === run; j++) { e.value = had + o.type.slice(0, j); if (!now.skip) await sleep(calm.matches ? 4 : 26); } if (e.dataset.reg) { e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); } await hold(700, id); continue; }
      if (o.choose) { e.value = o.choose(); e.dispatchEvent(new Event('change', { bubbles: true })); press(); await hold(1500, id); continue; }
      if (o.press !== false) { press(); await sleep(190); if (id !== run) return; const b = find(o.where); b?.click(); draw(); await hold(650, id); if (o.then) await hold(o.max, id, o.then); } else if (o.then) await hold(o.max, id, o.then);
    }
    if (id === run) { $('.w', box).textContent += ''; $('[data-tour=next]', box).textContent = 'Done'; now.last = true; $('#ptr')?.classList.add('off'); setTimeout(() => id === run && stop(), 9000); }
  }
  // Stays with a task while it goes through its stages.
  async function follow(id, o) {
    const key = getS().fast, t0 = Date.now(); let last = '';
    while (id === run && Date.now() - t0 < 120000) { const t = T(key); if (!t || /merge|done|archived|merging/.test(t.state) || now.skip) break; const tr = t.tracks[0], s = tr?.cur; if (s && s.name !== last) { last = s.name; UI.stage = null; UI.ws = 0; draw(); $('.w', box).textContent = `${s.name}: ${{ Analyze: 'Lead looks at the code first.', Plan: 'The same agent plans, in the same session.', Build: 'Developer writes the change and its test.', Test: 'Another agent tries to break it.', Review: 'Someone who didn’t write it reads the change.', 'Second Review': 'Here is the stage you added, with Lead on it.', Validate: 'The last check of every line you asked for.' }[s.name] || 'The next stage is at work.'}`; } const i = tr?.at ?? 0, e = $$('.fc .stg')[i]; if (e) point(e.querySelector('.ring') || e); await sleep(250); }
    if (now) now.skip = false; const t = T(key); for (let n = 0; id === run && t && t.state !== 'merge' && n < 400; n++) { await sleep(100); if (t.state === 'done') break; }
  }
  const press = () => { const p = $('#ptr'); if (!p) return; p.classList.remove('tap'); void p.getBoundingClientRect(); p.classList.add('tap'); };
  function stop() { run++; now = null; document.body.classList.remove('show'); box.hidden = true; box.innerHTML = ''; getS().fast = null; redraw(); }

  box.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b) return; if (b.dataset.tour === 'stop' || now?.last) stop(); else if (now) now.skip = true; });
  // The visitor takes over by pressing anything else.
  document.addEventListener('pointerdown', e => { if (now && e.isTrusted && !e.target.closest('#tour')) { stop(); toast('You have the controls.'); } }, true);
  document.addEventListener('keydown', e => { if (!now || !e.isTrusted) return; if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (now.last) stop(); else now.skip = true; } else if (e.key === 'Escape') { e.stopPropagation(); stop(); } }, true);
  Object.assign(DO, { toursetup() { show('setup'); }, tourflow() { show('flow'); } });
  return { show, stop, get on() { return !!now; } };
};
