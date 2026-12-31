(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tau = Math.PI * 2;
  function transport(button, playing) {
    button.textContent = playing ? "Pause" : "Play";
    button.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    button.dataset.playing = playing;
  }
  function driver(element, draw, rate = 60) {
    let frame = 0,
      playing = false,
      last = 0;
    const button = element.querySelector(".play-motion");
    function tick(now) {
      frame = 0;
      if (!playing || document.hidden || !element.isConnected) return;
      if (!last || now - last >= 1000 / rate - 1) {
        const dt = last ? Math.min((now - last) / 1000, 0.14) : 0;
        last = now;
        draw(dt);
      }
      if (playing) frame = requestAnimationFrame(tick);
    }
    function play(on) {
      playing = on;
      transport(button, on);
      last = 0;
      if (!on) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) frame = requestAnimationFrame(tick);
    }
    const visible = () => {
      if (playing) play(true);
    };
    document.addEventListener("visibilitychange", visible);
    button.onclick = () => play(!playing);
    const resize = new ResizeObserver(() => draw(0));
    resize.observe(element);
    function destroy() {
      play(false);
      resize.disconnect();
      document.removeEventListener("visibilitychange", visible);
    }
    return {
      play,
      destroy,
      start() {
        draw(0);
        play(!reduced);
      },
    };
  }
  let reducer = null,
    surface = null;
  function gears(media, onMode) {
    media.innerHTML = `<section class="reducer">
   <div class="gear-bed">
    <div class="gear-visual"></div>
    <div class="gear-info"><div class="mechanism-tabs" role="group" aria-label="Reduction mechanism"><button type="button" aria-pressed="true">Planetary</button><button type="button" aria-pressed="false">Cycloidal</button></div>
    <div class="shaft input"><small>Input</small><span><b></b> rpm</span></div>
    <div class="shaft output"><small>Output</small><span><b></b> rpm</span></div>
    <div class="reduction"></div></div>
   </div>
   <div class="motion-bar"><button type="button" class="play-motion"></button><label for="rpm">Speed</label><input id="rpm" type="range" min="6" max="120" step="6" value="36" aria-label="Input speed in RPM"><button type="button" class="restart">Reset</button></div></section>`;
    const root = media.firstElementChild,
      visual = root.querySelector(".gear-visual"),
      buttons = root.querySelectorAll(".mechanism-tabs button"),
      speed = root.querySelector("input");
    if (!surface) {
      surface = document.createElement("canvas");
      surface.setAttribute("role", "img");
    }
    visual.append(surface);
    const finish = Presentation.loading(visual, "gears", "gear train");
    const controls = root.querySelector(".motion-bar");
    controls.inert = true;
    let mode = false,
      angle = 0.46;
    function paint(dt) {
      angle = (angle + (tau * speed.value * dt) / 60) % (tau * 6);
      if (reducer) reducer(angle, mode);
    }
    const anim = driver(root, paint, 45);
    function info() {
      root.querySelector(".input b").textContent = speed.value;
      root.querySelector(".output b").textContent = (mode ? "−" : "") + speed.value / 6;
      root.querySelector(".reduction").textContent = mode
        ? "6∶1  /  Reverse rotation"
        : "6∶1  /  Same direction";
      speed.setAttribute("aria-valuetext", speed.value + " RPM");
      surface.setAttribute(
        "aria-label",
        (mode ? "Six-lobe cycloidal disc" : "Three-planet gearbox") +
          " with a six-to-one reduction. Orange indicates input and blue indicates output.",
      );
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          mode = !!i;
          buttons.forEach((el, j) => el.setAttribute("aria-pressed", String(i === j)));
          info();
          paint(0);
          onMode(mode);
          Presentation.reveal(surface);
        }),
    );
    speed.oninput = () => {
      info();
      paint(0);
    };
    root.querySelector(".restart").onclick = () => {
      speed.value = 36;
      angle = 0.46;
      info();
      paint(0);
    };
    info();
    Presentation.models()
      .then(() => {
        if (!root.isConnected) return;
        if (!reducer) reducer = window.makeMechanism(surface);
        anim.start();
        finish();
        controls.inert = false;
        Presentation.reveal(surface);
      })
      .catch(() => {
        if (root.isConnected) finish("Gear preview unavailable");
      });
    return anim;
  }
  window.Exhibits = { gears };
})();
