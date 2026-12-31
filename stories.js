(() => {
  const $ = (s) => document.querySelector(s),
    modal = $(".details"),
    media = $("#frame"),
    select = $("#select");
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
      [["Carrera RS"], ["Corvette Sting Ray"]],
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
  const route = [
    [
      "Pay-in",
      "01 · Offchain",
      "Funding the transfer in dollars",
      "The sender initiates a bank transfer. My BlindPay client requests a quote and creates a pay-in linked to the receiving wallet. The webhook handler verifies the signature and receiver ID before updating the transaction record.",
    ],
    [
      "Anchor APIs",
      "02 · Offchain → onchain",
      "Anchor discovery and authentication",
      "My Go client reads stellar.toml using SEP-1 and initializes the endpoints the anchor supports. SEP-10 exchanges a signed challenge for a session token. SEP-12 handles identity information. The SEP-38 client requests prices and quotes.",
    ],
    [
      "Settlement",
      "03 · Onchain",
      "Stablecoin transfer on Stellar",
      "For a dollar stablecoin going to a euro stablecoin, the backend asks Horizon for a strict-send path. It fixes the amount sent and sets the minimum destination amount to 99% of the quoted output. Same-asset transfers use a standard payment.",
    ],
    [
      "Withdrawal",
      "04 · Onchain → offchain",
      "Redeeming through the receiving anchor",
      "I wrote the withdrawal handler to select a protocol using the anchor’s capabilities and the customer’s verification status. For a verified customer, SEP-6 can return a destination account and memo. SEP-24 returns a URL for the anchor’s hosted withdrawal form.",
    ],
    [
      "Family",
      "05 · Offchain",
      "Bank payout and reconciliation",
      "His family receives euros through the local banking system. The backend polls the anchor for withdrawal status. Separately, a Stellar payment listener matches the onchain memo to the payout record and stores the delivered asset amount. The two updates describe different parts of the transfer.",
    ],
  ];
  // The preview and detail view share one WebGL context and one camera.
  const slot = $(".car-slot"),
    pane = $(".car-pane"),
    canvas = pane.querySelector("canvas");
  let car,
    carId = "porsche",
    drawing = 0,
    run = 0,
    current = "",
    selected = 0,
    views = [],
    generation = 0;
  window.carParts = {};
  const loaded = {};
  function ensure(id) {
    if (!loaded[id])
      loaded[id] = new Promise((ok, fail) => {
        const script = document.createElement("script");
        script.src = "media/" + id + ".js";
        script.onload = ok;
        script.onerror = fail;
        document.head.append(script);
      });
    return loaded[id];
  }
  async function loadCar(id) {
    const request = ++generation;
    pane.dataset.model = id;
    try {
      if (!window.WebGL2RenderingContext) throw new Error("WebGL 2 unavailable");
      await ensure(id);
      if (request !== generation) return;
      if (!car) car = window.makeCar(canvas);
      if (id !== carId || !pane.classList.contains("built")) car.load(id);
      carId = id;
      car.draw();
      pane.classList.add("built");
      pane.classList.remove("flat-car");
    } catch (err) {
      pane.classList.add("flat-car");
      pane.classList.remove("built");
      pane.querySelector(".drag-label").textContent = "Static preview · WebGL 2 unavailable";
      if ($("#draw-panel")) $("#draw-panel").hidden = true;
      console.info("Car preview", err.message);
    }
  }
  loadCar("porsche");
  const roofCode = [
    `def canopy(v, u):
    a, b, c = wind(1, u)
    d, e, f = rear(1, u)
    k = (1 - v) * a + v * d
    t = (1 - v) * b + v * e
    h = (1 - v) * c + v * f
    y = t - 0.026 * u * v * (1 - v) * 4
    z = h + (0.051 + 0.011 * v) * sin(pi * v) ** 0.72
    return k, y, z`,
    `def roof(u, v):
    return (
        mix(482 + 23 * u * u, 636 - 8 * u * u, v),
        u * mix(111, 112, v),
        mix(231 - 6 * u * u, 236 - 9 * u * u, v)
        + 6 * sin(v * pi)
        + 4 * sf(v / 0.12) * sf((1 - v) / 0.91),
    )`,
  ];
  function drawCar(i) {
    const id = i ? "corvette" : "porsche",
      rows = i ? 35 : 92,
      cols = i ? 62 : 73;
    media.innerHTML = `<div class="studio-pair"><div class="car-area"></div><div class="source"><small>${id}.py &nbsp;/&nbsp; Roof</small><pre><code></code></pre><div id="draw-panel"><button type="button" id="trace">Trace roof</button><button id="resetcar">Reset view</button><label for="rows" id="row-label">${cols} × ${rows} samples</label><input id="rows" type="range" value="${rows}" min="1" max="${rows}" aria-label="Roof grid rows"></div></div></div>`;
    media.querySelector(".car-area").append(pane);
    media.querySelector("code:not(.mini-code)").innerHTML = roofCode[i].replace(
      /\b(def|return|[0-9]+(?:\.[0-9]+)?|canopy|roof|wind|rear|mix|sf|sin)\b/g,
      (t) => `<span class="${["def", "return"].includes(t) ? "key" : isNaN(+t) ? "fun" : "num"}">${t}</span>`,
    );
    pane.querySelector(".mini-code").innerHTML = i
      ? "<span>def</span> roof(u, v):<br>&nbsp; return ("
      : "<span>def</span> canopy(v, u):<br>&nbsp; a, b, c = wind(1, u)";
    const trace = $("#trace"),
      reset = $("#resetcar"),
      range = $("#rows"),
      label = $("#row-label");
    function update() {
      const n = Number(range.value);
      car?.trace(n);
      label.textContent = `${n} / ${rows} rows`;
      trace.textContent = "Restore paint";
    }
    function restore() {
      cancelAnimationFrame(drawing);
      car?.trace(-1);
      range.value = rows;
      label.textContent = `${cols} × ${rows} samples`;
      trace.textContent = "Trace roof";
    }
    range.oninput = () => {
      cancelAnimationFrame(drawing);
      if (trace.textContent === "Trace roof") car?.reset(true);
      update();
    };
    trace.onclick = () => {
      if (trace.textContent === "Restore paint") {
        restore();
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
    loadCar(id).then(() => {
      if (car && current === "cars" && selected === i) {
        for (const el of [trace, reset, range]) el.disabled = false;
        restore();
      }
    });
    $("#bodycopy").innerHTML =
      `<p>${i ? "The Corvette generator samples the roof across 62 points and 35 rows. The first two coordinates set the panel’s footprint. The third combines a height profile with a sinusoidal rise along its length." : "The Carrera generator interpolates between the windshield and rear window. A sine term raises the roof between them. The generator samples that surface at 73 points across and 92 rows along the car."}</p><p>The Python generator emits a Sculta sheet from the 3D coordinates. The browser displays its exported mesh. Select <em>Trace roof</em> to draw the original sampling grid one row at a time.</p><small>Sculta Studio example generator · Drag to orbit, Shift-drag to roll, scroll or pinch to zoom.</small>`;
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
      "73 points",
      "92 rows",
      "62 points",
      "35 rows",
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
    if (current === "funds") {
      exhibit.jump(selected);
      return;
    }
    if (current === "cars") {
      drawCar(selected);
      layoutCopy("cars");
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
    $("#head").textContent = title;
    $("#bodycopy").innerHTML =
      copy.map((p) => `<p>${p}</p>`).join("") + (note ? `<small>${note}</small>` : "");
    views = id === "funds" ? route : images;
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
    if (id === "funds") exhibit = Exhibits.transfer(media, route, active);
    else if (id === "steps") exhibit = Exhibits.gears(media, explainSteps);
    else if (id === "markets") timing();
    else switchTo(id === "cars" && carId === "corvette" ? 1 : 0);
    modal.scrollTop = 0;
  }
  const ids = { funds: "outbounder", cars: "sculta", markets: "chofer-5", rover: "rover", steps: "steps" };
  function closeStory() {
    if (modal.classList.contains("leaving")) return;
    if (current !== "funds" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      modal.close();
      return;
    }
    modal.classList.add("leaving");
    const exit = modal.getAnimations().find((a) => a.animationName === "transfer-close");
    if (exit)
      exit.finished.then(
        () => modal.close(),
        () => modal.close(),
      );
    else modal.close();
  }
  function linkedStory() {
    const id = Object.keys(ids).find((k) => ids[k] === location.hash.slice(1));
    if (id && !modal.open) open(id);
    else if (!id && modal.open) closeStory();
  }
  for (let b of document.querySelectorAll("[data-read]")) b.onclick = () => open(b.dataset.read);
  window.addEventListener("hashchange", linkedStory);
  if (location.hash) linkedStory();
  $("#dismiss").onclick = closeStory;
  modal.addEventListener("cancel", (e) => {
    if (current !== "funds") return;
    e.preventDefault();
    closeStory();
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeStory();
    }
  });
  modal.addEventListener("keydown", (e) => {
    if (!views.length || e.target.matches("input,canvas")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      switchTo(selected + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  modal.addEventListener("close", () => {
    modal.classList.remove("leaving");
    cancelAnimationFrame(run);
    cancelAnimationFrame(drawing);
    run = 0;
    exhibit?.destroy();
    exhibit = null;
    if (current === "cars") {
      slot.append(pane);
      car?.trace(-1);
      car?.reset();
      car?.draw();
    }
    if (location.hash === "#" + ids[current])
      history.replaceState(null, "", location.pathname + location.search);
    current = "";
    media.replaceChildren();
    document.body.classList.remove("reading");
    dispatchEvent(new Event("redraw"));
  });
})();
