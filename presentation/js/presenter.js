import {notes} from "../notes.js";

const pad = (part) => String(part).padStart(2, "0");
const time = (seconds) => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
const recommendedTotal = notes.reduce((total, item) => total + item.seconds, 0);

function renderPresenter(host, slides, send, previews) {
  host.innerHTML = `
    <header class="presenter-header">
      ${previews ? "<h1>Green Horizon presenter view</h1>" : ""}
      <p class="presenter-status" data-presenter-status role="status">Waiting for the audience window</p>
      <p class="presenter-timer">Elapsed <strong data-elapsed>0:00</strong> · Recommended remaining <strong data-remaining>${time(recommendedTotal)}</strong></p>
    </header>
    ${previews ? `<div class="presenter-previews">
      <figure class="presenter-preview"><figcaption>Current slide</figcaption><iframe data-current-preview title="Current slide preview" tabindex="-1"></iframe></figure>
      <figure class="presenter-preview"><figcaption>Next slide</figcaption><iframe data-next-preview title="Next slide preview" tabindex="-1"></iframe></figure>
    </div>` : ""}
    <div class="presenter-details"><h2 data-presenter-current>Current slide</h2><progress data-presenter-progress value="0" max="${slides.length}" aria-label="Slide progress"></progress></div>
    <p class="presenter-status" data-presenter-next></p>
    <p class="presenter-status">Recommended for this slide <span data-slide-time></span> · Remaining <span data-slide-remaining></span></p>
    <p data-presenter-notes class="presenter-notes"></p>
    <div class="presenter-controls" aria-label="Audience slide controls">
      <button class="tool" type="button" data-presenter-command="previous">Previous slide</button>
      <button class="tool" type="button" data-presenter-command="fragment-previous">Previous reveal</button>
      <button class="tool" type="button" data-presenter-command="fragment-next">Next reveal</button>
      <button class="primary-control" type="button" data-presenter-command="next">Next slide</button>
      <button class="tool" type="button" data-presenter-command="replay">Replay</button>
      <button class="tool" type="button" data-presenter-command="black">Black screen</button>
    </div>`;
  const field = (name) => host.querySelector(`[data-${name}]`);
  function buttonClick(event) {
    const command = event.target.closest("[data-presenter-command]")?.dataset.presenterCommand;
    if (command) send(command);
  }
  host.addEventListener("click", buttonClick);
  let state;
  let lastIndex = -1;

  function updateTime() {
    if (!state?.startTime) return;
    const elapsed = Math.max(0, Math.floor((Date.now() - state.startTime) / 1000));
    const slideElapsed = Math.max(0, Math.floor((Date.now() - state.slideTime) / 1000));
    field("elapsed").textContent = time(elapsed);
    field("remaining").textContent = time(Math.max(0, recommendedTotal - elapsed));
    field("slide-remaining").textContent = time(Math.max(0, (notes[state.index]?.seconds ?? 0) - slideElapsed));
  }
  const timer = setInterval(updateTime, 500);

  function setPreview(element, number) {
    if (!element) return;
    element.hidden = number > slides.length;
    if (!element.hidden) element.src = `?snapshot=${number}&preview`;
  }

  function update(nextState) {
    state = nextState;
    const currentSlide = slides[state.index];
    const nextSlide = slides[state.index + 1];
    const speaker = notes[state.index];
    const description = state.started ? `${state.index + 1} of ${slides.length}` : "Ready to start";
    field("presenter-status").textContent = state.black ? "Audience screen is black" : state.cinematic ? "Opening cinematic is playing" : description;
    field("presenter-progress").value = state.index + 1;
    field("presenter-current").textContent = `${pad(state.index + 1)} · ${currentSlide.title}`;
    field("presenter-next").textContent = nextSlide ? `Next: ${nextSlide.title}` : "Last slide";
    field("slide-time").textContent = time(speaker?.seconds ?? 0);
    field("presenter-notes").textContent = speaker?.notes ?? "";
    for (const button of host.querySelectorAll("[data-presenter-command]")) {
      const {presenterCommand: command} = button.dataset;
      button.disabled = !state.started || (command === "previous" && state.index === 0) || (command === "next" && !nextSlide);
    }
    if (lastIndex !== state.index) {
      lastIndex = state.index;
      setPreview(field("current-preview"), state.index + 1);
      setPreview(field("next-preview"), state.index + 2);
    }
    updateTime();
  }

  return {
    update,
    dispose() {
      clearInterval(timer);
      host.removeEventListener("click", buttonClick);
    },
  };
}

export function startPresenterWindow(host, slides, channelId) {
  document.body.classList.add("presenter-mode");
  document.title = "Presenter view · Green Horizon";
  host.hidden = false;
  const channel = channelId && "BroadcastChannel" in window ? new BroadcastChannel(channelId) : null;
  const send = (command) => channel?.postMessage({type: "command", command});
  const presenter = renderPresenter(host, slides, send, true);
  if (channel) {
    channel.onmessage = ({data}) => {
      if (data.type === "state") presenter.update(data.state);
    };
    channel.postMessage({type: "ready"});
  } else {
    host.querySelector("[data-presenter-status]").textContent = "Open Presenter from the audience window to connect.";
  }
  addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("button, input, textarea, select")) return;
    const commands = {ArrowRight: "next", ArrowLeft: "previous", PageDown: "next", PageUp: "previous",
      ArrowDown: "fragment-next", ArrowUp: "fragment-previous", " ": "advance", b: "black", r: "replay"};
    const command = commands[event.key] || commands[event.key.toLowerCase()];
    if (!command) return;
    event.preventDefault();
    send(command);
  });
  addEventListener("pagehide", () => { channel?.close(); presenter.dispose(); }, {once: true});
}

export function startInlinePresenter(host, slides, send) {
  return renderPresenter(host, slides, send, false);
}
