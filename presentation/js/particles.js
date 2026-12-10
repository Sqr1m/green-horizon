/** Draw a small dust field only while the opening is visible. */
export function startParticles(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  let width = 0;
  let height = 0;
  let frame = 0;
  const start = performance.now();
  const dots = Array.from({length: 55}, (_, index) => ({
    x: (index * 0.61803398875) % 1,
    y: (index * 0.38268343236) % 1,
    radius: .55 + (index % 7) * .19,
    speed: .014 + (index % 6) * .0035,
    phase: index * 1.07,
  }));

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(now) {
    const time = (now - start) / 1000;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#b3f5b0";
    for (const dot of dots) {
      const x = ((dot.x + time * dot.speed * .21) % 1) * width;
      const y = ((dot.y + 1 - time * dot.speed) % 1) * height;
      context.globalAlpha = Math.min(time / 2.2, 1) * (.13 + .22 * (1 + Math.sin(time + dot.phase)) / 2);
      context.beginPath();
      context.arc(x, y, dot.radius, 0, Math.PI * 2);
      context.fill();
    }
    frame = requestAnimationFrame(draw);
  }

  resize();
  addEventListener("resize", resize);
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    context.clearRect(0, 0, width, height);
  };
}
