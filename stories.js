(() => {
  const $ = (s) => document.querySelector(s),
    modal = $(".details"),
    media = $("#frame"),
    select = $("#select");
  const examples = [
    {
      id: "corvette", name: "Corvette Sting Ray", part: "Split rear window", action: "Trace glass",
      title: "Fitting two panes around a center spine",
      rows: 23, cols: 37,
      code: `def backglass(u, v):
    a = 0.077 + 0.81 * u
    lo = start(u)
    hi = end(u)
    return rear(a, mix(lo, hi, v))`,
      shape: "The Sting Ray’s rear window wraps around a narrow metal spine. I sample the curved rear body between two boundary curves. Moving <em>u</em> across the car changes where each strip of glass starts and ends.",
      mesh: "Each pane has 37 points across and 23 rows from top to bottom. The first column sits clear of the centerline. Mirroring the pane leaves room for the spine between the two windows.",
    },
    {
      id: "porsche", name: "Carrera RS", part: "Ducktail spoiler", action: "Trace spoiler",
      title: "Sweeping the profile of a ducktail spoiler",
      rows: 95, cols: 72,
      code: `def wing(x, z, u):
    lift = (0.034 * sat((1.78-x)/0.11)
            * sat((x-1.36)/0.13))
    tip = abs(u) ** 12
    return (
        x - 0.068*u*u - 0.014*tip,
        0.448*u,
        z + lift - 0.031*u*u - 0.032*tip,
    )`,
      shape: "The Carrera’s ducktail rises out of the engine lid. I start with its side profile and sweep it across the car. The quadratic terms round the panel gently. The twelfth power pulls the outer corners down and forward without flattening the center.",
      mesh: "I follow the profile through 95 rows, including the lip where it folds back on itself. Each row spans 72 points from one side of the spoiler to the other.",
    },
    {
      id: "model3", name: "Tesla Model 3", part: "Hood creases", action: "Trace hood",
      title: "Drawing two creases into the hood",
      rows: 76, cols: 81,
      code: `def crease(t, u):
    ridge = 0.49 + 0.427 * t
    offset = u - ridge
    rise = 19 * bump(offset, 0.062)
    dip = 9 * bump(offset + 0.09, 0.09)
    return sin(t * pi) * (rise - dip)`,
      shape: "A narrow ridge runs from the nose of the Model 3 toward the windshield. This part of the hood function adds a raised strip and a shallow dip beside it. The sine term fades both into the surrounding metal at each end.",
      mesh: "I add that height offset to 81 points across one half of the hood. Over 76 rows, the ridge moves outward toward the fender. Reflecting the surface across the centerline produces the matching crease.",
    },
    {
      id: "ford", name: "Ford Model T", part: "Front fenders", action: "Trace fenders",
      title: "Rolling a fender over the front wheel",
      rows: 89, cols: 19,
      code: `def fender(x, z, u, v, w, d, end, s):
    k = min(1, max(0, (z - 400) / 150))
    y0 = 578 - 98 * (1 - k)
    return (
        x - v * d * k + u * end,
        s * (y0 + (844 - y0) * w),
        z + u * d * k + v * end,
    )`,
      shape: "The Model T’s front fender curves over the tire, then flattens into the running board. I move a rolled cross section along the wheel arch. The local tangent <em>(u, v)</em> keeps that section perpendicular to the path as it bends.",
      mesh: "Each fender follows 89 rows along the arch. I space the 19 points in each row more closely at the edges to capture the rolled lip. As the fender approaches the running board, <em>k</em> reduces the depth of the roll.",
    },
  ];
  const article = {
    steps: [
      "Steps / Rust · Bevy · WebAssembly",
      "Modeling a planetary actuator under load",
      [
        "I built Steps to evaluate how a motor, reduction gear and controller fit inside a robot joint. The simulator checks component clearance and estimates winding temperature from current, electrical resistance and heat flow.",
        "The 18-tooth sun gear drives three 36-tooth planets inside a fixed 90-tooth ring. The ratio is 1 + 90/18 = 6. At an output speed of 180 rpm, the motor turns at 1,080 rpm.",
        "At 3 N·m and 180 rpm the planetary model settled at 54.2 °C. A cycloidal design with the same reduction reached 78.5 °C but saved 6 mm in diameter and 73 g in mass.",
      ],
      "Simulation results from the two saved designs. The finishes and spacing in the exploded view are illustrative.",
      [],
    ],
    rover: [
      "Rover / Rust · gRPC · Android",
      "Building and running services on Android",
      [
        "I wrote a Rust desktop client and a deployment daemon that runs in Termux on Android. For a local project, the client compresses the source directory and sends it with a TOML manifest in one gRPC request.",
        "The daemon extracts the archive, validates the runtime and runs the build on the phone. Separate readers stream stdout and stderr back to the client. A failed build stops the deployment before the service starts.",
        "Once the process starts, the daemon writes timestamped output to SQLite. The desktop reads recent log entries separately from the deployment stream.",
      ],
      "",
      ["Deployment"].map((title) => [
        title,
        "media/rover.svg",
        "The desktop sends a source archive. The Android daemon builds it and returns logs.",
        "sketch",
      ]),
    ],
    cars: [
      "Sculta Studio / Python · Parametric geometry",
      "Generating a body panel from a surface function",
      [],
      "",
      examples.map(({ name }) => [name]),
    ],
    markets: [
      "Chofer-5 / Python · Parquet · XGBoost",
      "Replaying asynchronous market data",
      [
        "I built a point-in-time feature pipeline for training and evaluating prediction models. Each input has an event time and an availability time. A feature can only use records available by its decision timestamp.",
        "For recorded feeds, I take the later of the event and local receipt timestamps. I exclude updates without a receipt time. For historical trades and candles, I add a configured delay to the trade time or candle close.",
        "This replay waits for all five inputs. The futures update arrives last at 235 + 468 = 703 ms. In a fixed-time replay, a late update remains unavailable at that cutoff. I store timing evidence alongside each feature so I can audit the training rows for look-ahead bias.",
      ],
      "Illustrative publication offsets and latencies in milliseconds. The archived feeds use modeled delays.",
      [],
    ],
    funds: [
      "Outbounder / Lead backend engineer · Go",
      "From a sender’s bank to his family’s account",
      [
        "A sender deposits dollars. His family receives euros. Between the two banks, Stellar settles the transfer in stablecoins. Anchors connect those onchain balances to local bank deposits and withdrawals.",
        "I led the Go backend for Outbounder. I implemented six Stellar Ecosystem Proposal (SEP) clients for anchor integrations and a separate BlindPay API client for USD transfers.",
      ],
      "Illustrative remittance using the supported integrations. Provider capabilities determine which steps are available.",
      [],
    ],
  };
  // The preview and detail view share one WebGL context and one camera.
  const slot = $(".car-slot"),
    pane = $(".car-pane"),
    canvas = pane.querySelector("canvas");
  let car,
    carId = null,
    drawing = 0,
    run = 0,
    current = "",
    selected = 0,
    views = [],
    generation = 0;
  window.carParts = {};
  async function loadCar({ id, name }) {
    const request = ++generation;
    const changed = id !== carId || !pane.classList.contains("built");
    pane.dataset.model = id;
    pane.style.setProperty("--still", `url(media/${id}.webp)`);
    if (!changed && !pane.hasAttribute("aria-busy")) {
      car.draw();
      return true;
    }
    canvas.inert = true;
    pane.classList.remove("flat-car");
    const finish = Presentation.loading(pane, "car", name);
    try {
      if (!window.WebGL2RenderingContext) throw new Error("WebGL 2 unavailable");
      await Presentation.models(id);
      if (request !== generation) return false;
      if (!car) car = window.makeCar(canvas);
      if (changed) car.load(id);
      carId = id;
      car.draw();
      // car.draw queues its first painted frame.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (request !== generation) return false;
      pane.classList.add("built");
      pane.classList.remove("flat-car");
      pane.querySelector(".drag-label").textContent = "↔ Drag to rotate";
      canvas.inert = false;
      finish();
      Presentation.reveal(canvas);
      return true;
    } catch (err) {
      if (request !== generation) return false;
      pane.classList.add("flat-car");
      pane.classList.remove("built");
      pane.querySelector(".drag-label").textContent = "Static preview";
      if ($("#draw-panel")) $("#draw-panel").hidden = true;
      finish();
      console.info("Car preview", err.message);
      return false;
    }
  }
  loadCar(examples[0]);
  function drawCar(i) {
    const example = examples[i];
    const { id, part, rows, cols, code, action, shape, mesh } = example;
    $("#head").textContent = example.title;
    media.innerHTML = `<div class="studio-pair">
      <div class="car-area"></div>
      <div class="source">
        <small>${id}.py &nbsp;/&nbsp; ${part}</small>
        <pre><code></code></pre>
        <div id="draw-panel">
          <button type="button" id="trace">${action}</button>
          <button id="resetcar">Reset view</button>
          <label for="rows" id="row-label">${cols} × ${rows} samples</label>
          <input id="rows" type="range" value="${rows}" min="1" max="${rows}" aria-label="${part} grid rows">
        </div>
      </div>
    </div>`;
    media.querySelector(".car-area").append(pane);
    media.querySelector(".source code").innerHTML = code.replace(
      /\b(def|return|[0-9]+(?:\.[0-9]+)?|[a-z]+(?=\())\b/g,
      (t) => `<span class="${["def", "return"].includes(t) ? "key" : isNaN(+t) ? "fun" : "num"}">${t}</span>`,
    );
    const trace = $("#trace"),
      reset = $("#resetcar"),
      range = $("#rows"),
      label = $("#row-label");
    function update() {
      const n = Number(range.value);
      car?.trace(n);
      label.textContent = `${n} / ${rows} rows`;
      trace.textContent = "Restore finish";
    }
    function restore() {
      cancelAnimationFrame(drawing);
      car?.trace(-1);
      range.value = rows;
      label.textContent = `${cols} × ${rows} samples`;
      trace.textContent = action;
    }
    range.oninput = () => {
      cancelAnimationFrame(drawing);
      if (trace.textContent === action) car?.reset(true);
      update();
    };
    trace.onclick = () => {
      if (trace.textContent === "Restore finish") {
        restore();
        car?.reset();
        return;
      }
      car?.reset(true);
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / 1800);
        range.value = 1 + Math.round(t * (rows - 1));
        update();
        if (t < 1) drawing = requestAnimationFrame(tick);
      }
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        range.value = rows;
        update();
      } else tick(start);
    };
    reset.onclick = () => {
      restore();
      car?.reset();
    };
    for (const el of [trace, reset, range]) el.disabled = true;
    loadCar(example).then((ready) => {
      if (current !== "cars" || !trace.isConnected) return;
      if (!ready) {
        $("#bodycopy small").textContent = "Adapted from the Sculta Studio generator · Static preview";
        return;
      }
      for (const el of [trace, reset, range]) el.disabled = false;
      restore();
    });
    $("#bodycopy").innerHTML = `<p>${shape}</p><p>${mesh}</p>
      <small>Adapted from the Sculta Studio generator · Drag to orbit, Shift-drag to roll, scroll or pinch to zoom.</small>`;
  }
  let exhibit = null;
  const chapter = {
    steps: ["01", "Simulator", "Gear geometry", "Under load"],
    rover: ["02", "Desktop client", "Android build", "Process logs"],
    cars: ["03", "Surface function", "Mesh generation"],
    markets: ["04", "Feature pipeline", "Time policy", "Decision cutoff"],
    funds: ["05", "Transfer path", "Backend integration"],
  };
  function layoutCopy(id) {
    const body = $("#bodycopy"),
      [fig, ...parts] = chapter[id];
    $("#head").dataset.figure = fig;
    const labels = [...parts];
    if (id === "steps" && $("#head").textContent.includes("cycloidal")) labels[1] = "Disc geometry";
    const terms = [
      "3 N·m",
      "180 rpm",
      "54.2 °C",
      "78.5 °C",
      "1,080 rpm",
      "6 mm",
      "73 g",
      "1.45 mm",
      "TOML",
      "gRPC",
      "stdout",
      "stderr",
      "SQLite",
      ...examples.flatMap(({ cols, rows }) => [cols + " points", rows + " rows"]),
      "703 ms",
      "fixed-time replay",
      "event time",
      "availability time",
      "Stellar",
      "stablecoins",
      "SEP",
      "BlindPay",
    ];
    body.style.setProperty("--count", parts.length);
    [...body.querySelectorAll(":scope > p")].forEach((p, i) => {
      const part = document.createElement("section"),
        h = document.createElement("h3");
      h.textContent = labels[i];
      part.className = "chapter";
      p.before(part);
      part.append(h, p);
      const regex = new RegExp("(" + terms.join("|").replaceAll(".", "[.]") + ")", "g");
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((n) => {
        const bits = n.data.split(regex);
        if (bits.length > 1)
          n.replaceWith(
            ...bits.map((a, j) => {
              if (!(j % 2)) return document.createTextNode(a);
              const b = document.createElement("strong");
              b.textContent = a;
              return b;
            }),
          );
      });
    });
  }
  function explainSteps(cycloidal) {
    const [, title, paragraphs, note] = article.steps;
    const copy = paragraphs.slice();
    if (cycloidal)
      copy[1] =
        "An eccentric shaft moves the center of a six-lobe disc in a 1.45 mm orbit. Seven fixed rollers force the disc to turn in the opposite direction. Six input turns produce one reverse turn at the output pins.";
    $("#head").textContent = cycloidal ? "Modeling a cycloidal actuator under load" : title;
    $("#bodycopy").innerHTML = copy.map((p) => "<p>" + p + "</p>").join("") + "<small>" + note + "</small>";
    layoutCopy("steps");
  }
  function active(i) {
    selected = i;
    [...select.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  }
  const feeds = [
    ["Order book", 0, 95],
    ["Trade print", 86, 48],
    ["Spot trades", 158, 173],
    ["Futures trades", 235, 468],
    ["Candle close", 420, 90],
  ];
  function timing() {
    media.innerHTML = `<div class="timing"><div class="chart-top"><span class="clock"></span><b></b></div>
  <div class="feed signal"><span>Feed timing</span><div class="trace-line"><span></span></div><span>+703 ms</span></div>
  <div class="lanes"><div class="feed keys"><span>Source</span><div>Published → available</div><span>Delay</span></div>
  ${feeds.map(([name, t, lag]) => `<div class="feed row"><span>${name}</span><div class="lane" style="--from:${t / 8.5}%;--wait:${lag / 8.5}%"><i></i><em></em></div><span>+${lag} ms</span></div>`).join("")}
  <div class="feed ruler"><span></span><div><span>0</span><span>425</span><span>850 ms</span></div><span></span></div></div>
  <div class="time-tools"><button type="button">Play</button><input aria-label="Replay time in milliseconds" type="range" min="0" max="850" value="555"><button type="button" id="ready">Decision ↗</button></div>
  <div class="when" aria-live="polite"></div></div>`;
    const trace = $(".markets .wave").cloneNode(true);
    trace.setAttribute("preserveAspectRatio", "none");
    const traceLine = media.querySelector(".trace-line");
    trace.lastElementChild.remove();
    traceLine.prepend(trace);
    traceLine.querySelector("span").append(trace.cloneNode(true));
    const clock = media.querySelector("input"),
      play = media.querySelector("button"),
      decision = Math.max(...feeds.map((f) => f[1] + f[2]));
    const rows = [...media.querySelectorAll(".row")];
    function update(ms) {
      let ready = 0;
      clock.value = ms;
      media.style.setProperty("--clock", ms / 8.5 + "%");
      feeds.forEach(([, t, delay], i) => {
        const state = ms >= t + delay ? "arrived" : ms >= t ? "waiting" : "future";
        rows[i].dataset.state = state;
        rows[i].querySelector("em").style.width = Math.max(0, Math.min(ms - t, delay)) / 8.5 + "%";
        if (state === "arrived") ready++;
      });
      media.querySelector(".clock").textContent = "t + " + String(ms).padStart(3, "0") + " ms";
      media.querySelector(".chart-top b").textContent = ready + " / 5 inputs available";
      const desc =
        ms >= decision
          ? "Decision ready at +703 ms. All five updates are available."
          : ready === 4
            ? "Waiting for futures trades, published at +235 ms."
            : "Waiting for " + (5 - ready) + " more inputs.";
      if (media.querySelector(".when").textContent !== desc) media.querySelector(".when").textContent = desc;
    }
    function pause() {
      cancelAnimationFrame(run);
      run = 0;
      play.textContent = "Play";
    }
    play.onclick = () => {
      if (run) {
        pause();
        return;
      }
      play.textContent = "Pause";
      const start = performance.now(),
        initial = +clock.value >= decision || +clock.value === 555 ? 0 : +clock.value;
      function tick(now) {
        let t = Math.min(850, initial + Math.floor((now - start) / 6));
        update(t);
        if (t < 850) run = requestAnimationFrame(tick);
        else pause();
      }
      tick(start);
    };
    $("#ready").onclick = () => {
      pause();
      update(decision);
    };
    clock.oninput = () => {
      pause();
      update(+clock.value);
    };
    update(555);
  }
  function switchTo(n) {
    if (!views.length) return;
    selected = (n + views.length) % views.length;
    cancelAnimationFrame(drawing);
    active(selected);
    if (current === "cars") {
      drawCar(selected);
      layoutCopy("cars");
      Presentation.reveal(media.querySelector(".source"));
      return;
    }
    const [name, file, alt, classes] = views[selected];
    media.replaceChildren();
    const node = document.createElement("img");
    node.alt = alt;
    node.src = file;
    const frame = document.createElement("div");
    frame.className = "art " + (classes || "");
    frame.append(node);
    media.append(frame);
  }
  function open(id) {
    current = id;
    modal.dataset.story = id;
    const [tag, title, copy, note, images] = article[id];
    $("#tag").textContent = tag;
    const repo = $(`.story > [data-read="${id}"] + .repo`);
    if (repo) $("#tag").after(repo.cloneNode(true));
    $("#head").textContent = title;
    $("#bodycopy").innerHTML =
      copy.map((p) => `<p>${p}</p>`).join("") + (note ? `<small>${note}</small>` : "");
    views = images;
    select.replaceChildren(
      ...(views.length > 1 ? views : []).map(([t], i) => {
        const b = document.createElement("button");
        b.textContent = t;
        b.onclick = () => switchTo(i);
        return b;
      }),
    );
    document.body.classList.add("reading");
    modal.showModal();
    if (id !== "cars") layoutCopy(id);
    if (id === "funds") exhibit = Exhibits.transfer(media);
    else if (id === "steps") exhibit = Exhibits.gears(media, explainSteps);
    else if (id === "markets") timing();
    else switchTo(0);
    modal.scrollTop = 0;
  }
  const ids = { funds: "outbounder", cars: "sculta", markets: "chofer-5", rover: "rover", steps: "steps" };
  function closeStory() {
    if (location.hash === "#" + ids[current])
      history.replaceState(null, "", location.pathname + location.search);
    Presentation.close(modal);
  }
  Presentation.wire(modal, closeStory);
  function linkedStory() {
    const id = Object.keys(ids).find((k) => ids[k] === location.hash.slice(1));
    // A second link may arrive while the prior dialog is fading out.
    if (current) {
      if (current !== id) closeStory();
    } else if (id) open(id);
  }
  for (let b of document.querySelectorAll("[data-read]")) b.onclick = () => open(b.dataset.read);
  window.addEventListener("hashchange", linkedStory);
  if (location.hash) linkedStory();
  $("#dismiss").onclick = closeStory;
  modal.addEventListener("keydown", (e) => {
    if ((!views.length && current !== "funds") || e.target.matches("input,canvas")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const direction = e.key === "ArrowRight" ? 1 : -1;
      if (current === "funds") exhibit.step(direction);
      else switchTo(selected + direction);
    }
  });
  modal.addEventListener("close", () => {
    cancelAnimationFrame(run);
    cancelAnimationFrame(drawing);
    run = 0;
    exhibit?.destroy();
    exhibit = null;
    if (current === "cars") {
      slot.append(pane);
      if (car && pane.classList.contains("built")) {
        car.trace(-1);
        car.reset(false, false);
      }
      if (pane.dataset.model !== examples[0].id) loadCar(examples[0]);
    }
    current = "";
    modal.querySelector(".repo")?.remove();
    media.replaceChildren();
    document.body.classList.remove("reading");
    if (location.hash) linkedStory();
    dispatchEvent(new Event("redraw"));
  });
})();
