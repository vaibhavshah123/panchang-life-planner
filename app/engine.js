/* Panchang Life Planner engine. Sidereal (Lahiri), mean node. Works in the browser and in Node. */
(function (root, make) {
  if (typeof module === 'object') module.exports = make(require('../vendor/astronomy.browser.min.js'));
  else root.Engine = make(root.Astronomy);
})(this, function (A) {
  const DAY = 864e5, HOUR = 36e5, YEAR = 365.25 * DAY, STAR = 40 / 3;
  const n = x => ((x % 360) + 360) % 360;
  const SIGNS = ['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
  const STARS = 'Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati'.split(',');
  const NATURE = 'Swift,Fierce,Mixed,Fixed,Tender,Sharp,Movable,Swift,Sharp,Fierce,Fierce,Fixed,Swift,Tender,Movable,Mixed,Tender,Sharp,Sharp,Fierce,Fixed,Movable,Movable,Movable,Fierce,Fixed,Tender'.split(',');
  const TARA = ['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhana','Naidhana','Mitra','Parama Mitra'];
  const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const TITHIS = 'Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi'.split(',');
  const YOGAS = 'Vishkambha,Priti,Ayushman,Saubhagya,Shobhana,Atiganda,Sukarma,Dhriti,Shula,Ganda,Vriddhi,Dhruva,Vyaghata,Harshana,Vajra,Siddhi,Vyatipata,Variyana,Parigha,Shiva,Siddha,Sadhya,Shubha,Shukla,Brahma,Indra,Vaidhriti'.split(',');
  const KARANAS = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
  const PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];

  /* ---------- time zones ---------- */
  function offset(ms, zone) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(new Date(ms)).forEach(x => (p[x.type] = +x.value));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
  }
  function toUtc(date, time, zone) {
    const [y, m, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
    const wall = Date.UTC(y, m - 1, d, h, mi);
    let utc = wall - offset(wall, zone);
    return wall - offset(utc, zone);
  }
  const localDate = (ms, zone) => new Date(ms + offset(ms, zone)).toISOString().slice(0, 10);

  /* ---------- positions ---------- */
  const ayanamsa = t => 23.853 + (t.tt / 36525) * 1.39697;
  function longitude(body, ms) {
    const t = A.MakeTime(new Date(ms));
    if (body === 'Rahu' || body === 'Ketu') return n(125.04452 - 1934.136261 * (t.tt / 36525) - ayanamsa(t) + (body === 'Ketu' ? 180 : 0));
    const v = body === 'Moon' ? A.GeoMoon(t) : A.GeoVector(body, t, true);
    return n(A.Ecliptic(v).elon - ayanamsa(t));
  }
  function ascendant(ms, lat, lon) {
    const t = A.MakeTime(new Date(ms)), r = Math.PI / 180, e = (23.4393 - 0.013 * t.tt / 36525) * r;
    const th = n(A.SiderealTime(t) * 15 + lon) * r;
    return n(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(lat * r) * Math.sin(e))) / r - ayanamsa(t));
  }
  const starOf = l => Math.floor(l / STAR), signOf = l => Math.floor(l / 30), navamsa = l => Math.floor(l / (10 / 3)) % 12;

  /* ---------- birth chart and dasha ---------- */
  const LORDS = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'], YEARS = [7,20,6,10,7,18,16,19,17];
  function periods(first, start, span) {
    let a = start;
    return Array.from({ length: 9 }, (_, k) => {
      const i = (first + k) % 9, b = a + span * YEARS[i] / 120, p = { lord: LORDS[i], i, a, b };
      a = b; return p;
    });
  }
  function dasha(moon, birth) {
    const m = moon / STAR, first = Math.floor(m) % 9;
    return periods(first, birth - (m % 1) * YEARS[first] * YEAR, 120 * YEAR);
  }
  function chart(profile) {
    const b = profile.birth, known = b.certainty !== 'unknown';
    const ms = toUtc(b.date, known ? b.time : '12:00', b.place.zone);
    const points = {};
    PLANETS.forEach(p => (points[p] = longitude(p, ms)));
    const asc = known ? ascendant(ms, b.place.lat, b.place.lon) : null;
    const star = starOf(points.Moon);
    /* with no birth time, say so if the Moon changed star or sign during that day */
    const unsure = !known && ['00:00', '23:59'].some(t => {
      const l = longitude('Moon', toUtc(b.date, t, b.place.zone));
      return starOf(l) !== star || signOf(l) !== signOf(points.Moon);
    });
    return { ms, known, unsure, asc, points, star, sign: signOf(points.Moon), dasha: dasha(points.Moon, ms) };
  }

  /* ---------- the day ---------- */
  function event(dir, fromMs, place) {
    const r = A.SearchRiseSet('Sun', new A.Observer(place.lat, place.lon, 0), dir, new Date(fromMs), 2);
    if (!r) throw new Error('There is no sunrise or sunset for this place on this date.');
    return r.date.getTime();
  }
  function sun(date, place) {
    const midnight = toUtc(date, '00:00', place.zone);
    const rise = event(+1, midnight, place), set = event(-1, rise, place), next = event(+1, set, place);
    return { rise, set, next };
  }
  /* split [from, to] into stretches with the same value of f */
  function spans(f, from, to, step = 20 * 60e3) {
    const out = [{ v: f(from), a: from }];
    for (let t = from; t < to;) {
      const u = Math.min(t + step, to), v = f(u), last = out[out.length - 1];
      if (v !== last.v) {
        let lo = t, hi = u;
        while (hi - lo > 30e3) { const mid = (lo + hi) / 2; f(mid) === last.v ? (lo = mid) : (hi = mid); }
        last.b = hi; out.push({ v: f(hi), a: hi }); t = hi;
      } else t = u;
    }
    out[out.length - 1].b = to;
    return out;
  }
  const elongation = ms => n(longitude('Moon', ms) - longitude('Sun', ms));
  const tithiName = i => (i === 14 ? 'Shukla Purnima' : i === 29 ? 'Amavasya' : (i < 15 ? 'Shukla ' : 'Krishna ') + TITHIS[i % 15]);
  const karanaName = i => (i === 0 ? 'Kimstughna' : i >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][i - 57] : KARANAS[(i - 1) % 7]);
  const TITHI_GROUP = ['Nanda', 'Bhadra', 'Jaya', 'Rikta', 'Purna'];

  const SARVARTHA = [[0,7,11,12,18,20,25],[3,4,7,12,16,21],[0,2,11,20,25],[3,4,12,16,17,26],[0,6,7,16,21,26],[0,6,7,16,21,26],[3,14,21,26]];
  const AMRIT = [12,4,0,16,7,26,3], YAMAGHANTA = [9,15,5,18,2,3,12];
  const NAMES28 = 'Ananda,Kaladanda,Dhumra,Prajapati,Saumya,Dhwanksha,Dhwaja,Shrivatsa,Vajra,Mudgara,Chhatra,Mitra,Manasa,Padma,Lumbaka,Utpata,Mrityu,Kana,Siddhi,Shubha,Amrita,Musala,Gada,Matanga,Rakshasa,Chara,Sthira,Pravardhamana'.split(',');
  const GOOD28 = ['Ananda','Prajapati','Saumya','Dhwaja','Shrivatsa','Chhatra','Mitra','Manasa','Siddhi','Shubha','Amrita','Matanga','Sthira','Pravardhamana'];
  const START28 = [0,4,8,12,16,21,24];
  /* ghatis (24 minutes) to skip at the start; null means the whole yoga */
  const SKIP28 = { Kaladanda: null, Utpata: null, Mrityu: null, Rakshasa: null, Dhumra: 1, Dhwanksha: 5, Vajra: 5, Mudgara: 5, Padma: 4, Lumbaka: 4, Kana: 2, Musala: 2, Gada: 7, Chara: 3 };
  const MONEY_LOSS = ['Dhwanksha','Vajra','Mudgara','Lumbaka','Musala'];
  function yogasFor(wd, star, tithi) {
    const t = (tithi % 15) + 1, out = [];
    if (AMRIT[wd] === star) out.push('Amrit Siddhi');
    if (SARVARTHA[wd].includes(star)) out.push('Sarvartha Siddhi');
    if (star === 7 && (wd === 4 || wd === 0)) out.push(wd === 4 ? 'Guru Pushya' : 'Ravi Pushya');
    if ([0,2,6].includes(wd) && [2,7,12].includes(t)) {
      if ([4,13,22].includes(star)) out.push('Dwipushkar');
      if ([2,6,11,15,20,24].includes(star)) out.push('Tripushkar');
    }
    if (YAMAGHANTA[wd] === star) out.push('Yamaghanta');
    return out;
  }
  const anandadi = (wd, star) => NAMES28[((star <= 20 ? star : star + 1) - START28[wd] + 28) % 28];

  function verdict(natal, date, place, s) {
    s = s || sun(date, place);
    const moon = longitude('Moon', (s.rise + s.set) / 2);
    const count = ((starOf(moon) - natal.star + 27) % 27) % 9;
    const house = ((signOf(moon) - natal.sign + 12) % 12) + 1;
    const tara = [2,4,6].includes(count) ? 'against' : count === 0 ? 'neutral' : 'for';
    const chandra = [1,3,6,7,10,11].includes(house) ? 'for' : 'against';
    const word = house === 8 || (tara === 'against' && chandra === 'against') ? 'Careful' : tara === 'for' && chandra === 'for' ? 'Good' : 'Mixed';
    return { word, taraName: TARA[count], tara, house, chandra };
  }

  function panchang(date, place) {
    const s = sun(date, place), { rise, set, next } = s;
    const wd = new Date(date + 'T00:00:00Z').getUTCDay();
    const star = spans(ms => starOf(longitude('Moon', ms)), rise, next);
    const tithi = spans(ms => Math.floor(elongation(ms) / 12), rise, next);
    const yoga = spans(ms => Math.floor(n(longitude('Moon', ms) + longitude('Sun', ms)) / STAR), rise, next);
    const karana = spans(ms => Math.floor(elongation(ms) / 6), rise, next);

    const eighth = (set - rise) / 8, part = [8,2,7,5,6,4,3][wd] - 1;
    const rahu = { a: rise + part * eighth, b: rise + (part + 1) * eighth };
    const muhurta = (set - rise) / 15;
    const abhijit = wd === 3 ? null : { a: rise + 7 * muhurta, b: rise + 8 * muhurta };

    /* Moon within one pada of a water-to-fire sign junction */
    const gandanta = spans(ms => { const x = longitude('Moon', ms) % 120; return x < 10 / 3 || x > 120 - 10 / 3; }, rise, next).filter(x => x.v);
    const tithiJunctions = tithi.slice(0, -1).filter(x => (x.v % 15) % 5 === 4).map(x => x.b);

    const yogas = [];
    star.forEach(seg => {
      const name = anandadi(wd, seg.v), skip = SKIP28[name];
      const special = [...new Set(tithi.filter(t => t.a < seg.b && t.b > seg.a).flatMap(t => yogasFor(wd, seg.v, t.v)))];
      yogas.push({
        a: seg.a, b: seg.b, star: seg.v, anandadi: name, good: GOOD28.includes(name), special,
        avoid: skip === null ? { a: seg.a, b: seg.b } : skip ? { a: seg.a, b: Math.min(seg.a + skip * 24 * 60e3, seg.b) } : null,
        moneyCare: MONEY_LOSS.includes(name)
      });
    });
    return { date, wd, weekday: WEEKDAYS[wd], rise, set, next, star, tithi, yoga, karana, rahu, abhijit, gandanta, tithiJunctions, yogas };
  }

  /* ---------- lunar month ---------- */
  const MONTHS = ['Chaitra','Vaishakha','Jyeshtha','Ashadha','Shravana','Bhadrapada','Ashwin','Kartika','Margashirsha','Pausha','Magha','Phalguna'];
  /* amanta: new moon to new moon, named from the Sun's sign at the opening new moon */
  function lunarMonth(ms) {
    const newMoon = (from, days) => A.SearchMoonPhase(0, new Date(from), days).date.getTime();
    let start = newMoon(ms, -31);
    const end = newMoon(start + DAY, 31);
    const sign = x => signOf(longitude('Sun', x));
    const i = (sign(start) + 1) % 12, krishna = elongation(ms) >= 180;
    return { amanta: MONTHS[i], adhika: sign(start) === sign(end), krishna, purnimanta: MONTHS[krishna && sign(start) !== sign(end) ? (i + 1) % 12 : i] };
  }

  /* ---------- the twelve areas of life (the planner's own weighting) ---------- */
  const WEIGHT = { Sun: 1, Moon: 3, Mars: 2, Mercury: 1, Jupiter: 3, Venus: 1, Saturn: 3, Rahu: 2, Ketu: 2 };
  const ASPECTS = { Mars: [4,7,8], Jupiter: [5,7,9], Saturn: [3,7,10] };
  function areas(natal, ms) {
    const base = natal.asc === null ? natal.sign : signOf(natal.asc);
    const list = Array.from({ length: 12 }, (_, i) => ({ house: i + 1, weight: 0, helpful: 0, careful: 0, causes: [] }));
    transits(natal, ms).forEach(t => {
      const here = (signOf(t.l) - base + 12) % 12;
      const add = (index, w, how) => {
        const a = list[index % 12];
        a.weight += w; a[t.helpful ? 'helpful' : 'careful'] += w;
        a.causes.push({ planet: t.planet, how, helpful: t.helpful });
      };
      add(here, WEIGHT[t.planet], 'here');
      (ASPECTS[t.planet] || [7]).forEach(k => add(here + k - 1, WEIGHT[t.planet] / 2, 'aspects'));
    });
    list.forEach(a => (a.tone = !a.weight ? 'Quiet' : a.helpful > a.careful ? 'Helpful' : a.careful > a.helpful ? 'Careful' : 'Mixed'));
    return list;
  }

  /* ---------- transits ---------- */
  const FAVOURABLE = { Sun: [3,6,10,11], Moon: [1,3,6,7,10,11], Mars: [3,6,11], Mercury: [2,4,6,8,10,11], Jupiter: [2,5,7,9,11], Venus: [1,2,3,4,5,8,9,11,12], Saturn: [3,6,11], Rahu: [3,6,11], Ketu: [3,6,11] };
  function transits(natal, ms) {
    return PLANETS.map(p => {
      const l = longitude(p, ms), house = ((signOf(l) - natal.sign + 12) % 12) + 1;
      return { planet: p, l, house, helpful: FAVOURABLE[p].includes(house) };
    });
  }

  return { SIGNS, STARS, NATURE, TARA, YOGAS, PLANETS, TITHI_GROUP, toUtc, offset, localDate, longitude, ascendant, starOf, signOf, navamsa,
    chart, periods, sun, panchang, lunarMonth, areas, verdict, transits, tithiName, karanaName, yogasFor, anandadi };
});
