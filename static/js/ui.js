import {drawCity} from "./city.js";

const icons = {
  budget: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 9h18m-6 4h3m-12 3h5"/>',
  solar: '<circle cx="17.5" cy="5.5" r="2"/><path d="M17.5 1v1m0 7v1m4.5-4.5h-1M15 5.5h-1.5M5 10h11l3 9H2l3-9Zm-.5 4h13m-8-4-1 9m4-9 1 9m-3 0v3m-4 0h8"/>',
  park: '<path d="M12 22v-9m0 4c-7 0-9-5-9-9 6 0 9 2 9 9Zm0-3c0-6 3-10 9-11 0 7-2 11-9 11Z"/>',
  transport: '<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 12h14M5 7h14m-7 0v5m-4 4h1m6 0h1m-8 3-2 3m10-3 2 3"/>',
  recycling: '<path d="m8 7 2-4a2 2 0 0 1 3.5 0L17 9m-4-1 4 1 1-4m1 6 2 4a2 2 0 0 1-1.8 3H13m2-3-3 3 3 3m-5-3H5a2 2 0 0 1-1.8-3L6 10m-4 1 4-2 2 4"/>',
  industry: '<path d="M3 21V10l7-4v7l6-3v11H3Zm13 0h5V3h-3l-2 10M6 17h1m3 0h1m3 0h1"/>',
  efficiency: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
  community: '<path d="M20.5 5.5a5 5 0 0 0-7.1 0L12 7l-1.4-1.5a5 5 0 0 0-7.1 7.1L12 21l8.5-8.4a5 5 0 0 0 0-7.1Z"/>',
  projects: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M17.5 14v7M14 17.5h7"/>',
};
const namespace = "http://www.w3.org/2000/svg";
const amount = new Intl.NumberFormat("en-US", {maximumFractionDigits: 0});
const metricLabels = {budget: "Budget", environment: "Environment", happiness: "Happiness", energy: "Energy", pollution: "Pollution"};
const chartColors = {environment: "#cae982", happiness: "#f1be83", energy: "#90d1c7", pollution: "#f2a59a"};
const chartDashes = {environment: "", happiness: "7 4", energy: "2 4", pollution: "11 4 2 4"};

export const byId = (id) => document.getElementById(id);

function node(name, text, className) {
  const element = document.createElement(name);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function svgNode(name, attributes) {
  const element = document.createElementNS(namespace, name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  return element;
}

function icon(key) {
  const svg = svgNode("svg", {
    viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.65",
    "stroke-linecap": "round", "stroke-linejoin": "round", width: "21", height: "21", "aria-hidden": "true",
  });
  // These paths are fixed project assets; response text only enters textContent.
  svg.innerHTML = icons[key] ?? icons.projects;
  return svg;
}

export function prepareIllustrations() {
  for (const slot of document.querySelectorAll("[data-icon]")) slot.replaceChildren(icon(slot.dataset.icon));
  drawCity(byId("hero-city"));
}

export function showNotice(message = "", error = false) {
  const notice = byId("notice");
  notice.classList.toggle("is-error", error);
  notice.hidden = !message;
  notice.textContent = message;
}

export function showScreen(screen, focus = false) {
  for (const id of ["menu", "game", "result"]) byId(id).hidden = id !== screen;
  byId("game-menu").hidden = screen !== "game";
  if (focus) {
    byId(screen === "result" ? "result-title" : `${screen}-title`).focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: "instant"});
  }
}

export function renderMenu(game) {
  byId("continue-game").hidden = !game;
  byId("new-game").classList.toggle("button-outline", Boolean(game));
  byId("new-game").classList.toggle("button-primary", !game);
  byId("menu-note").textContent = game
    ? (game.status === "playing" ? `Saved city · Turn ${game.turn} of ${game.max_turns}` : "Your latest city report is available.")
    : "12 turns to transform your city.";
}

