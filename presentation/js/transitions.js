const ease = "cubic-bezier(.22,.74,.19,1)";

function sharedElements(incoming, outgoing, options) {
  const scale = incoming.getBoundingClientRect().width / incoming.offsetWidth;
  if (!scale) return [];
  const previous = new Map([...outgoing.querySelectorAll("[data-shared-key]")].map((element) => [element.dataset.sharedKey, element]));
  const matches = [];
  for (const element of incoming.querySelectorAll("[data-shared-key]")) {
    const source = previous.get(element.dataset.sharedKey)?.getBoundingClientRect();
    const target = element.getBoundingClientRect();
    if (!source?.width || !source.height || !target.width || !target.height) continue;
    const x = (source.left - target.left) / scale;
    const y = (source.top - target.top) / scale;
    const start = `translate(${x}px, ${y}px) scale(${source.width / target.width}, ${source.height / target.height})`;
    matches.push(element.animate([
      {transformOrigin: "top left", transform: start},
      {transformOrigin: "top left", transform: "none"},
    ], options));
  }
  return matches;
}

/** Use one pair of keyframes for each transition and reverse direction for back navigation. */
export function animateTransition(incoming, outgoing, style, direction = 1) {
  const horizontal = (distance) => `translateX(${distance * direction}%)`;
  const edge = (start, end) => direction < 0 ? `inset(0 ${end}% 0 ${start}%)` : `inset(0 ${start}% 0 ${end}%)`;
  const dissolve = [{opacity: 0}, {opacity: 1}];
  const fadeOut = [{opacity: 1}, {opacity: 0}];
  const presets = {
    fade: [[{opacity: 0}, {opacity: 0, offset: .35}, {opacity: 1}],
      [{opacity: 1}, {opacity: 0, offset: .52}, {opacity: 0}], 530],
    dissolve: [dissolve, fadeOut, 400],
    slide: [[{transform: horizontal(14), opacity: 0}, {transform: horizontal(0), opacity: 1}], fadeOut, 470],
    push: [[{transform: horizontal(100)}, {transform: horizontal(0)}],
      [{transform: horizontal(0)}, {transform: horizontal(-100)}], 590],
    "zoom-in": [[{transform: "scale(.94)", opacity: 0}, {transform: "scale(1)", opacity: 1}],
      [{transform: "scale(1)", opacity: 1}, {transform: "scale(1.05)", opacity: 0}], 560],
    "zoom-out": [[{transform: "scale(1.08)", opacity: 0}, {transform: "scale(1)", opacity: 1}],
      [{transform: "scale(1)", opacity: 1}, {transform: "scale(.96)", opacity: 0}], 520],
    blur: [[{filter: "blur(12px)", opacity: 0}, {filter: "blur(0px)", opacity: 1}], fadeOut, 510],
    wipe: [[{clipPath: edge(100, 0)}, {clipPath: edge(0, 0)}], fadeOut, 620],
    reveal: [[{clipPath: edge(100, 0), transform: horizontal(7)}, {clipPath: edge(0, 0), transform: horizontal(0)}], fadeOut, 530],
    parallax: [[{transform: `${horizontal(15)} scale(1.06)`, opacity: 0}, {transform: `${horizontal(0)} scale(1)`, opacity: 1}],
      [{transform: horizontal(0), opacity: 1}, {transform: horizontal(-6), opacity: 0}], 570],
    scale: [[{transform: "scale(.97)", opacity: 0}, {transform: "scale(1)", opacity: 1}], fadeOut, 480],
    shared: [[{transform: `${horizontal(4)} scale(1.04)`, opacity: 0}, {transform: `${horizontal(0)} scale(1)`, opacity: 1}], fadeOut, 510],
    sweep: [[{clipPath: edge(100, 0), filter: "brightness(1.3)"}, {clipPath: edge(0, 0), filter: "brightness(1)"}], fadeOut, 600],
    focus: [[{transform: "scale(1.035)", filter: "blur(8px)", opacity: 0}, {transform: "scale(1)", filter: "blur(0px)", opacity: 1}], fadeOut, 570],
    dimension: [[{transform: `perspective(2200px) rotateY(${direction * 8}deg) scale(.98)`, opacity: 0},
      {transform: "perspective(2200px) rotateY(0deg) scale(1)", opacity: 1}], fadeOut, 570],
  };
  const [entrance, exit, duration] = presets[style] || presets.dissolve;
  const options = {duration, easing: ease, fill: "both"};
  const shared = style === "shared" ? sharedElements(incoming, outgoing, options) : [];
  return [outgoing.animate(exit, options), incoming.animate(shared.length ? dissolve : entrance, options), ...shared];
}

/** Run the opening as a fixed sequence that can be cancelled at any moment. */
export function animateOpening(byId) {
  const run = (id, frames, duration, delay = 0) => byId(id).animate(frames, {duration, delay, easing: "ease-out", fill: "both"});
  return [
    run("opening-city", [
      {opacity: 0, transform: "scale(1.13) translateX(1.6%)"},
      {opacity: .13, transform: "scale(1.11) translateX(1.2%)", offset: .19},
      {opacity: .84, transform: "scale(1.06) translateX(.6%)", offset: .45},
      {opacity: .98, transform: "scale(1.015)"},
    ], 8750),
    run("opening-mantra", [{opacity: 0, letterSpacing: ".29em", transform: "translateY(12px)"},
      {opacity: 1, letterSpacing: ".18em", transform: "translateY(0)"}], 1150, 3950),
    run("opening-name", [{opacity: 0, transform: "scale(.96)", filter: "blur(10px)"},
      {opacity: 1, transform: "scale(1)", filter: "blur(0px)"}], 1100, 5250),
    run("opening-subtitle", [{opacity: 0, transform: "translateY(10px)"},
      {opacity: 1, transform: "translateY(0)"}], 1050, 6800),
    run("opening-sequence", [{opacity: 1}, {opacity: 1, offset: .945}, {opacity: 0}], 8950),
  ];
}
