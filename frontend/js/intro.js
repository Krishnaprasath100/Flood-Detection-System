/**
 * RiverGuard AI — Realistic 60fps Hydrological Surveillance Intro Animation
 * Fractal-ridged snow-capped mountains, layered pine forests, control house,
 * concrete dam with cascading spillway & mist spray, pole-mounted CCTV camera
 * with optical scan beam, solar IoT sensor mast, rippled mirror water reflection,
 * sunlight shafts, swimming fish, floating buoy, metric staff gauge & live lock badge.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('river-canvas');
  const stage = document.getElementById('introStage');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const W = 1920, H = 912, WL = 655; // design size and base waterline

  const scene = document.createElement('canvas'); // everything above the water
  const sctx = scene.getContext('2d');
  const land = document.createElement('canvas');  // static mountains, forests, bank & cabin
  const lctx = land.getContext('2d');

  let S = 1, OX = 0, OY = 0;

  /* ---------- Splash Navigation & Smooth Exit ---------- */
  let navigated = false;
  const params = new URLSearchParams(window.location.search);
  const fromLogin = params.get('from') === 'login';
  const hasToken = !!(
    localStorage.getItem('rg_token') ||
    localStorage.getItem('token') ||
    sessionStorage.getItem('rg_token')
  );
  const destination = (!fromLogin && hasToken) ? 'index.html' : 'login.html';

  function navigateToDestination() {
    if (navigated) return;
    navigated = true;
    document.body.classList.add('intro-exiting');
    setTimeout(function () {
      window.location.replace(destination);
    }, 440);
  }

  // Auto-transition once the progress bar completes (~5.45s)
  const autoTimer = setTimeout(navigateToDestination, 5450);

  if (stage) {
    stage.addEventListener('click', function () {
      clearTimeout(autoTimer);
      navigateToDestination();
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearTimeout(autoTimer);
        navigateToDestination();
      }
    });
  }

  /* ---------- Helpers ---------- */
  let seed = 7;
  const srand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rand = (a, b) => a + Math.random() * (b - a);

  function grad(g, x0, y0, x1, y1, stops) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    return gr;
  }

  function poly(g, pts, fill) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function line(g, x0, y0, x1, y1, color, width) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }

  function soft(g, x, y, r, rgb, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${a})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  function roundedRectPath(g, x, y, w, h, r) {
    g.beginPath();
    if (typeof g.roundRect === 'function') {
      g.roundRect(x, y, w, h, r);
    } else {
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }
  }

  /* ---------- Mountains with natural rocky ridges ---------- */
  function ridge(a, b, depth, rough) {
    if (depth === 0) return [b];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (srand() - 0.5) * rough];
    return [...ridge(a, m, depth - 1, rough * 0.55), ...ridge(m, b, depth - 1, rough * 0.55)];
  }

  function mountain(g, px, py, half, base, light, dark, snow) {
    const L = [px - half, base], P = [px, py], R = [px + half, base];
    const outline = [L, ...ridge(L, P, 6, 55), ...ridge(P, R, 6, 55)];
    g.save();
    poly(g, outline, grad(g, 0, py, 0, base, [light, '#a9c6dd']));
    g.clip();

    // shadow side
    poly(
      g,
      [P, [px + 25, py + 70], [px + 70, py + 140], [px + 40, base], [px + half + 60, base], [px + half, py - 40]],
      dark
    );

    // rock gullies
    for (let i = 0; i < 70; i++) {
      const t = srand(), side = srand() < 0.5 ? -1 : 1;
      const x = px + side * srand() * half * t, y = py + t * (base - py);
      line(
        g,
        x,
        y,
        x + side * (10 + srand() * 25),
        y + 25 + srand() * 45,
        side < 0 ? 'rgba(255,255,255,.13)' : 'rgba(10,35,65,.14)',
        1 + srand() * 3
      );
    }

    if (snow) {
      const sy = py + (base - py) * 0.3;
      const edge = [];
      for (let x = px - half * 0.5, i = 0; x <= px + half * 0.5; x += 9, i++) {
        edge.push([x, sy + Math.sin(i * 0.9 + px) * 11 + (srand() - 0.5) * 22 + Math.abs(x - px) * 0.12]);
      }
      poly(g, [[px - half * 0.5, py - 30], ...edge, [px + half * 0.5, py - 30]], 'rgba(244,250,255,.88)');
      poly(
        g,
        [P, [px + 20, sy - 20], [px + 55, sy + 25], [px + half * 0.5, sy], [px + half * 0.5, py]],
        'rgba(140,175,210,.35)'
      );
    }

    g.fillStyle = grad(g, 0, base - 180, 0, base, ['rgba(220,236,248,0)', 'rgba(220,236,248,.55)']);
    g.fillRect(px - half, base - 180, half * 2, 180);
    g.restore();
  }

  function pine(g, x, y, h, color) {
    g.fillStyle = '#4a3528';
    g.fillRect(x - h * 0.04, y - h * 0.18, h * 0.08, h * 0.2);
    for (let i = 0; i < 4; i++) {
      const top = y - h + i * h * 0.19, w = h * (0.14 + i * 0.06);
      poly(g, [[x, top], [x + w, top + h * 0.32], [x - w, top + h * 0.32]], color);
      poly(g, [[x, top], [x - w, top + h * 0.32], [x - w * 0.15, top + h * 0.28]], 'rgba(190,230,190,.18)');
    }
  }

  function buildLand() {
    seed = 7;
    const g = lctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, land.width, land.height);
    g.setTransform(S, 0, 0, S, OX, OY);

    // Far snow-capped peaks
    mountain(g, 266, 345, 400, 650, '#85abd0', '#5f87b0', true);
    mountain(g, 688, 390, 370, 650, '#8fb4d6', '#6b92ba', true);
    mountain(g, 1188, 327, 440, 650, '#83a9ce', '#5a82ac', true);
    mountain(g, 1688, 372, 400, 650, '#8db1d3', '#668db5', true);

    // Mid-ground ridges
    mountain(g, 497, 455, 410, 655, '#56809f', '#39607f', false);
    mountain(g, 1015, 437, 430, 655, '#55819f', '#35607f', false);
    mountain(g, 1515, 464, 420, 655, '#5b86a4', '#3d6786', false);

    // Rolling green hills
    g.beginPath();
    g.moveTo(-200, 700);
    g.lineTo(-200, 590);
    g.bezierCurveTo(200, 540, 420, 640, 760, 600);
    g.bezierCurveTo(1100, 560, 1300, 635, 1650, 578);
    g.bezierCurveTo(1850, 560, 2000, 600, 2120, 590);
    g.lineTo(2120, 700);
    g.closePath();
    g.fillStyle = grad(g, 0, 560, 0, 670, ['#4a8560', '#1f4d39']);
    g.fill();

    // Dense distant forest
    for (let x = -200; x < 2120; x += 11) {
      const y = 622 + Math.sin(x * 0.008) * 14 + srand() * 24;
      pine(g, x, y, 17 + srand() * 20, ['#2f6247', '#285740', '#386c4e'][Math.abs(x) % 3] || '#2f6247');
    }

    // Nearer foreground pines
    [26, 58, 842, 890, 1070, 1122, 1168, 1475, 1523, 1746, 1803, 1864].forEach(x =>
      pine(g, x, 645, 42 + srand() * 22, '#1d4634')
    );

    // River bank & shoreline pebbles
    g.fillStyle = grad(g, 0, 630, 0, 665, ['#617b8c', '#3b5263']);
    poly(g, [[1330, 660], [1400, 634], [2120, 630], [2120, 664]], g.fillStyle);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = ['#768b99', '#566b7b', '#93a4ae'][i % 3];
      g.beginPath();
      g.ellipse(1240 + srand() * 760, 654 + srand() * 10, 4 + srand() * 11, 3 + srand() * 6, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Hydrological monitoring station house
    g.fillStyle = '#eef4f8';
    g.fillRect(1659, 596, 60, 38);
    poly(g, [[1651, 598], [1689, 579], [1727, 598]], '#203a63');
    g.fillStyle = '#149bd7';
    g.fillRect(1668, 607, 17, 11);
    g.fillStyle = '#456286';
    g.fillRect(1694, 608, 15, 26);
  }

  /* ---------- Moving objects ---------- */
  const cloudSprite = (() => {
    const c = document.createElement('canvas');
    c.width = 300;
    c.height = 150;
    const g = c.getContext('2d');
    for (let i = 0; i < 90; i++) {
      const x = rand(55, 245), edge = 1 - Math.abs(x - 150) / 110;
      soft(g, x, 100 - Math.random() * 45 * edge, 18 + 27 * edge, '255,255,255', 0.55);
    }
    return c;
  })();

  const clouds = [[-20, 100, 0.8], [400, 190, 0.45], [1060, 100, 0.6], [1480, 165, 0.85], [800, 230, 0.35]]
    .map(([x, y, s]) => ({ x, y, s, v: 4 + s * 9 }));

  const birds = [[340, 308], [402, 278], [502, 318], [1244, 276], [1355, 306], [1424, 268]]
    .map(([x, y]) => ({ x, y, p: rand(0, 6), v: rand(12, 22), s: rand(0.7, 1.15) }));

  const fish = Array.from({ length: 11 }, () => ({
    x: rand(0, W),
    y: rand(725, 855),
    v: rand(14, 38) * (Math.random() < 0.5 ? -1 : 1),
    s: rand(0.6, 1.2),
    p: rand(0, 6)
  }));

  const bubbles = Array.from({ length: 45 }, () => ({
    x: rand(0, W),
    y: rand(700, H),
    r: rand(1.2, 4),
    v: rand(6, 18),
    p: rand(0, 6)
  }));

  const glints = Array.from({ length: 140 }, () => ({
    x: rand(0, W),
    y: WL + 5 + Math.pow(Math.random(), 1.6) * 190,
    w: rand(6, 26),
    p: rand(0, 6)
  }));

  const spray = [];

  /* ---------- Dam with falling water ---------- */
  const gates = [95, 196, 297, 398];
  function drawDam(g, t, dt, level) {
    poly(
      g,
      [[76, 516], [516, 516], [548, 676], [60, 676]],
      grad(g, 0, 516, 0, 676, ['#e3ebf3', '#8297ae'])
    );
    g.fillStyle = '#2b4266';
    g.fillRect(69, 511, 454, 8);

    [94, 195, 296, 397, 498].forEach((x, i) => {
      line(g, x, 512, x, 497, '#2b4266', 2.5);
      soft(g, x, 497, 9, '255,221,120', 0.65 + 0.3 * Math.sin(t * 2 + i));
    });

    gates.forEach((x, k) => {
      g.fillStyle = '#4e6684';
      g.fillRect(x - 2, 532, 90, 140);
      g.fillStyle = '#284164';
      g.fillRect(x, 533, 86, 19);

      g.save();
      g.beginPath();
      g.rect(x, 551, 86, 120);
      g.clip();
      g.fillStyle = grad(g, 0, 551, 0, 660, ['#1f8fcf', '#72c7ec', '#e9f8ff']);
      g.fillRect(x, 551, 86, 120);

      // Falling water streaks that accelerate as they drop
      for (let i = 0; i < 34; i++) {
        const phase = (t * (0.7 + (i % 5) * 0.08) + i * 0.377 + k * 0.21) % 1;
        const y = 540 + phase * phase * 130;
        const sx = x + 2 + ((i * 29) % 82) + Math.sin(t * 3 + i) * 1.2;
        line(g, sx, y, sx, y + 8 + phase * 30, `rgba(255,255,255,${0.2 + phase * 0.5})`, 1 + (i % 3) * 0.7);
      }
      g.restore();

      if (spray.length < 220) {
        for (let i = 0; i < 2; i++) {
          spray.push({
            x: x + rand(4, 82),
            y: level - rand(0, 8),
            vx: rand(-20, 20),
            vy: rand(-55, -10),
            r: rand(5, 13),
            life: 1
          });
        }
      }
    });
  }

  function drawSpray(g, dt) {
    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i];
      p.life -= dt * 1.1;
      if (p.life <= 0) {
        spray.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      p.r += 9 * dt;
      soft(g, p.x, p.y, p.r, '255,255,255', p.life * 0.55);
    }
  }

  /* ---------- Camera and solar sensor station ---------- */
  function drawStations(g, t, level) {
    // Camera pole
    g.fillStyle = grad(g, 1366, 0, 1374, 0, ['#8fa6bc', '#3f5976']);
    g.fillRect(1366, 482, 8, 185);
    g.fillStyle = '#41658c';
    g.fillRect(1359, 640, 22, 11);
    line(g, 1369, 487, 1350, 492, '#2b4266', 5);

    // Optical scanning beam
    const hit = level + Math.sin(t * 1.3) * 7;
    const beam = g.createLinearGradient(1330, 496, 1060, hit);
    beam.addColorStop(0, 'rgba(14,165,233,.45)');
    beam.addColorStop(1, 'rgba(125,211,252,.04)');
    poly(g, [[1332, 495], [1010, hit - 22], [1100, hit + 4]], beam);
    line(g, 1332, 496, 1055, hit - 8, 'rgba(2,132,199,.75)', 1.5);

    // Camera housing
    g.save();
    g.translate(1345, 492);
    g.rotate(-0.32);
    g.fillStyle = '#c4d1de';
    g.fillRect(-20, -13, 36, 6);
    g.fillStyle = '#fff';
    g.fillRect(-17, -8, 33, 16);
    g.fillStyle = '#12263f';
    g.fillRect(-23, -6, 7, 12);
    soft(g, 8, 0, 7, '22,163,74', 0.5 + 0.5 * Math.sin(t * 5));
    g.fillStyle = '#16A34A';
    g.beginPath();
    g.arc(8, 0, 2.5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Sensor mast, solar panel, telemetry box & signal waves
    g.fillStyle = '#203a5e';
    g.fillRect(1566, 488, 11, 182);
    line(g, 1560, 528, 1545, 682, '#2b4266', 2);
    poly(g, [[1542, 474], [1598, 466], [1601, 489], [1546, 496]], '#10476b');
    for (let i = 1; i < 4; i++) {
      line(g, 1542 + i * 14, 474 - i * 2, 1546 + i * 14, 496 - i * 1.7, '#38bdf8', 1);
    }
    line(g, 1544, 485, 1599, 478, '#38bdf8', 1);

    g.fillStyle = '#fff';
    g.strokeStyle = '#203a5e';
    g.lineWidth = 2;
    roundedRectPath(g, 1554, 502, 36, 28, 6);
    g.fill();
    g.stroke();

    g.fillStyle = '#0ea5e9';
    g.beginPath();
    g.arc(1565, 516, 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#12263f';
    g.fillRect(1574, 512, 10, 7);

    for (let i = 0; i < 3; i++) {
      const p = (t * 0.6 + i / 3) % 1;
      g.beginPath();
      g.arc(1572, 463, 12 + p * 34, Math.PI * 1.22, Math.PI * 1.78);
      g.strokeStyle = `rgba(2,132,199,${1 - p})`;
      g.lineWidth = 2;
      g.stroke();
    }
  }

  /* ---------- River water & rippled mirror reflection ---------- */
  function wavePath(g, y, amp, len, speed, t) {
    g.beginPath();
    g.moveTo(-200, H + 200);
    for (let x = -200; x <= W + 200; x += 12) {
      g.lineTo(
        x,
        y + Math.sin(x / len + t * speed) * amp + Math.sin(x / (len * 0.43) - t * speed * 1.4) * amp * 0.4
      );
    }
    g.lineTo(W + 200, H + 200);
    g.closePath();
  }

  function drawWater(t, dt, level) {
    const g = ctx;
    wavePath(g, level, 2.5, 60, 1.6, t);
    g.fillStyle = grad(g, 0, level, 0, H, ['#63c4ea', '#2b8cbb', '#20668f', '#12466b']);
    g.fill();

    // Rippled mirror reflection of the above-water scene
    g.save();
    wavePath(g, level + 2, 2.5, 60, 1.6, t);
    g.clip();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const top = level * S + OY, depth = 170 * S, step = Math.max(2, Math.round(2 * S));
    for (let d = 0; d < depth; d += step) {
      const sy = top - d * 1.15 - step;
      if (sy < 0) break;
      const k = d / depth;
      const dx =
        (Math.sin(d / (7 * S) - t * 3) + Math.sin(d / (3.3 * S) + t * 2.1) * 0.5) *
        (1.5 + k * 11) * S;
      g.globalAlpha = 0.42 * (1 - k);
      g.drawImage(scene, 0, sy, canvas.width, step, dx, top + d, canvas.width, step);
    }
    g.restore();

    // Layered swells
    wavePath(g, level + 24, 6, 120, 0.9, t);
    g.fillStyle = 'rgba(56,189,248,.20)';
    g.fill();
    wavePath(g, level + 48, 7, 170, -0.7, t);
    g.fillStyle = 'rgba(14,90,135,.20)';
    g.fill();

    // Sunlight shafts & sun glitter
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = 700 + i * 115 + Math.sin(t * 0.4 + i) * 35;
      poly(
        g,
        [[x, level + 8], [x + 28, level + 8], [x - 55, H], [x - 130, H]],
        grad(g, 0, level, 0, H, ['rgba(130,220,255,.07)', 'rgba(130,220,255,0)'])
      );
    }
    glints.forEach(q => {
      const a = Math.max(0, Math.sin(t * 2.2 + q.p * 3));
      const near = Math.max(0, 1 - Math.abs(q.x - 980) / 520);
      const x = (q.x + t * 7) % W;
      line(g, x, q.y, x + q.w * a, q.y, `rgba(255,245,215,${a * (0.12 + near * 0.55)})`, 1.6);
    });
    g.restore();

    // Swimming fish
    fish.forEach(f => {
      f.x += f.v * dt;
      if (f.x > W + 60) f.x = -60;
      if (f.x < -60) f.x = W + 60;
      const tail = Math.sin(t * 7 + f.p) * 4;
      g.save();
      g.translate(f.x, f.y + Math.sin(t + f.p) * 6);
      g.scale(Math.sign(f.v) * f.s, f.s);
      g.fillStyle = 'rgba(9,50,82,.75)';
      g.beginPath();
      g.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
      g.fill();
      poly(g, [[-11, 0], [-23, -7 + tail], [-23, 7 + tail]], g.fillStyle);
      poly(g, [[-3, -4], [3, -10], [6, -4]], g.fillStyle);
      g.fillStyle = '#bfe6f7';
      g.beginPath();
      g.arc(9, -1, 1.3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });

    // Rising bubbles
    bubbles.forEach(b => {
      b.y -= b.v * dt;
      if (b.y < level + 25) {
        b.y = H + 10;
        b.x = rand(0, W);
      }
      g.beginPath();
      g.arc(b.x + Math.sin(t * 2 + b.p) * 4, b.y, b.r, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(210,242,255,.28)';
      g.lineWidth = 1;
      g.stroke();
    });

    // Surface foam line
    wavePath(g, level, 2.5, 60, 1.6, t);
    g.strokeStyle = 'rgba(235,250,255,.7)';
    g.lineWidth = 1.5;
    g.stroke();
  }

  function drawBuoy(t, level) {
    const x = 880, y = level + Math.sin(t * 1.8) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 1.3) * 0.14);
    line(ctx, 0, -12, -4, -30, '#30485f', 2);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-13, -1, 26, 4);
    ctx.restore();
  }

  function drawGauge(level) {
    const g = ctx;
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.fillRect(1305, 561, 18, 133);
    ['#DC2626', '#F97316', '#FACC15', '#16A34A', '#0EA5E9'].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(1318, 563 + i * 26, 4, 26);
    });
    for (let y = 569, i = 0; y < 690; y += 8, i++) {
      line(g, 1306, y, i % 3 ? 1311 : 1316, y, '#17365c', 1.5);
    }
    g.strokeStyle = '#17365c';
    g.lineWidth = 1.5;
    g.strokeRect(1305, 561, 18, 133);
    g.fillStyle = 'rgba(56,170,225,.45)';
    g.fillRect(1305, level, 18, 694 - level);

    g.setLineDash([8, 7]);
    line(g, 0, level - 1, W, level - 1, 'rgba(22,163,74,.65)', 1.5);
    g.setLineDash([]);
  }

  function drawBadge(t, metres) {
    const g = ctx;
    const status = metres < 1.9 ? 'SAFE' : 'WATCH';
    g.fillStyle = 'rgba(13,30,50,.92)';
    roundedRectPath(g, 881, 616, 232, 28, 8);
    g.fill();
    g.fillStyle = status === 'SAFE' ? '#16A34A' : '#FACC15';
    g.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4);
    g.beginPath();
    g.arc(895, 630, 4, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = '#ffffff';
    g.font = '600 12px "IBM Plex Mono", "Courier New", monospace';
    g.textBaseline = 'middle';
    g.fillText(`CAMERA LOCK  ${metres.toFixed(2)}m  ${status}`, 906, 631);
  }

  /* ---------- Main 60fps render loop ---------- */
  let last = 0;
  function frame(ms) {
    const t = ms / 1000;
    const dt = last ? Math.min(0.05, t - last) : 0.016;
    last = t;

    const metres = 1.72 + Math.sin(t * 0.35) * 0.07 + Math.sin(t * 1.1) * 0.01;
    const level = WL - (metres - 1.72) * 70;

    const g = sctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = grad(g, 0, 0, 0, WL * S + OY, ['#cbe5fb', '#e6f3fd', '#fbf8ef']);
    g.fillRect(0, 0, scene.width, scene.height);
    g.setTransform(S, 0, 0, S, OX, OY);

    soft(g, 990, 500, 430, '255,226,160', 0.55 + Math.sin(t * 0.5) * 0.05);
    soft(g, 990, 500, 90, '255,250,225', 0.9);

    clouds.forEach(c => {
      c.x += c.v * dt;
      if (c.x > W + 150) c.x = -320 * c.s - 150;
      g.drawImage(cloudSprite, c.x, c.y - 75 * c.s, 300 * c.s, 150 * c.s);
    });

    birds.forEach(b => {
      b.x += b.v * dt;
      if (b.x > W + 40) b.x = -40;
      const y = b.y + Math.sin(t * 0.8 + b.p) * 7;
      const f = Math.sin(t * 5 + b.p) * 6;
      g.beginPath();
      g.moveTo(b.x - 13 * b.s, y - f * b.s);
      g.quadraticCurveTo(b.x - 6 * b.s, y - 5 * b.s, b.x, y);
      g.quadraticCurveTo(b.x + 6 * b.s, y - 5 * b.s, b.x + 13 * b.s, y - f * b.s);
      g.strokeStyle = '#385170';
      g.lineWidth = 1.8;
      g.stroke();
    });

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(land, 0, 0);
    g.setTransform(S, 0, 0, S, OX, OY);
    drawDam(g, t, dt, level);
    drawStations(g, t, level);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene, 0, 0);
    ctx.setTransform(S, 0, 0, S, OX, OY);
    drawWater(t, dt, level);
    ctx.setTransform(S, 0, 0, S, OX, OY);
    drawSpray(ctx, dt);
    drawBuoy(t, level);
    drawGauge(level);
    drawBadge(t, metres);

    requestAnimationFrame(frame);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = scene.width = land.width = Math.round(window.innerWidth * dpr);
    canvas.height = scene.height = land.height = Math.round(window.innerHeight * dpr);
    S = Math.max(canvas.width / W, canvas.height / H); // fill the whole screen
    OX = (canvas.width - W * S) / 2;
    OY = canvas.height - H * S;
    buildLand();
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
