(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tau = Math.PI * 2;
  const smooth = (value) => {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  };

  // Render each finish once at high resolution for both the card and the detail.
  const coins = new Map();
  function mint(currency, moving) {
    const key = currency + moving;
    if (coins.has(key)) return coins.get(key);
    const image = document.createElement("canvas");
    image.width = image.height = 520;
    const ctx = image.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 260, 254);
    const silver = currency === "€" && !moving;
    const [shade, mid, light, bright] = silver
      ? ["#343a4d", "#868ca0", "#d7dce9", "#ffffff"]
      : ["#69300d", "#bb7724", "#ffcf72", "#fffad9"];
    const ramp = (gradient, colors) => {
      colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
      return gradient;
    };
    const disk = (radius, fill, y = 0) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, y, radius, 0, tau);
      ctx.fill();
    };
    const bevel = (rotation) =>
      ramp(ctx.createConicGradient(rotation, 0, 0), [
        bright,
        mid,
        shade,
        light,
        bright,
        mid,
        shade,
        light,
        bright,
        mid,
        light,
        bright,
      ]);
    ctx.shadowColor = "#4c142f62";
    ctx.shadowOffsetY = 11;
    ctx.shadowBlur = 24;
    disk(99, shade, 6);
    ctx.shadowColor = "transparent";
    disk(
      100,
      ramp(ctx.createLinearGradient(-100, 0, 100, 0), [shade, mid, bright, mid, shade, light, shade]),
      5,
    );
    // Fine grooves on the exposed edge. The face has a rolled lip and a satin recess.
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#30121a88";
    for (let i = 1; i < 76; i++) {
      const angle = (i * Math.PI) / 76;
      const x = Math.cos(angle) * 99.5,
        y = Math.sin(angle) * 99.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 5);
      ctx.stroke();
    }
    disk(100, bevel(-2.3));
    disk(97.5, ramp(ctx.createLinearGradient(-60, -82, 46, 90), [bright, light, mid, light]));
    disk(91, bevel(0.65));
    disk(
      88,
      moving
        ? ramp(ctx.createLinearGradient(-38, -85, 40, 87), ["#ff8347", "#ec4716", "#a9210d"])
        : ramp(ctx.createLinearGradient(-72, -78, 69, 77), [mid, light, bright, light, mid, light]),
    );
    ctx.save();
    ctx.clip();
    ctx.rotate(-0.28);
    for (let j = -88; j <= 88; j += 0.6) {
      ctx.fillStyle = j % 1 > 0.48 ? "#FFFFFF24" : "#3014170b";
      ctx.fillRect(-90, j, 180, 0.36);
    }
    ctx.restore();
    if (!moving) {
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = bevel(-0.6);
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0, tau);
      ctx.stroke();
    }
    // Cut the marks as paths so they keep the same shape across platforms.
    const mark = new Path2D(
      currency === "$"
        ? "M31 -26 C26 -54 -31 -53 -31 -23 C-31 7 32 -9 32 22 C32 52 -26 54 -33 25 M0 -62 V-46 M0 46 V62"
        : "M39 -37 C12 -65 -30 -44 -30 0 C-30 44 12 65 39 37 M-47 -11 H23 M-47 11 H16",
    );
    ctx.lineCap = "round";
    if (moving) ctx.scale(1.1, 1.1);
    for (const [y, width, color] of [
      [2, 17, moving ? "#8b210c" : bright],
      [-1, 16, moving ? "#ffdc92" : shade],
      [
        0,
        13,
        moving
          ? "#fffbea"
          : ramp(
              ctx.createLinearGradient(-14, -58, 20, 60),
              silver ? ["#545d6e", "#252936", "#555f73"] : ["#87430d", "#4e2508", "#995012"],
            ),
      ],
    ]) {
      ctx.save();
      ctx.translate(0, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(mark);
      ctx.restore();
    }
    coins.set(key, image);
    return image;
  }
  // A transfer follows the centerline. The surrounding guilloché is computed
  // from the same curve so a seek or change of size never desynchronizes it.
  function makeTransfer(canvas, mini) {
    const c = canvas.getContext("2d"),
      w = 900,
      h = mini ? 340 : 297;
    const start = mini ? 105 : 92,
      end = w - start,
      span = end - start,
      mid = mini ? 172 : 155;
    function curve(k, t) {
      const arc = Math.sin(k * Math.PI);
      return (
        mid +
        Math.sin(k * tau * 2) * arc * (mini ? 32 : 21) +
        Math.sin(tau * k) * arc * 30 +
        Math.sin(t + tau * k) * arc * 5
      );
    }
    function ink(x, y, r, fill, stroke, weight = 1.5) {
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = weight;
        c.stroke();
      }
    }
    function line(x, y, X, Y, color, width = 1) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.stroke();
    }
    function text(label, x, y, font, fill) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = font;
      c.fillStyle = fill;
      c.fillText(label, x, y);
    }
    const wine = "#552034",
      orange = "#e4481c",
      paper = "#fff1c9";
    function coin(currency, r, phase, moving = false) {
      c.drawImage(mint(currency, moving), -1.3 * r, -1.27 * r, 2.6 * r, 2.6 * r);
      if (reduced) return;
      c.beginPath();
      c.arc(0, 0, r * 0.98, 0, tau);
      c.clip();
      c.rotate(0.4);
      const x = Math.sin(phase) * 1.65 * r;
      const gleam = c.createLinearGradient(x - r * 0.42, 0, x + r * 0.42, 0);
      gleam.addColorStop(0, "#fff0");
      gleam.addColorStop(0.55, "#fffcdf48");
      gleam.addColorStop(1, "#fff0");
      c.fillStyle = gleam;
      c.fillRect(-r, -r, 2 * r, 2 * r);
    }
    const size = () => {
      let width = canvas.clientWidth,
        height = canvas.clientHeight;
      if (!width || !height) return;
      let dpr = Math.min(2.5, Math.max(1.65, devicePixelRatio));
      let a = Math.round(width * dpr),
        b = Math.round(height * dpr);
      if (a !== canvas.width || b !== canvas.height) {
        canvas.width = a;
        canvas.height = b;
      }
    };
    function paint(progress, t, trail = 1) {
      size();
      const X = canvas.width,
        Y = canvas.height;
      if (!X || !Y) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      const gradient = c.createLinearGradient(0, 0, X * 0.96, Y * 0.6);
      ["#ffbd8e", "#ffe1a9", "#ffbea2", "#f7a4ad"].forEach((hex, i) => gradient.addColorStop(i / 3, hex));
      c.fillStyle = gradient;
      c.fillRect(0, 0, X, Y);
      // Preserve the circular endpoints on compact cards.
      const sx = X / w,
        sy = Y / h,
        aspect = sy / sx;
      c.setTransform(sx, 0, 0, sy, 0, 0);
      for (let j = 1; j < 34; j++) line(j * 27, 0, j * 27, h, "#99413117");
      for (let j = 1; j < 13; j++) line(0, j * 27, w, j * 27, "#99413117");
      if (!mini) {
        const narrow = canvas.clientWidth < 600;
        for (let i = 0; i < 5; i++) {
          const x = start + (span * i) / 4;
          c.setLineDash([2, 5]);
          line(x, 48, x, h - 45, "#813d4484", 1.25);
          c.setLineDash([]);
          text(
            ["SENDER", "ON-RAMP", "STELLAR", "OFF-RAMP", "FAMILY"][i],
            x,
            29,
            narrow ? "bold 21px Plex,monospace" : "bold 14px Plex,monospace",
            wine,
          );
          text(
            ["USD", "Bank API", "Stablecoins", "SEP-6 / 24", "EUR"][i],
            x,
            h - 24,
            narrow ? "21px Plex,monospace" : "15px Plex,monospace",
            wine,
          );
        }
      }
      const steps = mini ? 104 : 180,
        count = mini ? 12 : 20;
      const path = (v, cut = 1) => {
        c.beginPath();
        for (let j = 0; j <= Math.ceil(steps * cut); j++) {
          let k = Math.min(cut, j / steps),
            x = start + span * k;
          let a = k * 2.5 * tau;
          const envelope = Math.sin(Math.PI * k) ** 0.53;
          const offset =
            (mini ? 98 : 67) *
            envelope *
            (Math.sin(a + t * 0.17) * v +
              0.27 * Math.sin(a * 1.8 - t * 0.23 + v * 3.9) * Math.sin(v * Math.PI));
          const y = curve(k, t) + offset;
          if (j) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
      };
      for (let j = -count; j <= count; j++) {
        if (!j) continue;
        path(j / count);
        c.lineWidth = mini ? 2.4 : 1.16;
        c.strokeStyle = j > 0 ? "#912b31bd" : "#3d2a53c9";
        c.stroke();
      }
      path(0);
      c.lineWidth = mini ? 18 : 9;
      c.strokeStyle = paper;
      c.stroke();
      path(0);
      c.lineWidth = mini ? 5 : 2.2;
      c.strokeStyle = wine;
      c.setLineDash([5, 6]);
      c.stroke();
      c.setLineDash([]);
      path(0, progress);
      c.strokeStyle = orange;
      c.lineWidth = mini ? 10 : 5;
      c.globalAlpha = trail;
      c.stroke();
      c.globalAlpha = 1;
      function circleAt(k, fn) {
        c.save();
        c.translate(start + span * k, curve(k, t));
        c.scale(Math.min(1, aspect), Math.min(1, 1 / aspect));
        fn();
        c.restore();
      }
      for (let k of [0.25, 0.5, 0.75])
        circleAt(k, () => {
          ink(0, 0, mini ? 13 : 8, paper, wine, mini ? 4 : 2.5);
          ink(0, 0, mini ? 4 : 2.3, wine);
          c.globalAlpha = smooth((progress - k + 0.02) / 0.04) * trail;
          ink(0, 0, mini ? 13 : 8, wine);
          ink(0, 0, mini ? 4 : 2.3, paper);
        });
      // Pulse edges fade under the coins instead of blinking at the loop boundary.
      for (let j = 0; j < 3; j++) {
        const k = (t * 0.12 + j / 3) % 1;
        circleAt(k, () => {
          c.globalAlpha = smooth(Math.min(k, 1 - k) / 0.15) * smooth(Math.abs(k - progress) / 0.07);
          ink(0, 0, mini ? 7 : 4, paper, orange, mini ? 4 : 2);
        });
      }
      const edge = Math.min(progress, 1 - progress);
      for (const k of [0, 1]) {
        circleAt(k, () => {
          const lift = 1 - smooth(Math.abs(k - progress) / 0.125);
          const radius = (mini ? 76 : 54) * (1 + lift * 0.035);
          coin(k ? "€" : "$", radius, t * 0.93 + k * 2.4);
        });
      }
      if (edge > 0) {
        circleAt(progress, () => {
          const r = mini ? 39 : 26;
          const emerge = smooth(edge / (mini ? 0.13 : 0.075));
          const flip = smooth((progress - 0.5) / (mini ? 0.08 : 0.035) + 1);
          c.globalAlpha = emerge * trail;
          const scale = 0.5 + 0.5 * emerge;
          c.scale(scale * Math.max(0.095, Math.abs(Math.cos(flip * Math.PI))), scale);
          coin(flip < 0.5 ? "$" : "€", r, t * 1.6, true);
        });
      }
    }
    return paint;
  }
  const minis = [...document.querySelectorAll(".transfer-mini")].map((canvas) => {
    let frame = 0,
      last = 0,
      time = 2.4,
      visible = false;
    const paint = makeTransfer(canvas, true);
    function tick(now) {
      frame = 0;
      if (!visible || document.hidden || document.body.classList.contains("reading")) return;
      if (!last || now - last >= 15) {
        time += Math.min(0.07, (now - last) / 1000);
        last = now;
        const cycle = reduced ? 0.52 : (time % 5.4) / 5.4;
        paint(Math.min(1, cycle / 0.92), time, 1 - smooth((cycle - 0.92) / 0.08));
      }
      if (!reduced) frame = requestAnimationFrame(tick);
    }
    function redraw() {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) redraw();
    }).observe(canvas);
    new ResizeObserver(redraw).observe(canvas);
    window.addEventListener("redraw", redraw);
    document.addEventListener("visibilitychange", redraw);
    return redraw;
  });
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
  function transfer(media, route, change) {
    media.innerHTML = `<div class="bank-flow">
   <canvas role="img" aria-label="Dollars move from a sender through a bank API, settle in stablecoins, and reach the family’s account in euros."></canvas>
   <div class="motion-bar"><button type="button" class="play-motion"></button><input type="range" min="0" max="1000" value="0" aria-label="Transfer progress"><button type="button" class="restart">Replay</button></div>
   <div class="transfer-captions">
     ${route
       .map(
         ([, num, heading, copy], i) =>
           `<div class="transfer-caption" aria-hidden="${i !== 0}"><div><small>${num}</small><h3>${heading}</h3></div><p>${copy}</p></div>`,
       )
       .join("")}
   </div>
  </div>`;
    const root = media.firstElementChild,
      draw = makeTransfer(root.querySelector("canvas"), false),
      range = root.querySelector("input"),
      captions = root.querySelectorAll(".transfer-caption");
    let progress = 0,
      phase = 0,
      slot = -1,
      seekFrame = 0,
      replayFade = 0;
    const stops = [0, 0.3, 0.5, 0.7, 1];
    function show(i) {
      if (slot === i) return;
      if (slot >= 0) captions[slot].setAttribute("aria-hidden", "true");
      captions[i].setAttribute("aria-hidden", "false");
      slot = i;
      range.setAttribute("aria-valuetext", route[i][0]);
      change(i);
    }
    // Slow down at each station. Matching the speed on either side of a
    // station keeps the coin moving continuously as the caption changes.
    function position() {
      const n = progress < 0.3 ? 0 : progress < 0.5 ? 1 : progress < 0.7 ? 2 : 3;
      const d = stops[n + 1] - stops[n];
      const u = (progress - stops[n]) / d;
      return (n + smooth(u) + d * 2 * (u - smooth(u))) / 4;
    }
    function render() {
      draw(position(), phase, 1 - smooth(replayFade / 0.26));
      range.value = Math.round(progress * 1000);
    }
    function paint(dt) {
      if (seekFrame) return;
      phase += dt;
      if (replayFade) {
        replayFade += dt;
        if (replayFade >= 0.26) {
          replayFade = 0;
          progress = 0;
        }
      } else {
        progress = Math.min(1, progress + dt / 28);
      }
      show(replayFade ? 0 : Math.min(4, Math.floor(progress * 5)));
      render();
      if (!replayFade && progress >= 1) anim.play(false);
    }
    const anim = driver(root, paint);
    function stopSeek() {
      cancelAnimationFrame(seekFrame);
      seekFrame = 0;
      replayFade = 0;
    }
    function jump(i) {
      anim.play(false);
      stopSeek();
      show(i);
      const from = progress,
        delta = stops[i] - from;
      if (reduced || Math.abs(delta) < 0.001) {
        progress = stops[i];
        render();
        return;
      }
      // A second click continues from the displayed position, without
      // flashing captions for the intermediate stations.
      const start = performance.now(),
        duration = 240 + 480 * Math.abs(delta);
      let last = start;
      function glide(now) {
        const t = Math.min(1, (now - start) / duration);
        phase += Math.max(0, now - last) / 1000;
        last = now;
        progress = t >= 1 ? stops[i] : from + delta * smooth(t);
        render();
        seekFrame = t < 1 ? requestAnimationFrame(glide) : 0;
      }
      seekFrame = requestAnimationFrame(glide);
    }
    function replay() {
      stopSeek();
      if (reduced || progress === 0) progress = 0;
      else replayFade = 0.001;
      paint(0);
      anim.play(true);
    }
    const toggle = root.querySelector(".play-motion");
    toggle.onclick = () => {
      if (toggle.dataset.playing === "true") {
        anim.play(false);
      } else if (progress >= 1 || replayFade) {
        replay();
      } else {
        stopSeek();
        anim.play(true);
      }
    };
    range.oninput = () => {
      anim.play(false);
      stopSeek();
      progress = +range.value / 1000;
      paint(0);
    };
    root.querySelector(".restart").onclick = replay;
    anim.start();
    return {
      jump,
      destroy() {
        stopSeek();
        anim.destroy();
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
    if (!reducer) reducer = window.makeMechanism(surface);
    let mode = false,
      angle = 0.46;
    function paint(dt) {
      angle = (angle + (tau * speed.value * dt) / 60) % (tau * 6);
      reducer(angle, mode);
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
    anim.start();
    return anim;
  }
  window.Exhibits = { transfer, gears };
})();
