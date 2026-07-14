(() => {
  const plates = Array.from(document.querySelectorAll(".plate"));
  const canvas = document.getElementById("rain");
  const stage = document.getElementById("stage");
  if (!plates.length || !canvas || !stage) return;

  let index = 0;
  const HOLD_MS = 5200;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const show = (next) => {
    const current = plates[index];
    const upcoming = plates[next];
    current.classList.remove("is-active");
    current.classList.add("is-exiting");
    upcoming.classList.add("is-active");
    window.setTimeout(() => current.classList.remove("is-exiting"), 1400);
    index = next;
  };

  if (!reduceMotion && plates.length > 1) {
    window.setInterval(() => {
      show((index + 1) % plates.length);
    }, HOLD_MS);
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  const drops = [];
  const DROP_COUNT = 110;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drops.length = 0;
    for (let i = 0; i < DROP_COUNT; i += 1) {
      drops.push(makeDrop(rect.width, rect.height, true));
    }
  };

  function makeDrop(w, h, randomY) {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -Math.random() * h * 0.25,
      len: 8 + Math.random() * 16,
      speed: 5 + Math.random() * 9,
      opacity: 0.12 + Math.random() * 0.35,
      width: 0.7 + Math.random() * 0.9,
    };
  }

  const drawRain = () => {
    if (reduceMotion) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    for (const drop of drops) {
      ctx.strokeStyle = `rgba(220, 226, 235, ${drop.opacity})`;
      ctx.lineWidth = drop.width;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 1.2, drop.y + drop.len);
      ctx.stroke();
      drop.y += drop.speed;
      drop.x -= 0.35;
      if (drop.y > h + 20) {
        Object.assign(drop, makeDrop(w, h, false));
      }
    }
    requestAnimationFrame(drawRain);
  };

  resize();
  window.addEventListener("resize", resize);
  if (!reduceMotion) requestAnimationFrame(drawRain);
})();
