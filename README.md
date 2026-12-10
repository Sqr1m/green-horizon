# Green Horizon

**Build a better city. Shape a sustainable future.**

Green Horizon is a browser-based strategy game for players ages 12 and up. Over 12 turns, you manage a city budget, build public infrastructure and respond to events while balancing environmental health, resident happiness, energy and pollution.

## Game objective

Finish turn 12 with an environment score of at least **75**, happiness of at least **70**, energy of at least **65**, pollution of at most **30**, and a nonnegative budget. The server explains the outcome and calculates the final score.

## Live demo

[Play Green Horizon](https://green-horizon-e8vd.onrender.com). The desktop and mobile Playwright scenarios passed against this public deployment. See the [deployment guide](docs/deployment.md) for hosting details.

## Screenshots

![Desktop city dashboard with the budget, map and project controls](docs/screenshots/city.png)

[Main menu](docs/screenshots/menu.png) · [Mobile dashboard](docs/screenshots/mobile.png) · [Victory](docs/screenshots/victory.png) · [Game Over](docs/screenshots/result.png)

## Main features

- Seven city projects with visible costs, effects and availability.
- Up to two projects per turn, with city finances and random events resolved when the turn ends.
- A city map that changes as projects are completed, a turn history, and a final results screen.
- Server-side saves that can resume in the same browser and remain separate between players.
- Keyboard navigation, a responsive layout and reduced-motion support.

## Sustainable Development Goals

| Goal | Connection to the game |
| --- | --- |
| [SDG 7 · Affordable and Clean Energy](https://sdgs.un.org/goals/goal7) | Solar generation and energy efficiency improve the city's energy supply. |
| [SDG 11 · Sustainable Cities and Communities](https://sdgs.un.org/goals/goal11) | The main objective combines livability and environmental conditions. Parks, transit and community programs improve daily life. |
| [SDG 12 · Responsible Consumption and Production](https://sdgs.un.org/goals/goal12) | Recycling reduces pollution. Industry gives the city revenue and introduces environmental costs. |
| [SDG 13 · Climate Action](https://sdgs.un.org/goals/goal13) | Pollution targets, clean energy and weather events link city planning to climate action. |

The simulation uses simplified scores for playability. The figures are game values.

## Technologies and architecture

HTML5, CSS Grid and Flexbox, vanilla JavaScript, the DOM and Fetch APIs, Python 3.14.7, Flask 3.1.3, JSON over HTTP, Git, and Gunicorn 27.0.1 on Linux. Playwright and pytest run the development checks.

```mermaid
flowchart LR
    Player --> Browser
    Browser -->|Fetch and JSON| Flask
    Flask --> Rules[Game rules]
    Flask --> Store[JSON saves]
    Flask -->|Updated state| Browser
```

| Path | Purpose |
| --- | --- |
| `app.py` | Serves the UI and handles JSON API requests. |
| `game.py` | Calculates project effects, turn changes and scores. |
| `storage.py` | Reads and writes isolated server-side saves. |
| `config.py` | Defines runtime and game settings. |
| `static/` | UI, artwork, CSS and JavaScript. |
| `tests/` | Game, API, storage and browser checks. |
| `docs/` | Architecture, rules, presentation and course handoff. |
| `render.yaml` | Free Render web service definition. |

## Installation

Clone the repository if you need a local copy. From the project directory, create a Python 3.14.7 environment and run the development server.

```sh
git clone https://github.com/Sqr1m/green-horizon.git
cd green-horizon
```

**Windows PowerShell**

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

**Linux and macOS**

```sh
python3.14 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Windows runs Flask's development server. Linux production uses Gunicorn.

## How to play

1. Select **New Game**, or choose **Continue Game** to resume a save.
2. Read the city indicators and select up to two projects. Their cards show the immediate costs and effects.
3. Use **End Turn** to post city finances and resolve any event. Check the history for an explanation of what changed.
4. Review the city goals, plan the next round and complete all 12 turns. After the result, you can start a fresh city or return to the menu.

See [game design](docs/game-design.md) for all actions, events, and the scoring rules.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Load the browser application. |
| GET | `/api/health` | Check server health. |
| GET | `/api/game` | Read the current browser session's game. |
| GET | `/api/game/actions` | List actions and their availability. |
| POST | `/api/game/new` | Start a new game. |
| POST | `/api/game/action` | Apply an allowed project. |
| POST | `/api/game/end-turn` | Close the current turn. |
| POST | `/api/game/reset` | Clear the current saved game. |

See the [API reference](docs/api.md) for requests, responses and errors.

## Data storage

Flask associates the browser's opaque session cookie with a JSON save on the server. File replacement is atomic and a lock serializes changes within the process. The Render configuration uses one Gunicorn worker with multiple threads. Refreshing the page in the same browser normally preserves the game. A free Render instance can lose its local files on a restart, spin-down or redeploy. Saves and local configuration are excluded from Git.

## Running tests

Install `requirements-dev.txt` in the same environment, then run `python -m pytest -q` using its interpreter. For the browser check, run the app in one terminal and run `python tests/browser_smoke.py` with the same environment in another. The browser check defaults to installed Microsoft Edge. Use `--channel ""` for Playwright Chromium after `python -m playwright install chromium`.

See the [test report](docs/testing.md) for recorded results and screenshot commands, and the [GitHub Actions workflow](.github/workflows/tests.yml) for Linux checks.

## Presentation and project guide

- [Cinematic web presentation](presentation/README.md), with offline launch instructions, speaker notes, a live-demo script, and PowerPoint and PDF backups.
- [PowerPoint presentation](docs/Green-Horizon.pptx) and [13-minute speaking script](docs/presentation.md)
- [Architecture](docs/architecture.md) and [requirements checklist](docs/requirements-checklist.md)
- [Russian student guide](docs/student-guide-ru.md) and [paper prototype planning materials](docs/paper-prototype.md)

## Deployment and limits

The [deployment guide](docs/deployment.md) documents the free web service, build command, health endpoint and production checks. Free instances can take time to wake up. City saves are per browser session and are not intended for long-term persistence.

## Project submission

Bogdan Verkhovod is the sole submitter and presenter for Green Horizon.

## Course information

Metropolia University of Applied Sciences. Software 2 — Getting started with Web Development. Programming Project 2 — Game-Themed Web Application. [Course materials](https://metropolia-sw.github.io/webdev/) · [Assignment](https://metropolia-sw.github.io/webdev/web-project.html)

Check Oma for the paper prototype, presentation, and final submission instructions. The [requirements checklist](docs/requirements-checklist.md) records the remaining course work.
