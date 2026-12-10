// Presenter cues follow slide order. Timings total 10 minutes including the live demo.
export const notes = [
  {
    title: "Green Horizon",
    seconds: 25,
    notes: "Start the presentation and let the opening reveal the title. Introduce the game and Metropolia Software 2. Introduce yourself as Bogdan Verkhovod. Right Arrow moves to the challenge.",
  },
  {
    title: "The Challenge",
    seconds: 30,
    notes: "Move the comparison slider through both city examples. Industry brings in 2,000 credits immediately and raises pollution by 12 points. Explain the cost across indicators. Advance after comparing the two directions.",
  },
  {
    title: "The Game Concept",
    seconds: 30,
    notes: "You lead a small city for 12 turns. Start with a budget of 10,000 credits and four indicators at 50. Meet all the final thresholds. Explain that approved projects change the city model, then advance.",
  },
  {
    title: "Sustainable Development",
    seconds: 25,
    notes: "Lead with SDG 11 and connect parks, transport and community programs to livability. Briefly link solar to SDG 7, recycling to SDG 12 and energy efficiency to SDG 13. Advance after naming one concrete project for each goal.",
  },
  {
    title: "The Gameplay Loop",
    seconds: 30,
    notes: "Select Observe, Decide, Act, Evaluate and Continue in order. Up to two projects per turn. End Turn applies income and upkeep, checks for an event when eligible, and records the result. Advance after Continue.",
  },
  {
    title: "Every Action Has Consequences",
    seconds: 30,
    notes: "Click Build Solar Power Plant. Point to budget 10,000 to 7,650, energy 50 to 68, environment 50 to 53 and pollution 50 to 44. Happiness stays at 50. The preview illustrates the real rules. Reset Example if needed.",
  },
  {
    title: "User Experience",
    seconds: 35,
    notes: "Walk through Menu, City and Actions, then use Development or Event to connect the map and journal. Show Mobile and the results gallery. These are screenshots from example games. Advance after one result screen.",
  },
  {
    title: "Technology Stack",
    seconds: 25,
    notes: "HTML structures the page. CSS adapts layout. JavaScript sends requests and updates the UI. Python and Flask run the game. JSON carries state. Git tracks changes, GitHub hosts source and Render runs Flask.",
  },
  {
    title: "System Architecture",
    seconds: 45,
    notes: "Select a node or click Replay Animation. Follow the request from browser to Flask, game logic and save. Follow the response to the browser. The server owns the game rules. Move on when the response arrives.",
  },
  {
    title: "From Click to Response",
    seconds: 55,
    notes: "Trace the real JS action call and Python route. The JSON body sends action and revision. Press Down to reveal the successful response. Point to revision 1 and updated budget and energy. Mention a stale revision returns HTTP 409.",
  },
  {
    title: "Data and Game State",
    seconds: 35,
    notes: "Switch from Before to After. The cookie identifies a save, and the server holds its JSON file. Reload fetches that state again. File replacement protects a write. Free Render may clear saves when an instance restarts.",
  },
  {
    title: "Design Decisions",
    seconds: 30,
    notes: "Explain why there are two projects per turn, how Flask validates each move, and what the temporary save can recover. Press Down for the solar and park example.",
  },
  {
    title: "Testing and Reliability",
    seconds: 35,
    notes: "Explain 49 Python tests passed, zero failed. Press Down for the separate desktop and mobile Playwright scenarios. Mention outcome, reload and reset. State the tested scope before starting the demo.",
  },
  {
    title: "Experience Green Horizon",
    seconds: 150,
    notes: "Open the live game in a new tab. New Game, then Solar and Public Park. Point to the values before End Turn. Show the journal or trends, refresh and check Turn 2 and the same city. Return to this slide. Use the local game or recorded screenshots if Render is unavailable.",
  },
  {
    title: "The Future Is in Our Hands",
    seconds: 20,
    notes: "Connect one player decision back to the full request, save and on-screen update. Point to the Source and Play links and their QR codes. Invite questions. Leave the final slide on display.",
  },
];