function formatMetric(key, value) {
  return key === "budget" ? `$${amount.format(value)}` : `${value}%`;
}

function formatEffects(effects) {
  return Object.entries(effects ?? {}).filter(([key, value]) => key in metricLabels && value !== 0)
    .map(([key, value]) => {
      const sign = value > 0 ? "+" : "−";
      const units = key === "budget" ? `$${amount.format(Math.abs(value))}` : `${Math.abs(value)} pts`;
      return `${metricLabels[key]} ${sign}${units}`;
    }).join(" · ");
}

function renderMetrics(game) {
  for (const key of Object.keys(metricLabels)) {
    const metric = byId(`metric-${key}`);
    metric.querySelector("[data-value]").textContent = formatMetric(key, game[key]);
    const target = game.targets[key];
    const met = key === "pollution" ? game[key] <= target : game[key] >= target;
    const label = metric.querySelector("[data-target]");
    label.textContent = `${met ? "Met · " : ""}Target ${key === "pollution" ? "≤" : "≥"} ${formatMetric(key, target)}`;
    label.classList.toggle("met", met);
  }
  byId("turn-number").textContent = game.turn;
  byId("max-turns").textContent = game.max_turns;
  const progress = Array.from({length: game.max_turns}, (_, index) => {
    return node("span", "", index + 1 === game.turn ? "current" : (index + 1 < game.turn ? "past" : ""));
  });
  byId("turn-progress").replaceChildren(...progress);
}

function createAction(action) {
  const button = node("button", undefined, "action-button");
  button.type = "button";
  button.dataset.action = action.id;
  const marker = node("span", undefined, "action-icon");
  marker.setAttribute("aria-hidden", "true");
  marker.append(icon(action.id));
  button.append(
    marker, node("span", action.name, "action-name"), node("span", "", "action-cost"),
    node("span", "", "action-effects"), node("span", "", "action-reason"),
  );
  return button;
}

function renderActions(game) {
  const list = byId("action-list");
  const buttons = new Map(Array.from(list.children, (button) => [button.dataset.action, button]));
  const actionsLeft = game.actions_remaining;
  byId("actions-remaining").textContent = `${actionsLeft} of ${game.actions_per_turn} actions available`;
  for (const action of game.actions) {
    const button = buttons.get(action.id) ?? list.appendChild(createAction(action));
    const cost = button.querySelector(".action-cost");
    const gain = Math.max(action.effects.budget ?? 0, 0);
    cost.textContent = gain ? `+${formatMetric("budget", gain)}` : `−${formatMetric("budget", action.cost)}`;
    cost.classList.toggle("gain", Boolean(gain));
    button.querySelector(".action-effects").textContent = formatEffects(action.effects);
    const reason = button.querySelector(".action-reason");
    reason.textContent = !action.available && actionsLeft > 0 ? action.unavailable_reason : "";
    reason.hidden = !reason.textContent;
    button.title = [action.description, `SDG ${action.sdg}`, action.unavailable_reason].filter(Boolean).join(" · ");
    button.dataset.available = String(action.available);
  }
}

function renderHistory(game) {
  const history = byId("game-history");
  const records = game.history.slice().reverse();
  byId("history-count").textContent = `${records.length} ${records.length === 1 ? "entry" : "entries"}`;
  if (records.length === 0) {
    history.replaceChildren(node("li", "Your decisions and events will appear here.", "empty-entry muted small"));
    return;
  }
  history.replaceChildren(...records.map((record) => {
    const item = node("li", undefined, record.type);
    const details = node("div");
    const effects = formatEffects(record.effects);
    details.append(node("h3", record.title));
    if (record.description) details.append(node("p", record.description));
    if (effects) details.append(node("p", effects));
    item.append(node("span", `Turn ${record.turn}`, "history-turn"), details);
    return item;
  }));
}

