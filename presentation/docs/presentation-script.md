# Green Horizon presentation script

**Metropolia University of Applied Sciences · Software 2 · Programming Project 2**

**Running time** 10:00, including the 2:30 demonstration.

**Navigation** Press **Right Arrow** when a cue says Next. Press **Down Arrow** for the three staged content reveals. Spoken words are set apart below. The [live demonstration runbook](live-demo.md) repeats slide 14 as a stage checklist.

## 01 · Green Horizon

**0:00–0:25 · 25 seconds**

**Cue** Choose **Start Presentation**. Let the title settle, then introduce yourself as Bogdan Verkhovod.

> Green Horizon is a browser game about managing a city for twelve turns. It was built for the Software 2 web development project at Metropolia. Imagine you're the council and have enough money to start two projects. What would you choose first, and what would that choice cost the city?

**Next** Once the title and course are visible, say “That decision is at the center of the game.”

## 02 · The Challenge

**0:25–0:55 · 30 seconds**

**Cue** Move the comparison slider. Pause on each city example before moving it again.

> Here's the problem the player has to solve. The city needs income and enough energy, and its residents need a healthy place to live. Developing local industry earns two thousand credits immediately. It also adds twelve points of pollution and reduces available energy. A park improves the environment and happiness, and the budget covers the cost. The two examples show how different choices change the same set of indicators. These are game values from example sessions.

**Next** After both examples say “We turn that trade-off into a short council term.”

## 03 · The Game Concept

**0:55–1:25 · 30 seconds**

**Cue** Point to the city model, then to the objectives on screen.

> You take charge of a small riverside city for twelve turns. You start with ten thousand credits and four condition indicators at fifty. By the end you need environment at seventy-five or higher, happiness at seventy or higher, energy at sixty-five or higher and pollution at thirty or lower. You also need a nonnegative budget. Approved projects change both the city map and the numbers. If you miss a target, the result tells you which part of the city still needs work.

**Next** Say “Those targets are where the sustainability goals come into play.”

## 04 · Sustainable Development

**1:25–1:50 · 25 seconds**

**Cue** Point to SDG 11 before showing the supporting goals.

> Goal eleven, Sustainable Cities and Communities, is the main idea behind the game. A public park improves the environment and gives residents a better place to spend time. Public transport helps people get around and reduces pollution. Solar power connects the game to goal seven, recycling to goal twelve, and energy efficiency to goal thirteen. You see the effect of each choice immediately on the city it serves.

**Next** After naming the goals say “Here's how those choices fit into one turn.”

## 05 · The Gameplay Loop

**1:50–2:20 · 30 seconds**

**Cue** Step through **Observe**, **Decide**, **Act**, **Evaluate**, and **Continue**.

> First, look at the city indicators and find the one that needs attention. Read the project costs and effects, then approve up to two projects. Each approval updates the budget and the relevant indicators immediately. End Turn applies the city report, which includes income and upkeep. An eligible turn can also bring a random event, such as a heatwave. The city journal records what actually happened. If the game continues, the next turn gives you two more decisions.

**Next** After **Continue** say “Let's isolate one decision and see exactly what changes.”

## 06 · Every Action Has Consequences

**2:20–2:50 · 30 seconds**

**Cue** Wait a beat on the initial values, then select **Build Solar Power Plant**. Give the numbers time to settle.

> This example starts from a fresh city. A solar plant costs two thousand three hundred fifty credits, so the budget drops to seven thousand six hundred fifty. Energy rises from fifty to sixty-eight. The environment gains three points, and pollution falls six points to forty-four. Happiness stays at fifty. I would consider a park as my second project if I also wanted to improve how residents feel about the city.

**Next** Say “Players can read the same effects directly on the project cards.”

## 07 · User Experience

**2:50–3:25 · 35 seconds**

**Cue** Select **Menu**, **City** and **Actions**. Use **Development** or **Event**, then **Mobile**. Finish on one result.

> These are captures from the running game. The menu lets you start a fresh council term or continue the game in this browser. Inside the city, the top row shows the budget and the four condition indicators, with their targets. The project cards show the cost and immediate effects. The map reflects approved projects, and the journal explains what happened. On a narrow screen, the same interface reorganizes around a single column. At the end, the result screen shows the outcome, the score and details from that game session.

**Next** Say “The interface is one part of a small browser and server system.”

## 08 · Technology Stack

**3:25–3:50 · 25 seconds**

**Cue** Follow the groups for browser, backend and delivery in order.

> HTML structures the page. CSS lays out the dashboard and adapts it to screen size. Vanilla JavaScript handles player interaction and sends requests to Flask. Python applies the game rules, and JSON carries structured data. Git tracks changes, GitHub hosts the source, and Render runs Flask through Gunicorn.

**Next** Say “Let's follow a single request through those pieces.”

## 09 · System Architecture

**3:50–4:35 · 45 seconds**

**Cue** Select the browser node or choose **Replay Animation**. Point to the request path, the save and the response.

> Start at the browser. The player chooses a project and JavaScript turns that click into an HTTP request. Flask receives the request and identifies the current save from a cookie. The rules check whether the turn can still accept an action and whether the city can afford it. If the decision is allowed, the server applies the changes and writes the new state. Then Flask sends that state back as JSON. JavaScript uses it to update the dashboard, city map and journal. The server calculates the actual values and the browser presents them. When I play the animation again, watch the response return along the lower path.

**Next** After the response completes say “Now I'll show what the browser actually sends.”

