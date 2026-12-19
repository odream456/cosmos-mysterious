// Why is the cosmos mysterious? — an explorable
// All simulations use toy units and are simplified for play.

const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- Deep-space background: nebula, parallax stars, shooting stars ---------- */
(() => {
  const c = $("bg"), ctx = c.getContext("2d");
  let layers = [], nebulae = [], shooters = [], W = 0, H = 0;
  const DPR = Math.min(2, devicePixelRatio || 1);
  function resize() {
    W = innerWidth; H = innerHeight;
    c.width = W * DPR; c.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layers = [0.05, 0.15, 0.3].map((depth, i) => Array.from({ length: [260, 120, 50][i] }, () => ({
      x: Math.random() * W, y: Math.random() * H * 3, r: [0.5, 0.9, 1.5][i] * (0.6 + Math.random() * 0.6),
      p: Math.random() * 6.28, depth, tint: Math.random() < 0.15 ? (Math.random() < 0.5 ? "#bcd7ff" : "#ffd9b0") : "#fff",
    })));
    nebulae = [
      { x: 0.2, y: 0.25, r: 0.55, c: "139,108,255", s: 0.00007 },
      { x: 0.85, y: 0.6, r: 0.5, c: "62,230,212", s: 0.00005 },
      { x: 0.5, y: 1.1, r: 0.6, c: "255,107,154", s: 0.00006 },
    ];
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const sy = scrollY;
    ctx.globalCompositeOperation = "lighter";
    for (const n of nebulae) {
      const x = (n.x + Math.sin(t * n.s) * 0.06) * W, y = (n.y + Math.cos(t * n.s * 1.3) * 0.05) * H - sy * 0.03;
      const R = n.r * Math.max(W, H);
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, `rgba(${n.c},0.10)`); g.addColorStop(0.5, `rgba(${n.c},0.035)`); g.addColorStop(1, `rgba(${n.c},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = "source-over";
    for (const layer of layers) for (const s of layer) {
      const y = ((s.y - sy * s.depth) % (H * 3) + H * 3) % (H * 3);
      if (y > H) continue;
      ctx.globalAlpha = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t / 700 + s.p));
      ctx.fillStyle = s.tint;
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (Math.random() < 0.004) shooters.push({ x: Math.random() * W, y: Math.random() * H * 0.5, vx: 9 + Math.random() * 6, vy: 3 + Math.random() * 3, life: 1 });
    shooters = shooters.filter((m) => m.life > 0);
    for (const m of shooters) {
      const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 10, m.y - m.vy * 10);
      g.addColorStop(0, `rgba(255,255,255,${m.life})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 10, m.y - m.vy * 10); ctx.stroke();
      m.x += m.vx; m.y += m.vy; m.life -= 0.02;
    }
    requestAnimationFrame(draw);
  }
  addEventListener("resize", resize); resize(); requestAnimationFrame(draw);
})();

/* ---------- Hero flashlight: you can only see a little of the dark ---------- */
(() => {
  const hero = $("hero");
  let moved = false;
  function set(x, y) { hero.style.setProperty("--mx", x + "px"); hero.style.setProperty("--my", y + "px"); }
  hero.addEventListener("pointermove", (e) => {
    moved = true; const r = hero.getBoundingClientRect(); set(e.clientX - r.left, e.clientY - r.top);
  });
  (function wander(t) {
    if (!moved) {
      const r = hero.getBoundingClientRect();
      set(r.width * (0.5 + 0.38 * Math.sin(t / 2300)), r.height * (0.5 + 0.32 * Math.sin(t / 1700 + 1)));
    }
    requestAnimationFrame(wander);
  })(0);
})();

