# Panchang Life Planner

Panchang that provides advice every day based on your chart. A personal Vedic day planner built around the [Panchang wheel](https://vaibhavshah123.github.io/panchang-wheel/). It aims to answer one question quickly: **what is this day good for, for me?**

> **Status: first working version.** Profiles, daily verdict, month and charts work. The rest of the design is still to be built. The [Panchang wheel](https://vaibhavshah123.github.io/panchang-wheel/) is separate and unchanged.

> **Please read.** These rules describe a tradition and have no scientific validation. Use the output for reflection. It is not medical, legal or investment advice.

## Use it

**[Open the planner](https://vaibhavshah123.github.io/panchang-life-planner/)** on a phone or computer, then add a profile with a name, birth date, birth time and place.

**Works now**

- Profiles you create yourself, saved only in your browser, with backup and restore
- Today (or any date): Good, Mixed or Careful with the reason; a week strip; your day in 30 to 40 words; lunar month, tithi and nakshatra at sunrise; 3 actions and all 12 areas; Panchang; time windows; vaar and nakshatra yogas with Do and Avoid; money and remedies boxes for that day; a to-do list; a "How was your day?" box
- Journal: write any day, look back and see the day's factors
- Dates: money remedies and a five-week yoga calendar
- Month calendar of verdicts
- D1 and D9 charts, planet table, mahadasha and antardasha

**Not built yet:** patterns across saved days, the 60-day test and other divisional charts. The main Do and Avoid lines are general ones for each verdict. The sections below describe the full design.

**Privacy:** birth details stay on your device. Clearing browser data deletes them, so keep a backup. Searching for a place sends the place name to [Open-Meteo](https://open-meteo.com/en/docs/geocoding-api) (location data from GeoNames).

**Design demo:** [the full screen designs](https://vaibhavshah123.github.io/panchang-life-planner/demo/index.html), with a made-up person and fixed dates.

## What is in this repository

| Path | Contents |
|---|---|
| `index.html`, `app/` | The planner: `engine.js` calculates, `app.js` draws the screens |
| `vendor/` | [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT) |
| `demo/` | Clickable design demo |
| `engine/` | Earlier calculation and accuracy-check scripts |
| `design/` | Source screen designs |
| `docs/` | [Plan](docs/plan.md) and [rule book](docs/rule-book.md) |

To run it locally, download the repository and open `index.html` in a browser. Sunrise times may differ by a few minutes from a printed panchang.

## What it does

- One profile per person: name, gender, date and time of birth, time zone and place
- Birth chart, Vimshottari dasha and divisional charts
- One verdict for each day: **Good**, **Mixed** or **Careful** (there is no score)
- A 30 to 40 word day read, 3 actions and all 12 areas of life
- Weekday and nakshatra yogas, money guidance and remedies for that day only
- A journal to look back at any date

Screens: Today, Month, Charts, Journal, Dates and Sky, plus Profiles.

## How it works

```
birth details ──> birth chart (Moon sign, birth nakshatra, lagna)
                                   │
date + place ──> day's Panchang ───┼──> verdict ──> do / avoid ──> time windows
                                   │
current transits, dasha ───────────┘    (background only)
```

### 1. Calculation

| Item | Choice |
|---|---|
| Library | [Astronomy Engine](https://github.com/cosinekitty/astronomy) |
| Zodiac | Sidereal, Lahiri ayanamsa |
| Rahu and Ketu | Mean lunar node |
| Dasha | Vimshottari |
| Day boundary | Sunrise to sunrise, for where the person is now |

The wheel currently changes the weekday at midnight. The planner will change it at sunrise.

### 2. The verdict

Two factors decide it. The Moon's position is taken at midday (halfway between sunrise and sunset), so each day has one verdict.

**Tara Bala (birth-star count).** Count from the birth nakshatra to the day's nakshatra.

```
tara = ((day_star - birth_star) mod 27) mod 9 + 1
```

| Count | Name | Reading |
|---|---|---|
| 1 | Janma | Neutral |
| 2, 4, 6, 8, 9 | Sampat, Kshema, Sadhana, Mitra, Parama Mitra | For |
| 3, 5, 7 | Vipat, Pratyak, Naidhana | Against |

**Chandra Bala (Moon's house).** Count the day's Moon sign from the birth Moon sign. Houses 1, 3, 6, 7, 10 and 11 are for the person. All others are against.

| Condition | Verdict |
|---|---|
| Both for | Good |
| Both against, or Moon in the 8th | Careful |
| Anything else | Mixed |

This combination is the planner's own simplification.

**Worked example** (made-up person, born 15 Aug 1992, 10:30, Mumbai), for 28 December 2026:

- Birth star Shatabhisha, day's star Magha: count 5, Pratyak, **against**
- Moon in the 7th sign from the birth Moon: **for**
- Verdict: **Mixed**

### 3. Order of judgment

When two parts of the screen could disagree, the higher one wins.

1. **Verdict.** Nothing else changes it.
2. **Blocked times** (gandanta, Rahu Kalam, money-care windows) limit when to act.
3. **Do and avoid** follow the verdict.
4. **Yogas** can support a new start only on a Good day.
5. **Background:** weekday, tithi, transits, houses, dasha and journal.

### 4. The day's Panchang

- **Tithi groups:** Nanda (1, 6, 11), Bhadra (2, 7, 12), Jaya (3, 8, 13), Rikta (4, 9, 14: avoid starts), Purna (5, 10, 15)
- **Nakshatra natures:** fixed, movable, fierce, swift, tender, sharp, mixed. Each suits different work.
- **Pairs:** weekday with tithi, weekday with nakshatra, and tithi with nakshatra form named good or weak combinations
- **Gandanta:** no new beginning at the junctions Ashlesha/Magha, Jyeshtha/Mula and Revati/Ashwini, the matching lagna junctions, and the change out of the 5th, 10th or 15th tithi. The wide window (one pada, 3°20') is the default for nakshatra and lagna.

### 5. Transits

Favourable houses, counted from the birth Moon:

| Graha | Houses |
|---|---|
| Sun | 3, 6, 10, 11 |
| Moon | 1, 3, 6, 7, 10, 11 |
| Mars | 3, 6, 11 |
| Mercury | 2, 4, 6, 8, 10, 11 |
| Jupiter | 2, 5, 7, 9, 11 |
| Venus | 1, 2, 3, 4, 5, 8, 9, 11, 12 |
| Saturn, Rahu, Ketu | 3, 6, 11 |

Also considered: vedha (one planet blocking another's good transit), Sade Sati (Saturn in the 12th, 1st or 2nd from the Moon) and Ashtakavarga points.

### 6. The 12 areas of life

This weighting is the planner's own design, not a classical rule.

1. Count houses from the birth lagna.
2. Weigh the planets in each house: Moon, Jupiter, Saturn 3; Mars, Rahu, Ketu 2; others 1.
3. Add half that weight to each house a planet aspects (all aspect the 7th; Mars also the 4th and 8th; Jupiter the 5th and 9th; Saturn the 3rd and 10th).
4. Mark each helpful or careful from the transit table.
5. The heaviest house is the day's headline.

### 7. Yogas and good dates

| Yoga | Rule |
|---|---|
| Amrit Siddhi | Sun Hasta, Mon Mrigashira, Tue Ashwini, Wed Anuradha, Thu Pushya, Fri Revati, Sat Rohini |
| Sarvartha Siddhi | A wider list of stars for each weekday |
| Guru Pushya, Ravi Pushya | Thursday or Sunday with Pushya |
| Dwipushkar, Tripushkar | Certain weekday, tithi and star sets, said to repeat the result |
| Yamaghanta (avoid) | Sun Magha, Mon Vishakha, Tue Ardra, Wed Mula, Thu Krittika, Fri Rohini, Sat Hasta |
| Anandadi | One of 28 yogas for every weekday and star pair |

Sources differ on the Pushkar and Yamaghanta lists.

### 8. Money and remedies

- Traditionally, do not borrow on Tuesday, in Vriddhi yoga, at Sankranti, or on Sunday with Hasta.
- Tuesday and Sankranti are favoured for repaying debt.
- Only free or low-cost remedies are shown. They have no proven effect.

### 9. Journal and patterns

Each entry is saved with that day's weekday, tithi, nakshatra, yoga, transits and dasha. The explanation states what was against the person and also what was for them. It is a reading after the event, not proof of cause.

A repeated pattern is shown only after its condition has occurred at least 5 times, always with counts. Patterns do not change the verdict.

## Testing whether it works

For 60 days, rate each day Good, Mixed or Hard **before** seeing the reading. Ratings cannot be edited, and missed days stay blank.

**Pass mark, fixed in advance:** score Hard 0, Mixed 1, Good 2. Good days must average higher than Careful days, with less than a 5% chance of such a gap arising by luck (two-sided shuffle test).

## Accuracy checks so far

- **Charts:** 10 made-up birth records compared with Swiss Ephemeris (Lahiri). Planets and ascendant agreed within 0.6 arc-minute. Signs, nakshatras and padas all matched. One D60 division differed.
- **Panchang:** 10 dates matched published tithi and nakshatra values.
- **Not yet checked:** real people's charts and a desktop astrology program.

These checks cover the astronomy, not whether astrology predicts anything.

## Limits

- Most sources are modern websites reporting classical texts. The original texts have not been checked.
- Some weekday, tithi and nakshatra pairs need a second source.
- Birth time matters. A D60 division changes in about 2 minutes.

## Roadmap

1. Design sign-off
2. Chart engine
3. Profiles and notebook
4. Daily verdict and 60-day test
5. Screens
6. Release

## Privacy

Birth details are personal data. Profiles are kept on the user's own device, with a backup file. Do not commit real people's birth details to this repository.

## Sources

- [Tara Bala and Chandra Bala](https://jagannathhora.com/tara-bala-chandra-bala/)
- [Gochara](https://jagannathhora.com/gochara/) and [planet-by-planet houses](https://sushmajee.com/astrology/planets/planets-2/transits.htm)
- [Muhurta tithis](https://encyclopediaofjainism.com/?p=111830) and [Muhurta Yogas](https://www.vedic-astrology.net/Articles/Muhurta-Yogas.pdf)
- [Nakshatra classification](https://www.drikpanchang.com/panchang/nakshatra/classification/nakshatra-seven-category.html)
- [Gandanta windows](https://jagannathhora.com/gandanta-in-birth-chart/)
- [Amrit Siddhi](https://www.prokerala.com/astrology/amrit-siddhi-yoga.html?month=11&year=2008), [Sarvartha Siddhi](https://dekhopanchang.com/en/learn/sarvartha-siddhi-yoga), [Dwipushkar](https://www.astroyogi.com/panchang/muhurat/dwipushkar-yoga), [Yamaghanta](https://www.hindu-blog.com/2017/05/yamghant-yog.html), [Anandadi yogas](https://astrobix.com/astroblog/1623-anandadi-yogas-meaning-28-muhurta-yogas-weekday-nakshatra-table.html)
- [Loan timing](https://www.drikpanchang.com/shubh-dates/monetary/loan/loan-taking-dates-with-muhurat.html?geoname-id=1264527) and [repayment](https://blog.align27.com/the-best-time-to-save-and-pay-back-money-according-to-astrology/)
