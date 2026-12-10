import {api} from "./api.js";
import {
  byId, prepareIllustrations, renderGame, renderMenu, renderResult, setBusy, showNotice, showScreen,
} from "./ui.js";

const viewKey = "green-horizon-view";
let game = null;
let screen = "menu";
let busy = false;

function readView() {
  try {
    return sessionStorage.getItem(viewKey);
  } catch {
    return null;
  }
}

function navigate(nextScreen, focus = true) {
  screen = nextScreen;
  try {
    sessionStorage.setItem(viewKey, screen);
  } catch {
    // The server's session still works if browser session storage is disabled.
  }
  if (screen === "menu") renderMenu(game);
  if (screen === "game") renderGame(game);
  if (screen === "result") renderResult(game);
  showScreen(screen, focus);
}

function gameView() {
  if (!game) return "menu";
  return game.status === "playing" ? "game" : "result";
}

async function update(operation, {loading, view, initializing = false}) {
  if (busy) return;
  busy = true;
  setBusy(true);
  showNotice(loading);
  try {
    game = await operation();
    const next = view();
    navigate(next, !initializing && next !== screen);
    showNotice();
  } catch (error) {
    if (error.status === 409 || error.status === 404 || error.status === 0) {
      try {
        game = await api.get();
        const next = screen === "menu" ? "menu" : gameView();
        navigate(next, next !== screen);
      } catch {
        // Keep the most recent state on screen if synchronization is unavailable.
      }
    }
    showNotice(error.message, true);
  } finally {
    busy = false;
    setBusy(false);
  }
}

function start() {
  return update(api.start, {loading: "Starting a new city…", view: gameView});
}

function openDialog(id) {
  byId(id).showModal();
}

prepareIllustrations();
byId("how-to-play").addEventListener("click", () => openDialog("help-dialog"));
byId("about").addEventListener("click", () => openDialog("about-dialog"));
byId("game-menu").addEventListener("click", () => openDialog("menu-dialog"));
byId("brand-home").addEventListener("click", (event) => {
  event.preventDefault();
  if (!busy) navigate("menu");
});
byId("new-game").addEventListener("click", () => {
  if (game) openDialog("new-dialog");
  else start();
});
byId("confirm-new").addEventListener("click", () => {
  byId("new-dialog").close();
  start();
});
byId("continue-game").addEventListener("click", () => {
  update(api.get, {loading: "Opening your saved city…", view: gameView});
});
byId("play-again").addEventListener("click", start);
byId("back-to-menu").addEventListener("click", () => navigate("menu"));
byId("menu-keep-save").addEventListener("click", () => {
  byId("menu-dialog").close();
  if (!busy) navigate("menu");
});
byId("reset-game").addEventListener("click", () => {
  byId("menu-dialog").close();
  openDialog("reset-dialog");
});
byId("confirm-reset").addEventListener("click", () => {
  byId("reset-dialog").close();
  if (game) update(() => api.reset(game.revision), {loading: "Clearing your city save…", view: () => "menu"});
});
byId("action-list").addEventListener("click", (event) => {
  const action = event.target.closest("button[data-action]");
  if (game && action && !action.disabled) {
    update(() => api.action(action.dataset.action, game.revision), {loading: "Saving your project…", view: gameView});
  }
});
byId("end-turn").addEventListener("click", () => {
  if (game) update(() => api.endTurn(game.revision), {loading: "Calculating the next turn…", view: gameView});
});
byId("toggle-trends").addEventListener("click", () => {
  const panel = byId("trends");
  const button = byId("toggle-trends");
  panel.hidden = !panel.hidden;
  button.setAttribute("aria-expanded", String(!panel.hidden));
  button.textContent = panel.hidden ? "Show trends" : "Hide trends";
});

const previous = readView();
update(api.get, {
  loading: "Checking for a saved city…",
  view: () => previous === "game" || previous === "result" ? gameView() : "menu",
  initializing: true,
});