/* ---------- Sections fade out of the dark; headings decode ---------- */
(() => {
  const glyphs = "▓▒░█<>/\\?#*+=01ΛΣΩ∆";
  function scramble(el) {
    const final = el.textContent; let frame = 0;
    const total = 28;
    (function tick() {
      const done = Math.floor((frame / total) * final.length);
      el.textContent = final.split("").map((ch, i) => (i < done || ch === " " ? ch : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
      if (++frame <= total) setTimeout(tick, 35); else el.textContent = final;
    })();
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    const h = e.target.querySelector(".scramble");
    if (h && !h.dataset.done) { h.dataset.done = 1; scramble(h); }
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((s) => io.observe(s));
})();

/* ---------- Only run animation when section is visible ---------- */
function whenVisible(el, cb) {
  new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { threshold: 0.05 }).observe(el);
}

/* ---------- 1. Inventory ---------- */
(() => {
  const g = $("guess");
  g.oninput = () => ($("guessVal").textContent = g.value + "%");
  $("reveal").onclick = () => {
    $("answer").classList.remove("hidden");
    const v = +g.value;
    $("guessFeedback").innerHTML =
      v <= 8 ? `You guessed <b>${v}%</b>. Very close, nice!`
      : `You guessed <b>${v}%</b>. The real answer is only <b>about 5%</b>. Most people guess far too high.`;
    animatePie();
  };
  function animatePie() {
    const ctx = $("pie").getContext("2d");
    const parts = [[0.05, "#ffd166"], [0.27, "#7b61ff"], [0.68, "#2ec4b6"]];
    let t = 0;
    (function frame() {
      t = Math.min(1, t + 0.025);
      ctx.clearRect(0, 0, 260, 260);
      let a = -Math.PI / 2;
      for (const [f, col] of parts) {
        const da = f * Math.PI * 2 * t;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(130, 130); ctx.arc(130, 130, 120, a, a + da); ctx.fill();
        a += da;
      }
      ctx.fillStyle = "#10142a";
      ctx.beginPath(); ctx.arc(130, 130, 60, 0, 6.28); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 28px system-ui"; ctx.textAlign = "center";
      ctx.fillText("5%", 130, 128);
      ctx.fillStyle = "#9aa0c3"; ctx.font = "13px system-ui";
      ctx.fillText("we can see", 130, 148);
      if (t < 1) requestAnimationFrame(frame);
    })();
  }
})();

/* ---------- 2. Galaxy rotation ---------- */
(() => {
  const cv = $("galaxyCanvas"), ctx = cv.getContext("2d");
  const curve = $("curve"), cctx = curve.getContext("2d");
  const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
  const RMAX = 250;        // galaxy radius in px
  const V0 = 80;           // flat measured speed, px/s
  const RD = 35;           // visible disk scale length
  const A = (55 * 55 * 60) / (1 - Math.exp(-60 / 35) * (1 + 60 / 35)); // visible mass constant

  const visMass = (r) => { const x = r / RD; return A * (1 - Math.exp(-x) * (1 + x)); };
  const vObs = (r) => V0 * (1 - Math.exp(-r / 22));
  const haloMass = (r) => Math.max(0, vObs(r) ** 2 * r - visMass(r));
  let dm = 0;
  const mass = (r) => visMass(r) + dm * haloMass(r);

  let stars = [], running = false, visible = false, simTime = 0;

  function reset() {
    stars = [];
    for (let i = 0; i < 700; i++) {
      // more stars near the centre, in two loose spiral arms
      const r = 8 + RMAX * Math.pow(Math.random(), 1.3);
      const arm = Math.random() < 0.5 ? 0 : Math.PI;
      const th = arm + r * 0.025 + rand(-0.45, 0.45);
      const v = vObs(r);
      stars.push({
        x: r * Math.cos(th), y: r * Math.sin(th),
        vx: -v * Math.sin(th), vy: v * Math.cos(th),
        r0: r, hue: r < 60 ? 45 : rand(190, 240), s: Math.random() < 0.1 ? 2 : 1.2,
      });
    }
    running = false; simTime = 0;
    $("spin").textContent = "Spin";
    $("galaxyStatus").textContent = "Press Spin.";
    draw();
  }

  function step(dt) {
    for (const s of stars) {
      const r = Math.hypot(s.x, s.y) || 1;
      const a = -mass(Math.min(r, 2000)) / (r * r * r);
      s.vx += a * s.x * dt; s.vy += a * s.y * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    simTime += dt;
  }

  function draw() {
    ctx.fillStyle = "rgba(4,5,12,0.35)";
    ctx.fillRect(0, 0, W, H);
    // dark matter halo glow (shown faintly, it's invisible in reality!)
    if (dm > 0) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, RMAX * 1.1);
      g.addColorStop(0, `rgba(123,97,255,${0.08 * dm})`);
      g.addColorStop(1, "rgba(123,97,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 45);
    core.addColorStop(0, "rgba(255,230,170,0.9)"); core.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, 45, 0, 6.28); ctx.fill();
    for (const s of stars) {
      ctx.fillStyle = `hsl(${s.hue},90%,80%)`;
      ctx.fillRect(cx + s.x, cy + s.y, s.s, s.s);
    }
    drawCurve();
  }

  function drawCurve() {
    const w = curve.width, h = curve.height, pad = 28;
    const X = (r) => pad + (r / RMAX) * (w - pad - 8);
    const Y = (v) => h - pad - (v / 100) * (h - pad - 10);
    cctx.clearRect(0, 0, w, h);
    cctx.strokeStyle = "#262c52"; cctx.beginPath();
    cctx.moveTo(pad, 6); cctx.lineTo(pad, h - pad); cctx.lineTo(w - 4, h - pad); cctx.stroke();
    cctx.fillStyle = "#9aa0c3"; cctx.font = "11px system-ui";
    cctx.fillText("distance from centre →", pad + 60, h - 8);
    cctx.save(); cctx.translate(11, h / 2 + 30); cctx.rotate(-Math.PI / 2); cctx.fillText("orbit speed →", 0, 0); cctx.restore();
    // measured points
    cctx.fillStyle = "#ffd166";
    for (let r = 15; r <= RMAX; r += 15) {
      cctx.beginPath(); cctx.arc(X(r), Y(vObs(r) + Math.sin(r) * 2), 3, 0, 6.28); cctx.fill();
    }
    // speed the current mass can hold
    cctx.strokeStyle = "#ff6b9a"; cctx.lineWidth = 2.5; cctx.beginPath();
    for (let r = 2; r <= RMAX; r += 2) {
      const v = Math.sqrt(mass(r) / r);
      r === 2 ? cctx.moveTo(X(r), Y(v)) : cctx.lineTo(X(r), Y(v));
    }
    cctx.stroke(); cctx.lineWidth = 1;
  }

  function updateStatus() {
    const escaped = stars.filter((s) => Math.hypot(s.x, s.y) > RMAX * 1.3).length;
    const pct = Math.round((escaped / stars.length) * 100);
    const ratio = (1 + (dm * haloMass(RMAX)) / visMass(RMAX)).toFixed(1);
    let msg;
    if (simTime < 3.5 && pct <= 10) msg = "Spinning… watch the outer stars.";
    else if (pct > 10) msg = `${pct}% of the stars have flown away!` + (dm < 0.2 ? " The matter we can see can't hold them. Add some invisible mass." : " Still not enough mass. Add more.");
    else if (dm > 1.25) msg = "Too much mass: the stars are pulled inward and fall toward the centre. Try a bit less.";
    else if (dm >= 0.85 && pct <= 3) msg = `Stable! It took about ${ratio}× the mass we can see. Most of this galaxy is invisible.`;
    else msg = `${pct}% escaped so far. Almost, but the edge is still coming apart.`;
    $("galaxyStatus").textContent = msg;
  }

  let last = 0;
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (running && visible) {
      for (let i = 0; i < 4; i++) step(dt);
      updateStatus();
    }
    if (visible) draw();
    requestAnimationFrame(loop);
  }

  $("dm").oninput = (e) => {
    dm = e.target.value / 100;
    $("dmVal").textContent = e.target.value + "%";
    const wasRunning = running; reset(); running = wasRunning;
    $("spin").textContent = running ? "Pause" : "Spin";
  };
  $("spin").onclick = () => {
    running = !running;
    $("spin").textContent = running ? "Pause" : "Spin";
  };
  $("resetGalaxy").onclick = reset;
  whenVisible(cv, (v) => (visible = v));
  reset();
  requestAnimationFrame(loop);
})();

/* ---------- 3. Expansion ---------- */
(() => {
  const cv = $("expCanvas"), ctx = cv.getContext("2d");
  const sc = $("scale"), sctx = sc.getContext("2d");
  const W = cv.width, H = cv.height;
  const T0 = 0.35, T1 = 1.6;
  let t = T0, playing = false, home = null, visible = false;

  const aMatter = (t) => Math.pow(t, 2 / 3);
  const aDE = (t) => Math.pow(Math.sinh(1.4 * t) / Math.sinh(1.4), 2 / 3);
  const a = (t) => ($("de").checked ? aDE(t) : aMatter(t));

  // galaxies at fixed "comoving" positions, roughly on a jittered grid
  const gals = [];
  for (let i = -8; i <= 8; i++)
    for (let j = -6; j <= 6; j++)
      gals.push({ x: i * 62 + rand(-18, 18), y: j * 62 + rand(-18, 18), hue: rand(180, 320), rot: rand(0, 3) });
  home = gals[Math.floor(gals.length / 2)];

  function pos(g) {
    const s = a(t) / a(T0) * 0.55;
    return { x: W / 2 + (g.x - home.x) * s, y: H / 2 + (g.y - home.y) * s };
  }

  function drawGalaxy(x, y, g, size) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(g.rot);
    ctx.fillStyle = `hsla(${g.hue},80%,75%,0.9)`;
    ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.45, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, size * 0.3, 0, 6.28); ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = "#04050c"; ctx.fillRect(0, 0, W, H);
    // stretching grid = space itself
    const s = a(t) / a(T0) * 0.55;
    ctx.strokeStyle = "rgba(46,196,182,0.12)";
    for (let k = -12; k <= 12; k++) {
      const gx = W / 2 + (k * 62 - 31 - home.x) * s, gy = H / 2 + (k * 62 - 31 - home.y) * s;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    // recession velocity arrows: v = H * d, with H = a'/a
    const dt = 0.001, Hub = (a(t + dt) - a(t)) / dt / a(t);
    for (const g of gals) {
      const p = pos(g);
      if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) continue;
      if (g !== home) {
        const dx = p.x - W / 2, dy = p.y - H / 2;
        const k = Hub * 0.35;
        ctx.strokeStyle = ctx.fillStyle = "rgba(255,107,154,0.85)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + dx * k, p.y + dy * k); ctx.stroke();
        const ang = Math.atan2(dy, dx), ex = p.x + dx * k, ey = p.y + dy * k;
        if (Math.hypot(dx, dy) * k > 6) {
          ctx.beginPath(); ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 6 * Math.cos(ang - 0.4), ey - 6 * Math.sin(ang - 0.4));
          ctx.lineTo(ex - 6 * Math.cos(ang + 0.4), ey - 6 * Math.sin(ang + 0.4));
          ctx.fill();
        }
      }
      drawGalaxy(p.x, p.y, g, g === home ? 9 : 6);
    }
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 16, 0, 6.28); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.font = "13px system-ui"; ctx.textAlign = "center";
    ctx.fillText("you are here", W / 2, H / 2 - 22);
    ctx.lineWidth = 1;
    drawScale();
  }

  function drawScale() {
    const w = sc.width, h = sc.height, pad = 24;
    const X = (tt) => pad + ((tt - T0) / (T1 - T0)) * (w - pad - 8);
    const Y = (v) => h - pad - (v / 4) * (h - pad - 8);
    sctx.clearRect(0, 0, w, h);
    sctx.strokeStyle = "#262c52"; sctx.beginPath();
    sctx.moveTo(pad, 4); sctx.lineTo(pad, h - pad); sctx.lineTo(w - 4, h - pad); sctx.stroke();
    sctx.fillStyle = "#9aa0c3"; sctx.font = "11px system-ui"; sctx.fillText("time →", w / 2, h - 6);
    for (const [fn, col] of [[aMatter, "#888"], [aDE, "#2ec4b6"]]) {
      sctx.strokeStyle = col; sctx.lineWidth = 2; sctx.beginPath();
      for (let tt = T0; tt <= T1; tt += 0.01) {
        const v = fn(tt) / fn(T0) * 0.8;
        tt === T0 ? sctx.moveTo(X(tt), Y(v)) : sctx.lineTo(X(tt), Y(v));
      }
      sctx.stroke();
    }
    sctx.fillStyle = "#ffd166";
    sctx.beginPath(); sctx.arc(X(t), Y(a(t) / a(T0) * 0.8), 5, 0, 6.28); sctx.fill();
    sctx.lineWidth = 1;
  }

  function status() {
    let m = playing || t > T0 ? "Every galaxy moves away from you, and farther ones move faster. " : "";
    if (t > 1.0 && $("de").checked) m += "The arrows are getting longer: expansion is speeding up.";
    else if (t > 1.0) m += "Without dark energy, gravity slows the expansion down.";
    if (t > T0 + 0.1) m += " Now click a different galaxy.";
    $("expStatus").textContent = m;
  }

  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    if (playing && visible) {
      t += dt * 0.12;
      if (t >= T1) { t = T1; playing = false; $("play").textContent = "Play"; }
    }
    if (visible) { draw(); status(); }
    requestAnimationFrame(loop);
  }

  cv.addEventListener("click", (e) => {
    const r = cv.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width), my = (e.clientY - r.top) * (H / r.height);
    let best = null, bd = 30;
    for (const g of gals) { const p = pos(g), d = Math.hypot(p.x - mx, p.y - my); if (d < bd) { bd = d; best = g; } }
    if (best) home = best;
  });
  $("play").onclick = () => {
    if (t >= T1) t = T0;
    playing = !playing;
    $("play").textContent = playing ? "Pause" : "Play";
  };
  $("resetExp").onclick = () => { t = T0; playing = false; $("play").textContent = "Play"; };
  whenVisible(cv, (v) => (visible = v));
  requestAnimationFrame(loop);
})();

