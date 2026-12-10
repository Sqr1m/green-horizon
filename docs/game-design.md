# Game design

Green Horizon is a twelve-turn city council simulation for players aged 12 and over. The city begins with 10,000 credits. Environment, happiness, energy and pollution begin at 50. The gain to one target can create costs elsewhere, so players must compare the complete city at the end of the council term. The server applies all rules in [`game.py`](../game.py) and holds the shared defaults in [`config.py`](../config.py).

## Decision catalogue

Players may take up to two actions per turn. Industry has a separate limit of one approval per turn. A player can end a turn without taking either action. Paid decisions require enough credits in the current budget. The labels below match the server catalogue.

| Decision | Cost in credits | Immediate change | Goal |
| --- | ---: | --- | --- |
| Build Solar Power Plant | 2,350 | Energy +18, environment +3, pollution −6 | 7 |
| Build Public Park | 1,200 | Environment +8, happiness +9, pollution −2 | 11 |
| Improve Public Transport | 1,950 | Pollution −12, happiness +6, environment +3 | 11 |
| Launch Recycling Program | 1,400 | Environment +8, pollution −9 | 12 |
| Develop Local Industry | 0 | Budget +2,000, environment −8, energy −4, pollution +12, happiness +3 | 12 |
| Improve Energy Efficiency | 1,000 | Energy +10, pollution −4, environment +2 | 13 |
| Community Program | 800 | Happiness +13 | 11 |

SDG 11 is the main goal. Parks, public transport, and community programmes link quality of life to the city's budget and shared infrastructure. SDG 7 affects the energy balance, SDG 12 affects waste and industry, and SDG 13 appears in pollution reduction and the pressure of climate-related events. The UI shows the goals next to player decisions.

## What End Turn does

1. Apply the city report. Income starts at 1,350 credits, with 175 per completed industry project and 65 per recycling programme. Upkeep starts at 300 credits, with 50 per completed project.
2. Update the city indicators. Emissions start at 2, increase with industry by up to 5, and fall with transport and recycling by up to 4. Spare energy starts with a loss of 3, then gains up to 3 from solar and up to 2 from efficiency, and loses up to 3 from industry. Environment falls by 2 at pollution of 50 or higher and rises by 1 at pollution of 30 or lower. Happiness falls by 2 at energy below 45 or pollution above 65. When neither pressure applies, happiness rises by 1 if pollution is 30 or lower. The last two rules use the readings before applying the report.
3. Roll for an event if the current turn is 1 through 11. Record actual effects in city history and then record a trend snapshot.
4. Evaluate the result. If the game continues, advance the turn, reset the decision allowance to two, and clear the once-per-turn industry marker. Persist the updated city.

Budget never falls below zero. The four city indicators stay in the inclusive range 0–100. The report and action log record the actual changes after applying these limits.

## Events

Each of the first eleven completed turns has a 45% chance of one event. The server chooses uniformly from this table when an event occurs, so each event has a 4.5% chance per eligible turn. Events have a title and explanation in the journal. Tests can pass seeded randomness to the game engine. Standard browser games use the server's ordinary random generator.

| Event | Impact |
| --- | --- |
| Heatwave | Energy −6, happiness −3 |
| Energy Crisis | Energy −7, budget −350 |
| Government Environmental Grant | Budget +700, environment +3 |
| Community Volunteer Initiative | Happiness +5, environment +2 |
| Industrial Accident | Pollution +5, environment −3 |
| Public Transport Strike | Happiness −4, pollution +3 |
| Green Technology Innovation | Energy +6, pollution −3 |
| Increased Energy Demand | Energy −4 |
| Successful Recycling Campaign | Pollution −6, budget +200 |
| Water Shortage | Environment −5, happiness −2 |

## Result and score

At the end of turn twelve, victory requires environment ≥75, happiness ≥70, energy ≥65, pollution ≤30, and budget ≥0. A city loses early at end-of-turn evaluation when any of environment, happiness or energy is 5 or lower, or pollution reaches 95 or higher. A final result freezes action and turn operations. The player can start a new term or return to the menu.

```text
score = environment + happiness + energy + (100 - pollution)
      + min(100, floor(budget / 100)) + victory bonus
victory bonus = 100 for Victory, 0 for Game Over
```

The score therefore rewards cleaner air and the other city readings directly, awards one point for each 100 credits of reserves up to 100 points, and adds a clear bonus for meeting the mission. The largest possible score is 600.

## Reproducible checks

End the turn after completing the listed actions. The game engine verified this sequence for random seeds 0 through 999. For seed 23 the city ends at 4,070 credits, 100 environment, 100 happiness, 93 energy, and 0 pollution, for 533 points.

| Turn | Actions in order |
| --- | --- |
| 1 | Solar, Recycling |
| 2 | Public Transport, Public Park |
| 3 | Energy Efficiency |
| 4 | Public Park |
| 5 | Community Program |
| 6 | Energy Efficiency |
| 7 | Recycling |
| 8 | End Turn immediately |
| 9 | Energy Efficiency |
| 10 | End Turn immediately |
| 11 | End Turn immediately |
| 12 | Energy Efficiency, Community Program |

For the loss sequence, keep ending turns without approving projects until Game Over. See [testing](testing.md) for executable checks. The browser does not offer a seed option to players.
