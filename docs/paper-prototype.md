# Paper prototype workshop

These sketch prompts are for the team's planning session. The sketches below have been prepared as a reference. The team still needs to draw, discuss, and test a physical prototype and follow the separate Oma assignment instructions. [Course project instructions](https://metropolia-sw.github.io/webdev/web-project.html)

## Screen sketches

Trace each layout onto a sheet. Draw a narrow mobile version alongside the game screen. Use slips of paper for the status messages and replace the budget and progress values as decisions are made.

### Main menu

```text
┌──────────────────────────────────────────┐
│ Green Horizon                            │
│ Build a better city.                     │
│ Shape a sustainable future.              │
│                                          │
│ [ New Game ] [ Continue Game ] [ Help ]  │
│                      city illustration  │
└──────────────────────────────────────────┘
```

Cover Continue Game when there is no saved game. A returning player should be able to identify how to resume before reading the other options. On the app, the help option is **How to play**.

### Game screen

```text
┌────────────────────────────────────────────────────────────┐
│ Green Horizon                 Turn 3 / 12        [ Menu ] │
├─────────────────┬───────────────────┬─────────────────────┤
│ City landscape  │ Objectives        │ Decisions           │
│ and built items │ Environment  >=75 │ Solar       [Build] │
│                 │ Happiness    >=70 │ Park        [Build] │
│ Budget          │ Energy       >=65 │ Transport   [Build] │
│ Current metrics │ Pollution    <=30 │ Other decisions...  │
│                 │                   │ Actions remaining   │
├─────────────────┴───────────────────┴─────────────────────┤
│ Latest event and history                     [ End Turn ] │
└────────────────────────────────────────────────────────────┘
```

On mobile, stack current turn and metrics first, the decisions and End Turn next, then history. Keep cost and effect labels next to each action. Ask the tester to point out the next step after an action and explain what the budget and pollution numbers mean.

### Victory

```text
┌──────────────────────────────────────────┐
│ Victory                                  │
│ All city targets met.                     │
│ Score and final city metrics             │
│ Your decisions and turn summary         │
│ [ Play Again ] [ Back to Menu ]          │
└──────────────────────────────────────────┘
```

### Game Over

```text
┌──────────────────────────────────────────┐
│ Game Over                                │
│ Unmet targets with actual values         │
│ Score and final city metrics             │
│ Your decisions and turn summary         │
│ [ Play Again ] [ Back to Menu ]          │
└──────────────────────────────────────────┘
```

Show concrete reasons for the result, such as a pollution reading of 41 against a target of 30 or lower. Ask what the player would try in a second game.

### How to Play

```text
┌──────────────────────────────────────────┐
│ How to Play                     [ Close ]│
│ Reach the city targets in 12 turns.      │
│ Make up to two decisions in each turn.   │
│ Read costs and effects before committing.│
│ End Turn applies upkeep and events.      │
│ SDGs 7, 11, 12 and 13 explained.         │
└──────────────────────────────────────────┘
```

## Screen transitions

```mermaid
flowchart LR
  Menu -->|New Game or Continue| City
  Menu -->|How to Play| Help
  Help -->|Close| Menu
  City -->|Menu| Menu
  City -->|End Turn 12, targets met| Victory
  City -->|End Turn 12, targets missed| GameOver[Game Over]
  Victory -->|New Game| City
  GameOver -->|New Game| City
  Victory -->|Main Menu| Menu
  GameOver -->|Main Menu| Menu
```

## Test scenarios

1. Start a game and find the current turn, budget, and primary objective without help.
2. Compare solar power and industry. Describe the trade-off before choosing one.
3. Use both decisions, then find how to continue and explain what will happen.
4. Read a randomly drawn event, identify the metrics it changed, and find its history entry.
5. Return to the menu, resume, and explain what was preserved.
6. Interpret a Game Over screen and plan a different decision for the next game.

Budget shows available funds. Environment, happiness, energy and pollution show the city's condition. Display the turn alongside the total turn limit and show score on the results screen. Keep the next action near the relevant metrics, show labels along with any color indicator, and keep status and error feedback close to the action that caused it.

## Questions for testers

- What did you think the city needed most, and why?
- How did you know which decision you could afford?
- What did you expect to change when you ended the turn?
- Could you distinguish a selected action from an unavailable one and explain its status?
- Where would you look for the cause of a score change?
- Which labels or controls required a second reading on the narrow layout?

## Evidence to collect

Record the date, team members present, tasks tried, observed problems, and agreed design changes. Save physical sketches and any photos privately according to the Oma instructions and the participants' consent. Link only material the team has approved for the repository.
