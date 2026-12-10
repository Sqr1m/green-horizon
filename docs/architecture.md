# Architecture

Green Horizon is a same-origin Flask application. Flask delivers the HTML document at `/` and serves the CSS, JavaScript modules, and graphics used by that page. The browser builds the interface from HTML and CSS and uses JavaScript to run the interaction and update the DOM.

```mermaid
flowchart LR
  P[Player] --> B[Browser]
  B --> J[JavaScript]
  J --> Q[HTTP request]
  Q --> F[Flask]
  F --> G[Game logic]
  G --> S[JSON storage]
  S --> R[HTTP response]
  R --> C[JavaScript]
  C --> U[Updated interface]
```

## Code responsibilities

| Area | Responsibility |
| --- | --- |
| [`app.py`](../app.py) | HTML and JSON routes, request validation, cookie handling, and response formatting |
| [`game.py`](../game.py) | Starting state, actions, end-of-turn calculations, events, goals, and score |
| [`storage.py`](../storage.py) | Server-side JSON persistence and synchronized save updates |
| [`static/index.html`](../static/index.html) | Menu, dashboards, help and result screen structure |
| [`static/css/style.css`](../static/css/style.css) | Layout, design tokens, responsive rules and interaction states |
| [`static/js/`](../static/js/) | Fetch requests, user interaction, data rendering and city illustration |

## One action from click to screen

1. The player chooses **Build Solar Power Plant**. The client sends an action identifier and the revision from the displayed game to `POST /api/game/action` with JSON and the application request header. The browser sends the session cookie automatically.
2. Flask validates the request. The store uses the validated cookie identifier to load the relevant save. The game checks its revision, status, remaining actions, and the proposed decision's cost.
3. If permitted, the simulation spends the cost, applies the solar project's impact, tracks the action, increments the revision, and saves the state. If the revision is stale, the API reports a conflict so the client can refresh its view of the save.
4. Flask returns the authoritative state as JSON. JavaScript reads it and updates the resource values, projects, and journal. The page stays loaded.

## Save ownership and reliability

A randomly generated identifier in an HTTP-only cookie links one browser context to one save. An ordinary refresh sends the same cookie and restores the game using `GET /api/game`. Separate contexts have separate cookies and independent files. Games, scores, revision checks, and resource math are server-owned. JSON files are written through a temporary replacement file so readers see a whole old or new record. The storage lock serializes changes within the process. The project configuration uses a single Gunicorn worker to match that synchronization scope.

The Save API is intentionally scoped to the current browser. There is no password, local leaderboard, or account creation. A deleted cookie or cleared save directory makes the current game unavailable to that browser. Free Render instances use ephemeral files, so saved games can disappear on infrastructure replacement or redeploy. [Course deployment guidance](https://metropolia-sw.github.io/webdev/flask-deployment.html)

## Deployment path

The configured Render service fetches the GitHub branch, installs `requirements.txt`, then runs Gunicorn with `app:app`. The health check requests `/api/health`. On production, requests reach Render over HTTPS and the same Flask process serves the UI and API. [Deployment instructions](deployment.md)

## Краткое объяснение на русском

HTML определяет элементы страницы. CSS задаёт их внешний вид и расположение. Когда игрок нажимает кнопку, JavaScript передаёт Flask идентификатор действия и версию сохранения через HTTP. Flask находит нужную игру по cookie, проверяет действие, делегирует расчёты игровой логике и сохраняет состояние в серверном JSON-файле. Браузер читает JSON-ответ и обновляет отдельные элементы DOM. Обновление страницы запрашивает те же данные по той же cookie. GitHub хранит исходный код, а Render запускает Flask через Gunicorn.
