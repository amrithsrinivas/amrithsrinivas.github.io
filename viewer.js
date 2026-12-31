(() => {
  const host = document.querySelector(".instrument"),
    theme = host.dataset.tint || "sky";
  const label = host.querySelector.bind(host),
    many = (sel) => Array.from(host.querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const names = { sky: "Blue", paprika: "Red", lagoon: "Teal" };
  const arrow =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  host.innerHTML = `<div class="bench" data-tint="${theme}">
 <canvas tabindex="0" aria-label="Three-dimensional Steps actuator. Drag or use arrow keys to rotate. Select a part to identify it."></canvas>
 <img class="flat-view" hidden draggable="false" alt="Exploded robot joint">
 <div class="legend"><span class="flag">STEPS &nbsp; / &nbsp; 6∶1</span><span class="part-name" aria-live="polite"></span></div>
 <button class="expand" title="Expand 3D view" aria-label="Expand 3D view">${arrow}</button>
 <div class="action-hint">Drag to rotate · Tap a part</div>
 </div>
 <div class="tools">
 <button class="explode"></button>
 <input class="progress" type="range" min="0" max="100" value="100" step="1" aria-label="Actuator separation">
 <output>100%</output>
 <button class="spin" aria-label="Turn gears" aria-pressed="false" title="Turn gears"><svg viewBox="0 0 24 24"><path stroke="currentColor" fill="none" stroke-width="1.8" d="M3.8 8.5a9 9 0 1 1-.5 6m.5-11v5.6h5.6"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg></button>
 <button class="zero" aria-label="Reset angle and zoom" title="Reset view"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/></g></svg></button>
 <div class="inks">${Object.keys(names)
   .map(
     (t) =>
       `<button data-paint="${t}" title="${names[t]} blueprint" aria-label="${names[t]} blueprint" aria-pressed="${t === theme}"></button>`,
   )
   .join("")}</div>
 </div>`;
  const canvas = label("canvas"),
    flat = label(".flat-view"),
    area = label(".bench"),
    slider = label(".progress"),
    spin = label(".spin"),
    zero = label(".zero"),
    explode = label(".explode"),
    note = label(".part-name"),
    hint = label(".action-hint"),
    expand = label(".expand");
  const stepsRepo = document.querySelector(".cover .repo").cloneNode(true);
  const overlay = document.createElement("dialog");
  overlay.className = "viewer-full";
  overlay.setAttribute("aria-label", "Steps actuator viewer");
  document.body.append(overlay);
  Presentation.wire(overlay);
  const pin = document.createElement("div");
  pin.className = "instrument viewer-placeholder";
  const finish = Presentation.loading(area, "steps", "actuator");
  const tools = label(".tools");
  tools.inert = true;
  canvas.inert = true;
  const callouts = [
    "The board has to fit behind the motor.",
    "The rear plate closes the motor housing.",
    "Cooling fins increase the exposed surface area.",
    "Copper windings fill the 18 stator slots.",
    "A ring of 20 magnets turns with the rotor.",
    "18 teeth on the sun, 36 per planet, 90 in the ring.",
    "Six motor turns give one turn of the carrier.",
    "The front cover stays still as the output turns.",
    "The bearing supports the rotating output.",
    "The flange connects the joint to its load.",
    "Six bolts fasten the cover to the housing.",
  ];
  const defaultHint = () =>
    overlay.open ? "Drag to rotate · Pinch or scroll to zoom" : "Drag to rotate · Tap a part";
  const feedback = (i, n) => {
    note.textContent = n || "";
    hint.textContent = callouts[i] || defaultHint();
  };
  let view = null,
    dirty = true,
    visible = false,
    turn = false,
    value = 1,
    zoom = 1,
    frame = 0,
    transition = null,
    grip = null,
    last = 0,
    t = 0,
    initialized = false;
  function update(val) {
    value = val;
    const pct = Math.round(value * 100);
    slider.value = pct;
    slider.style.setProperty("--filled", pct + "%");
    label("output").value = pct + "%";
    explode.textContent = val > 0.5 ? "Assemble" : "Explode";
    slider.setAttribute("aria-valuetext", pct + "% exploded");
    if (!view && initialized)
      flat.src = val === 1 ? "media/actuator.png" : "frames/" + Math.round(val * 107) + ".webp";
    dirty = true;
  }
  async function init() {
    if (initialized) return;
    initialized = true;
    try {
      if (!window.WebGL2RenderingContext) throw new Error("WebGL 2 unavailable");
      await Presentation.models("steps");
      view = window.createSteps(canvas, feedback);
      view.paint(theme);
      view.render(t, value, 0, turn, zoom);
      canvas.inert = false;
      Presentation.reveal(canvas);
      finish();
    } catch (e) {
      view = null;
      canvas.hidden = true;
      flat.src = "media/actuator.png";
      try {
        await flat.decode();
      } catch {
        finish("Actuator preview unavailable");
        return;
      }
      finish();
      flat.hidden = false;
      spin.hidden = zero.hidden = true;
      hint.textContent = "Drag to separate";
      host.classList.add("flat");
      console.info("Using pre-rendered Steps frames.", e.message);
    }
    tools.inert = false;
    update(1);
    loop();
  }
  function loop() {
    if (!frame && visible && !document.hidden && !document.body.classList.contains("reading"))
      frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || document.body.classList.contains("reading")) return;
    const dt = Math.min((now - last) / 1000, 0.066);
    if (transition) {
      const x = Math.min(1, (now - transition.time) / transition.length),
        u = x * x * (3 - 2 * x);
      update(transition.start + u * (transition.end - transition.start));
      if (x >= 1) transition = null;
    }
    const animate = turn || dirty || grip || transition;
    if (animate || (!reduced && now - last > 70)) {
      if (!reduced || turn) t += dt;
      if (view) {
        view.render(t, value, dt, turn, zoom);
      }
      dirty = false;
      last = now;
    }
    if (transition || (view && (turn || !reduced || dirty))) loop();
  }
  function invalidate() {
    dirty = true;
    loop();
  }
  function change(val) {
    transition = null;
    update(val);
    invalidate();
  }
  function play(to) {
    if (reduced) {
      change(to);
      return;
    }
    transition = {
      start: value,
      end: to,
      time: performance.now(),
      length: 1250 * Math.abs(value - to) + 180,
    };
    invalidate();
  }
  function reset() {
    view?.reset();
    zoom = 1;
    invalidate();
  }
  const points = new Map();
  function distance() {
    const [a, b] = Array.from(points.values());
    return Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  }
  function touch(e) {
    if (e.button !== 0) return;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    grip =
      points.size > 1
        ? null
        : { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function slide(e) {
    if (!points.has(e.pointerId)) return;
    if (points.size === 2 && view && overlay.open) {
      const prev = distance();
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      zoom = Math.max(0.38, Math.min(1.5, (zoom * prev) / distance()));
      invalidate();
      return;
    }
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!grip) return;
    const deltaX = e.clientX - grip.x,
      deltaY = e.clientY - grip.y;
    if (Math.hypot(e.clientX - grip.startX, e.clientY - grip.startY) > 4) grip.moved = true;
    if (grip.moved) {
      if (view) view.orbit((deltaX * 4.8) / area.clientWidth, (deltaY * 1.44) / area.clientHeight);
      else change(Math.min(1, Math.max(0, value + (deltaX * 1.15) / area.clientWidth)));
      invalidate();
    }
    grip.x = e.clientX;
    grip.y = e.clientY;
  }
  for (const node of [canvas, flat]) {
    node.onpointerdown = touch;
    node.onpointermove = slide;
    node.onpointerup = (e) => {
      if (grip && !grip.moved && view) view.pick(e.clientX, e.clientY);
      points.delete(e.pointerId);
      grip = null;
      invalidate();
    };
    node.onlostpointercapture = node.onpointercancel = (e) => {
      points.delete(e.pointerId);
      grip = null;
    };
    node.ondblclick = reset;
    node.onkeydown = (e) => {
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        view?.orbit(
          (e.key === "ArrowRight") * 0.16 - (e.key === "ArrowLeft") * 0.16,
          (e.key === "ArrowDown") * 0.08 - (e.key === "ArrowUp") * 0.08,
        );
        invalidate();
      } else if (e.key === "Home") {
        reset();
      } else if (e.key === " ") {
        e.preventDefault();
        explode.click();
      }
    };
    node.onwheel = (e) => {
      if (!overlay.open || !view) return;
      e.preventDefault();
      zoom = Math.max(0.38, Math.min(1.5, zoom * Math.exp(0.001 * e.deltaY)));
      invalidate();
    };
  }
  spin.onclick = () => {
    turn = !turn;
    spin.setAttribute("aria-pressed", String(turn));
    spin.title = turn ? "Stop gears" : "Turn gears";
    spin.setAttribute("aria-label", spin.title);
    invalidate();
  };
  slider.oninput = (e) => change(e.target.value / 100);
  explode.onclick = () => play(transition ? 1 - transition.end : value > 0.5 ? 0 : 1);
  zero.onclick = reset;
  many("[data-paint]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const tint = btn.dataset.paint;
        area.dataset.tint = tint;
        view?.paint(tint);
        many("[data-paint]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        invalidate();
      }),
  );
  function retitle(on) {
    expand.innerHTML = on ? "×" : arrow;
    expand.title = on ? "Close large view" : "Expand 3D view";
    expand.setAttribute("aria-label", expand.title);
  }
  expand.onclick = () => {
    if (overlay.open) {
      Presentation.close(overlay);
      return;
    }
    host.replaceWith(pin);
    overlay.append(host);
    expand.after(stepsRepo);
    overlay.showModal();
    retitle(true);
    document.body.classList.add("large-open");
    zoom = 1;
    if (!note.textContent) hint.textContent = view ? defaultHint() : "Drag to separate";
    view?.resize();
    invalidate();
  };
  overlay.addEventListener("close", () => {
    stepsRepo.remove();
    pin.replaceWith(host);
    retitle(false);
    document.body.classList.remove("large-open");
    zoom = 1;
    expand.focus({ preventScroll: true });
    if (!note.textContent) hint.textContent = view ? defaultHint() : "Drag to separate";
    view?.resize();
    invalidate();
  });
  document.addEventListener("visibilitychange", invalidate);
  window.addEventListener("redraw", invalidate);
  new ResizeObserver(() => {
    view?.resize();
    invalidate();
  }).observe(area);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) {
      init();
      invalidate();
    }
  }).observe(host);
  update(1);
})();
