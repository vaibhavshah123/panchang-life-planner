# Panchang life planner: design and build plan


## Goal and scope

Turn the [Panchang wheel](https://vaibhavshah123.github.io/panchang-wheel/) into a bright, personal Vedic planner for 2027. It should answer one question fast: what is this day good for, for me?

| In the first release | Later |
| --- | --- |
| A profile for each person: name, gender, date and time of birth, time zone, place | Sync across devices |
| Full birth chart: planets, degrees, nakshatra, houses, dasha, divisional charts | Written interpretations of each chart |
| A notebook for each person | AI chat, payments |
| Day rating from the chart, the day’s nakshatra and current transits | Goals matched to muhurta rules |
| Today, Month, Chart, Notebook and Sky screens | Calendar export (.ics) |

## Design direction

Use a light cream base with indigo-to-violet headers and marigold for actions. It borrows the mood of the references, not their logos, artwork or wording.

| Role | Colour | Cue from |
| --- | --- | --- |
| Page | Cream #FFF8F0 | [Timing](https://timingastrology.com/lifeplanner), [Cosmic Insights Instagram](https://www.instagram.com/cosmicinsights/) |
| Header gradient | Indigo #3D3BC4 to violet #8B6CFF | [Cosmic Insights blog](https://blog.cosmicinsights.net/category/planets/) |
| Text | Deep plum #2A1022 | Timing |
| Action and highlight | Marigold #F6C453 | Both |
| Soft cards | Peach #F9D5C1, lilac #DCD6FA | Timing |
| Good, mixed, avoid | Green #1F8A5B, amber #B7791F, coral #C4453C | New, always paired with a word |

- **Type:** a serif for headings and dates, a clean sans for everything else.
- **Shape:** rounded cards, soft shadows, plenty of space.
- **Layout:** phone first, widening to two columns on a laptop.

## Screens

Five tabs, plus a profile switcher at the top of each screen.

[Screen mockups](../design) show the screens with a sample person.

| Screen | What it shows | Main action |
| --- | --- | --- |
| Profiles | Everyone saved, and the birth details form | Add or switch person |
| Today | Verdict with reasons, actions, transits on the chart, time windows | Write a note |
| Month | Calendar coloured by that person’s verdict | Open a day |
| Chart | D1 and divisional charts, planet table, dasha | Pick a chart |
| Notebook | The person’s notes by date | Add a note |
| Sky | The current wheel, restyled | Play through dates |

Without a profile, Today and Month show the general Panchang only.

## Profiles, chart and notebook

Each person has one profile, and it holds their chart and their notebook.

| Part | What is kept |
| --- | --- |
| Profile | Name, gender, date of birth, time of birth and how sure they are of it, time zone, place with latitude and longitude |
| Chart at birth | Ascendant and nine grahas: sign, degree, nakshatra, pada, house, retrograde |
| Dasha | Vimshottari mahadasha, antardasha and pratyantardasha with dates |
| Divisional charts | See the list below |
| Notebook | Dated notes, what happened, and the day’s verdict at the time of writing |

| Divisional charts | Set |
| --- | --- |
| D1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60 | The sixteen Parashari vargas |
| D5, 6, 8, 11 | Additional vargas |
| D81, 108, 144, 150 | High divisions, shown with a birth-time warning |
| D180 | Optional. I found no classical definition, so it would be a plain equal division |

**Birth time matters for the high charts.** The ascendant crosses one D60 part in about 2 minutes, one D150 part in under a minute and one D180 part in about 40 seconds. These are averages. Each chart will say whether the stated time is accurate enough to trust it.

## Dashboard and daily loop

The landing page is one dashboard that fits phone and desktop.

| Card | What it shows |
| --- | --- |
| Date and verdict | Today, Good, Mixed or Careful, and the week strip |
| Your day in 30 words | A short read with one do and one avoid |
| 3 actions and 12 areas | What to do in the busiest areas of life |
| Yogas, money, remedies | For that day only |
| Day energy and time windows | Vaar, tithi, nakshatra, gandanta, Abhijit, Rahu Kalam |
| Why this verdict, planets | The two factors that decide it, then transits as background |
| To do, How was your day | Tasks, and a note saved for later patterns |

The rules behind each card are in the Rule book tab.

## Calculations and day verdict

Each day gets one verdict for one person: **Good**, **Mixed** or **Careful**. There is no score.

| Factor | For the person when |
| --- | --- |
| Birth-star count (Tara Bala) | The count is 2, 4, 6, 8 or 9 |
| Moon’s house from the birth Moon sign (Chandra Bala) | House 1, 3, 6, 7, 10 or 11 |

Both for: Good. Both against, or the Moon in the 8th: Careful. Anything else: Mixed. Transits, dasha, tithi and yogas are background and never change the verdict.

- **Also shown:** transiting planets passing over natal planets and the ascendant, and the house each transit falls in.
- **Day boundary:** sunrise to sunrise, for the place where the person is now.
- **Time windows:** Rahu Kalam, Abhijit muhurta, hora and choghadiya.
- **Engine:** Astronomy Engine with Lahiri ayanamsa and the mean node, as the wheel uses now.
- **Check:** 10 made-up charts and 10 panchang dates matched on 27 December 2026 (details in the Rule book). Real people’s charts are still to be checked before release, then the 60-day blind test.

## Build phases

Each phase ends with something you can open and approve.

1. **Design sign-off.** Screen mockups and this plan agreed.
2. **Chart engine.** Planets, houses, dasha and divisional charts, checked on 5 birth charts.
3. **Profiles and notebook.** Add, switch, delete and back up.
4. **Day verdict.** Good, Mixed or Careful for each profile, and the 60-day blind test.
5. **Screens.** Today, Month, Chart, Notebook and Sky.
6. **Release.** Phone and laptop check, then go live.

## Decisions needed

The suggested answer applies unless you change it.

- [ ] **Where profiles live:** on each person’s own device, or in accounts on a server? GitHub Pages cannot run a server or database. Suggested: device only first, with a backup file.
- [ ] **Privacy:** if profiles go to a server, people need to give consent and be able to delete their data.
- [ ] **D180:** which rule do you use for it, if any?
- [ ] **Verdict rule:** do Tara Bala and Chandra Bala match the tradition you follow?
- [ ] **Price, language and name:** suggested free, English with Sanskrit terms, name to be decided.
