import * as content from "../slides.js";
import {animateOpening, animateTransition} from "./transitions.js";
import {startParticles} from "./particles.js";

const {slides} = content;
const byId = (id) => document.getElementById(id);
const root = document.documentElement;
const query = new URLSearchParams(location.search);
const pad = (value) => String(value).padStart(2, "0");
const stage = byId("slides");
const audience = byId("audience");

function emit(section, name, detail) {
  section.dispatchEvent(new CustomEvent(`deck:${name}`, {detail}));
}

function makeSection(index) {
  const model = slides[index];
  const section = document.createElement("section");
  section.className = "slide";
  section.dataset.slide = String(index + 1);
  section.dataset.slideId = model.id;
  section.setAttribute("role", "group");
  section.setAttribute("aria-roledescription", "slide");
  section.setAttribute("aria-label", `${index + 1} of ${slides.length}. ${model.title}`);
  section.tabIndex = -1;
  const inner = document.createElement("div");
  inner.className = "slide-content";
  inner.innerHTML = model.html;
  section.append(inner);
  stage.append(section);
  content.setupSlide?.(section, model);
  return section;
}

function fitFrame(full = false) {
  const chromeHeight = full ? 0 : 114;
  root.style.setProperty("--frame-scale", Math.min(innerWidth / 1920, Math.max(1, innerHeight - chromeHeight) / 1080));
}

function fragmentGroups(section) {
  const steps = new Set([...section.querySelectorAll("[data-fragment]")].map((element) => Number(element.dataset.fragment)));
  return [...steps].filter((step) => Number.isInteger(step) && step > 0).sort((a, b) => a - b);
}

function showStatic() {
  const print = query.has("print");
  const number = Math.max(1, Math.min(slides.length, Number.parseInt(query.get("snapshot"), 10) || 1));
  root.classList.add(print ? "is-print" : "is-snapshot");
  root.dataset.motion = "reduced";
  audience.hidden = false;
  if (!print) {
    fitFrame(true);
    addEventListener("resize", () => fitFrame(true));
  }
  const indexes = print ? slides.map((_model, index) => index) : [number - 1];
  for (const index of indexes) {
    const section = makeSection(index);
    section.toggleAttribute("data-active", true);
    section.toggleAttribute("data-static", true);
    const fragments = section.querySelectorAll("[data-fragment]");
    const steps = fragmentGroups(section).length;
    section.dataset.fragmentStep = String(steps);
    fragments.forEach((element) => { element.toggleAttribute("data-fragment-visible", true); });
    emit(section, "enter", {index, static: true, step: steps});
  }
}