function renderTrends(game) {
  const data = game.trend;
  const chart = svgNode("svg", {
    viewBox: "0 0 550 144", class: "trend-visual", role: "img", "aria-label": "History of percentage indicators",
  });
  const x = (turn) => 35 + (turn / game.max_turns) * 497;
  const y = (value) => 121 - value;
  for (const percent of [0, 50, 100]) {
    chart.append(svgNode("line", {x1: 35, y1: y(percent), x2: 532, y2: y(percent), stroke: "#49594b"}));
    const label = svgNode("text", {x: 4, y: y(percent) + 3, class: "trend-label"});
    label.textContent = `${percent}%`;
    chart.append(label);
  }
  for (const turn of [0, 3, 6, 9, 12]) {
    const label = svgNode("text", {x: x(turn), y: 138, "text-anchor": "middle", class: "trend-label"});
    label.textContent = String(turn);
    chart.append(label);
  }
  const legend = node("div", undefined, "trend-legend");
  for (const [key, color] of Object.entries(chartColors)) {
    if (data.length > 1) {
      chart.append(svgNode("polyline", {
        points: data.map((record) => `${x(record.turn)},${y(record[key])}`).join(" "),
        fill: "none", stroke: color, "stroke-width": 2, "stroke-dasharray": chartDashes[key],
      }));
    } else if (data.length === 1) {
      chart.append(svgNode("circle", {cx: x(data[0].turn), cy: y(data[0][key]), r: 3, fill: color}));
    }
    const label = node("span");
    const dot = node("i", undefined, "trend-dot");
    dot.style.setProperty("--line", color);
    label.append(dot, document.createTextNode(metricLabels[key]));
    legend.append(label);
  }
  byId("trend-chart").replaceChildren(chart, legend);
  const table = node("table", undefined, "trend-data");
  const headings = table.createTHead().insertRow();
  for (const heading of ["Turn", "Budget", "Env.", "Happy", "Energy", "Poll."]) {
    const cell = node("th", heading);
    cell.scope = "col";
    headings.append(cell);
  }
  const rows = table.createTBody();
  for (const record of data) {
    const row = rows.insertRow();
    const heading = node("th", record.turn);
    heading.scope = "row";
    row.append(heading);
    for (const key of Object.keys(metricLabels)) row.append(node("td", formatMetric(key, record[key])));
  }
  byId("trend-table").replaceChildren(table);
}

export function renderGame(game) {
  renderMetrics(game);
  renderActions(game);
  renderHistory(game);
  renderTrends(game);
  const total = Object.values(game.buildings).reduce((sum, value) => sum + value, 0);
  const summary = game.actions.filter((action) => game.buildings[action.id] > 0)
    .map((action) => `${game.buildings[action.id]} × ${action.name}`).join(" · ");
  byId("map-summary").textContent = total > 0 ? summary : "No new projects yet. Choose an investment to change the city.";
  drawCity(byId("city-canvas"), game);
}

export function renderResult(game) {
  byId("result-title").textContent = game.status === "victory" ? "Victory" : "Game Over";
  byId("result-reason").textContent = game.reason;
  byId("result-score").textContent = amount.format(game.score);
  byId("result-stats").replaceChildren(...Object.entries(metricLabels).map(([key, label]) => {
    const stat = node("div");
    stat.append(node("dt", label), node("dd", formatMetric(key, game[key])));
    return stat;
  }));
  byId("result-actions").replaceChildren(...game.actions.map((action) => {
    return node("li", `${action.name}: ${game.action_counts[action.id] ?? 0}`);
  }));
}

export function setBusy(busy) {
  byId("main").setAttribute("aria-busy", String(busy));
  for (const id of ["new-game", "continue-game", "end-turn", "play-again", "confirm-reset", "confirm-new"]) {
    byId(id).disabled = busy;
  }
  for (const button of byId("action-list").children) {
    button.disabled = busy || button.dataset.available !== "true";
  }
}
