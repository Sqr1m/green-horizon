# Live demonstration runbook

The two-and-a-half-minute demonstration starts on slide 14, **Experience Green Horizon**. Rehearse on a fresh browser context where any saved city belongs to the demonstration. Keep the slide and game in separate tabs so the presentation stays on slide 14 when you return.

## Walk through one complete turn

| Time from launch | Action | What the audience should see |
| --- | --- | --- |
| 0:00–0:15 | Select **Launch Live Game**, then **New Game**. | Turn 1, budget **$10,000**, environment **50%**, happiness **50%**, energy **50%**, pollution **50%**. |
| 0:15–0:45 | Select **Build Solar Power Plant** and inspect the map and cards. | One project used. Budget **$7,650**, environment **53%**, happiness **50%**, energy **68%**, pollution **44%**. |
| 0:45–1:10 | Select **Build Public Park**. | Both decisions used. Budget **$6,450**, environment **61%**, happiness **59%**, energy **68%**, pollution **42%**. |
| 1:10–1:35 | Select **End Turn**. Point to the city journal below the map. | Turn 2 and a City report entry. Describe any visible event by name. Use the actual onscreen numbers because events can change them. |
| 1:35–1:55 | Select **Show trends** above the map. | Trends for the initial city and the most recently completed turn. The journal and the chart describe different views of the run. |
| 1:55–2:20 | Refresh the same tab. If the menu opens, select **Continue Game**. | The same city, projects and saved Turn 2 state. The browser asks the server for the state tied to its cookie. |
| 2:20–2:30 | Return to the presentation tab and advance to slide 15. | Release links and QR codes. |

Use your own readings if you changed the starting sequence in rehearsal. The immediate values above are for Solar and Park on Turn 1, before the turn report. The live browser uses random events, so the resulting figures after End Turn can vary. To show a finished game within the two-and-a-half-minute slot, use a prepared result screenshot. [Live game](https://green-horizon-e8vd.onrender.com) · [Game rules and reproducible sequences](../../docs/game-design.md)

## If Render is unavailable

Warm up the public game before speaking and keep a local game ready. From the Green Horizon project directory on Windows, use a separate PowerShell window.

```powershell
& .\.venv\Scripts\python.exe .\app.py
```

Leave that terminal running. Verify [the local game](http://127.0.0.1:3000/) before the presentation. On slide 14, choose **Open Local Game** and use the exact same sequence. If you are preparing a new computer, set up the Python environment and install the dependencies before going offline. [Project setup](../../README.md)

If neither game server is available, use the captured frames on slide 14. Start with the initial city, show the city after decisions, show an example event and end with the victory screen. A full desktop and mobile gallery is also on slide 7. These frames come from actual demonstration games and they may represent different sessions. Introduce the route as a recorded walkthrough, then explain the save behavior using slide 11 if necessary.

1. Point to the starting budget and four indicators in the [initial city image](../assets/screenshots/gameplay.webp).
2. Walk through the costs and effects with the [projects view](../assets/screenshots/actions.webp) and [developed city](../assets/screenshots/development.webp).
3. Use the [event capture](../assets/screenshots/event.webp) to show what a journal entry contains.
4. Finish with the [victory capture](../assets/screenshots/victory.webp). Give the outcome and explain that the score belongs to the recorded example.

If the presentation browser is unavailable, the static PDF and PowerPoint can show the same flow. Use the backup links in the [presentation README](../README.md).