function runDeck() {
  const sections = slides.map((_model, index) => makeSection(index));
  const groups = sections.map(fragmentGroups);
  const hash = location.hash.slice(1);
  const initialIndex = Math.max(0, slides.findIndex((model) => model.id === hash));
  let index = initialIndex;
  let fragment = 0;
  let started = false;
  let startTime = 0;
  let slideTime = 0;
  let black = false;
  let cinematic = false;
  let simplified = false;
  let previousFocus;
  let idleTimer;
  let transitionAnimations = [];
  let replayAnimation;
  let openingAnimations = [];
  let stopParticles;
  let inlinePresenter;
  let presenterWindow;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const channelId = `green-horizon-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}`;
  const channel = "BroadcastChannel" in window ? new BroadcastChannel(channelId) : null;

  function readState() {
    return {index, fragment, started, cinematic, startTime, slideTime, black};
  }

  function publish() {
    const state = readState();
    channel?.postMessage({type: "state", state});
    inlinePresenter?.update(state);
  }

  function activeDialog() {
    return document.querySelector("dialog[open]");
  }

  function motionReduced() {
    return media.matches || simplified;
  }

  function showControls() {
    root.classList.remove("controls-idle");
    clearTimeout(idleTimer);
    if (document.fullscreenElement && !activeDialog() && !black && !cinematic) {
      idleTimer = setTimeout(() => root.classList.add("controls-idle"), 2600);
    }
  }

  function applyMotion() {
    root.dataset.motion = motionReduced() ? "reduced" : "full";
    byId("toggle-motion").setAttribute("aria-pressed", String(simplified));
    if (motionReduced()) {
      if (cinematic) finishOpening();
      settleTransitions();
    }
  }

  function settleTransitions() {
    for (const animation of transitionAnimations) animation.cancel();
    transitionAnimations = [];
    replayAnimation?.cancel();
    replayAnimation = undefined;
    sections.forEach((section, position) => {
      section.toggleAttribute("data-active", position === index);
      section.removeAttribute("data-departing");
      section.hidden = position !== index;
      section.inert = position !== index;
    });
  }

  function applyFragments() {
    const section = sections[index];
    const limit = groups[index][fragment - 1] ?? 0;
    section.dataset.fragmentStep = String(fragment);
    for (const item of section.querySelectorAll("[data-fragment]")) {
      const visible = Number(item.dataset.fragment) <= limit;
      item.toggleAttribute("data-fragment-visible", visible);
      item.inert = !visible;
    }
    emit(section, "fragment", {index, step: fragment, total: groups[index].length});
  }

  function updateChrome() {
    byId("slide-current").textContent = pad(index + 1);
    byId("slide-total").textContent = pad(slides.length);
    byId("previous-slide").disabled = index === 0;
    byId("next-slide").disabled = index === sections.length - 1;
    document.querySelectorAll("[data-jump-to]").forEach((button) => {
      const position = Number(button.dataset.jumpTo) - 1;
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.toggleAttribute("data-visited", position < index);
    });
    const reveals = groups[index].length ? ` Reveal ${fragment} of ${groups[index].length}.` : "";
    byId("control-status").textContent = `Slide ${index + 1} of ${sections.length}. ${slides[index].title}.${reveals}`;
    publish();
  }

  function activate(position, animate = true, focus = false) {
    const target = Math.min(sections.length - 1, Math.max(0, position));
    if (target === index) return;
    const prior = index;
    const outgoing = sections[prior];
    const incoming = sections[target];
    const containedFocus = outgoing.contains(document.activeElement);
    settleTransitions();
    emit(outgoing, "leave", {index: prior, next: target});
    outgoing.removeAttribute("data-active");
    outgoing.toggleAttribute("data-departing", true);
    outgoing.inert = true;
    index = target;
    fragment = 0;
    slideTime = Date.now();
    incoming.hidden = false;
    incoming.inert = false;
    incoming.toggleAttribute("data-active", true);
    applyFragments();
    emit(incoming, "enter", {index, previous: prior, static: false});
    if (focus || containedFocus) incoming.focus({preventScroll: true});
    history.replaceState(null, "", `#${slides[index].id}`);
    updateChrome();
    if (!animate || motionReduced()) {
      settleTransitions();
      return;
    }
    const name = (target > prior ? slides[target] : slides[prior]).transition;
    const animations = animateTransition(incoming, outgoing, name, Math.sign(target - prior));
    transitionAnimations = animations;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (transitionAnimations === animations) settleTransitions();
    });
  }

  function changeFragment(direction) {
    const next = fragment + direction;
    if (next < 0 || next > groups[index].length) return false;
    fragment = next;
    applyFragments();
    updateChrome();
    return true;
  }

  function completeEntrance() {
    emit(sections[index], "enter", {index, static: false});
    sections[index].focus({preventScroll: true});
    showControls();
    publish();
  }

  function finishOpening() {
    if (!cinematic) return;
    cinematic = false;
    for (const animation of openingAnimations) animation.cancel();
    openingAnimations = [];
    stopParticles?.();
    stopParticles = undefined;
    byId("opening-sequence").hidden = true;
    audience.inert = false;
    completeEntrance();
  }

  function playOpening() {
    if (motionReduced()) { completeEntrance(); return; }
    cinematic = true;
    audience.inert = true;
    byId("opening-sequence").hidden = false;
    byId("skip-intro").focus({preventScroll: true});
    stopParticles = startParticles(byId("opening-particles"));
    const animations = animateOpening(byId);
    openingAnimations = animations;
    publish();
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (openingAnimations === animations) finishOpening();
    });
  }

  function start(withIntro) {
    if (started) return;
    started = true;
    startTime = slideTime = Date.now();
    byId("welcome").hidden = true;
    audience.hidden = false;
    history.replaceState(null, "", `#${slides[index].id}`);
    if (withIntro && index === 0) playOpening();
    else completeEntrance();
  }

  function replay() {
    settleTransitions();
    fragment = 0;
    applyFragments();
    emit(sections[index], "replay", {index});
    if (index === 0) playOpening();
    else if (!motionReduced()) {
      const section = sections[index];
      replayAnimation = section.animate([{opacity: .68, transform: "scale(.992)"}, {opacity: 1, transform: "scale(1)"}], {duration: 380, easing: "ease-out"});
    }
    updateChrome();
  }

  function toggleBlack() {
    black = !black;
    const blackScreen = byId("black-screen");
    if (black) previousFocus = document.activeElement;
    blackScreen.hidden = !black;
    audience.inert = black;
    if (black) {
      blackScreen.focus({preventScroll: true});
    } else {
      const focus = previousFocus instanceof HTMLElement && !previousFocus.closest("[hidden]") ? previousFocus : sections[index];
      focus.focus({preventScroll: true});
    }
    showControls();
    publish();
  }

  function command(name) {
    if (!started) return;
    if (cinematic) { finishOpening(); return; }
    if (black && name !== "black") return;
    const commands = {
      previous: () => activate(index - 1), next: () => activate(index + 1),
      "fragment-next": () => changeFragment(1), "fragment-previous": () => changeFragment(-1),
      advance: () => { if (!changeFragment(1)) activate(index + 1); },
      first: () => activate(0), last: () => activate(sections.length - 1), replay, black: toggleBlack,
    };
    if (Object.hasOwn(commands, name)) commands[name]();
  }

  function openDialog(id) {
    if (activeDialog()) activeDialog().close();
    byId(id).showModal();
    showControls();
  }

  async function showInlinePresenter() {
    const {startInlinePresenter} = await import("./presenter.js");
    if (!inlinePresenter) inlinePresenter = startInlinePresenter(byId("inline-presenter-body"), slides, command);
    openDialog("presenter-inline-dialog");
    publish();
  }

  function openPresenter() {
    function showFallback() {
      byId("presenter-fallback-help").hidden = false;
      openDialog("help");
    }
    if (!channel) { showFallback(); return; }
    if (presenterWindow && !presenterWindow.closed) { presenterWindow.focus(); publish(); return; }
    const url = new URL(location.href);
    url.search = `?presenter=${channelId}`;
    url.hash = "";
    presenterWindow = open(url.href, channelId, "popup,width=1120,height=820");
    if (!presenterWindow) showFallback();
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch (error) {
      byId("control-status").textContent = `Fullscreen is unavailable. ${error.name}.`;
    }
  }

  function onFullscreenChange() {
    byId("toggle-fullscreen").setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
    fitFrame(Boolean(document.fullscreenElement));
    showControls();
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const key = event.key.toLowerCase();
    const dialog = activeDialog();
    if (dialog) {
      if (key === "escape" || (key === "h" && dialog.id === "help") || (key === "o" && dialog.id === "overview")) {
        event.preventDefault();
        dialog.close();
      }
      return;
    }
    if (!started) return;
    showControls();
    if (cinematic) {
      if (["escape", " ", "arrowright", "pagedown"].includes(key)) { event.preventDefault(); finishOpening(); }
      return;
    }
    if (black) {
      if (["b", "escape", "enter", " "].includes(key)) { event.preventDefault(); toggleBlack(); }
      return;
    }
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;
    if (key === " " && event.target.closest("button, a, summary")) return;
    const keyboard = {
      arrowright: "next", pagedown: "next", arrowleft: "previous", pageup: "previous",
      arrowdown: "fragment-next", arrowup: "fragment-previous", " ": "advance",
      home: "first", end: "last", r: "replay", b: "black",
    };
    if (Object.hasOwn(keyboard, key)) { event.preventDefault(); command(keyboard[key]); }
    else if (key === "o") { event.preventDefault(); openDialog("overview"); }
    else if (key === "h") { event.preventDefault(); openDialog("help"); }
    else if (key === "p") { event.preventDefault(); openPresenter(); }
    else if (key === "f" || (key === "escape" && document.fullscreenElement)) { event.preventDefault(); void fullscreen(); }
  }

  function jumpTo(number) {
    if (Number.isInteger(number) && number > 0 && number <= sections.length) {
      activeDialog()?.close();
      activate(number - 1, true, true);
    }
  }

  for (const target of [byId("deck-progress"), byId("overview-grid")]) {
    const overview = target.id === "overview-grid";
    slides.forEach((model, position) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.jumpTo = String(position + 1);
      button.title = `${position + 1}. ${model.title}`;
      button.setAttribute("aria-label", `Go to slide ${position + 1}. ${model.title}`);
      if (overview) {
        button.className = "tool";
        const number = document.createElement("span");
        number.className = "overview-number";
        number.textContent = pad(position + 1);
        button.append(number, model.title);
      }
      target.append(button);
    });
    target.addEventListener("click", (event) => jumpTo(Number(event.target.closest("[data-jump-to]")?.dataset.jumpTo)));
  }
  byId("jump-input").max = String(sections.length);
  byId("jump-form").addEventListener("submit", (event) => { event.preventDefault(); jumpTo(byId("jump-input").valueAsNumber); });
  byId("start-presentation").addEventListener("click", () => start(true));
  byId("start-without-intro").addEventListener("click", () => start(false));
  byId("skip-intro").addEventListener("click", finishOpening);
  byId("previous-slide").addEventListener("click", () => command("previous"));
  byId("next-slide").addEventListener("click", () => command("next"));
  byId("toggle-fullscreen").addEventListener("click", fullscreen);
  byId("show-overview").addEventListener("click", () => openDialog("overview"));
  byId("show-help").addEventListener("click", () => openDialog("help"));
  byId("open-presenter").addEventListener("click", openPresenter);
  byId("inline-presenter").addEventListener("click", showInlinePresenter);
  byId("black-screen").addEventListener("click", toggleBlack);
  byId("toggle-motion").addEventListener("click", () => { simplified = !simplified; applyMotion(); });
  byId("presenter-inline-dialog").addEventListener("close", () => { inlinePresenter?.dispose(); inlinePresenter = undefined; });
  document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("close", showControls));
  addEventListener("keydown", onKey);
  addEventListener("pointermove", showControls, {passive: true});
  addEventListener("pointerdown", showControls, {passive: true});
  addEventListener("resize", onFullscreenChange);
  addEventListener("fullscreenchange", onFullscreenChange);
  media.addEventListener("change", applyMotion);
  if (channel) {
    channel.onmessage = ({data}) => {
      if (data.type === "ready") publish();
      else if (data.type === "command") command(data.command);
    };
    addEventListener("pagehide", () => channel.close(), {once: true});
  }

  let gesture;
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && !event.target.closest("button, a, input, [role=slider]")) {
      gesture = {x: event.clientX, y: event.clientY, id: event.pointerId};
    }
  });
  stage.addEventListener("pointerup", (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const delta = event.clientX - gesture.x;
    const vertical = event.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(delta) > 46 && Math.abs(delta) > Math.abs(vertical) * 1.5) command(delta < 0 ? "next" : "previous");
  });
  stage.addEventListener("pointercancel", () => { gesture = undefined; });

  settleTransitions();
  applyFragments();
  applyMotion();
  fitFrame();
  updateChrome();
  byId("welcome").hidden = false;
  byId("start-presentation").focus({preventScroll: true});
}

if (query.has("presenter")) {
  const {startPresenterWindow} = await import("./presenter.js");
  startPresenterWindow(byId("presenter-window"), slides, query.get("presenter"));
} else if (query.has("print") || query.has("snapshot")) showStatic();
else runDeck();

root.dataset.deckReady = "true";