/* ---------- 4. Horizon & dark night sky ---------- */
(() => {
  const cv = $("hzCanvas"), ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
  const PX_PER_GYR = 13; // 13.8 Gyr ≈ 180 px
  const gals = Array.from({ length: 420 }, () => {
    const r = 20 + Math.sqrt(Math.random()) * 640, th = rand(0, 6.28);
    return { x: cx + r * Math.cos(th), y: cy + r * Math.sin(th), d: r, hue: rand(180, 330), s: rand(2, 4) };
  });
  const skyStars = Array.from({ length: 160 }, (_, i) => ({ x: rand(0, 100), y: rand(0, 100), d: rand(0, 1) }));
  const sky = $("sky");
  skyStars.forEach((s) => {
    const el = document.createElement("span");
    el.style.left = s.x + "%"; el.style.top = s.y + "%";
    s.el = el; sky.appendChild(el);
  });

  let age = 13.8, forever = false;

  function fmt(g) {
    return g >= 99.5 ? `${Math.round(g)} billion years` : `${g.toFixed(1)} billion years`;
  }

  function draw() {
    ctx.fillStyle = "#04050c"; ctx.fillRect(0, 0, W, H);
    const R = forever ? 9999 : age * PX_PER_GYR;
    const xray = $("xray").checked;
    let seen = 0;
    for (const g of gals) {
      const inside = g.d < R;
      if (inside) seen++;
      if (!inside && !xray) continue;
      ctx.globalAlpha = inside ? 1 : 0.25;
      ctx.fillStyle = inside ? `hsl(${g.hue},80%,75%)` : "#666";
      ctx.beginPath(); ctx.arc(g.x, g.y, g.s, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!forever) {
      const grd = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R);
      grd.addColorStop(0, "rgba(46,196,182,0)"); grd.addColorStop(1, "rgba(46,196,182,0.18)");
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill();
      ctx.strokeStyle = "#2ec4b6"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#2ec4b6"; ctx.font = "13px system-ui"; ctx.textAlign = "center";
      if (R < Math.max(W, H)) ctx.fillText("how far light has travelled", cx, cy - R - 8);
    }
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 6.28); ctx.fill();
    ctx.font = "12px system-ui"; ctx.textAlign = "center"; ctx.fillText("you", cx, cy + 18);
    ctx.lineWidth = 1;

    // night sky: more stars appear as the horizon grows; infinite → fully bright
    const frac = forever ? 1 : Math.min(1, age / 100);
    skyStars.forEach((s) => (s.el.style.display = s.d < Math.min(1, age / 30) ? "block" : "none"));
    const glow = forever ? 1 : Math.pow(frac, 3) * 0.12;
    const L = Math.round(glow * 255);
    sky.style.background = `rgb(${L},${Math.round(L * 0.95)},${Math.round(L * 0.8)})`;

    let m;
    if (forever) m = "An infinitely old universe: every direction ends on a star, so the whole sky blazes like the Sun. That's not the sky we see!";
    else if (age < 13.6) m = `You can see ${seen} galaxies. The rest are out there, but their light hasn't reached you yet.`;
    else if (age < 14.2) m = `This is roughly today. You see ${seen} of ${gals.length} galaxies. The night sky is mostly dark.`;
    else m = `In the future the ring grows. But dark energy speeds up the expansion, so the most distant galaxies are pulled away faster than their light can reach us.`;
    $("hzStatus").textContent = m;
    $("ageVal").textContent = forever ? "infinite" : fmt(age);
  }

  $("age").oninput = (e) => { forever = false; age = e.target.value / 10; draw(); };
  $("xray").onchange = draw;
  $("forever").onclick = () => { forever = !forever; $("forever").textContent = forever ? "Back to our universe" : "Try a universe that's infinitely old"; draw(); };
  draw();
})();

/* ---------- 5. Flip cards ---------- */
document.querySelectorAll(".flip").forEach((f) => (f.onclick = () => f.classList.toggle("open")));
