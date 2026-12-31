(() => {
  function draft(c) {
    const line = (points, color, width = 1, dash = []) => {
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.setLineDash(dash);
      c.stroke();
      if (dash.length) c.setLineDash([]);
    };
    function style(color, edge, w = 1) {
      if (color) {
        c.fillStyle = color;
        c.fill();
      }
      if (edge) {
        c.strokeStyle = edge;
        c.lineWidth = w;
        c.stroke();
      }
    }
    function poly(p, color, edge, w) {
      c.beginPath();
      for (const [x, y] of p) c.lineTo(x, y);
      c.closePath();
      style(color, edge, w);
    }
    function dot(x, y, r, color, edge, w) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      style(color, edge, w);
    }
    function rec(x, y, width, height, color, edge, w = 1, r = 0) {
      c.beginPath();
      c.roundRect(x, y, width, height, r);
      style(color, edge, w);
    }
    function text(label, x, y, font, fill, align = "center", spacing = 0) {
      c.font = font;
      c.fillStyle = fill;
      c.textBaseline = "middle";
      c.textAlign = align;
      c.letterSpacing = spacing + "px";
      c.fillText(label, x, y);
      c.letterSpacing = "0px";
    }
    function ramp(x, y, x2, y2, ...colors) {
      const g = c.createLinearGradient(x, y, x2, y2);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    function seed(n = 324) {
      return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
    }
    function trace(n, fn, col, w, dash) {
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const [x, y] = fn(i / n);
        c.lineTo(x, y);
      }
      c.lineWidth = w;
      c.strokeStyle = col;
      if (dash) c.setLineDash(dash);
      c.stroke();
      if (dash) c.setLineDash([]);
    }
    const min = Math.min,
      max = Math.max,
      pi = Math.PI,
      tau = 2 * pi,
      sin = Math.sin,
      cos = Math.cos;
    const cl = (x) => max(0, min(x, 1)),
      ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x));
    const step = (x, a, b) => ease((x - a) / (b - a));
    const mono = (size, bold = 500) =>
      `${bold} ${size}px "Plex", "SFMono-Regular", Menlo, Consolas, monospace`;
    const display = (size, bold = 500) => `${bold} ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const serif = (size, italic = "normal") => `${italic} ${size}px Georgia, "Times New Roman", serif`;
    c.lineCap = "round";
    c.lineJoin = "round";
    return {
      line,
      poly,
      dot,
      rec,
      text,
      ramp,
      trace,
      seed,
      min,
      max,
      pi,
      tau,
      sin,
      cos,
      cl,
      ease,
      step,
      mono,
      display,
      serif,
    };
  }
  function engraving(ctx, compact = false) {
    const { pi, tau, cl, step, sin, cos, min } = draft(ctx);
    const sea = "#095468",
      pine = "#047479",
      night = "#093844",
      rust = "#ab331d",
      verm = "#ed481d",
      ember = "#f7430a",
      paper = "#fff2cd",
      milk = "#fff7dc";
    const rng = draft(ctx).seed(71425);
    const w = ctx.canvas.width,
      h = ctx.canvas.height;
    const colors = (ramp) => ramp(220, 0, 792, 0, sea, pine, "#115491", "#46427c", "#9d3458", "#c13e1d");
    // The plate is cut once. Only the security thread and its two crossings move.
    function plate(fn) {
      const layer = document.createElement("canvas");
      layer.width = w;
      layer.height = h;
      const c = layer.getContext("2d");
      c.setTransform(w / 1000, 0, 0, h / 420, 0, 0);
      const tools = draft(c);
      fn(c, tools, colors(tools.ramp));
      return layer;
    }
    function star(c, x, y, r, color, hole = false) {
      const { poly, dot } = draft(c);
      poly(
        Array.from({ length: 16 }, (_, i) => {
          let a = (i * pi) / 8,
            q = i % 2 ? r * 0.27 : i % 4 ? r * 0.63 : r;
          return [x + q * cos(a), y + q * sin(a)];
        }),
        color,
      );
      if (hole) dot(x, y, r * 0.16, milk);
    }
    const base = plate((c, { line, poly, dot, rec, text, ramp, trace, mono, serif }, ink) => {
      rec(0, 0, 1000, 420, ramp(0, 0, 1000, 182, "#88d7cb", "#d6edbf", "#fff1c9", "#ffe0ad", "#ffab8a"));
      const g = c.createRadialGradient(494, 193, 20, 494, 187, 501);
      g.addColorStop(0, "#fff9dfdb");
      g.addColorStop(1, "#fff9df00");
      rec(0, 0, 1000, 420, g);
      for (let i = 0; i < 78; i++)
        trace(
          160,
          (u) => [u * 1000, 30 + i * 4.72 + sin(u * tau * 2.3 + i * 0.096) * 19 + cos(u * 36 - i * 0.11) * 5],
          i % 2 ? "#345d7d1e" : "#ad541b1a",
          0.76,
        );
      for (let sg of [1, -1]) {
        c.save();
        if (sg < 0) {
          c.translate(1000, 0);
          c.scale(-1, 1);
        }
        const col = sg > 0 ? sea : rust;
        const skyWash = ramp(160, 0, 348, 0, col + "3c", col + "21", col + "00");
        for (let j = 0; j < 30; j++)
          trace(
            145,
            (q) => [q * 348, 97 + 19 * sin(q * 9 + j * 0.143) + cos(q * 19) * 8 - j * 2.7],
            skyWash,
            0.67,
          );
        for (let j = 0; j < 22; j++)
          trace(
            145,
            (q) => [q * 340, 337 + 19 * sin(q * 6 + j * 0.17) + cos(q * 26) * 7 + j * 3.2],
            skyWash,
            0.68,
          );
        c.restore();
      }
      for (let i = 0; i < 46000; i++) {
        rec(
          rng() * 1000,
          rng() * 420,
          0.15 + rng() * 1.65,
          0.25 + rng() * 0.82,
          rng() > 0.52 ? "#331e1c14" : "#fffcf05c",
        );
      }
      // A continuous fine-line border with eight-point corner ornaments.
      for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
          c.translate(0, 420);
          c.scale(1, -1);
        }
        rec(0, 0, 1000, 12, ramp(0, 0, 1000, 0, "#a1dfca", "#f6f2d2", "#ffb990"));
        for (let y of [12, 15, 33, 36])
          line(
            [
              [24, y],
              [976, y],
            ],
            ink,
            y === 12 || y === 36 ? 1.25 : 0.82,
          );
        for (let j = -5; j <= 5; j++)
          trace(1080, (u) => [33 + 934 * u, 24 + 7.2 * sin(u * tau * 37 + j * 0.358)], ink, 0.68);
        c.restore();
      }
      for (let x of [22, 978]) {
        const col = x < 500 ? sea : rust;
        for (let i of [-4, 0, 4])
          line(
            [
              [x + i, 28],
              [x + i, 392],
            ],
            col,
            i ? 1 : 0.56,
          );
        for (let y = 52; y < 380; y += 22) dot(x, y, 2.45, col);
        for (let y of [24, 396]) {
          dot(x, y, 15, milk, col, 1.25);
          dot(x, y, 12, null, col, 0.8);
          star(c, x, y, 11, col, true);
        }
      }
      // The two banks are printed in different inks. Fine rulings sit behind the buildings.
      function scene(x, y, color, right) {
        c.save();
        c.translate(x, y);
        for (let i = 0; i < 35; i++)
          trace(
            456,
            (u) => {
              const a = tau * u,
                r = 93 + 12 * cos(16 * a + i * 0.177) + i * 0.76;
              return [cos(a) * r, sin(a) * r * 0.89];
            },
            color + "e6",
            0.9,
          );
        for (let i = 0; i < 10; i++)
          trace(
            468,
            (u) => {
              const a = tau * u,
                r = 112 + 11 * cos(16 * a - i * 0.23) + i * 0.57;
              return [cos(a) * r, sin(a) * r * 0.89];
            },
            color + "b9",
            0.79,
          );
        dot(0, 0, 94, paper, color, 1.5);
        dot(0, 0, 92, null, color, 1);
        for (let i = 0; i < 120; i++) {
          let a = (tau * i) / 120;
          dot(89.4 * cos(a), 89.4 * sin(a), i % 3 ? 0.58 : 1.12, color);
        }
        dot(0, 0, 87, milk, color, 1.3);
        c.save();
        c.clip();

        rec(-90, -90, 180, 185, ramp(0, -89, 0, 84, right ? "#ffbc85" : "#85d6c2", milk, paper));
        const sx = right ? 31 : -37,
          sy = right ? -39 : -35;
        for (let j = 0; j < 67; j++) {
          const y = j * 2.15 - 85;
          line(
            [
              [-93, y],
              [93, y],
            ],
            color + "70",
            0.83,
          );
        }
        dot(sx, sy, right ? 23 : 24, right ? "#fb7334" : "#f6e298");
        for (let k = -21; k < 24; k += 2.8) {
          const xx = Math.sqrt(24 * 24 - k * k);
          line(
            [
              [sx - xx, sy + k],
              [sx + xx, sy + k],
            ],
            right ? "#ffcc88" : "#ffac5a",
            1.12,
          );
        }
        for (let [x, y, d] of [
          [-80, -32, 18],
          [-72, -28, 26],
          [43, -18, 35],
          [49, -15, 38],
          [20, -9, 37],
          [-65, -50, 41],
        ]) {
          line(
            [
              [x, y],
              [x + d, y],
            ],
            paper,
            2.35,
          );
          line(
            [
              [x, y + 1.38],
              [x + d, y + 1.38],
            ],
            color,
            0.62,
          );
        }
        for (let j = 0; j < 3; j++) {
          const ridge = Array.from({ length: 97 }, (_, i) => [
            -96 + i * 2,
            3 + j * 16 + sin(i * 0.118 + j * 0.5) * 15 + cos(i * 0.272) * 4 - rng() * 4,
          ]);
          poly([...ridge, [96, 89], [-96, 89]], j % 2 ? paper : milk, color, 1.13);
          for (let i = 0; i < 96; i++)
            line([ridge[i], [ridge[i][0] - (i % 2 ? 6 : 4), ridge[i][1] + 9 + rng() * 8]], color, 0.58);
        }
        for (let i = 0; i < 16; i++)
          line(
            [
              [-88, 56 + i * 2.25],
              [88, 56 + i * 2.25],
            ],
            color,
            0.94,
          );
        function pineTree(u, b, high) {
          line(
            [
              [u, b],
              [u, b - high],
            ],
            color,
            1.6,
          );
          for (let i = 0; i < high - 5; i += 1.5) {
            const a = 1 + 2 * rng() + (i / high) * 3.3;
            line(
              [
                [u - a, b - high + i + 6],
                [u, b - high + i],
                [u + a, b - high + i + 5],
              ],
              color,
              1.52,
            );
          }
        }
        for (let [u, b, high] of [
          [-75, 48, 50],
          [-65, 49, 58],
          [58, 51, 39],
          [68, 48, 64],
          [76, 43, 34],
        ])
          pineTree(u, b, high);
        const box = (a, b, W, H, fill = paper, width = 1.36) => rec(a, b, W, H, fill, color, width);
        if (!right) {
          box(-52, -23, 104, 73, color);
          box(-12, 7, 24, 41, paper);
          for (let j = 0; j < 9; j++)
            line(
              [
                [-9 + 2.1 * j, 9],
                [-9 + 2.1 * j, 48],
              ],
              color,
              1.28,
            );
          for (let j = 0; j < 6; j++) {
            const u = -47.5 + j * 19;
            box(u - 5.9, -21, 11.8, 61);
            box(u - 7.2, -23, 14.4, 5);
            box(u - 6.8, 39, 13.6, 4);
            box(u - 8.4, 43, 16.8, 5);
            for (let k = 0; k < 4; k++)
              line(
                [
                  [u - 3.6 + k * 2.4, -16],
                  [u - 4 + k * 2.65, 37],
                ],
                color,
                k === 3 ? 1.78 : 0.78,
              );
          }
          for (let i = 0; i < 4; i++) {
            const a = 58 + 4 * i;
            box(-a, 48 + i * 4.8, 2 * a, 4.8);
            line(
              [
                [12 + i * 4, 49.7 + i * 4.8],
                [a - 2, 49.7 + i * 4.8],
              ],
              color,
              0.7,
            );
          }
          box(-60, -33, 120, 9);
          box(-63, -36, 126, 4);
          poly(
            [
              [-66, -36],
              [0, -69],
              [66, -36],
            ],
            paper,
            color,
            2.3,
          );
          poly(
            [
              [-48, -40],
              [0, -63],
              [48, -40],
            ],
            color,
          );
          for (let j = -38; j < 39; j += 3.4)
            line(
              [
                [j, -42],
                [j, -60 + Math.abs(j) * 0.48],
              ],
              paper,
              0.72,
            );
          dot(0, -49, 10, paper, color, 1.2);
          star(c, 0, -49, 8.3, color, true);
          for (let i = -54; i < 57; i += 5)
            line(
              [
                [i, -30],
                [i, -27],
              ],
              color,
              2.12,
            );
        } else {
          function house(a, b, W, H, roof) {
            const ww = W * 0.61;
            box(a, b, W, H, milk);
            box(a + ww, b, W - ww, H, color);
            for (let i = 2; i < W - ww; i += 3.25)
              line(
                [
                  [a + W - i, b + 2],
                  [a + W - i, b + H - 2],
                ],
                paper,
                0.88,
              );
            for (let i = 4; i < H; i += 4)
              line(
                [
                  [a + 1, b + i],
                  [a + ww - 1, b + i],
                ],
                color,
                0.78,
              );
            box(a + W * 0.7, b - roof - 9, 6, 24, paper, 1.47);
            box(a + W * 0.7 - 1, b - roof - 10, 8, 3);
            poly(
              [
                [a - 4, b],
                [a + 0.3 * W, b - roof],
                [a + 0.7 * W, b - roof],
                [a + W + 4, b],
              ],
              color,
              color,
              1.65,
            );
            for (let i = 3; i < roof; i += 3.8) {
              const end = a + W + 2 - ((W * 0.3 + 4) * i) / roof;
              line(
                [
                  [a + W * 0.33, b - i],
                  [end, b - i],
                ],
                paper,
                1.08,
              );
              for (let j = end - 3; j > a + W * 0.4; j -= 6)
                line(
                  [
                    [j, b - i],
                    [j - 2, b - i - 2],
                  ],
                  paper,
                  0.8,
                );
            }
            poly(
              [
                [a - 4, b],
                [a + ww / 2, b - roof],
                [a + ww + 4, b],
              ],
              paper,
              color,
              1.7,
            );
            line(
              [
                [a + 1, b - 1],
                [a + ww / 2, b - roof + 5],
                [a + ww - 1, b - 1],
              ],
              color,
              0.91,
            );
            dot(a + ww / 2, b - roof * 0.32, 3.7, color);
            dot(a + ww / 2, b - roof * 0.32, 2, paper);
            box(a + ww * 0.57, b + H * 0.38, ww * 0.27, H * 0.62, color);
            box(a + ww * 0.54, b + H * 0.35, ww * 0.34, 3);
            box(a + ww * 0.13, b + 9, ww * 0.27, H * 0.32, "#ffdb80");
            line(
              [
                [a + ww * 0.27, b + 10],
                [a + ww * 0.27, b + 9 + H * 0.32],
              ],
              color,
              1.15,
            );
            line(
              [
                [a + ww * 0.13, b + 9 + H * 0.16],
                [a + ww * 0.4, b + 9 + H * 0.16],
              ],
              color,
              1.1,
            );
          }
          house(1, -10, 55, 56, 24);
          house(-59, 7, 57, 45, 26);
          house(-19, -2, 68, 57, 33);
          for (let i = 0; i < 4; i++)
            line(
              [
                [-69 + i * 4, 55 + i * 3.7],
                [66 - i * 4, 55 + i * 3.7],
              ],
              color,
              1.58,
            );
          for (let i = 0; i < 3; i++) {
            let a = -38 + i * 11,
              b = -48 + sin(i * 4) * 9;
            line(
              [
                [a - 6, b - 4],
                [a, b],
                [a + 6, b - 4],
              ],
              color,
              1.78,
            );
          }
        }
        c.restore();
        c.restore();
        const fs = compact ? 36 : 30;
        text(right ? "Family" : "Sender", x, compact ? 346 : 341, serif(fs), color);
        if (compact) {
          text(right ? "EUR" : "USD", x, 65, mono(30, 600), color, "center", 0.75);
          for (let s of [-1, 1]) star(c, x + 48 * s, 64, 6.5, color);
        } else {
          text(right ? "EUR" : "USD", x, 366, mono(16, 600), color, "center", 1.45);
          for (let s of [-1, 1]) {
            line(
              [
                [x + 29 * s, 365],
                [x + 64 * s, 365],
              ],
              color,
              1,
            );
            star(c, x + 70 * s, 365, 4.8, color);
          }
        }
      }
      scene(157, 204, sea, false);
      scene(843, 204, rust, true);
      for (const [label, x, bottom] of [
        ["Pay-in", 351, 140],
        ["Stellar", 500, 123],
        ["Payout", 649, 140],
      ]) {
        text(label, x, 72, serif(compact ? 33 : 26, "italic"), night);
        line(
          [
            [x, 97],
            [x, bottom],
          ],
          night + "aa",
          1.1,
          [2.4, 4.3],
        );
        star(c, x, 98, 5.4, night);
      }
      for (let s of [-1, 1]) {
        let x = 500 + s * 148;
        line(
          [
            [x, 279],
            [x, 316],
          ],
          night + "88",
          1.15,
          [2.4, 4.3],
        );
        line(
          [
            [x, 316],
            [500 + s * 12, 316],
          ],
          night,
          1.08,
        );
        dot(x, 316, 2.5, night);
      }
      star(c, 500, 316, 7.2, night, true);
      text(
        compact ? "Stablecoins" : "STABLECOINS",
        500,
        342,
        compact ? serif(33, "italic") : mono(17, 600),
        night,
        "center",
        2.15,
      );
      if (!compact) text("ANCHOR  TO  ANCHOR", 500, 365, mono(14, 500), night, "center", 1.75);
    });
    return function draw(t, clock = 0) {
      ctx.save();
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(w / 1000, 0, 0, h / 420, 0, 0);
      const { dot, ramp } = draft(ctx);
      const ink = colors(ramp);
      const phase = clock,
        travel = cl((t - 0.07) / 0.85);
      const x0 = 235,
        front = x0 + 530 * travel;
      const energy = step(t, 0.045, 0.129) * step(t, 0.958, 0.889);
      const y0 = (u) => 204 + sin(4 * pi * u) * 14 * sin(pi * u);

      function strand(x, v) {
        const u = (x - x0) / 530,
          d = Math.abs(x - 500);
        const amp =
          5.4 + (d < 149 ? 68 * cos((pi * d) / 298) ** 1.52 : 49 * sin((pi * 0.5 * (d - 149)) / 116) ** 1.44);
        const a = u * 2.59 * tau + v * 2.83 - phase;
        const b = 0.79 * sin(a) + v * 0.24 + 0.065 * cos(u * 7 - phase * 0.5 + v * 2.6);
        return [x, y0(u) + amp * b];
      }
      ctx.save();
      const crop = new Path2D();
      crop.rect(0, 0, 1000, 420);
      for (const x of [157, 843]) {
        crop.moveTo(x + 94, 204);
        crop.arc(x, 204, 94, 0, tau);
      }
      ctx.clip(crop, "evenodd");
      for (const x of [351, 649]) {
        const y = y0((x - x0) / 530),
          col = x < 500 ? sea : rust;
        const active = 1 - step(Math.abs(x - front), 3, 58);
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.ellipse(x + i * 3, y, 13 + active * 4, 42 + i * 1.2 + active * 9, 0, 0, tau);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.23;
          ctx.stroke();
        }
      }
      // Continuous fine paths with a moving overprint. The pulse follows the same
      // geometry as its carrier, including while scrubbing or passing a gate.
      const paths = [];
      const flare = ramp(
        front - 94,
        0,
        front + 28,
        0,
        "#fc490000",
        "#f452006e",
        "#ff5115c8",
        "#ff3b00",
        "#ff5a0000",
      );
      for (let j = -23; j <= 23; j++) {
        const path = new Path2D();
        let v = j / 23;
        for (let u = 0; u <= 196; u++) {
          const [x, y] = strand(x0 + (530 * u) / 196, v);
          path.lineTo(x, y);
        }
        paths.push(path);
        ctx.lineWidth = j % 5 === 0 ? 1.51 : 1.07;
        ctx.strokeStyle = ink;
        ctx.stroke(path);
      }
      if (energy > 0) {
        ctx.globalAlpha = energy;
        ctx.strokeStyle = flare;
        for (let j = 0; j < 47; j += 2) {
          ctx.lineWidth = 2.25;
          ctx.stroke(paths[j]);
        }
        ctx.globalAlpha = 1;
      }
      for (let x of [351, 649]) {
        const y = y0((x - x0) / 530),
          sig = 1 - step(Math.abs(x - front), 3, 58);
        for (let i = -1; i <= 2; i++) {
          ctx.beginPath();
          ctx.ellipse(x + 3 * i, y, 13 + sig * 4, 42 + i * 1.2 + sig * 9, 0, -pi / 2, pi / 2);
          ctx.strokeStyle = i === 1 ? milk : sig > 0.6 ? verm : x < 500 ? sea : rust;
          ctx.lineWidth = 1.95;
          ctx.stroke();
        }
        for (let s of [-1, 1])
          star(ctx, x, y + (46 + sig * 9) * s, 4.4 + sig * 2.5, sig > 0.4 ? verm : night);
      }
      ctx.restore();
      // Surface reflection in the engraved grooves, from the sender to the family.
      for (let [x, right] of [
        [157, false],
        [843, true],
      ]) {
        const glow = right
          ? step(t, 0.83, 0.94) * step(t, 1, 0.969)
          : step(t, 0, 0.095) * step(t, 0.227, 0.087);
        ctx.save();
        ctx.globalAlpha = glow;
        if (right) {
          for (let [u, v] of [
            [-50, 23],
            [-8, 17],
            [11, 7],
          ]) {
            let light = ctx.createRadialGradient(x + u, 204 + v, 0, x + u, 204 + v, 16);
            light.addColorStop(0, "#ffe75ed7");
            light.addColorStop(1, "#ff802600");
            dot(x + u, 204 + v, 16, light);
          }
        }
        ctx.beginPath();
        ctx.arc(x, 204, 89.7, 0, tau);
        ctx.strokeStyle = ember;
        ctx.lineWidth = 3;
        ctx.stroke();
        for (let j = 0; j < 16; j++) {
          let a = (tau * j) / 16;
          star(ctx, x + 114 * cos(a), 204 + 101 * sin(a), 3 + glow * 2, right ? milk : paper);
        }
        ctx.restore();
      }
      if (energy > 0 && front > 248 && front < 752) {
        ctx.save();
        ctx.globalAlpha = energy * step(front, 248, 262) * step(front, 752, 738);
        const width = min(98, front - 248);
        for (let i = 0; i < 3; i++) {
          const path = new Path2D();
          for (let j = 0; j <= 78; j++) {
            let x = front - width * (1 - j / 78),
              [, y] = strand(x, 0);
            path.lineTo(x, y);
          }
          const trail = i === 0 ? "#ffac48" : i === 1 ? milk : ember;
          ctx.strokeStyle = ramp(front - width, 0, front, 0, trail + "00", trail + "90", trail);
          ctx.lineWidth = i === 0 ? 9 : i === 1 ? 5.5 : 2.5;
          ctx.stroke(path);
        }
        const [x, y] = strand(front, 0);
        dot(x, y, 7.6, milk, verm, 1.55);
        star(ctx, x, y, 6.8, ember);
        ctx.restore();
      }
      ctx.restore();
    };
  }
  window.Exhibits.transfer = function transfer(media) {
    media.replaceChildren(document.getElementById("transfer-template").content.cloneNode(true));
    const host = media.firstElementChild;
    const at = (sel) => host.querySelector(sel);
    const range = at("input"),
      play = at(".ob-play"),
      canvas = at("canvas"),
      caption = at(".ob-caption");
    const tabs = Array.from(host.querySelectorAll(".ob-stages button"));
    const text = [
      [
        "01 · Offchain",
        "Sending dollars",
        "A sender funds the transfer from his bank. My Go client creates the pay-in through BlindPay. The webhook handler verifies the signature and receiver ID.",
      ],
      [
        "02 · Bank to Stellar",
        "Connecting the anchor",
        "I use SEP-1 to find the anchor’s endpoints, SEP-10 to authenticate, SEP-12 to submit identity details and SEP-38 to request a quote.",
      ],
      [
        "03 · Onchain",
        "Exchanging stablecoins",
        "I use a strict-send payment on Stellar to fix the dollar amount. If the exchange would deliver less than 99% of the quoted euros, the payment fails.",
      ],
      [
        "04 · Stellar to bank",
        "Redeeming the balance",
        "I check the anchor’s capabilities and the customer’s verification status. SEP-6 can return withdrawal instructions directly. SEP-24 opens the anchor’s form.",
      ],
      [
        "05 · Offchain",
        "Euros reach the family",
        "The anchor pays the family in euros. I poll the anchor for the payout status while a Stellar listener matches the payment memo to the transfer record.",
      ],
    ];
    const panels = text.map(([tag, title, body], i) => {
      const el = document.createElement("div");
      el.className = "ob-line";
      el.setAttribute("aria-hidden", String(i !== 0));
      el.innerHTML = `<div><small>${tag}</small><h3>${title}</h3></div><p>${body}</p>`;
      caption.append(el);
      return el;
    });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const stops = [0.088, 0.256, 0.495, 0.734, 0.963];
    const indexAt = (p) => Math.min(4, Math.floor(p * 5));
    const clamp = (x) => Math.max(0, Math.min(1, x));
    let p = reduce.matches ? 0.46 : 0.042;
    let running = !reduce.matches,
      current = -1,
      seek = null,
      active = false,
      raf = 0,
      last = 0,
      render = null;
    const canvas2d = canvas.getContext("2d");
    const style = { seconds: 23 };
    function setActive(i) {
      if (i === current) return;
      current = i;
      tabs.forEach((tab, n) => {
        tab.setAttribute("aria-pressed", String(n === i));
        panels[n].setAttribute("aria-hidden", String(n !== i));
      });
      range.setAttribute("aria-valuetext", tabs[i].textContent);
    }
    function paint() {
      setActive(seek?.target ?? indexAt(p));
      range.value = Math.round(p * 1000);
      if (render) render(p, Math.PI * 4 * p + 0.56);
    }
    function size() {
      if (!canvas.clientWidth) return;
      const W = Math.ceil(canvas.clientWidth * Math.min(3, Math.max(2, devicePixelRatio)));
      if (render && W === canvas.width) return;
      canvas.width = W;
      canvas.height = Math.ceil(W * 0.42);
      render = engraving(canvas2d, canvas.clientWidth < 538);
      paint();
    }
    function icon() {
      const label = running ? "Pause" : "Play";
      play.querySelector("span").textContent = label;
      play.setAttribute("aria-label", label + " transfer");
      play
        .querySelector("path")
        .setAttribute("d", running ? "M2 1h4v14H2zM10 1h4v14h-4z" : "M3 1L15 8L3 15Z");
    }
    function request() {
      if (!raf && active && !document.hidden && (running || seek)) raf = requestAnimationFrame(update);
    }
    function update(now) {
      raf = 0;
      if (!active || document.hidden) return;
      if (seek) {
        const x = clamp((now - seek.start) / seek.duration);
        p = seek.from + (seek.to - seek.from) * x * x * (3 - 2 * x);
        if (x === 1) {
          p = seek.to;
          seek = null;
        }
      } else if (running) {
        if (last) p += Math.min(100, now - last) / (style.seconds * 1000);
        if (p >= 1) {
          if (reduce.matches) {
            running = false;
            p = 1;
            icon();
          } else p %= 1;
        }
      }
      last = now;
      paint();
      request();
    }
    function sync() {
      last = 0;
      icon();
      paint();
      request();
    }
    function jump(i) {
      running = false;
      const to = stops[i];
      if (reduce.matches || Math.abs(to - p) < 0.003) {
        seek = null;
        p = to;
      } else
        seek = { target: i, from: p, to, start: performance.now(), duration: 300 + Math.abs(to - p) * 690 };
      sync();
    }
    tabs.forEach((b, i) => (b.onclick = () => jump(i)));
    play.onclick = () => {
      if (p >= 1) p = 0;
      seek = null;
      running = !running;
      sync();
    };
    at(".ob-replay").onclick = () => {
      p = 0;
      running = true;
      seek = null;
      sync();
    };
    range.oninput = () => {
      seek = null;
      running = false;
      p = range.valueAsNumber / 1000;
      sync();
    };

    const resize = new ResizeObserver(size);
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      last = 0;
      request();
    });
    const resume = () => {
      last = 0;
      request();
    };
    function motionPreference() {
      if (reduce.matches) {
        running = false;
        seek = null;
        sync();
      }
    }
    resize.observe(canvas);
    visibility.observe(host);
    document.addEventListener("visibilitychange", resume);
    reduce.addEventListener("change", motionPreference);
    size();
    sync();
    return {
      step(direction) {
        const next = (current + direction + tabs.length) % tabs.length;
        if (tabs.includes(document.activeElement)) tabs[next].focus({ preventScroll: true });
        jump(next);
      },
      destroy() {
        active = false;
        cancelAnimationFrame(raf);
        visibility.disconnect();
        resize.disconnect();
        document.removeEventListener("visibilitychange", resume);
        reduce.removeEventListener("change", motionPreference);
      },
    };
  };

  // The small card shares the engraved plate and uses a shorter loop.
  // Stop drawing while a project is open or the card is off screen.
  function preview(canvas) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      last = 0,
      p = 0.432,
      draw;
    const enabled = () => visible && !document.hidden && !document.body.classList.contains("reading");
    function paint() {
      if (!draw || !enabled()) return;
      draw(p, Math.PI * 4 * p + 0.56);
    }
    function tick(now) {
      frame = 0;
      if (!enabled() || reduce.matches) return;
      if (!last || now - last >= 32) {
        if (last) p = (p + Math.min(100, now - last) / 7800) % 1;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function redraw() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!enabled() || !canvas.clientWidth) return;
      const dpr = Math.min(3, Math.max(2, devicePixelRatio));
      const width = Math.round(canvas.clientWidth * dpr),
        height = Math.round(canvas.clientHeight * dpr);
      if (!draw || width !== canvas.width || height !== canvas.height) {
        canvas.width = width;
        canvas.height = height;
        draw = engraving(canvas.getContext("2d"), true);
      }
      paint();
      if (!reduce.matches) frame = requestAnimationFrame(tick);
    }
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      redraw();
    }).observe(canvas);
    new ResizeObserver(redraw).observe(canvas);
    window.addEventListener("redraw", redraw);
    document.addEventListener("visibilitychange", redraw);
    reduce.addEventListener("change", redraw);
  }
  document.querySelectorAll(".transfer-mini").forEach(preview);
})();
