(function initSilkRibbonCursor() {
  const container = document.getElementById("brush-canvas-container");
  if (!container || typeof p5 === "undefined") return;

  const root = document.documentElement;

  const THEME_COLORS = {
    dark: {
      head: [34, 211, 238],   // Luminous cyan
      tail: [139, 92, 246],   // Electric violet
      coreAlpha: 135
    },
    light: {
      head: [224, 72, 38],    // Architectural terracotta
      tail: [20, 22, 28],     // Deep charcoal ink
      coreAlpha: 105
    }
  };

  function getActiveTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  let currentTheme = getActiveTheme();
  let points = [];
  let smoothX = 0;
  let smoothY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasInitialized = false;
  let lastMoveAt = 0;
  let clearRequested = false;

  const MAX_POINTS = 26;
  const POINT_LIFETIME_MS = 380;

  window.PORTFOLIO_BRUSH = {
    setTheme(theme) {
      currentTheme = theme === "light" ? "light" : "dark";
      points = [];
      clearRequested = true;
      if (typeof window.redraw === "function") {
        window.redraw();
      }
    }
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasInitialized) {
        smoothX = targetX;
        smoothY = targetY;
        hasInitialized = true;
      }
      lastMoveAt = performance.now();

      // Illuminate hairline grid spotlight under cursor
      root.style.setProperty("--mx", `${e.clientX}px`);
      root.style.setProperty("--my", `${e.clientY}px`);

      if (typeof window.loop === "function") {
        window.loop();
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    root.style.setProperty("--mx", "-999px");
    root.style.setProperty("--my", "-999px");
  });

  window.setup = function setup() {
    const cnv = createCanvas(windowWidth, windowHeight, WEBGL);
    cnv.parent("brush-canvas-container");
    pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
    clear();
    noLoop();
  };

  window.windowResized = function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    clear();
  };

  window.draw = function draw() {
    clear();

    if (clearRequested) {
      clearRequested = false;
      noLoop();
      return;
    }

    const now = performance.now();

    // Smoothly chase pointer while moving recently
    if (now - lastMoveAt < 180) {
      smoothX += (targetX - smoothX) * 0.42;
      smoothY += (targetY - smoothY) * 0.42;

      const last = points[points.length - 1];
      if (!last || Math.hypot(smoothX - last.x, smoothY - last.y) >= 2) {
        points.push({ x: smoothX, y: smoothY, born: now });
        if (points.length > MAX_POINTS) {
          points.shift();
        }
      }
    }

    points = points.filter((p) => now - p.born < POINT_LIFETIME_MS);

    if (points.length < 2) {
      if (now - lastMoveAt > 200) {
        noLoop();
      }
      return;
    }

    const palette = THEME_COLORS[currentTheme] || THEME_COLORS.dark;

    push();
    translate(-width / 2, -height / 2);
    noFill();

    const hasDepthMask =
      typeof drawingContext !== "undefined" && typeof drawingContext.depthMask === "function";
    if (hasDepthMask) drawingContext.depthMask(false);

    // Build smooth midpoint curve ribbon with progressive taper & theme color shift
    const n = points.length;
    for (let i = 1; i < n - 1; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];

      const mx1 = (p0.x + p1.x) * 0.5;
      const my1 = (p0.y + p1.y) * 0.5;
      const mx2 = (p1.x + p2.x) * 0.5;
      const my2 = (p1.y + p2.y) * 0.5;

      const t = i / (n - 1);
      const age = 1 - (now - p1.born) / POINT_LIFETIME_MS;
      const alpha = Math.max(0, palette.coreAlpha * t * t * age);
      const weight = Math.max(0.5, 4.2 * t);

      const r = palette.tail[0] + (palette.head[0] - palette.tail[0]) * t;
      const g = palette.tail[1] + (palette.head[1] - palette.tail[1]) * t;
      const b = palette.tail[2] + (palette.head[2] - palette.tail[2]) * t;

      stroke(r, g, b, alpha);
      strokeWeight(weight);
      bezier(mx1, my1, p1.x, p1.y, p1.x, p1.y, mx2, my2);
    }

    if (hasDepthMask) drawingContext.depthMask(true);
    pop();
  };
})();
