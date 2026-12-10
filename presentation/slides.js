const repository = "https://github.com/Sqr1m/green-horizon";
const liveGame = "https://green-horizon-e8vd.onrender.com";
const localGame = "http://127.0.0.1:3000";
const imageDir = "./assets/screenshots/";
const photo = (name, alt, classes = "") => `<img class="${classes}" src="${imageDir}${name}.webp" alt="${alt}" draggable="false">`;
const link = (url, label, classes = "scene-button") =>
  `<a class="${classes}" href="${url}" target="_blank" rel="noopener noreferrer">${label}<span aria-hidden="true">↗</span></a>`;

const icons = {
  leaf: '<path d="M20 5c1 7-2 14-9 14-4 0-6-2-6-6 0-7 8-7 15-8Z"/><path d="M4 21c4-5 7-8 12-10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  city: '<path d="M3 21h18M5 21V10h5v11m0 0V4h6v17m0 0v-8h4v8M13 8h.1m-.1 4h.1m-.1 4h.1M7.5 13h.1"/>',
  recycle: '<path d="m9 6 2-3 3 1 3 5m-4 0 4 1 2-4M7 8l-4 6 2 4h5m-7-8 4-2 2 4m4 8h6l2-4-3-4m-2 5-3 3 3 2"/>',
  cloud: '<path d="M8 16H6a4 4 0 0 1-.2-8A6 6 0 0 1 17 7h1a4.5 4.5 0 0 1 0 9h-1m-6-2-2 5m5-4-2 6"/>',
};
const icon = (name, classes = "") => `<svg class="${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const brand = `<div class="scene-brand">${icon("leaf")}Green Horizon</div>`;
const header = (eyebrow, title, lead = "") => `
  <header class="scene-header">
    <p class="scene-eyebrow">${eyebrow}</p>
    <h1>${title}</h1>
    ${lead ? `<p class="scene-lead">${lead}</p>` : ""}
  </header>`;
const scene = (classes, content) => `<div class="scene ${classes}">${content}</div>`;

const exhibits = {
  menu: ["Main menu", "Start a new council term, resume a save, or open the player guide.", "The actual Green Horizon main menu"],
  gameplay: ["Playing", "City indicators, the Riverside map, the journal, and available projects.", "The Green Horizon gameplay dashboard"],
  actions: ["Projects", "Each project shows its cost and immediate effects before approval.", "City projects and their costs and effects"],
  development: ["City growth", "The map and its summary reflect projects approved in this game.", "The city map after approving several projects"],
  event: ["Journal event", "End Turn can trigger an event. The journal explains what changed.", "A random game event in the city journal"],
  victory: ["Victory", "The results panel shows the outcome, final measurements, and score.", "Victory reached in a captured demonstration run"],
  defeat: ["Game Over", "The results panel explains which city targets were missed.", "Game Over reached in a captured demonstration run"],
  mobile: ["Mobile", "The same application adapts to a narrow browser viewport.", "The Green Horizon mobile interface"],
};
const gallery = (names, label, classes = "") => {
  const first = names[0];
  return `<div class="exhibit ${classes}" data-exhibit>
    <div class="exhibit-preview">
      ${photo(first, exhibits[first][2], "exhibit-main")}
    </div>
    <div class="exhibit-bottom">
      <div class="scene-tabs" aria-label="${label}">${names.map((name, i) =>
        `<button type="button" class="scene-tab" data-exhibit-image="${name}" aria-pressed="${i === 0}">${exhibits[name][0]}</button>`).join("")}</div>
      <p class="exhibit-caption" aria-live="polite">${exhibits[first][1]}</p>
    </div>
  </div>`;
};

const stages = [
  ["Observe", "Read the budget and four city indicators. Compare each reading with the final targets."],
  ["Decide", "Choose up to two projects. Their cards show each cost and likely immediate effect."],
  ["Act", "Approve a project for immediate results. Select End Turn to post income, upkeep, and city changes."],
  ["Evaluate", "Read the journal. Turns 1–11 can also bring a random event."],
  ["Continue", "Plan the next turn. At the end of the term, the server evaluates the city and computes the score."],
];
const architecture = [
  ["Player", "Chooses a project or ends the turn."],
  ["Browser", "Serves as the player’s interface. It supplies the same-origin session cookie."],
  ["JavaScript", "Sends the action and current revision with Fetch, then updates the DOM from the response."],
  ["Flask API", "Validates the request and identifies the current save before applying a change."],
  ["Game rules", "Check cost and availability, then update the city, history, and result."],
  ["JSON storage", "Checks the save revision and writes the new state atomically under one worker lock."],
];
const targetTerms = [["Environment", "75+"], ["Happiness", "70+"], ["Energy", "65+"], ["Pollution", "30 or less"]];
const techGroups = [
  ["Browser", [
    ["HTML", "Structures menus, simulation, and results."],
    ["CSS", "Lays out the responsive interface."],
    ["Vanilla JavaScript", "Handles input, Fetch, and DOM updates."],
  ]],
  ["Server", [
    ["Python", "Runs city rules and persistence."],
    ["Flask", "Serves the UI and same-origin API."],
    ["JSON", "Carries state and stores per-session saves."],
  ]],
  ["Delivery", [
    ["Git", "Records changes and branches."],
    ["GitHub", "Hosts source and runs checks."],
    ["Render", "Runs Gunicorn and Flask on Free."],
  ]],
];
const notes = (title, body) => `<div class="scene-note"><strong>${title}</strong><p>${body}</p></div>`;

export const slides = [
  {
    id: "opening", title: "Green Horizon", transition: "dissolve",
    html: scene("hero-scene hero-opening", `
      ${photo("city-art", "", "scene-art")}
      <div class="hero-copy">
        ${brand}
        <p class="scene-eyebrow entrance" style="--delay:80ms">Metropolia University of Applied Sciences</p>
        <h1 class="entrance" style="--delay:190ms">Green<br><em>Horizon</em></h1>
        <p class="hero-subtitle entrance" style="--delay:320ms">Build a better city.<br>Shape a sustainable future.</p>
        <p class="hero-context entrance" style="--delay:420ms">Software 2 · Programming Project 2<br>Bogdan Verkhovod</p>
      </div>
      <div class="hero-locator"><i></i> Riverside · Council simulation</div>`),
  },
  {
    id: "challenge", title: "The Challenge", transition: "wipe",
    html: scene("challenge-scene", `
      ${header("The challenge", "Every decision shapes the future")}
      <div class="challenge-grid">
        <div class="challenge-copy">
          <p>Industry can fund the city. It also raises pollution, cuts energy reserves, and hurts the environment.</p>
          <div class="trade-off">
            <div><small>Immediate gain</small><strong>+2,000</strong><span>budget credits</span></div>
            <div><small>Immediate cost</small><strong>+12</strong><span>pollution points</span></div>
          </div>
          <p class="scene-muted">Green projects spend from the budget. The player chooses which outcomes to prioritize.</p>
        </div>
        <figure class="compare" data-compare>
          <div class="compare-pictures">
            ${photo("industry", "An industrial city example from a separate demonstration game", "compare-base")}
            ${photo("development", "A city with several green projects from another demonstration game", "compare-green")}
            <div class="compare-divider"></div>
            <div class="compare-side compare-left">Greener investment</div>
            <div class="compare-side compare-right">Industrial investment</div>
          </div>
          <label class="compare-control"><span>Compare views</span><input aria-label="Reveal greener city example" data-compare-range type="range" min="0" max="100" value="50"></label>
          <figcaption>Two captured game runs</figcaption>
        </figure>` + `</div>`),
  },
  {
    id: "concept", title: "The Game Concept", transition: "zoom-in",
    html: scene("concept-scene", `
      <div class="concept-art">${photo("city-art", "", "city-art-image")}<span class="map-callout callout-solar entrance" style="--delay:240ms">${icon("sun")} Solar generation</span><span class="map-callout callout-green entrance" style="--delay:420ms">${icon("leaf")} Green spaces</span></div>
      <div class="concept-copy">
        ${header("The game concept", "Build. Balance.<br><em>Transform.</em>", "Lead a riverside city through a twelve-turn council term.")}
        <div class="concept-metrics">
          <div><strong data-counter="12">12</strong><span>turns</span></div>
          <div><strong data-counter="2">2</strong><span>projects per turn</span></div>
          <div><strong data-counter="10000">10,000</strong><span>starting credits</span></div>
        </div>
        <p class="target-title">Final city targets</p>
        <dl class="concept-targets">${targetTerms.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>
        <p class="scene-muted">Keep a nonnegative budget. The city wins when it meets every target.</p>
      </div>`),
  },
  {
    id: "goals", title: "Sustainable Development", transition: "sweep",
    html: scene("goals-scene", `
      ${header("Sustainable development", "A livable city is the goal", "The game turns four UN goals into city decisions.")}
      <div class="goal-layout">
        <div class="goal-feature entrance" style="--delay:90ms">
          <div class="goal-feature-symbol">${icon("city")}</div>
          <p>SDG 11</p><h2>Sustainable Cities<br>and Communities</h2>
          <p>Parks, public transit, and community programs affect daily life in the city.</p>
        </div>
        <div class="goal-links">
          ${[
            ["sun", "07", "Affordable and Clean Energy", "Solar power and efficiency improve energy."],
            ["recycle", "12", "Responsible Consumption and Production", "Recycling cuts pollution and contributes recurring income."],
            ["cloud", "13", "Climate Action", "City choices affect pollution and resilience during weather events."],
          ].map(([symbol, number, title, reason], i) => `
            <div class="goal-row entrance" style="--delay:${200 + i * 120}ms">
              <div class="goal-icon">${icon(symbol)}</div><span class="goal-number">${number}</span>
              <div><h3>${title}</h3><p>${reason}</p></div>
            </div>`).join("")}
        </div>
      </div>`),
  },
  {
    id: "gameplay", title: "The Gameplay Loop", transition: "push",
    html: scene("loop-scene", `
      ${header("The gameplay loop", "Run one turn at a time")}
      <div class="loop-path">
        <svg viewBox="0 0 1680 345" preserveAspectRatio="none" aria-hidden="true">
          <path class="loop-path-base" d="M162 85H1518C1586 85 1620 144 1620 194c0 52-31 81-90 81H150C91 275 59 243 59 194c0-53 40-109 103-109Z"/>
          <path class="loop-pulse" d="M162 85H1518C1586 85 1620 144 1620 194c0 52-31 81-90 81H150C91 275 59 243 59 194c0-53 40-109 103-109Z"/>
        </svg>
        <div class="loop-nodes" aria-label="Gameplay stages">${stages.map(([label], i) =>
          `<button type="button" class="loop-node" data-loop-stage="${i}" aria-pressed="${i === 0}"><b>0${i + 1}</b><span>${label}</span></button>`).join("")}</div>
        <div class="loop-cycle">Up to twelve turns</div>
      </div>
      <p class="loop-detail" aria-live="polite">${stages[0][1]}</p>`),
  },
  {
    id: "consequences", title: "Every Action Has Consequences", transition: "zoom-out",
    html: scene("solar-scene", `
      ${header("Every action has consequences", "A solar plant changes the balance")}
      <div class="solar-layout" data-solar-example>
        <div class="solar-visual">${photo("city-art", "", "solar-landscape")}<div class="solar-annotation">${icon("sun")} Clean energy</div></div>
        <section class="solar-board" aria-label="Interactive solar project example">
          <p class="scene-muted">Fresh city · Turn 1</p>
          <dl class="solar-readings">
            ${[
              ["Budget", 10000, 7650, "−2,350 cr"],
              ["Energy", 50, 68, "+18 pts"],
              ["Environment", 50, 53, "+3 pts"],
              ["Pollution", 50, 44, "−6 pts"],
            ].map(([name, from, to, delta]) =>
              `<div class="solar-reading" data-solar-from="${from}" data-solar-to="${to}"><dt>${name}</dt><dd><span class="solar-value">${from.toLocaleString("en-US")}</span><span class="solar-delta">${delta}</span></dd><span class="solar-bar"><i style="--fill:${from > 100 ? 100 : from}%"></i></span></div>`).join("")}
          </dl>
          <div class="solar-controls"><button class="scene-button primary-button" type="button" data-solar-build>Build Solar Power Plant</button><button class="scene-button quiet-button" type="button" data-solar-reset>Reset Example</button></div>
          <p class="scene-muted example-caption" aria-live="polite" data-solar-status>Interactive example using the game’s rules</p>
        </section>
      </div>`),
  },
  {
    id: "experience", title: "User Experience", transition: "focus",
    html: scene("experience-scene", `
      ${header("User experience", "From the first turn to the final score")}
      ${gallery(["gameplay", "menu", "actions", "development", "event", "victory", "defeat", "mobile"], "Game screenshots")}`),
  },
  {
    id: "stack", title: "Technology Stack", transition: "shared",
    html: scene("stack-scene", `
      ${header("Technology stack", "The game runs in one Flask service", "Browser code and Python communicate over HTTP with JSON.")}
      <div class="stack-flow">${techGroups.map(([group, entries], n) =>
        `<section class="stack-group entrance" style="--delay:${100 + n * 100}ms"><h2>${group}</h2><dl>${entries.map(([tech, body]) =>
          `<div><dt>${tech}</dt><dd>${body}</dd></div>`).join("")}</dl></section>`).join("")}</div>`),
  },
  {
    id: "architecture", title: "System Architecture", transition: "dimension",
    html: scene("architecture-scene", `
      ${header("System architecture", "Follow a decision through the stack")}
      <div class="architecture-panel" data-architecture>
        <div class="flow-label request-label">Decision request</div>
        <div class="flow-rail request-rail"><i></i><span class="packet packet-out"></span></div>
        <div class="architecture-nodes" aria-label="System components">${architecture.map(([name], n) =>
          `<button class="architecture-node" type="button" data-architecture-node="${n}" aria-pressed="${n === 0}"><small>0${n + 1}</small><strong>${name}</strong></button>`).join("")}</div>
        <div class="flow-rail response-rail"><i></i><span class="packet packet-in"></span></div>
        <div class="flow-label response-label">Updated state returns to the browser</div>
        <div class="flow-caption">
          <p data-architecture-detail aria-live="polite">${architecture[0][1]}</p>
          <button type="button" class="scene-button" data-architecture-replay>Replay Animation</button>
        </div>
      </div>`),
  },
  {
    id: "response", title: "From Click to Response", transition: "blur",
    html: scene("response-scene", `
      ${header("From click to response", "Build Solar Power Plant", "One real project, from JavaScript to Flask and back.")}
      <div class="code-flow">
        <section class="code-panel"><h2>1 · Browser interaction</h2><p>Send the project ID and current revision.</p>
          <pre><code><span class="code-mint">action:</span> (action, revision) =&gt;
  request(<span class="code-gold">"/api/game/action"</span>,
    {action, revision}),</code></pre>
          <span class="code-ref">static/js/api.js · wrapped for display</span>
        </section>
        <section class="code-panel"><h2>2 · HTTP and Flask</h2><p><code>POST /api/game/action</code></p>
          <pre><code>{<span class="code-gold">"action"</span>: <span class="code-mint">"solar"</span>, <span class="code-gold">"revision"</span>: 0}</code></pre>
          <pre><code>payload = _require_json(
    {<span class="code-gold">"action"</span>, <span class="code-gold">"revision"</span>})
…
<span class="code-mint">return</span> jsonify(success=True,
               game=public_game(state))</code></pre>
          <span class="code-ref">app.py · excerpt wrapped for display</span>
        </section>
        <section class="code-panel result-code" data-fragment="1"><h2>3 · Updated state</h2><p>HTTP 200 · JSON response excerpt</p>
          <pre><code>{
  <span class="code-gold">"success"</span>: <span class="code-mint">true</span>,
  <span class="code-gold">"game"</span>: {
    <span class="code-gold">"budget"</span>: 7650,
    <span class="code-gold">"energy"</span>: 68,
    <span class="code-gold">"pollution"</span>: 44,
    <span class="code-gold">"revision"</span>: 1
  }
}</code></pre>
          <span class="code-ref">Fresh city · captured response</span>
        </section>
      </div>`),
  },
  {
    id: "storage", title: "Data and Game State", transition: "reveal",
    html: scene("state-scene", `
      ${header("Data and game state", "The server owns the city")}
      <div class="state-layout" data-state-example>
        <section class="state-exhibit">
          <div class="state-heading"><h2>Save excerpt</h2><div class="scene-tabs" aria-label="Save comparison"><button class="scene-tab" type="button" data-state-view="before" aria-pressed="true">Before solar</button><button class="scene-tab" type="button" data-state-view="after" aria-pressed="false">After solar</button></div></div>
          <pre><code>{
  <span class="code-gold">"turn"</span>: 1,
  <span class="code-gold">"budget"</span>: <span data-before="10000" data-after="7650">10000</span>,
  <span class="code-gold">"energy"</span>: <span data-before="50" data-after="68">50</span>,
  <span class="code-gold">"environment"</span>: <span data-before="50" data-after="53">50</span>,
  <span class="code-gold">"pollution"</span>: <span data-before="50" data-after="44">50</span>,
  <span class="code-gold">"revision"</span>: <span data-before="0" data-after="1">0</span>
}</code></pre>
        </section>
        <div class="state-notes">
          ${notes("One save per session", "An opaque cookie identifies a JSON save. The browser can refresh and resume that city.")}
          ${notes("Controlled updates", "The server checks the revision and replaces the file atomically using one worker lock.")}
          ${notes("Free hosting limit", "Render’s filesystem is ephemeral. A restart or redeploy can clear saves.")}
        </div>
      </div>`),
  },
  {
    id: "design-decisions", title: "Design Decisions", transition: "parallax",
    html: scene("team-scene", `
      ${header("Design decisions", "Balancing trade-offs in Green Horizon")}
      <div class="stack-flow">
        ${notes("Two projects per turn", "The player must decide which goals to prioritize within a limited budget.")}
        ${notes("Rules on the server", "Flask checks each decision and updates the city using the current save revision.")}
        ${notes("Temporary saves", "The browser can restore a session after refresh. A free Render instance can clear saves on restart.")}
      </div>
      <div class="design-example" data-fragment="1">In the demo, solar improves energy and a park raises happiness. Both draw on the same budget.</div>`),
  },
  {
    id: "testing", title: "Testing and Reliability", transition: "scale",
    html: scene("verification-scene", `
      ${header("Testing and reliability", "Python checks and real browser runs")}
      <div class="test-scoreboard">
        <div><strong data-counter="49">49</strong><span>Python tests run</span></div>
        <div><strong data-counter="49">49</strong><span>Passed</span></div>
        <div><strong>0</strong><span>Failed</span></div>
      </div>
      <div class="test-bottom" data-fragment="1">
        <div class="test-terminal" aria-label="Recorded test result">
          <span>python -m pytest -q</span>
          <strong>49 passed</strong>
          <small>Game rules · Flask API · JSON storage</small>
        </div>
        <div class="test-context">
          <h2>Edge and Playwright</h2>
          <p>Desktop and mobile scenarios passed locally and on Render. Desktop covered victory, defeat, and reload recovery.</p>
          <p class="scene-muted">Other browser engines and physical devices were outside the browser checks.</p>
        </div>
      </div>`),
  },
  {
    id: "demonstration", title: "Experience Green Horizon", transition: "zoom-in",
    html: scene("demo-scene", `
      <div class="demo-intro">
        ${header("Live demonstration", "Experience<br><em>Green Horizon.</em>", "Start a city, approve solar, end the turn, and reload the saved game.")}
        <div class="demo-links">
          ${link(liveGame, "LAUNCH LIVE GAME", "scene-button primary-button")}
          ${link(localGame, "Open Local Game")}
        </div>
        <p class="scene-muted">The local link requires the Flask server. Use the captured walkthrough when offline.</p>
      </div>
      ${gallery(["gameplay", "development", "event", "victory"], "Captured offline walkthrough", "demo-gallery")}`),
  },
  {
    id: "finale", title: "The Future Is in Our Hands", transition: "fade",
    html: scene("hero-scene finale-scene", `
      ${photo("city-art", "", "scene-art")}
      <div class="finale-copy">
        ${brand}
        <p class="scene-eyebrow entrance" style="--delay:100ms">The future is in our hands</p>
        <h1 class="entrance" style="--delay:230ms">Green<br><em>Horizon</em></h1>
        <p class="hero-subtitle entrance" style="--delay:380ms">What would you build<br>in your first turn?</p>
        <p class="questions">Questions?</p>
      </div>
      <div class="qr-dock entrance" style="--delay:420ms">
        <a href="${repository}" class="qr-link" target="_blank" rel="noopener noreferrer">
          <img src="./assets/qr/repository.png" alt="QR code for the Green Horizon GitHub repository"><span>GitHub repository ↗</span>
        </a>
        <a href="${liveGame}" class="qr-link" target="_blank" rel="noopener noreferrer">
          <img src="./assets/qr/game.png" alt="QR code for the live Green Horizon game"><span>Live game ↗</span>
        </a>
      </div>`),
  },
];

const motionOff = () => matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.documentElement.matches(".is-print, .is-snapshot, .reduce-motion, [data-motion='reduced']");
const setPressed = (buttons, active) => {
  for (const button of buttons) button.setAttribute("aria-pressed", String(button === active));
};

function setupGallery(section) {
  for (const exhibit of section.querySelectorAll("[data-exhibit]")) {
    const buttons = exhibit.querySelectorAll("[data-exhibit-image]");
    const preview = exhibit.querySelector(".exhibit-main");
    const caption = exhibit.querySelector(".exhibit-caption");
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const name = button.dataset.exhibitImage;
        const [, description, alt] = exhibits[name];
        setPressed(buttons, button);
        preview.src = `${imageDir}${name}.webp`;
        preview.alt = alt;
        exhibit.classList.toggle("portrait-exhibit", name === "mobile");
        caption.textContent = description;
        if (!motionOff()) preview.animate(
          [{opacity: 0.4, transform: "scale(1.014)"}, {opacity: 1, transform: "none"}],
          {duration: 310, easing: "ease-out"}
        );
      });
    }
  }
}

function setupLoop(section) {
  const buttons = section.querySelectorAll("[data-loop-stage]");
  const detail = section.querySelector(".loop-detail");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      setPressed(buttons, button);
      detail.textContent = stages[Number(button.dataset.loopStage)][1];
    });
  }
}

const numberFormat = new Intl.NumberFormat("en-US");

function countTo(element, from, to, duration) {
  element.getAnimations().forEach((animation) => animation.cancel());
  if (motionOff() || !duration) {
    element.textContent = numberFormat.format(to);
    return;
  }
  const clock = element.animate([{opacity: 1}, {opacity: 1}], {duration});
  const update = () => {
    if (clock.playState === "idle") return;
    if (clock.playState === "finished") {
      element.textContent = numberFormat.format(to);
      return;
    }
    const progress = Math.min(1, Number(clock.currentTime || 0) / duration);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = numberFormat.format(Math.round(from + (to - from) * eased));
    requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function setupSolar(section) {
  const panel = section.querySelector("[data-solar-example]");
  const approve = panel.querySelector("[data-solar-build]");
  const reset = panel.querySelector("[data-solar-reset]");
  const status = panel.querySelector("[data-solar-status]");
  const readings = panel.querySelectorAll("[data-solar-from]");
  const render = (built, animate) => {
    const wasBuilt = panel.hasAttribute("data-solar-built");
    panel.toggleAttribute("data-solar-built", built);
    approve.disabled = built;
    reset.disabled = !built;
    status.textContent = built ? "Solar plant approved · one project slot remains" : "Interactive example using the game’s rules";
    for (const reading of readings) {
      const initial = Number(reading.dataset.solarFrom);
      const next = Number(reading.dataset.solarTo);
      const value = built ? next : initial;
      countTo(reading.querySelector(".solar-value"), wasBuilt ? next : initial, value, animate ? 650 : 0);
      const fill = initial > 100 ? (value / initial) * 100 : value;
      reading.querySelector(".solar-bar i").style.setProperty("--fill", `${fill}%`);
    }
  };
  approve.addEventListener("click", () => render(true, true));
  reset.addEventListener("click", () => render(false, true));
  section.addEventListener("deck:replay", () => render(false, false));
  render(false, false);
  if (document.documentElement.matches(".is-print, .is-snapshot")) render(true, false);
}

function setupArchitecture(section) {
  const panel = section.querySelector("[data-architecture]");
  const buttons = [...panel.querySelectorAll("[data-architecture-node]")];
  const detail = panel.querySelector("[data-architecture-detail]");
  const packets = panel.querySelectorAll(".packet");
  let flow = [];
  let frames = [];
  const stop = () => {
    flow.forEach((animation) => animation.cancel());
    frames.forEach((frame) => clearTimeout(frame));
    flow = [];
    frames = [];
    buttons.forEach((button) => button.classList.remove("flow-active"));
  };
  const select = (index) => {
    setPressed(buttons, buttons[index]);
    detail.textContent = architecture[index][1];
  };
  const run = () => {
    stop();
    select(0);
    if (motionOff()) return;
    for (const [i, packet] of [...packets].entries()) {
      flow.push(packet.animate([
        {left: i === 0 ? "0%" : "100%", opacity: 0.2},
        {opacity: 1, offset: 0.15},
        {opacity: 1, offset: 0.85},
        {left: i === 0 ? "100%" : "0%", opacity: 0},
      ], {duration: 1450, delay: i * 1650, easing: "linear"}));
    }
    const sequence = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0];
    frames = sequence.map((index, i) => setTimeout(() => {
      buttons.forEach((button, n) => button.classList.toggle("flow-active", n === index));
      select(index);
    }, i * 295));
    frames.push(setTimeout(() => buttons.forEach((button) => button.classList.remove("flow-active")), 3300));
  };
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    stop();
    select(i);
  }));
  panel.querySelector("[data-architecture-replay]").addEventListener("click", run);
  section.addEventListener("deck:enter", (event) => {
    if (!event.detail?.static) run();
  });
  section.addEventListener("deck:replay", run);
  section.addEventListener("deck:leave", stop);
}

function setupState(section) {
  const buttons = section.querySelectorAll("[data-state-view]");
  const changed = section.querySelectorAll("[data-before]");
  const render = (button) => {
    setPressed(buttons, button);
    const side = button.dataset.stateView;
    for (const value of changed) {
      value.textContent = value.dataset[side];
      value.classList.toggle("changed-value", side === "after");
    }
  };
  for (const button of buttons) button.addEventListener("click", () => render(button));
  if (document.documentElement.matches(".is-print, .is-snapshot")) render(buttons[1]);
}

export function setupSlide(section, model) {
  setupGallery(section);
  const counters = section.querySelectorAll("[data-counter]");
  const animateCounts = (event) => {
    if (event.detail?.static) return;
    for (const counter of counters) countTo(counter, 0, Number(counter.dataset.counter), 770);
  };
  if (counters.length) {
    section.addEventListener("deck:enter", animateCounts);
    section.addEventListener("deck:replay", animateCounts);
    section.addEventListener("deck:leave", () => {
      for (const counter of counters) countTo(counter, 0, Number(counter.dataset.counter), 0);
    });
  }
  if (model.id === "challenge") {
    const comparison = section.querySelector("[data-compare]");
    comparison.querySelector("input").addEventListener("input", (event) => {
      comparison.style.setProperty("--compare-at", `${event.target.value}%`);
    });
  }
  if (model.id === "gameplay") setupLoop(section);
  if (model.id === "consequences") setupSolar(section);
  if (model.id === "architecture") setupArchitecture(section);
  if (model.id === "storage") setupState(section);
}
