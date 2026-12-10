# Green Horizon. Presentation and live demonstration

Software 2 · Programming Project 2 · Metropolia University of Applied Sciences

The talk runs for about 13 minutes including the live demonstration. Use the [PowerPoint deck](Green-Horizon.pptx) with the script below. Bogdan Verkhovod presents the full deck. See the [demonstration guidance](testing.md) and the instructions in Oma.

## Slide running order

| Time | Slide | On screen |
| --- | --- | --- |
| 0:00–1:00 | 1. Green Horizon | Project name, course, and presenter |
| 1:00–2:00 | 2. Project Idea | A small city's twelve-turn sustainability challenge |
| 2:00–3:00 | 3. Sustainable Development Goals | SDG 11 supported by energy, recycling, and climate decisions |
| 3:00–4:20 | 4. Game Mechanics | Five city metrics, two decisions per turn, end-of-turn update and victory targets |
| 4:20–5:00 | 5. User Interface | [Menu](screenshots/menu.png), [city dashboard](screenshots/city.png), and [mobile layout](screenshots/mobile.png) |
| 5:00–5:55 | 6. Technologies | HTML, CSS, vanilla JavaScript, Python and Flask |
| 5:55–7:05 | 7. System Architecture | Page → HTTP → Flask → game → storage → updated page |
| 7:05–8:00 | 8. API and Data Storage | Actual action request, JSON response fields, server-side save and cookie |
| 8:00–8:20 | 9. Design Decisions | Project limit, server validation and temporary saves |
| 8:20–11:20 | 10. Live Demonstration | Start, act, finish a turn, reload, open a real finished example. Backups: [Victory](screenshots/victory.png), [Game Over](screenshots/result.png) |
| 11:20–12:20 | 11. Testing and Challenges | Verified tests, session separation and stale revision handling |
| 12:20–13:00 | 12. Conclusion | What the game demonstrates, storage limits and handover |

## Speaking script

### Slide 1 · Green Horizon

“Green Horizon is a turn-based browser game about managing a small city. Each game asks the player to leave the city in a better position by the end of twelve turns. You can build a solar power plant, improve public transport, open a park, or make other decisions that change the city's budget and its quality of life. Some decisions help several goals at a cost. Industry gives the city more funds, but the decision creates pressure on pollution, energy, and the environment. During this presentation I will show the game, trace a decision through the web application, and explain how the outcomes were tested. The project is for Programming Project 2 in Software 2.”

### Slide 2 · Project Idea

“The player takes charge of a small city with a budget and four condition indicators. Every turn represents a period of city development. The aim is to reach the targets together. A city with spare money can still miss the pollution limit, and a city with clean air may still struggle to supply enough energy. The main gameplay decision is deciding what to prioritize this turn. Twelve turns makes that decision finite. If a target is already reached, spending one more action on it is sometimes less helpful than fixing an indicator that has been neglected. The turn system also lets a new player pause, read the game, and make the next decision at their own pace.”

### Slide 3 · Sustainable Development Goals

“The main Sustainable Development Goal is goal eleven, Sustainable Cities and Communities. The player can improve city life with parks, transport improvements, and community programmes. Those choices contribute to resident happiness and change environmental conditions in different ways. Goal seven appears in the solar and efficiency options. They address energy supply and demand. Goal twelve appears in the recycling programme, which changes the city's environmental pressures. Goal thirteen appears through the pollution target and events that add climate or energy stress. What matters for play is that the player can see the consequences of each choice. The goals are represented by resources, trade-offs, and the end state of the city.”

### Slide 4 · Game Mechanics

“The initial budget is ten thousand. Each turn gives the player up to two decisions, and the projects describe what they cost and which city indicators they affect. End Turn advances the simulation, applies the regular city changes, and may trigger an event. The journal records actions and what happened. At the end of turn twelve, the city needs at least seventy-five environment, seventy happiness, and sixty-five energy. Pollution must be thirty or below and the budget must remain nonnegative. The server evaluates the outcomes and computes a score that rewards the five city metrics. The result screen explains which targets the city missed if it lost. When I play, I compare my city to the objective panel before choosing a project, because rising pollution can take several decisions to bring down.”

### Slide 5 · User Interface

“Here is a screenshot of the running game. The interface puts the current turn alongside the budget and city indicators, the target values next to progress, and the projects close to their costs and effects. The city journal provides a summary of earlier choices. The dashboard reflows on a small screen and the controls have keyboard focus styles. Check that you can read the effects without relying on color and explain where the next action is located. The menu also includes a short guide for a new player and a way to continue an existing game.”