## 10 · From Click to Response

**4:35–5:30 · 55 seconds**

**Cue** Point to the JavaScript call and request body, then the Flask handler. Press **Down Arrow** to reveal the JSON response.

> The solar card calls the action route. The browser sends a POST to slash api slash game slash action. Its request body contains two values. Action is solar, and revision is zero because this example starts from a fresh save. The Flask route checks the JSON and hands the action and current revision to the storage layer and game logic. The server calculates the cost from its own rules. Now look at the response here. In this example HTTP two hundred means the action succeeded. The returned state includes a budget of seven thousand six hundred fifty, energy of sixty-eight and revision one. An old request with revision zero would now receive HTTP four oh nine, a conflict. That protects the game from applying a decision based on an outdated version of the city.

**Next** After showing the revision change say “The same state also powers Continue Game.”

## 11 · Data and Game State

**5:30–6:05 · 35 seconds**

**Cue** Switch from **Before** to **After** and point to the changed revision and indicators.

> Flask stores game state in a server-side JSON file. The cookie holds an identifier for the save, so two browser contexts can play independently. The stored state includes the turn, indicators, projects, history and revision. The application writes to a temporary file first and replaces the old save after the write. When the browser refreshes, it sends the same cookie and fetches the latest state. That works while the save file exists. On Render's Free plan, a restart or new deployment can clear that file.

**Next** Say “The next slide shows how the application itself came together.”

## 12 · Design Decisions

**6:05–6:35 · 30 seconds**

**Cue** Point to the three decisions. Press **Down Arrow** for the solar and park example.

> Each turn allows two projects. This makes the player choose what needs attention first. The server validates each move before changing the city. That keeps the displayed result consistent with the save. After a refresh, the browser can restore the session while the save file exists. In the demo I will build a solar plant and a park. One improves energy and the other improves happiness, so their costs compete for the same budget.

**Next** Say “The test results show what the application checks cover.”

## 13 · Testing and Reliability

**6:35–7:10 · 35 seconds**

**Cue** Pause on the test counts. Press **Down Arrow** for the browser checks and scope.

> The Python suite has forty-nine tests covering game rules, the Flask API and JSON storage. All forty-nine passed, with zero failures. That includes invalid decisions, session separation and competing updates. Separate Playwright scenarios checked the running application in Edge. On desktop they completed both a winning and a losing game and recovered progress after a refresh. The mobile-sized scenario checked the layout and reset. The browser scenarios passed on the local game and on the Render deployment. Physical phones and other browser engines still need separate testing.

**Next** Say “I'll show the same flow in the live application.”

## 14 · Experience Green Horizon

**7:10–9:40 · 2 minutes 30 seconds**

**Cue** Select **Launch Live Game** and keep the presentation tab open. The time marks here are relative to the beginning of this slide.

| Time | Run the demonstration | Say |
| --- | --- | --- |
| 0:00–0:15 | Start a **New Game** in a fresh demo browser context. Confirm replacement only when the current save belongs to the demonstration. | “This is the public game served by Flask. I’ll start a new city. We begin at turn one with ten thousand credits and all four indicators at fifty.” |
| 0:15–0:45 | Point to the targets. Select **Build Solar Power Plant** and show energy, pollution and budget. | “The first project is a solar plant. Energy rises to sixty-eight. Pollution drops to forty-four. The budget now reads seven thousand six hundred fifty. You can also see the project on the city map.” |
| 0:45–1:10 | Select **Build Public Park**. Point to happiness, the budget and the used action allowance. | “For my second decision, I’ll fund a public park. Happiness increases to fifty-nine and the environment reaches sixty-one. The budget is six thousand four hundred fifty. That uses both decisions for this turn.” |
| 1:10–1:35 | Select **End Turn**. Point to Turn 2 and the latest city journal entry. | “End Turn applies income and upkeep, and sometimes there’s an event. Here’s the report from this turn. We're now on turn two.” If there is an event, read its real title and one effect. |
| 1:35–1:55 | Select **Show trends** above the map. | “The trends show the starting city and values at the end of each completed turn. The journal and this chart give me a way to review the choices before I make the next decision.” |
| 1:55–2:20 | Refresh the same game tab. Wait for the dashboard. If the menu appears, select **Continue Game**. | “I’ll refresh the browser. The same city comes back at turn two with its projects and saved values. The browser retrieves that city from the server.” |
| 2:20–2:30 | Return to the presentation tab without closing the game. | “That’s one full turn, from a browser decision to a save the game can restore.” |

**Fallback** If the hosted game is unavailable, choose **Open Local Game** and use the same path. If neither server is reachable, use the captured demo frames. Say “These are captures from a recorded example session,” then narrate the same changes while showing the screenshots. The [runbook](live-demo.md) has the local startup commands and screenshot order.

**Next** Return to the presentation and say “I’ll leave you with where to play and where to read the code.”

## 15 · The Future Is in Our Hands

**9:40–10:00 · 20 seconds**

**Cue** Let the final screen settle. Point to the game QR and the GitHub QR.

> In Green Horizon, building one solar plant shows the whole application in action. A decision changes the city, the server saves it, and the updated city appears in the browser. You can try your own choices through the game link, or follow the request in the source code. Thanks for listening. What would you like to ask?

**End** Leave the links visible during questions. [Play Green Horizon](https://green-horizon-e8vd.onrender.com) · [Source repository](https://github.com/Sqr1m/green-horizon)
