(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scripts = new Map();

  function load(src) {
    if (!scripts.has(src)) {
      const request = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        const fail = () => {
          clearTimeout(timeout);
          script.remove();
          scripts.delete(src);
          reject(new Error("Could not load " + src));
        };
        const timeout = setTimeout(fail, 30000);
        script.src = src;
        script.onload = () => {
          clearTimeout(timeout);
          resolve();
        };
        script.onerror = fail;
        document.head.append(script);
      });
      scripts.set(src, request);
    }
    return scripts.get(src);
  }

  function models(id) {
    const files = [load("stage.js?v=clearance")];
    if (id) files.push(load("media/" + id + ".js" + (id === "steps" ? "" : "?v=fleet")));
    return Promise.all(files);
  }

  const drawings = {
    steps: `<path d="M8 42H212" stroke-dasharray="3 4"/>
      <g transform="translate(35 42)">
        <ellipse rx="14" ry="27"/><ellipse rx="9" ry="18"/>
        <path d="M0-27H7a14 27 0 0 1 0 54H0M31-30h9a16 30 0 0 1 0 60h-9"/>
        <ellipse cx="31" rx="16" ry="30"/><ellipse cx="31" rx="12" ry="23"/>
        <ellipse cx="68" rx="17" ry="32"/><ellipse cx="68" rx="13" ry="26"/>
        <path d="M68-32H95a17 32 0 0 1 0 64H68M78-32a17 32 0 0 1 0 64M85-32a17 32 0 0 1 0 64M91-32a17 32 0 0 1 0 64"/>
        <ellipse cx="128" rx="14" ry="27"/><ellipse cx="128" rx="8" ry="16"/>
        <path d="M128-27h6a14 27 0 0 1 0 54h-6M153-12h12a6 12 0 0 1 0 24h-12"/>
        <ellipse cx="153" rx="6" ry="12"/>
      </g>`,
    car: `<path d="M9 65H211M17 54v-8l6-5 42-10 29-14q18-6 43 0l38 16 21 4 6 11-2 9-17 3q-2-28-20-21-12 4-11 22H68q-2-28-21-21-11 4-11 19L20 57Z"/>
      <path d="M66 32l31-13q19-4 37 0l26 14ZM101 19l-2 13M130 19l8 13M70 36l7 21h56l7-20M21 46l16-2M71 35l108 1M76 41h64m-39 1v14"/>
      <circle cx="52" cy="53" r="12"/><circle cx="52" cy="53" r="6"/><circle cx="168" cy="53" r="12"/><circle cx="168" cy="53" r="6"/>`,
    gears: `<g transform="translate(110 42)"><circle r="37"/><circle r="33"/><circle r="7"/>
      <circle cy="-20" r="12"/><circle cx="-17.32" cy="10" r="12"/><circle cx="17.32" cy="10" r="12"/>
      <path d="M-56 0H56M0-42V42" stroke-dasharray="3 4"/></g>`,
  };

  function loading(area, kind, label) {
    const overlay = document.createElement("div");
    overlay.className = "model-loading";
    overlay.setAttribute("role", "status");
    overlay.innerHTML = `<svg viewBox="0 0 220 84" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
      <g opacity=".8">${drawings[kind]}</g>
      <g class="scan" stroke-width="2.3">${drawings[kind]}</g>
    </svg><span>Loading ${label}</span>`;
    area.querySelector(".model-loading")?.remove();
    area.setAttribute("aria-busy", "true");
    area.append(overlay);
    return (error) => {
      if (overlay.parentElement !== area) return;
      area.removeAttribute("aria-busy");
      if (error) {
        overlay.classList.add("failed");
        overlay.querySelector("span").textContent = error;
      } else {
        overlay.remove();
      }
    };
  }

  // All dismissal paths keep the dialog and its contents alive until the fade finishes.
  function close(dialog) {
    if (!dialog.open || dialog.classList.contains("leaving")) return;
    dialog.classList.add("leaving");
    const exit = dialog.getAnimations().find((a) => a.animationName === "panel-out");
    const finish = () => dialog.close();
    if (exit) exit.finished.then(finish, finish);
    else finish();
  }

  function wire(dialog, dismiss = () => close(dialog)) {
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      dismiss();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dismiss();
    });
    dialog.addEventListener("close", () => dialog.classList.remove("leaving"));
  }

  function reveal(node) {
    if (!reduced.matches)
      node.animate(
        [
          { opacity: 0, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 260, easing: "cubic-bezier(.2,.7,.3,1)" },
      );
  }
  window.Presentation = { models, loading, close, wire, reveal };
})();