### Slide 6 · Technologies

“HTML defines the screens and controls. CSS handles the grid and flexible layout, including narrower screens. Vanilla JavaScript listens for user actions, calls the API with Fetch, and updates the DOM from the response. Python holds most of the game design as data and functions. Flask connects that simulation to HTTP. We can develop the game rules independently of the appearance and still see the same calculations in the browser. Locally, Flask is the process behind the page and API. For hosting, Gunicorn loads the same Flask app on Render.”

### Slide 7 · System Architecture

“Follow a request from left to right. I click a project. JavaScript sends an identifier and the revision number the page currently displays. Flask identifies the save by the browser's cookie and checks the request fields. The game logic checks that the decision is allowed and applies its costs and effects. The store writes a complete new record to disk. Flask then sends JSON back through HTTP. The browser uses that snapshot to redraw the numbers and the options for this turn. If my second tab is stale, its older revision cannot overwrite the change from the first browser tab. Keeping those checks in the backend makes the response consistent across browsers and lets us test rules directly.”

### Slide 8 · API and Data Storage

“Here is the body of an actual action request. It contains an action identifier such as solar and the current revision. The response includes the updated game data, including budget, energy, remaining decisions, and the new revision. Refreshing the page uses a GET request to retrieve the latest save. We use HTTP-only cookies to identify a game and separate the save files. A temporary file replaces the original after a complete save has been serialized. This fits the scale of the project and allows us to inspect the data when testing. The free host can clear local files, so saved cities are useful during play and should be treated as temporary.”

### Slide 9 · Design Decisions

“The two-project limit keeps each turn focused. Flask validates every move using the current save revision. I will demonstrate how the save recovers after a refresh, and explain the temporary storage limit on Render.”

### Slide 10 · Live Demonstration

**8:20–9:00:** “I am on the menu. How to Play explains the targets and the turn limit. I will start a new city and choose a first project. Before I click, look at its cost and predicted effects. When the request finishes, the budget and the affected metrics reflect the server's updated game.”

**9:00–9:55:** “I can still make another choice or finish the turn now. I will use a second decision to highlight a different goal, then end the turn. Watch the turn counter, budget, and journal. The city has ongoing changes and an event can apply an extra change. Those changes come from the end-turn response.”

**9:55–10:35:** “I will reload this tab. The menu allows me to continue the existing game. The turn and budget match what we just saw. In the network history, this request reads the current state from Flask. The cookie selects my game's JSON save.”

**10:35–11:20:** “I have a real completed game prepared in a separate context. On the result screen, I can see the outcome, the final score, and the indicators that decided the result. A new game starts a separate run and gives the player a chance to change strategy. Keep the saved screenshots available in case the free service is waking up.”

### Slide 11 · Testing and Challenges

“The test suite checks the game calculations, what the API accepts, and the behavior of the save files. Playwright covers the real browser and checks what the player sees after interacting with the server. Two useful end-to-end proofs are a strategy that wins and a strategy that loses. We can reproduce the tested rules with controlled randomness. A key design challenge is keeping state reliable when requests overlap. On the same browser session the revision tells the server whether an action is current. Different browser sessions have different identifiers and files. The test report gives the executed commands and results. I would use that report to distinguish a test run from a planned check.”

### Slide 12 · Conclusion

“Green Horizon combines a playable sustainability challenge with the web technologies in the course. The browser expresses the player's intent, and the backend makes and stores the game decisions. A refresh demonstrates that separation in a way that is easy to see. The free hosting trade-off is temporary save storage. Thank you. I can show a particular rule or explain what happens between pressing a button and seeing the updated city.”

## Demo preparation

Open the [public application](https://green-horizon-e8vd.onrender.com). Prepare a fresh browser session and a second browser context with a completed game. If network access is unreliable, run the app locally and use the screenshots linked in the running order. Verify examples against the current [API documentation](api.md) and bring up DevTools with the Network tab ready.

For Slide 8, the fresh-term solar request and a short excerpt of the verified response fit side by side. The entire returned game also contains targets, actions and history.

```http
POST /api/game/action
Content-Type: application/json
X-Green-Horizon: 1

{"action":"solar","revision":0}
```

```json
{
  "success": true,
  "game": {"budget": 7650, "energy": 68, "actions_remaining": 1, "revision": 1}
}
```
