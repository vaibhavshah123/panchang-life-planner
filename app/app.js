(function () {
  const E = window.Engine, $ = s => document.querySelector(s);
  const KEY = 'plp.profiles.v1', DEVICE_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Cities offered without a search, and when the search cannot be reached. */
  const CITIES = [['Mumbai',19.076,72.877],['Delhi',28.614,77.209],['Bengaluru',12.972,77.595],['Kolkata',22.573,88.364],['Chennai',13.083,80.27],['Hyderabad',17.385,78.487],['Ahmedabad',23.023,72.571],['Pune',18.52,73.857],['Surat',21.17,72.831],['Jaipur',26.912,75.787],['Lucknow',26.847,80.946],['Varanasi',25.318,82.974]]
    .map(([name, lat, lon]) => ({ name: name + ', India', lat, lon, zone: 'Asia/Kolkata' }));

  /* ---------- storage: this device only ---------- */
  function validPlace(p) {
    if (!p || typeof p.name !== 'string' || !isFinite(p.lat) || !isFinite(p.lon) || Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) return false;
    try { E.offset(0, p.zone); return typeof p.zone === 'string'; } catch (e) { return false; }
  }
  const validProfile = p => !!(p && typeof p.id === 'string' && typeof p.name === 'string' && p.birth && /^\d{4}-\d\d-\d\d$/.test(p.birth.date) &&
    /^\d\d:\d\d$/.test(p.birth.time) && validPlace(p.birth.place) && validPlace(p.now));
  const MOODS = ['Great', 'Good', 'Okay', 'Hard'], TOPICS = ['Work', 'Money', 'Family', 'Health', 'Travel', 'Cheated', 'Good news'];
  function validEntries(all) {
    const out = {};
    Object.entries(all || {}).forEach(([id, days]) => Object.entries(days || {}).forEach(([date, x]) => {
      if (!/^[a-z0-9]+$/i.test(id) || !/^\d{4}-\d\d-\d\d$/.test(date) || !x || typeof x.note !== 'string' || !Array.isArray(x.tags)) return;
      (out[id] = out[id] || {})[date] = { mood: MOODS.includes(x.mood) ? x.mood : '', tags: x.tags.filter(t => TOPICS.includes(t)), note: x.note.slice(0, 2000), day: String(x.day || '').slice(0, 200) };
    }));
    return out;
  }
  function validTodos(all) {
    const out = {};
    Object.entries(all || {}).forEach(([id, list]) => { if (/^[a-z0-9]+$/i.test(id) && Array.isArray(list)) out[id] = list.filter(t => t && typeof t.text === 'string').slice(0, 100).map(t => ({ text: t.text.slice(0, 120), done: !!t.done })); });
    return out;
  }
  let store = { profiles: [], active: null, entries: {}, todos: {} }, canSave = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) store = { profiles: (saved.profiles || []).filter(validProfile), active: saved.active, entries: validEntries(saved.entries), todos: validTodos(saved.todos) };
  } catch (e) { canSave = false; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); canSave = true; }
    catch (e) { canSave = false; }
  }
  const active = () => store.profiles.find(p => p.id === store.active) || store.profiles[0];

  /* ---------- formatting ---------- */
  const fmt = (ms, zone, opt) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: zone }, opt)).format(new Date(ms));
  const clock = (ms, zone, date) => fmt(ms, zone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) +
    (date && E.localDate(ms, zone) !== date ? ' (' + fmt(ms, zone, { day: 'numeric', month: 'short' }) + ')' : '');
  const day = (ms, zone) => fmt(ms, zone || 'UTC', { day: 'numeric', month: 'short', year: 'numeric' });
  const noon = date => Date.parse(date + 'T12:00:00Z');
  const shift = (date, days) => new Date(noon(date) + days * 864e5).toISOString().slice(0, 10);
  const row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`;
  const card = (title, body, cls) => `<section class="card ${cls || ''}">${title ? `<h2>${title}</h2>` : ''}${body}</section>`;

  /* the planner's day runs sunrise to sunrise */
  function currentDay(place) {
    const now = Date.now(), date = E.localDate(now, place.zone);
    return now < E.sun(date, place).rise ? shift(date, -1) : date;
  }

  let chosen = null, month = null, editing = null;

  const ADVICE = {
    Good: ['Start what you have been putting off: an application, a meeting, or a purchase you have already checked.', 'Starting inside Rahu Kalam or another blocked time.'],
    Mixed: ['Finish and follow up. Clear routine work and pending bills.', 'Big new starts and hurried spending.'],
    Careful: ['Keep the day light. Review, rest and clear small items.', 'New ventures, loans, large purchases and arguments.']
  };

  /* [name, helpful: message, do, avoid], [careful: message, do, avoid] */
  const AREAS = [
    ['Self', ['Energy supports you.', 'Take care of one personal matter you have put off.', 'Taking on more than you can finish.'], ['You may feel tense or rushed.', 'Pause before replying. Keep the schedule light.', 'Arguing to prove a point.']],
    ['Money, family', ['Money and family talk can go smoothly.', 'Pay a pending bill or settle a family matter.', 'Lending a large sum.'], ['Money or family talk may strain.', 'Check balances and dues before spending.', 'Lending, or harsh words at home.']],
    ['Courage, effort', ['Effort pays.', 'Finish one hard task.', 'Pushing others at your pace.'], ['Effort meets friction.', 'Do one hard task, slowly and fully.', 'Sharp messages to colleagues or siblings.']],
    ['Home, mother', ['Home is a good place to put attention.', 'Sort papers at home. Call your mother.', 'Signing anything on property without reading it.'], ['Home may need patience.', 'Handle one household chore calmly.', 'Property decisions and arguments at home.']],
    ['Creativity, children', ['Ideas flow.', 'Work on an idea, or give time to children.', 'Speculation.'], ['Judgement on risky choices is weak.', "Review ideas and children's schoolwork calmly.", 'Speculation and impulse bets.']],
    ['Work, health', ['Good for routine work and health.', 'Clear the backlog. Book a check-up.', 'Skipping meals or sleep.'], ['Workload or health needs care.', 'Prioritise, and rest on time.', 'Overwork and ignoring discomfort.']],
    ['Partnership', ['Cooperation is easier.', 'Talk through a shared plan.', 'Deciding for both of you.'], ['Partners and clients may push back.', 'Listen first and confirm terms in writing.', 'Starting a new agreement.']],
    ['Change, risk', ['Good for quiet research.', 'Check insurance, passwords and documents.', 'Sharing private information.'], ['Surprises are possible.', 'Keep a buffer of time and money.', 'Risky travel, shortcuts and new debt.']],
    ['Luck, learning', ['Learning and advice help.', 'Study, or ask a senior for guidance.', 'Relying on luck alone.'], ['Advice and plans may mislead.', 'Verify what you are told before acting.', 'Committing to long travel.']],
    ['Career', ['Work can get noticed.', 'Send the update your senior is waiting for.', 'Claiming credit loudly.'], ['Work is under scrutiny.', 'Double-check before you submit.', 'Confronting seniors.']],
    ['Gains, friends', ['Contacts can help.', 'Follow up with one useful contact.', "Agreeing to a friend's money scheme."], ['Expected gains may slip.', 'Confirm promises in writing.', 'Lending to friends.']],
    ['Rest, expenses', ['A day for closing and rest.', 'Close old items, note every expense, sleep on time.', 'Big purchases and new launches.'], ['Spending and tiredness can rise.', 'Set a spending limit and sleep early.', 'Impulse buys and late nights.']]
  ];
  const RESULT = { Ananda: 'success', Kaladanda: 'danger', Dhumra: 'unhappiness', Prajapati: 'good fortune', Saumya: 'happiness', Dhwanksha: 'loss of wealth', Dhwaja: 'good fortune', Shrivatsa: 'prosperity', Vajra: 'decline', Mudgara: 'loss of wealth', Chhatra: 'honour', Mitra: 'support', Manasa: 'good fortune', Padma: 'gain of wealth', Lumbaka: 'loss of wealth', Utpata: 'danger', Mrityu: 'danger', Kana: 'trouble', Siddhi: 'success', Shubha: 'well-being', Amrita: 'honour', Musala: 'loss of wealth', Gada: 'fear', Matanga: 'family growth', Rakshasa: 'hardship', Chara: 'success', Sthira: 'good for a house', Pravardhamana: 'good for marriage' };
  const SPECIAL = {
    'Amrit Siddhi': ['Start important work, sign papers, invest.', 'Starting inside Rahu Kalam.'],
    'Sarvartha Siddhi': ['Begin the task you want to succeed: applications, purchases, meetings.', 'Rahu Kalam and Vishti karana.'],
    'Guru Pushya': ['Buy gold, start study, open savings or a business.', 'Treating it as a reason to borrow.'],
    'Ravi Pushya': ['Start health or spiritual practice.', 'Treating it as a reason to borrow.'],
    Dwipushkar: ['Do what you want repeated: save, invest, repay.', 'Borrowing, spending on repairs or anything you do not want again.'],
    Tripushkar: ['Do what you want repeated: save, invest, repay, buy gold.', 'Borrowing, lending in haste, quarrels.'],
    Yamaghanta: ['Routine work only.', 'New work, important travel and money deals.']
  };
  const lines = (yes, no) => `<div><b class="yes">Do:</b> ${yes}<br><b class="no">Avoid:</b> ${no}</div>`;

  /* the verdict comes first: only a Good day lets a yoga open a new start */
  function yogaAdvice(y, good, span, clockAt) {
    if (y.avoid && y.avoid.a === y.a && y.avoid.b === y.b) return lines('Keep to routine work and pending items.', 'New work, money deals and important travel in this period.');
    if (y.avoid) return lines(good ? `Routine work first. Begin what matters after ${clockAt(y.avoid.b)}.` : 'Routine work and finishing what is started.',
      `Important starts from ${span(y.avoid.a, y.avoid.b)}.${y.moneyCare ? ' No lending, borrowing or investing in that window; extra care with money all period.' : ''}`);
    if (!y.good) return lines('Routine work and finishing what is started.', 'Big new starts.');
    if (!good) return lines('Good for finishing applications, meetings and purchases already under way.', 'Nothing specific.');
    if (y.anandadi === 'Sthira') return lines('House matters, repairs, settling something for the long term.', 'Nothing specific.');
    if (y.anandadi === 'Pravardhamana') return lines('Marriage talks and anything meant to grow.', 'Nothing specific.');
    return lines('Good for important work: applications, meetings, purchases.', 'Nothing specific.');
  }

  function yogaCard(p, good, span, clockAt) {
    const pill = (text, ok) => `<span class="pill ${ok ? 'Good' : 'Careful'}">${text}</span>`;
    const blocks = p.yogas.map(y => `<div class="yoga"><b>${p.weekday} + ${E.STARS[y.star]}</b> <span class="when">${span(y.a, y.b)}</span>
      <div>${pill(y.anandadi + ' (Anandadi)', y.good)}${y.special.map(n => pill(n, n !== 'Yamaghanta')).join('')}</div>
      <div class="when">${y.anandadi}: ${RESULT[y.anandadi]}</div>
      ${yogaAdvice(y, good, span, clockAt)}
      ${y.special.map(n => `<div class="special"><b>${n}</b>${lines(!good && n !== 'Yamaghanta' ? 'Use it to finish or repeat what is already under way.' : SPECIAL[n][0], SPECIAL[n][1])}</div>`).join('')}</div>`).join('');
    return card("Today's vaar + nakshatra yogas", blocks + `<div class="note">Results and skip periods follow the traditional Anandadi list; the Do and Avoid wording is the planner's suggestion.${p.yogas.some(y => y.special.length) ? '' : ' No Siddhi yoga today.'}${good ? '' : ' The day is not rated Good, so no yoga here opens a new start.'}</div>`, 'wide');
  }

  function actionsCard(chart, ms) {
    const all = E.areas(chart, ms);
    const top = all.slice().sort((a, b) => b.weight - a.weight || a.house - b.house).slice(0, 3);
    const read = a => {
      const [name, helpful, careful] = AREAS[a.house - 1];
      const good = a.tone === 'Helpful', bad = a.tone === 'Careful';
      const text = a.tone === 'Quiet' ? ['No planet touches this area today.', 'Keep to your usual routine.', 'Forcing a decision.']
        : good ? helpful : bad ? careful : [helpful[0] + ' Some care is needed.', helpful[1], careful[2]];
      return { name, text, tone: good ? 'Good' : bad ? 'Careful' : 'Mixed', why: a.causes.map(c => `${c.planet} ${c.how} (${c.helpful ? 'helpful' : 'careful'})`).join(', ') };
    };
    return card('Your 3 actions today', top.map((a, i) => { const x = read(a);
      return `<div class="action ${x.tone}"><b>${i + 1}. ${x.name} · house ${a.house} · ${a.tone}</b><div>${x.text[0]}</div>${lines(x.text[1], x.text[2])}</div>`; }).join('') +
      '<h3>All 12 areas of life</h3><div class="when">Tap a row for what to avoid and why.</div>' +
      all.map(a => { const x = read(a);
        return `<button type="button" class="area ${x.tone}" data-area aria-expanded="false"><b>${a.house}. ${x.name} · ${a.tone}</b><br>${x.text[1]}</button><div class="more" hidden><b class="no">Avoid:</b> ${x.text[2]}<br><b>Why:</b> ${x.text[0]} ${x.why}</div>`; }).join('') +
      `<div class="note">Houses are counted from your ${chart.asc === null ? 'Moon sign, because the birth time is unknown' : 'birth lagna'}. This weighting is the planner's own method. The day's verdict comes first.</div>`);
  }

  function moneyCard(p, v, when, span, clockAt) {
    const item = (t, x) => `<div class="yoga"><b>${t}</b><div>${x}</div></div>`;
    const care = p.yogas.filter(y => y.moneyCare), skip = care.find(y => y.avoid);
    const special = [...new Set(p.yogas.flatMap(y => y.special).filter(n => n !== 'Yamaghanta'))];
    return card(`Money today · ${when}`,
      item('Bills and dues', skip ? `Pay what is due, outside ${span(skip.avoid.a, skip.avoid.b)}.` : 'Pay what is due, outside the blocked times.') +
      item('Borrowing and lending', care.length ? `Extra care with money ${care.map(y => span(y.a, y.b)).join(' and ')}.` : p.wd === 2 ? 'Do not borrow on a Tuesday. Repaying is favoured.' : special.some(n => /pushkar/.test(n)) ? 'Do not borrow during a Pushkar yoga.' : 'No special bar today. Read the terms first.') +
      item('Investing, gold, property', !special.length ? 'No Siddhi or Pushya yoga today, so not a day picked for these.' : v.word === 'Good' ? `${special.join(', ')} today: a day picked for these, after your own checks.` : `${special.join(', ')} today, but the day is not rated Good, so make no new commitment.`) +
      '<div class="note">For this day only. Other dates are on the Dates tab. Not investment advice.</div>');
  }

  function todoCard(person) {
    const list = store.todos[person.id] || [];
    return card('To do', list.map((t, i) => `<div class="todo"><label><input type="checkbox" data-done="${i}"${t.done ? ' checked' : ''}><span>${esc(t.text)}</span></label><button type="button" data-drop="${i}" aria-label="Remove task">×</button></div>`).join('') +
      '<form id="todoform"><input id="task" maxlength="120" placeholder="Add a task" aria-label="Add a task"></form>');
  }
  function bindTodo(person) {
    const list = () => (store.todos[person.id] = store.todos[person.id] || []);
    const again = () => { save(); const y = window.scrollY; render(); window.scrollTo(0, y); };
    $('#todoform').onsubmit = e => { e.preventDefault(); const text = $('#task').value.trim(); if (text) { list().push({ text, done: false }); again(); $('#task').focus({ preventScroll: true }); } };
    document.querySelectorAll('[data-done]').forEach(b => (b.onchange = () => { list()[b.dataset.done].done = b.checked; save(); }));
    document.querySelectorAll('[data-drop]').forEach(b => (b.onclick = () => { list().splice(Number(b.dataset.drop), 1); again(); }));
  }

  /* ---------- remedies: for the selected day only ---------- */
  const VAAR = [['Sun', 'Om Sum Suryaya Namah', 'wheat or jaggery'], ['Moon', 'Om Som Somaya Namah', 'rice or milk'], ['Mars', 'Om Am Angarakaya Namah', 'red lentils'], ['Mercury', 'Om Bum Budhaya Namah', 'green gram'],
    ['Jupiter', 'Om Brim Brihaspataye Namah', 'chana dal or turmeric'], ['Venus', 'Om Shum Shukraya Namah', 'curd or a white sweet'], ['Saturn', 'Om Sham Shanaishcharaya Namah', 'black sesame or a little oil']];
  const STAR_REMEDY = ['Help someone who is unwell.', 'Practise restraint: give up one excess for the day.', 'Light a lamp and clear out one thing you no longer need.', 'Water a plant and share food.', 'Spend a quiet few minutes before deciding anything.', 'Pray to Shiva, or sit quietly until anger passes.', 'Return something you borrowed, or restart something you dropped.', 'Feed someone, and thank a teacher.', 'Keep your word, and offer milk or water at a Shiva or Naga shrine.', 'Remember your elders. Offer water or food in their name.', 'Do a kindness for your partner or a friend.', 'Honour a promise or repay a favour.', 'Offer water to the morning Sun and finish something by hand.', 'Tidy and repair one thing.', 'Give some time or food without expecting a return.', 'Commit to one goal and give something to someone who serves you.', 'Call a friend and mend one small rift.', 'Help someone junior without claiming credit.', 'Sit quietly and let go of one old grudge.', 'Offer water and speak gently.', 'Keep one commitment that takes patience.', 'Listen fully to someone older. Pray to Vishnu.', 'Share food or grain with people in need.', 'Help with someone\'s health, and keep a confidence.', 'Give up one extreme habit for the day.', 'Give warm food or a blanket if you can.', 'Help a traveller, or feed an animal.'];
  const TARA_REMEDY = { Vipat: 'Give some jaggery to someone in need.', Pratyak: 'Give some salt to someone in need.' };
  const MONEY_REMEDY = { 2: 'Debt: pay an instalment if one is due. Visit Hanuman or recite the Hanuman Chalisa. Do not borrow today.', 4: 'Saving: recite a Kubera mantra and put a small sum aside.', 5: 'Saving: recite "Om Shreem Mahalakshmyai Namah" and give food.' };

  function remedyCard(p, v, when, span, clockAt) {
    const item = (title, text) => `<div class="yoga"><b>${title}</b><div>${text}</div></div>`;
    const [graha, mantra, gift] = VAAR[p.wd];
    let html = item(`${p.weekday} · ${graha}`, `Chant "${mantra}" 108 times. Give ${gift} to someone in need.`);
    html += p.star.map(seg => item(`${E.STARS[seg.v]} star · ${span(seg.a, seg.b)}`, STAR_REMEDY[seg.v])).join('');
    if (TARA_REMEDY[v.taraName]) html += item(`Weak birth-star count (${v.taraName})`, TARA_REMEDY[v.taraName]);
    if (MONEY_REMEDY[p.wd]) html += item('Money', MONEY_REMEDY[p.wd]);
    p.yogas.filter(y => y.moneyCare && y.avoid).forEach(y => (html += item(`Money care (${y.anandadi}) · ${span(y.avoid.a, y.avoid.b)}`, 'Do not lend, borrow or invest in this window.')));
    p.gandanta.forEach(g => (html += item(`Gandanta · ${span(g.a, g.b)}`, 'Begin nothing new. Sit quietly for a few minutes.')));
    p.tithiJunctions.forEach(t => (html += item(`Tithi junction · about ${clockAt(t)}`, 'Begin nothing new around this time.')));
    return card(`Remedies for today · ${when}`, html + '<div class="note">For this day only. Traditional-style practices with no proven effect; the star practices are the planner\'s suggestions. Not investment advice.</div>');
  }

  /* ---------- How was your day ---------- */
  let justSaved = '';
  function why(chart, date, place) {
    const p = E.panchang(date, place), v = E.verdict(chart, date, place, p);
    const mid = (p.rise + p.set) / 2, star = (p.star.find(x => mid >= x.a && mid < x.b) || p.star[0]).v;
    const good = [], bad = [];
    if (v.tara !== 'neutral') (v.tara === 'for' ? good : bad).push(`Birth-star count: ${v.taraName} for your star.`);
    (v.chandra === 'for' ? good : bad).push(`Moon in house ${v.house} from your Moon.`);
    if (p.tithi[0].v === 29) bad.push('Amavasya, the new Moon day.');
    if (E.karanaName(p.karana[0].v).startsWith('Vishti')) bad.push('Vishti karana at sunrise.');
    p.yogas.forEach(y => { (y.good ? good : bad).push(`${y.anandadi} yoga (${p.weekday} + ${E.STARS[y.star]}).`); y.special.forEach(n => (n === 'Yamaghanta' ? bad : good).push(`${n} yoga.`)); });
    return { word: v.word, star, panchang: `${E.tithiName(p.tithi[0].v)} · ${E.STARS[p.star[0].v]}`,
      note: `${E.STARS[star]} is a ${NATURE_READ[E.NATURE[star]][0].replace(' in nature', '')} star; the usual advice is to ${NATURE_READ[E.NATURE[star]][1]}.`, good, bad };
  }
  const whyBlock = w => `<div class="why"><div><b class="no">What was against you:</b> ${w.bad.join(' ') || 'Nothing listed.'}</div><div><b class="yes">What was for you:</b> ${w.good.join(' ') || 'Nothing listed.'}</div><div>${w.note}</div></div>`;

  function journalCard(person, date, p) {
    const entry = (store.entries[person.id] || {})[date] || { mood: '', tags: [], note: '' };
    const chips = (list, on, kind) => list.map(t => `<button type="button" class="chip${on.includes(t) ? ' on' : ''}" data-${kind}="${t}" aria-pressed="${on.includes(t)}">${t}</button>`).join('');
    if (date > currentDay(person.now)) return card('How was your day?', '<div class="note">You can record this day once it arrives.</div>');
    return card('How was your day?', `<div>${chips(MOODS, [entry.mood], 'mood')}</div><div class="when">What was it about?</div><div>${chips(TOPICS, entry.tags, 'tag')}</div>
      <label for="note">What happened today?</label><textarea id="note" maxlength="2000" placeholder="Write your journal for the day">${esc(entry.note)}</textarea>
      <div class="error" id="jerror" role="alert"></div><button type="button" class="btn full" id="saveday">${justSaved === date ? 'Saved' : 'Save my day'}</button>
      <div class="note">${day(noon(date))} · saved only on this device, with that day's tithi and nakshatra.</div>`);
  }
  function bindJournal(person, date, p, word) {
    justSaved = '';
    if (!$('#saveday')) return;
    const toggle = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
    document.querySelectorAll('[data-mood]').forEach(b => (b.onclick = () => document.querySelectorAll('[data-mood]').forEach(x => toggle(x, x === b))));
    document.querySelectorAll('[data-tag]').forEach(b => (b.onclick = () => toggle(b, !b.classList.contains('on'))));
    $('#saveday').onclick = () => {
      const picked = document.querySelector('[data-mood].on');
      const entry = { mood: picked ? picked.dataset.mood : '', tags: [...document.querySelectorAll('[data-tag].on')].map(b => b.dataset.tag), note: $('#note').value.trim(),
        day: `${word} · ${E.tithiName(p.tithi[0].v)} · ${E.STARS[p.star[0].v]}` };
      if (!entry.mood && !entry.tags.length && !entry.note) return ($('#jerror').textContent = 'Choose a rating or a topic, or write a line.');
      (store.entries[person.id] = store.entries[person.id] || {})[date] = entry;
      save();
      if (!canSave) return ($('#jerror').textContent = 'This browser is blocking storage, so the entry will be lost when the page closes.');
      justSaved = date; const y = window.scrollY; render(); window.scrollTo(0, y);
    };
  }

  let journalDate = null, filter = 'All days', checkDate = null;
  function journalView(person, chart) {
    const place = person.now, today = currentDay(place), date = journalDate && journalDate <= today ? journalDate : today;
    const p = E.panchang(date, place), v = E.verdict(chart, date, place, p), mine = store.entries[person.id] || {};
    $('#hero').innerHTML = `<div class="eyebrow">${esc(person.name)}</div><div class="big">Journal</div><div>Write your day, then go back to any date and see why</div>`;
    const keep = x => filter === 'All days' || (filter === 'Hard days' ? x.mood === 'Hard' : x.mood === 'Good' || x.mood === 'Great');
    const past = Object.keys(mine).sort().reverse().filter(d => keep(mine[d])).slice(0, 60);
    const rows = past.map(d => { const x = mine[d], tone = x.mood === 'Hard' ? 'Careful' : x.mood === 'Great' || x.mood === 'Good' ? 'Good' : 'Mixed';
      return `<details class="entry ${tone}" data-entry="${d}"><summary>${day(noon(d))} · ${x.mood || 'No rating'}${x.tags.length ? ' · ' + x.tags.join(', ') : ''}</summary><div>${esc(x.note)}</div><div class="when">${esc(x.day)}</div>${whyBlock(why(chart, d, place))}</details>`; }).join('');
    const check = checkDate || shift(today, -1), w = why(chart, check, place);
    $('#view').innerHTML =
      `<div class="col">${card('Write', `<label for="jdate">Date</label><input type="date" id="jdate" value="${date}" min="1900-01-01" max="${today}">`)}${journalCard(person, date, p)}</div>
      <div class="col">${card('Your past days', ['All days', 'Hard days', 'Good days'].map(f => `<button type="button" class="chip${f === filter ? ' on' : ''}" data-filter="${f}">${f}</button>`).join('') +
        (rows || '<div class="note">No entries to show yet.</div>') + '<div class="note">Tap an entry to see why. The readings are traditional, not proof of cause.</div>')}
      ${card('Check any past date', `<input type="date" id="cdate" aria-label="Date to check" value="${check}" min="1900-01-01" max="${today}"><p><b>${day(noon(check))} · ${w.word}</b><br>${w.panchang}</p>${whyBlock(w)}`)}</div>`;
    bindJournal(person, date, p, v.word);
    const again = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    $('#jdate').onchange = e => { if (e.target.value) { journalDate = e.target.value; again(); } };
    $('#cdate').onchange = e => { if (e.target.value) { checkDate = e.target.value; again(); } };
    document.querySelectorAll('[data-filter]').forEach(b => (b.onclick = () => { filter = b.dataset.filter; again(); }));
  }

  /* ---------- good dates ---------- */
  function datesView(person) {
    const place = person.now, from = currentDay(place), z = place.zone;
    $('#hero').innerHTML = `<div class="eyebrow">${esc(place.name)}</div><div class="big">Good dates</div><div>Calculated for your city. A date here never overrides a Careful day.</div>`;
    let calendar = '';
    for (let i = 0; i < 35; i++) {
      const d = shift(from, i);
      E.panchang(d, place).yogas.forEach(y => y.special.forEach(n => (calendar += row(`${fmt(noon(d), 'UTC', { weekday: 'short', day: 'numeric', month: 'short' })} · ${n}`, `${clock(y.a, z, d)} to ${clock(y.b, z, d)}`))));
    }
    const item = (t, x) => `<div class="yoga"><b>${t}</b><div>${x}</div></div>`;
    $('#view').innerHTML =
      `<div class="col">${card('Money remedies', item('Paying a debt', 'Pay an instalment on a Tuesday. Visit Hanuman, give jaggery and black chana, recite the Rina Mochan Mangal Stotra.') +
        item('Borrowing', 'Not on a Tuesday, at a Sankranti or on Sunday with Hasta. Avoid Dwipushkar and Tripushkar, which are said to repeat the result.') +
        item('Investing and saving', 'Prefer Guru Pushya or a Siddhi yoga. Thursday: Kubera mantra. Friday: "Om Shreem Mahalakshmyai Namah" 108 times, and give food.') +
        item('Gold or property', 'Guru or Ravi Pushya, or Tripushkar. For gold, skip Tuesday and Saturday.') +
        '<div class="note">Traditional practice with no proven effect. A good date does not make an investment safe: check risk, cost and the seller first.</div>')}
      ${card('What to do in each yoga', Object.keys(SPECIAL).map(n => item(n, lines(SPECIAL[n][0], SPECIAL[n][1]))).join(''))}</div>
      <div class="col">${card('Yoga calendar · next 5 weeks', (calendar || '<div class="note">None in this period.</div>') + '<div class="note">Sunrise to sunrise. Sources differ on the Pushkar and Yamaghanta star lists.</div>')}</div>`;
  }

  /* ---------- week strip and the short day read ---------- */
  const NATURE_READ = { Swift: ['swift', 'keep things simple', 'Clear small tasks.'], Fierce: ['fierce', 'avoid clashes', 'Finish tough work.'], Mixed: ['mixed in nature', 'take one thing at a time', 'Do routine work.'],
    Fixed: ['fixed', 'favour steady work', 'Plan for the long term.'], Tender: ['tender', 'be gentle with people', 'Make time for family and friends.'], Sharp: ['sharp', 'speak with care', 'Solve one hard problem.'], Movable: ['movable', 'stay flexible', 'Keep a margin for changes.'] };
  const DAY_READ = { Good: ['A day to begin what you prepared.', 'Start one ready task.', 'Haste.'], Mixed: ['A day to finish, not launch.', 'Close old work.', 'Big spends.'], Careful: ['A day to keep light and steady.', 'Review and rest.', 'Loans and arguments.'] };
  const FOCUS = ['Your own wellbeing', 'Money and family', 'Courage and effort', 'Home and mother', 'Creativity and children', 'Work and health', 'Partnership', 'Change and risk', 'Luck and learning', 'Career', 'Gains and friends', 'Spending and rest'];

  function weekStrip(chart, date, place) {
    const monday = shift(date, -((new Date(noon(date)).getUTCDay() + 6) % 7));
    return '<div class="week">' + Array.from({ length: 7 }, (_, i) => {
      const d = shift(monday, i), word = E.verdict(chart, d, place).word;
      return `<button type="button" data-day="${d}" class="${d === date ? 'on' : ''}"${d === date ? ' aria-current="date"' : ''} aria-label="${day(noon(d))}, ${word}">${fmt(noon(d), 'UTC', { weekday: 'short' })}<b>${Number(d.slice(8))}</b><i class="dot ${word}"></i><small>${word}</small></button>`;
    }).join('') + '</div>';
  }

  function dayRead(chart, p, v, clockAt) {
    const mid = (p.rise + p.set) / 2, star = (p.star.find(x => mid >= x.a && mid < x.b) || p.star[0]).v;
    const [adj, tip, starDo] = NATURE_READ[E.NATURE[star]], [opener, dayDo, dayAvoid] = DAY_READ[v.word];
    const fit = v.tara === 'for' ? 'good for' : v.tara === 'against' ? 'weak for' : 'neutral for';
    const top = E.areas(chart, mid).sort((a, b) => b.weight - a.weight || a.house - b.house)[0];
    const hit = (a, b) => p.abhijit && a < p.abhijit.b && b > p.abhijit.a;
    const clear = p.abhijit && !hit(p.rahu.a, p.rahu.b) && !p.gandanta.some(g => hit(g.a, g.b)) && !p.yogas.some(y => y.avoid && hit(y.avoid.a, y.avoid.b)) && !p.tithiJunctions.some(t => hit(t - 48 * 60000, t + 48 * 60000));
    const time = clear ? `Use ${clockAt(p.abhijit.a)} to ${clockAt(p.abhijit.b)} for what matters most.` : 'Check the blocked times below before anything important today.';
    const text = `${opener} ${E.STARS[star]} is ${adj} and ${fit} your birth star, so ${tip}. ${FOCUS[top.house - 1]} ${top.house === 6 || top.house === 1 || top.house === 7 || top.house === 10 ? 'needs' : 'need'} attention. ${time}`;
    const near = p.tithiJunctions.find(t => t > p.rise && t < p.rise + 18 * 3600000);
    return `<section class="read"><h2>Your day in 30 words</h2><p>${text}</p><div class="two"><div><b class="yes">Do</b><br>${dayDo} ${starDo}</div>
      <div><b class="no">Avoid</b><br>${near ? `New starts near ${clockAt(near)}.` : `New starts ${clockAt(p.rahu.a)} to ${clockAt(p.rahu.b)}.`} ${dayAvoid}</div></div></section>`;
  }

  function today(person, chart) {
    const place = person.now, z = place.zone, date = chosen || currentDay(place);
    const p = E.panchang(date, place), v = E.verdict(chart, date, place, p);
    const span = (a, b) => `${clock(a, z, date)} to ${clock(b, z, date)}`;
    const month = E.lunarMonth(p.rise);
    const list = (arr, name) => arr.map((s, i) => name(s.v) + (i < arr.length - 1 ? ' to ' + clock(s.b, z, date) : '')).join(', then ');

    $('#hero').innerHTML = `<div class="hero-row"><div><div class="big">${p.weekday}</div>
      <div>${day(noon(date))} · ${esc(place.name)} · sunrise ${clock(p.rise, z)}</div>
      <div class="sunrise">At sunrise: <b>${month.adhika ? 'Adhika ' : ''}${month.amanta}</b>${month.purnimanta === month.amanta ? '' : ` (${month.purnimanta} in the purnimanta count)`} · <b>${E.tithiName(p.tithi[0].v)}</b> · <b>${E.STARS[p.star[0].v]}</b> nakshatra</div></div>
      <div><div class="big word">${v.word}</div><div>for ${esc(person.name)}</div></div></div>
      ${weekStrip(chart, date, place)}
      ${dayRead(chart, p, v, ms => clock(ms, z, date))}
      <div class="dates"><button id="prev" aria-label="Previous day">‹</button><input type="date" id="date" aria-label="Date" value="${date}" min="1900-01-01" max="2099-12-31"><button id="next" aria-label="Next day">›</button><button id="now">Today</button></div>`;

    const blocked = p.gandanta.map(g => `Gandanta (Moon at a sign junction): ${span(g.a, g.b)}`)
      .concat(p.tithiJunctions.map(t => `Tithi gandanta: avoid starting near ${clock(t, z, date)}`))
      .concat(p.yogas.filter(y => y.avoid).map(y => `${y.anandadi} yoga: ${span(y.avoid.a, y.avoid.b)}${y.moneyCare ? ' (no lending, borrowing or investing)' : ''}`));
    const when = fmt(noon(date), 'UTC', { weekday: 'short', day: 'numeric', month: 'short' });
    const clockAt = ms => clock(ms, z, date);

    $('#view').innerHTML =
      `<div class="col">${actionsCard(chart, (p.rise + p.set) / 2)}
      ${yogaCard(p, v.word === 'Good', span, clockAt)}
      ${moneyCard(p, v, when, span, clockAt)}</div>
      <div class="col">${remedyCard(p, v, when, span, clockAt)}
      ${card("The day's energy",
        row('Vaar', `${p.weekday} · ${VAAR[p.wd][0]}`) +
        row('Tithi', list(p.tithi, i => `${E.tithiName(i)} (${E.TITHI_GROUP[i % 5]})`)) +
        row('Nakshatra', list(p.star, i => `${E.STARS[i]} (${E.NATURE[i].toLowerCase()})`)) +
        row('Yoga', list(p.yoga, i => E.YOGAS[i])) + row('Karana', list(p.karana, E.karanaName)) +
        row('Sunset', clock(p.set, z)))}
      ${card('Time windows', '<div class="two">' + (p.abhijit ? `<div class="do"><b>Good · Abhijit</b><br>${span(p.abhijit.a, p.abhijit.b)}</div>` : '<div class="note">Abhijit is not used on a Wednesday.</div>') +
        `<div class="avoid"><b>Avoid · Rahu Kalam</b><br>${span(p.rahu.a, p.rahu.b)}</div></div>` + blocked.map(b => `<div class="warn">${b}</div>`).join(''))}
      ${todoCard(person)}
      ${journalCard(person, date, p)}
      ${(store.entries[person.id] || {})[date] ? card('Why it may have happened', whyBlock(why(chart, date, place)) + '<div class="note">A traditional reading after the event, not proof of cause.</div>') : ''}
      ${chart.known ? '' : `<div class="warn">Birth time unknown, so 12:00 was used.${chart.unsure ? ' The Moon changed star or sign that day, so the rating may be wrong.' : ''}</div>`}</div>`;
    bindJournal(person, date, p, v.word);
    bindTodo(person);
    document.querySelectorAll('[data-area]').forEach(b => (b.onclick = () => {
      const more = b.nextElementSibling; more.hidden = !more.hidden; b.setAttribute('aria-expanded', !more.hidden);
    }));

    document.querySelectorAll('[data-day]').forEach(b => (b.onclick = () => { chosen = b.dataset.day; render(); }));
    $('#date').onchange = e => { if (e.target.value) { chosen = e.target.value; render(); } };
    $('#prev').onclick = () => { chosen = shift(date, -1); render(); };
    $('#next').onclick = () => { chosen = shift(date, 1); render(); };
    $('#now').onclick = () => { chosen = null; render(); };
  }

  function monthView(person, chart) {
    const place = person.now, m = month || (chosen || currentDay(place)).slice(0, 7);
    const [y, mm] = m.split('-').map(Number);
    const days = new Date(Date.UTC(y, mm, 0)).getUTCDate(), lead = (new Date(Date.UTC(y, mm - 1, 1)).getUTCDay() + 6) % 7;
    $('#hero').innerHTML = `<div class="big">${fmt(noon(m + '-01'), 'UTC', { month: 'long', year: 'numeric' })}</div><div>for ${esc(person.name)}</div>
      <div class="dates"><button id="prev" aria-label="Previous month">‹</button><input type="month" id="month" aria-label="Month" value="${m}"><button id="next" aria-label="Next month">›</button></div>`;
    let cells = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => `<span>${d}</span>`).join('') + '<i></i>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const date = m + '-' + String(d).padStart(2, '0'), word = E.verdict(chart, date, place).word;
      cells += `<button class="${word}" data-date="${date}">${d}<small>${word}</small></button>`;
    }
    $('#view').innerHTML = card('', `<div class="month">${cells}</div><div class="note">Tap a day to open it.</div>`, 'wide');
    const go = step => { month = new Date(Date.UTC(y, mm - 1 + step, 1)).toISOString().slice(0, 7); render(); };
    $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
    $('#month').onchange = e => { if (e.target.value) { month = e.target.value; render(); } };
    document.querySelectorAll('[data-date]').forEach(b => (b.onclick = () => { chosen = b.dataset.date; location.hash = 'today'; }));
  }

  /* North Indian chart: houses are fixed, signs rotate with the lagna */
  function diagram(asc, points, sign) {
    const at = [[180,90],[90,40],[40,90],[90,180],[40,270],[90,320],[180,270],[270,320],[320,270],[270,180],[320,90],[270,40]];
    const first = sign(asc);
    const text = at.map(([x, y], h) => {
      const s = (first + h) % 12, names = Object.keys(points).filter(p => sign(points[p]) === s).map(p => p.slice(0, 2));
      if (h === 0) names.unshift('As');
      const lines = []; for (let i = 0; i < names.length; i += 3) lines.push(names.slice(i, i + 3).join(' '));
      return `<text x="${x}" y="${y - 12}" font-size="11" fill="#62506F">${s + 1}</text>` + lines.map((l, i) => `<text x="${x}" y="${y + 4 + i * 14}" font-weight="700">${l}</text>`).join('');
    }).join('');
    return `<svg viewBox="0 0 360 360" text-anchor="middle" font-size="13" role="img" aria-label="North Indian birth chart"><path d="M2 2H358V358H2Z M2 2L358 358 M358 2L2 358 M180 2L358 180L180 358L2 180Z" fill="none" stroke="#6B45D6" stroke-width="1.5"/>${text}</svg>`;
  }

  function chartView(person, c) {
    const b = person.birth;
    $('#hero').innerHTML = `<div class="big">${esc(person.name)}</div><div>${day(noon(b.date))} · ${c.known ? b.time : 'time unknown'} · ${esc(b.place.name)}</div>
      <div>${c.known ? E.SIGNS[E.signOf(c.asc)] + ' lagna · ' : ''}Moon in ${E.SIGNS[c.sign]}, ${E.STARS[c.star]}</div>`;
    const deg = l => `${Math.floor(l % 30)}°${String(Math.floor((l % 1) * 60)).padStart(2, '0')}′`;
    const entries = (c.known ? [['Asc', c.asc]] : []).concat(Object.entries(c.points));
    const table = `<table><tr><th></th><th>Sign</th><th>Nakshatra · pada</th>${c.known ? '<th>House</th>' : ''}</tr>` + entries.map(([name, l]) =>
      `<tr><td><b>${name}</b></td><td>${E.SIGNS[E.signOf(l)]} ${deg(l)}</td><td>${E.STARS[E.starOf(l)]} ${Math.floor(l / (10 / 3)) % 4 + 1}</td>${c.known ? `<td>${(E.signOf(l) - E.signOf(c.asc) + 12) % 12 + 1}</td>` : ''}</tr>`).join('') + '</table>';
    const now = Date.now(), maha = c.dasha.find(d => now >= d.a && now < d.b);
    const rows = (arr) => arr.map(d => row((now >= d.a && now < d.b ? '▶ ' : '') + d.lord, `${day(Math.max(d.a, c.ms), b.place.zone)} to ${day(d.b, b.place.zone)}`)).join('');
    $('#view').innerHTML =
      (c.known ? card('D1 · Rashi', diagram(c.asc, c.points, E.signOf)) + card('D9 · Navamsha', diagram(c.asc, c.points, E.navamsa))
        : card('Charts', '<div class="warn">A birth time is needed for the lagna and house charts.</div>')) +
      card('Planets at birth', table) +
      card('Mahadasha', rows(c.dasha.filter(d => d.b > c.ms))) +
      (maha ? card(`Antardasha in ${maha.lord}`, rows(E.periods(maha.i, maha.a, maha.b - maha.a).filter(d => d.b > c.ms))) : '');
  }

  /* ---------- profiles ---------- */
  function placeBox(id, label, place) {
    return `<label for="${id}">${label}</label><input id="${id}" autocomplete="off" placeholder="Type a town or city" list="cities" value="${esc(place ? place.name : '')}">
      <button type="button" class="btn quiet" data-search="${id}" style="margin-top:6px">Search place</button><div id="${id}-hits"></div>
      <div class="note" id="${id}-set">${place ? describe(place) : ''}</div>`;
  }
  const describe = p => `Selected: ${esc(p.name)} (${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}, ${esc(p.zone)})`;

  function profilesView() {
    const p = store.profiles.find(x => x.id === editing);
    const picked = { birth: p && p.birth.place, now: p && p.now };
    $('#hero').innerHTML = `<div class="big">Profiles</div><div>Saved only on this device</div>`;
    const people = store.profiles.map(x => `<div class="row"><span><b style="color:#2A1022">${esc(x.name)}</b><br>${day(noon(x.birth.date))} · ${esc(x.birth.place.name)}</span>
      <span><button class="btn quiet" data-edit="${esc(x.id)}">Edit</button> <button class="btn quiet" data-remove="${esc(x.id)}">Delete</button></span></div>`).join('');
    const opt = (v, cur, text) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${text || v}</option>`;
    const zones = (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['Asia/Kolkata']).map(z => `<option value="${z}">`).join('');

    $('#view').innerHTML =
      card(p ? 'Edit ' + esc(p.name) : 'Add a person', `<form id="form" novalidate>
        <datalist id="cities">${CITIES.map(c => `<option value="${c.name}">`).join('')}</datalist><datalist id="zones">${zones}</datalist>
        <label for="name">Name</label><input id="name" maxlength="60" value="${esc(p ? p.name : '')}">
        <label for="gender">Gender</label><select class="field" id="gender">${['Female','Male','Other','Prefer not to say'].map(g => opt(g, p && p.gender)).join('')}</select>
        <div class="two"><div><label for="bdate">Date of birth</label><input type="date" id="bdate" min="1900-01-01" max="${E.localDate(Date.now(), DEVICE_ZONE)}" value="${p ? p.birth.date : ''}"></div>
        <div><label for="btime">Time of birth</label><input type="time" id="btime" value="${p ? p.birth.time : ''}"></div></div>
        <label for="certainty">How sure is the time?</label><select class="field" id="certainty">${opt('exact', p && p.birth.certainty, 'From a birth record')}${opt('approximate', p && p.birth.certainty, 'Approximate')}${opt('unknown', p && p.birth.certainty, 'I do not know it')}</select>
        ${placeBox('birth', 'Place of birth', picked.birth)}
        <label><input type="checkbox" id="same" ${!p || p.now.name === p.birth.place.name ? 'checked' : ''}>Lives in the same place now</label>
        <div id="nowbox">${placeBox('now', 'Where do they live now?', picked.now)}</div>
        <details style="margin-top:10px"><summary>Place not found? Enter it by hand</summary>
          <label for="mname">Place name</label><input id="mname"><div class="two"><div><label for="mlat">Latitude</label><input id="mlat" inputmode="decimal" placeholder="19.076"></div><div><label for="mlon">Longitude</label><input id="mlon" inputmode="decimal" placeholder="72.877"></div></div>
          <label for="mzone">Time zone</label><input id="mzone" list="zones" value="Asia/Kolkata">
          <div class="two" style="margin-top:8px"><button type="button" class="btn quiet" data-manual="birth">Use as birth place</button><button type="button" class="btn quiet" data-manual="now">Use as home now</button></div></details>
        <div class="error" id="error" role="alert"></div>
        <button class="btn full">Save profile</button>
        ${p ? '<button type="button" class="btn quiet full" id="cancel">Cancel</button>' : ''}</form>`) +
      card('Saved on this device', (people || '<div class="note">No profiles yet.</div>') +
        (canSave ? '' : '<div class="error">This browser is blocking storage, so profiles will be lost when the page closes.</div>') +
        `<div class="two" style="margin-top:14px"><button class="btn quiet" id="export">Back up to a file</button><button class="btn quiet" id="import">Restore a backup</button></div><input type="file" id="file" accept="application/json" hidden>
        <div class="note">Profiles stay in this browser and are not sent to us. Clearing browser data deletes them, so keep a backup. A place search sends only the place name to Open-Meteo.</div>`);

    const error = m => ($('#error').textContent = m);
    const choose = (id, place) => { picked[id] = place; $('#' + id).value = place.name; $('#' + id + '-hits').innerHTML = ''; $('#' + id + '-set').innerHTML = describe(place); };
    const same = () => ($('#nowbox').hidden = $('#same').checked);
    $('#same').onchange = same; same();

    ['birth', 'now'].forEach(id => {
      const box = $('#' + id), hits = $('#' + id + '-hits');
      box.oninput = () => { picked[id] = CITIES.find(c => c.name === box.value) || null; $('#' + id + '-set').innerHTML = picked[id] ? describe(picked[id]) : ''; };
      box.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
      async function search() {
        const q = box.value.split(',')[0].trim();
        if (q.length < 2) return (hits.textContent = 'Type at least two letters.');
        hits.textContent = 'Searching…';
        let found = [];
        try {
          const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name=' + encodeURIComponent(q));
          if (!res.ok) throw new Error(res.status);
          found = ((await res.json()).results || []).map(r => ({ name: [r.name, r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude, zone: r.timezone })).filter(validPlace);
        } catch (e) {
          found = CITIES.filter(c => c.name.toLowerCase().startsWith(q.toLowerCase()));
          if (!found.length) return (hits.textContent = 'Search is not reachable. Enter the place by hand below.');
        }
        if (!found.length) return (hits.textContent = 'No match. Try another spelling, or enter it by hand below.');
        hits.innerHTML = found.map((f, i) => `<button type="button" class="hit" data-i="${i}">${esc(f.name)}</button>`).join('');
        hits.querySelectorAll('button').forEach(h => (h.onclick = () => choose(id, found[h.dataset.i])));
      }
      document.querySelector(`[data-search="${id}"]`).onclick = search;
    });
    document.querySelectorAll('[data-manual]').forEach(btn => (btn.onclick = () => {
      const num = id => ($(id).value.trim() === '' ? NaN : Number($(id).value));
      const place = { name: $('#mname').value.trim(), lat: num('#mlat'), lon: num('#mlon'), zone: $('#mzone').value.trim() };
      if (!place.name || !validPlace(place)) return error('Give a place name, a latitude, a longitude and a listed time zone.');
      error('');
      if (btn.dataset.manual === 'now') { $('#same').checked = false; same(); }
      choose(btn.dataset.manual, place);
    }));

    $('#form').onsubmit = e => {
      e.preventDefault();
      const certainty = $('#certainty').value;
      const person = {
        id: p ? p.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: $('#name').value.trim(), gender: $('#gender').value,
        birth: { date: $('#bdate').value, time: certainty === 'unknown' ? '12:00' : $('#btime').value, certainty, place: picked.birth },
        now: $('#same').checked ? picked.birth : picked.now
      };
      if (!person.name) return error('Enter a name.');
      if (!person.birth.date) return error('Enter the date of birth.');
      if (!person.birth.time) return error('Enter the time of birth, or choose “I do not know it”.');
      if (!person.birth.place) return error('Choose the birth place: search and tap a result.');
      if (!person.now) return error('Choose where they live now.');
      if (!validProfile(person)) return error('Please check the date and time.');
      try { E.chart(person); E.sun(E.localDate(Date.now(), person.now.zone), person.now); }
      catch (err) { return error(err.message); }
      store.profiles = p ? store.profiles.map(x => (x.id === p.id ? person : x)) : store.profiles.concat(person);
      store.active = person.id; editing = null; chosen = null; month = null; save();
      location.hash = 'today';
    };
    if (p) $('#cancel').onclick = () => { editing = null; render(); };
    document.querySelectorAll('[data-edit]').forEach(b => (b.onclick = () => { editing = b.dataset.edit; render(); window.scrollTo(0, 0); }));
    document.querySelectorAll('[data-remove]').forEach(b => (b.onclick = () => {
      const x = store.profiles.find(q => q.id === b.dataset.remove);
      if (!confirm(`Delete ${x.name}'s profile and saved days from this device? This cannot be undone.`)) return;
      store.profiles = store.profiles.filter(q => q !== x); delete store.entries[x.id]; delete store.todos[x.id]; if (editing === x.id) editing = null; save(); render();
    }));
    $('#export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' }));
      a.download = 'life-planner-profiles.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('#import').onclick = () => $('#file').click();
    $('#file').onchange = async e => {
      try {
        const data = JSON.parse(await e.target.files[0].text()), good = data.profiles.filter(validProfile);
        if (!good.length) throw new Error();
        const ids = new Set(good.map(x => x.id));
        store.profiles = store.profiles.filter(x => !ids.has(x.id)).concat(good);
        Object.entries(validEntries(data.entries)).forEach(([id, days]) => (store.entries[id] = Object.assign({}, store.entries[id], days)));
        Object.assign(store.todos, validTodos(data.todos));
        store.active = store.active || good[0].id; save(); render();
      } catch (err) { error('That file is not a profile backup.'); }
    };
  }

  function render() {
    const view = (location.hash || '#today').slice(1), person = active();
    document.body.dataset.view = person ? view : 'profiles';
    const name = !person ? 'profiles' : ['today', 'month', 'chart', 'journal', 'dates', 'profiles'].includes(view) ? view : 'today';
    document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + name));
    const who = $('#who');
    who.innerHTML = store.profiles.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    who.hidden = !person; if (person) who.value = person.id;
    who.onchange = () => { store.active = who.value; journalDate = checkDate = null; chosen = null; month = null; editing = null; save(); render(); };
    try {
      if (name === 'profiles') profilesView();
      else ({ today, month: monthView, chart: chartView, journal: journalView, dates: datesView })[name](person, E.chart(person));
    } catch (err) {
      $('#view').innerHTML = card('Could not calculate', `<p>${esc(err.message)}</p><a href="#profiles">Check the profile</a>`);
    }
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
