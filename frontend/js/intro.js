/**
 * RiverGuard AI — Cinematically Color-Graded 60fps Hydrological Observatory Canvas (intro.js)
 * Renders a richly detailed, realistic river-basin & flood-monitoring landscape:
 *  - Atmospheric sunlit sky gradient, subtle sun rays, shaded clouds & gliding birds
 *  - 3-plane realistic craggy mountains with sunlit/shaded facets & atmospheric mist
 *  - Lush forested foothills, swaying pine & leafy trees, riverbank boulders & reeds
 *  - Shaded concrete dam with arched spillway gates, cascading water & rising mist
 *  - Hydrological Station Control Cabin, Pole-Mounted Optical CCTV Camera, Solar Sensor Tower & Staff Gauge
 *  - Floating Hydrological Telemetry Buoy bobbing on the river
 *  - Rich color-graded translucent river water with reflections, swimming fish, bubbles & AI waterline lock
 */

(function () {
  const canvas = document.getElementById('river-canvas');
  const stage = document.getElementById('introStage');
  let redirected = false;

  function goToLogin() {
    if (redirected) return;
    redirected = true;
    document.body.classList.add('intro-exiting');
    setTimeout(() => {
      window.location.replace('login.html');
    }, 460);
  }

  if (stage) {
    stage.addEventListener('click', goToLogin);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToLogin();
      }
    });
  }

  // Auto-transition synchronized with the 5.35s progress bar
  setTimeout(goToLogin, 5450);

  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  let W = 0;
  let H = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // Drifting clouds
  const clouds = [
    { x: 0.08, y: 0.19, s: 1.10, v: 0.000013 },
    { x: 0.34, y: 0.25, s: 0.72, v: 0.000009 },
    { x: 0.68, y: 0.17, s: 0.92, v: 0.000011 },
    { x: 0.89, y: 0.26, s: 1.18, v: 0.000014 }
  ];

  // Flock of gliding valley birds
  const birds = [
    { x: 0.14, y: 0.34, s: 1.05, phase: 0.0, vx: 0.000056 },
    { x: 0.18, y: 0.31, s: 0.80, phase: 1.2, vx: 0.000052 },
    { x: 0.22, y: 0.35, s: 0.72, phase: 2.4, vx: 0.000058 },
    { x: 0.63, y: 0.30, s: 0.92, phase: 3.3, vx: 0.000046 },
    { x: 0.68, y: 0.33, s: 0.70, phase: 4.5, vx: 0.000050 },
    { x: 0.72, y: 0.29, s: 0.62, phase: 5.2, vx: 0.000048 }
  ];

  // Underwater swimming fish
  const fishes = [
    { x: 0.15, depth: 0.30, len: 24, dir: 1, speed: 0.000062, phase: 0.0, hue: '#083a5e', belly: '#7dd3fc' },
    { x: 0.21, depth: 0.40, len: 17, dir: 1, speed: 0.000068, phase: 1.6, hue: '#0b4a6f', belly: '#bae6fd' },
    { x: 0.56, depth: 0.54, len: 27, dir: -1, speed: 0.000052, phase: 0.8, hue: '#062f4f', belly: '#7dd3fc' },
    { x: 0.63, depth: 0.62, len: 19, dir: -1, speed: 0.000058, phase: 2.5, hue: '#0a4166', belly: '#bae6fd' },
    { x: 0.38, depth: 0.70, len: 22, dir: 1, speed: 0.000048, phase: 3.9, hue: '#073558', belly: '#7dd3fc' },
    { x: 0.84, depth: 0.44, len: 16, dir: -1, speed: 0.000065, phase: 3.0, hue: '#0b4a6f', belly: '#bae6fd' }
  ];

  // Rising underwater bubbles
  const bubbles = Array.from({ length: 18 }, (_, i) => ({
    x: 0.08 + ((i * 0.053) % 0.84),
    offset: (i * 0.19) % 1,
    r: 1.3 + (i % 3) * 0.9,
    speed: 0.00018 + (i % 4) * 0.00005
  }));

  // Spillway mist particles
  const mistParticles = Array.from({ length: 26 }, (_, i) => ({
    gateIdx: i % 4,
    phase: (i * 0.19) % 1,
    spread: ((i % 7) - 3) * 5.5,
    r: 5 + (i % 5) * 3.2
  }));

  // Sunlight surface glints
  const sparkles = Array.from({ length: 26 }, (_, i) => ({
    rx: (i * 0.041 + 0.02) % 1,
    ry: 0.04 + ((i * 0.13) % 0.52),
    phase: i * 0.85
  }));

  // Deterministic pine & leafy tree placements across left bank, mid hills, and right station bank
  const pineTrees = [
    // Left bank beside dam
    { rx: 0.015, ryOff: -10, s: 1.05, shade: 0 },
    { rx: 0.032, ryOff: -18, s: 0.85, shade: 1 },
    // Mid-valley forested slope between dam and station
    { rx: 0.44, ryOff: -24, s: 0.68, shade: 1 },
    { rx: 0.465, ryOff: -28, s: 0.82, shade: 0 },
    { rx: 0.49, ryOff: -22, s: 0.62, shade: 2 },
    { rx: 0.525, ryOff: -18, s: 0.58, shade: 1 },
    { rx: 0.56, ryOff: -25, s: 0.76, shade: 0 },
    { rx: 0.585, ryOff: -30, s: 0.88, shade: 2 },
    { rx: 0.61, ryOff: -24, s: 0.70, shade: 1 },
    // Right embankment behind station & cabin
    { rx: 0.77, ryOff: -22, s: 0.92, shade: 0 },
    { rx: 0.795, ryOff: -26, s: 1.08, shade: 2 },
    { rx: 0.91, ryOff: -24, s: 1.02, shade: 0 },
    { rx: 0.94, ryOff: -28, s: 1.18, shade: 1 },
    { rx: 0.972, ryOff: -20, s: 0.95, shade: 2 }
  ];

  function drawSkyAndAtmosphere(waterY) {
    // Rich color-graded daytime hydrological sky (bright top-center so logo pops)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0.0, '#cfe8fb');
    skyGrad.addColorStop(0.32, '#e6f3fd');
    skyGrad.addColorStop(0.72, '#f4f9fc');
    skyGrad.addColorStop(1.0, '#fdecd2');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, waterY + 4);

    // Warm horizon sun glow
    const sunX = W * 0.52;
    const sunY = waterY - H * 0.20;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(W * 0.44, 460));
    sunGrad.addColorStop(0, 'rgba(255, 250, 235, 0.92)');
    sunGrad.addColorStop(0.28, 'rgba(254, 235, 200, 0.40)');
    sunGrad.addColorStop(0.65, 'rgba(186, 230, 253, 0.14)');
    sunGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, waterY + 10);

    // Subtle atmospheric sunbeams
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayAngles = [-0.45, -0.18, 0.12, 0.38];
    rayAngles.forEach((ang) => {
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(ang);
      const rg = ctx.createLinearGradient(0, 0, 0, H * 0.5);
      rg.addColorStop(0, 'rgba(255, 248, 225, 0.14)');
      rg.addColorStop(1, 'rgba(255, 248, 225, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.lineTo(64, H * 0.5);
      ctx.lineTo(-64, H * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawCloud(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Cool sky-blue underside shadow
    ctx.fillStyle = 'rgba(155, 194, 228, 0.52)';
    ctx.beginPath();
    ctx.arc(0, 5, 26, 0, Math.PI * 2);
    ctx.arc(24, 1, 22, 0, Math.PI * 2);
    ctx.arc(46, 7, 17, 0, Math.PI * 2);
    ctx.arc(-22, 8, 17, 0, Math.PI * 2);
    ctx.fill();

    // Warm sunlit bright white top puffs
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.arc(24, -6, 22, 0, Math.PI * 2);
    ctx.arc(46, 2, 18, 0, Math.PI * 2);
    ctx.arc(-22, 4, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBird(bx, by, scale, t, phase) {
    const flap = Math.sin(t * 0.008 + phase) * 5.5 * scale;
    const glideY = Math.cos(t * 0.004 + phase) * 2.5 * scale;
    ctx.save();
    ctx.translate(bx, by + glideY);
    ctx.strokeStyle = 'rgba(15, 39, 77, 0.62)';
    ctx.lineWidth = 1.65 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 * scale, flap);
    ctx.quadraticCurveTo(-5 * scale, -4.5 * scale, 0, 0);
    ctx.quadraticCurveTo(5 * scale, -4.5 * scale, 11 * scale, flap);
    ctx.stroke();
    ctx.restore();
  }

  function drawFacetedPeak(xPeak, yPeak, baseLeft, baseRight, baseY, lightColor, shadowColor, snowCap) {
    // Full sunlit body
    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.moveTo(baseLeft, baseY);
    ctx.lineTo(xPeak, yPeak);
    ctx.lineTo(baseRight, baseY);
    ctx.closePath();
    ctx.fill();

    // Shaded right facet for 3D realism
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(xPeak, yPeak);
    ctx.lineTo(xPeak + (baseRight - xPeak) * 0.16, yPeak + (baseY - yPeak) * 0.42);
    ctx.lineTo(xPeak + (baseRight - xPeak) * 0.04, baseY);
    ctx.lineTo(baseRight, baseY);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit mist/snow ridge highlight
    if (snowCap) {
      const capH = (baseY - yPeak) * 0.24;
      const capL = xPeak - (xPeak - baseLeft) * 0.24;
      const capR = xPeak + (baseRight - xPeak) * 0.24;
      ctx.fillStyle = 'rgba(248, 252, 255, 0.65)';
      ctx.beginPath();
      ctx.moveTo(xPeak, yPeak);
      ctx.lineTo(capL, yPeak + capH);
      ctx.lineTo(xPeak - 6, yPeak + capH * 0.82);
      ctx.lineTo(xPeak + 4, yPeak + capH * 1.05);
      ctx.lineTo(capR, yPeak + capH * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawPineTree(x, baseY, s, shadeIdx, t) {
    const sway = Math.sin(t * 0.0018 + x * 0.02) * 1.6 * s;
    const palettes = [
      ['#1b4332', '#2d6a4f', '#40916c'],
      ['#1e4d3b', '#337357', '#52a37a'],
      ['#16382b', '#265c44', '#3b8262']
    ];
    const [dark, mid, light] = palettes[shadeIdx % palettes.length];

    ctx.save();
    ctx.translate(x, baseY);

    // Trunk
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(-2 * s, -9 * s, 4 * s, 10 * s);

    // 3 layered pine foliage tiers
    const tiers = [
      { y: -8 * s, w: 14 * s, h: 16 * s, c: dark },
      { y: -17 * s, w: 11.5 * s, h: 15 * s, c: mid },
      { y: -25 * s, w: 8.5 * s, h: 13 * s, c: light }
    ];

    tiers.forEach((tr, idx) => {
      const tierSway = sway * (idx + 1) * 0.45;
      ctx.fillStyle = tr.c;
      ctx.beginPath();
      ctx.moveTo(tierSway, tr.y - tr.h);
      ctx.lineTo(-tr.w, tr.y);
      ctx.lineTo(tr.w, tr.y);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawMountainsForestAndBanks(waterY, t) {
    // 1. Far Alpine Mountain Peaks (Atmospheric Blue-Slate)
    drawFacetedPeak(W * 0.14, waterY - H * 0.34, -W * 0.04, W * 0.34, waterY, '#8cb4d8', '#6c95be', true);
    drawFacetedPeak(W * 0.36, waterY - H * 0.29, W * 0.18, W * 0.56, waterY, '#99bee0', '#79a1c8', true);
    drawFacetedPeak(W * 0.62, waterY - H * 0.36, W * 0.40, W * 0.84, waterY, '#89b1d6', '#678fb8', true);
    drawFacetedPeak(W * 0.88, waterY - H * 0.31, W * 0.68, W * 1.08, waterY, '#94badc', '#729bc2', true);

    // Soft valley mist separating far & mid mountains
    const mistGrad = ctx.createLinearGradient(0, waterY - H * 0.22, 0, waterY);
    mistGrad.addColorStop(0, 'rgba(240, 248, 255, 0)');
    mistGrad.addColorStop(1, 'rgba(240, 248, 255, 0.55)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, waterY - H * 0.22, W, H * 0.22);

    // 2. Mid Mountain Range (Richer Deep Teal-Slate)
    drawFacetedPeak(W * 0.26, waterY - H * 0.22, W * 0.06, W * 0.48, waterY, '#5b8aa8', '#3f6c8a', false);
    drawFacetedPeak(W * 0.53, waterY - H * 0.24, W * 0.34, W * 0.74, waterY, '#53829f', '#386482', false);
    drawFacetedPeak(W * 0.79, waterY - H * 0.21, W * 0.60, W * 1.02, waterY, '#5e8ca9', '#416f8c', false);

    // 3. Lush Green Fore-Valley Foothills (filling empty middle & sides)
    const hillGrad = ctx.createLinearGradient(0, waterY - H * 0.13, 0, waterY);
    hillGrad.addColorStop(0, '#4a9368');
    hillGrad.addColorStop(0.55, '#337552');
    hillGrad.addColorStop(1, '#23573d');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, waterY - H * 0.08);
    ctx.quadraticCurveTo(W * 0.18, waterY - H * 0.12, W * 0.38, waterY - H * 0.045);
    ctx.quadraticCurveTo(W * 0.54, waterY - H * 0.095, W * 0.68, waterY - H * 0.055);
    ctx.quadraticCurveTo(W * 0.86, waterY - H * 0.115, W, waterY - H * 0.07);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // 4. Swaying Pine Trees across valley & embankments
    pineTrees.forEach((tr) => {
      drawPineTree(tr.rx * W, waterY + tr.ryOff, tr.s, tr.shade, t);
    });

    // 5. Right Embankment Concrete & Grass Monitoring Pier
    const bankX = W * 0.65;
    const bankGrad = ctx.createLinearGradient(bankX, waterY - 24, W, waterY + 18);
    bankGrad.addColorStop(0, '#4f7d58');
    bankGrad.addColorStop(0.35, '#647f99');
    bankGrad.addColorStop(1, '#435e7a');
    ctx.fillStyle = bankGrad;
    ctx.beginPath();
    ctx.moveTo(bankX, waterY + 12);
    ctx.quadraticCurveTo(bankX + 26, waterY - 14, bankX + 60, waterY - 18);
    ctx.lineTo(W, waterY - 22);
    ctx.lineTo(W, waterY + 18);
    ctx.closePath();
    ctx.fill();

    // Natural shoreline boulders on right pier edge
    const rocks = [
      { x: bankX + 12, y: waterY - 2, rx: 10, ry: 6, c: '#5c7288' },
      { x: bankX + 25, y: waterY + 1, rx: 8, ry: 5, c: '#748ba2' },
      { x: bankX + 38, y: waterY - 3, rx: 11, ry: 6, c: '#4d6379' }
    ];
    rocks.forEach((rk) => {
      ctx.fillStyle = rk.c;
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawRealisticDam(waterY, t) {
    const damW = Math.min(W * 0.36, 395);
    const damX = W * 0.04;
    const damTop = waterY - Math.min(H * 0.155, 122);
    const damH = waterY - damTop + 14;

    // Shaded concrete dam wall with subtle bevel
    const wallGrad = ctx.createLinearGradient(damX, damTop, damX, waterY);
    wallGrad.addColorStop(0, '#e2ebf4');
    wallGrad.addColorStop(0.5, '#b8cbe0');
    wallGrad.addColorStop(1, '#829eb9');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.moveTo(damX, damTop);
    ctx.lineTo(damX + damW, damTop);
    ctx.lineTo(damX + damW + 26, waterY + 14);
    ctx.lineTo(damX - 12, waterY + 14);
    ctx.closePath();
    ctx.fill();

    // Concrete horizontal seam lines
    ctx.strokeStyle = 'rgba(15, 39, 77, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(damX - 4, damTop + damH * 0.35);
    ctx.lineTo(damX + damW + 8, damTop + damH * 0.35);
    ctx.stroke();

    // Top bridge deck & parapet
    ctx.fillStyle = '#334e70';
    ctx.fillRect(damX - 4, damTop - 6, damW + 8, 6);
    ctx.fillStyle = '#9db7d1';
    ctx.fillRect(damX - 2, damTop - 10, damW + 4, 2);

    // Bridge lamp posts along dam crest
    for (let p = 0; p < 5; p++) {
      const lx = damX + 18 + p * ((damW - 36) / 4);
      ctx.strokeStyle = '#334e70';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx, damTop - 6);
      ctx.lineTo(lx, damTop - 18);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lx, damTop - 19, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 Spillway arches, shaded piers & cascading water
    const gates = 4;
    const gateSpan = (damW - 36) / gates;
    for (let i = 0; i < gates; i++) {
      const gx = damX + 18 + i * gateSpan;
      const gw = gateSpan - 12;
      const gy = damTop + 12;
      const gh = damH - 18;

      // Deep shaded bay
      ctx.fillStyle = 'rgba(12, 34, 66, 0.42)';
      ctx.fillRect(gx, gy, gw, gh);

      // Steel sluice gate
      ctx.fillStyle = '#264163';
      ctx.fillRect(gx + 1, gy + 1, gw - 2, 16);

      // Vivid sunlit cascading water sheet
      const flowGrad = ctx.createLinearGradient(gx, gy + 16, gx, waterY + 8);
      flowGrad.addColorStop(0, 'rgba(14, 165, 233, 0.72)');
      flowGrad.addColorStop(0.55, 'rgba(125, 211, 252, 0.85)');
      flowGrad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');
      ctx.fillStyle = flowGrad;
      ctx.fillRect(gx + 3, gy + 17, gw - 6, gh - 15);

      // Falling foam streaks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1.3;
      for (let s = 0; s < 3; s++) {
        const sx = gx + 7 + s * ((gw - 14) / 2);
        const drop = ((t * 0.085 + i * 19 + s * 27) % (gh - 24));
        ctx.beginPath();
        ctx.moveTo(sx, gy + 18 + drop * 0.4);
        ctx.lineTo(sx, Math.min(waterY + 4, gy + 32 + drop));
        ctx.stroke();
      }
    }

    // Rising white mist & splash foam at base of spillway
    mistParticles.forEach((m) => {
      const cycle = ((t * 0.00095) + m.phase) % 1;
      const gx = damX + 18 + m.gateIdx * gateSpan + (gateSpan - 12) / 2;
      const mx = gx + m.spread + Math.sin(t * 0.003 + m.phase * 6) * 4;
      const my = waterY + 2 - cycle * 22;
      const alpha = (1 - cycle) * 0.65;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * (0.7 + cycle * 0.8), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawMonitoringStation(waterY, t) {
    // --- A. HYDROLOGICAL CONTROL CABIN / GAUGE HOUSE (on right embankment) ---
    const cabinX = W * 0.865;
    const cabinW = 54;
    const cabinH = 34;
    const cabinY = waterY - 20 - cabinH;

    // Cabin walls
    ctx.fillStyle = '#edf4fa';
    ctx.strokeStyle = '#334e70';
    ctx.lineWidth = 1.2;
    ctx.fillRect(cabinX, cabinY, cabinW, cabinH);
    ctx.strokeRect(cabinX, cabinY, cabinW, cabinH);

    // Sloped slate-blue roof
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(cabinX - 6, cabinY + 2);
    ctx.lineTo(cabinX + cabinW / 2, cabinY - 14);
    ctx.lineTo(cabinX + cabinW + 6, cabinY + 2);
    ctx.closePath();
    ctx.fill();

    // Glowing telemetry monitor window
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cabinX + 8, cabinY + 10, 16, 11);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(cabinX + 10, cabinY + 12, 12, 2);

    // Cabin door
    ctx.fillStyle = '#476589';
    ctx.fillRect(cabinX + 32, cabinY + 12, 13, 22);

    // Flood Warning Roof Beacon Lamp (gentle green/safe pulse)
    const beaconGlow = 0.5 + 0.5 * Math.sin(t * 0.005);
    ctx.fillStyle = `rgba(22, 163, 74, ${beaconGlow})`;
    ctx.beginPath();
    ctx.arc(cabinX + cabinW / 2, cabinY - 17, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // --- B. POLE-MOUNTED HYDROLOGICAL MONITORING CAMERA ---
    const camPoleX = W * 0.715;
    const camPoleH = Math.min(H * 0.22, 160);
    const camY = waterY - camPoleH;

    const poleGrad = ctx.createLinearGradient(camPoleX - 4, camY, camPoleX + 4, camY);
    poleGrad.addColorStop(0, '#334e70');
    poleGrad.addColorStop(0.5, '#9ab3ce');
    poleGrad.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = poleGrad;
    ctx.fillRect(camPoleX - 3.5, camY + 6, 7, camPoleH + 4);

    // Concrete pole footing
    ctx.fillStyle = '#476589';
    ctx.fillRect(camPoleX - 10, waterY - 14, 20, 10);

    // Subtle pan oscillation scanning the water surface & staff gauge
    const panAngle = -0.36 + Math.sin(t * 0.0014) * 0.06;
    const targetX = W * 0.51 + Math.sin(t * 0.0014) * 38;

    // Optical Vision Scan Cone from camera lens to river surface
    const lensX = camPoleX - 24;
    const lensY = camY + 12;
    const coneGrad = ctx.createLinearGradient(lensX, lensY, targetX, waterY);
    coneGrad.addColorStop(0, 'rgba(14, 165, 233, 0.30)');
    coneGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.12)');
    coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY);
    ctx.lineTo(targetX - 78, waterY);
    ctx.lineTo(targetX + 78, waterY);
    ctx.closePath();
    ctx.fill();

    // Active laser measurement ray
    const sweepRatio = 0.5 + 0.45 * Math.sin(t * 0.0032);
    const rayX = (targetX - 70) + sweepRatio * 140;
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY);
    ctx.lineTo(rayX, waterY);
    ctx.stroke();

    // Camera bracket & weatherproof housing
    ctx.save();
    ctx.translate(camPoleX - 4, camY + 10);
    ctx.rotate(panAngle);
    ctx.fillStyle = '#334e70';
    ctx.fillRect(-10, -2, 14, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-30, -9, 26, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd9ea';
    ctx.beginPath();
    ctx.roundRect(-34, -12, 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#0f274d';
    ctx.fillRect(-33, -6, 4, 9);
    ctx.fillStyle = (Math.floor(t / 450) % 2 === 0) ? '#16a34a' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(-11, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- C. GRADUATED METRIC STAFF GAUGE ---
    const gaugeX = camPoleX - 58;
    const gaugeH = Math.min(H * 0.16, 118);
    const gaugeTop = waterY - gaugeH + 34;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.fillRect(gaugeX, gaugeTop, 16, gaugeH);
    ctx.strokeRect(gaugeX, gaugeTop, 16, gaugeH);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2, 3, gaugeH * 0.22);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.22, 3, gaugeH * 0.22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.44, 3, gaugeH * 0.18);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.62, 3, gaugeH * 0.34);

    ctx.fillStyle = '#0f274d';
    for (let i = 0; i < 10; i++) {
      const ty = gaugeTop + 7 + i * ((gaugeH - 14) / 10);
      ctx.fillRect(gaugeX + 1, ty, i % 2 === 0 ? 9 : 5, 1.5);
    }

    // --- D. SOLAR HYDROLOGICAL SENSOR TOWER ---
    const sensorX = W * 0.82;
    const mastH = Math.min(H * 0.235, 170);
    const topY = waterY - mastH;

    ctx.fillStyle = poleGrad;
    ctx.fillRect(sensorX - 4.5, topY + 24, 9, mastH - 12);

    // Submerged pressure/ultrasonic sensor probe
    ctx.strokeStyle = '#334e70';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sensorX - 10, topY + 52);
    ctx.lineTo(sensorX - 24, waterY + 24);
    ctx.stroke();

    // Telemetry control box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(sensorX - 16, topY + 34, 32, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(14, 165, 233, ${0.5 + 0.5 * Math.sin(t * 0.007)})`;
    ctx.beginPath();
    ctx.arc(sensorX - 6, topY + 46, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f274d';
    ctx.fillRect(sensorX + 2, topY + 42, 9, 6);

    // Tilted Solar Panel
    ctx.save();
    ctx.translate(sensorX, topY + 16);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-25, -11, 50, 19, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 0.8;
    for (let sx = -12; sx <= 12; sx += 12) {
      ctx.beginPath();
      ctx.moveTo(sx, -11);
      ctx.lineTo(sx, 8);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-25, -1.5);
    ctx.lineTo(25, -1.5);
    ctx.stroke();
    ctx.restore();

    // Wireless Telemetry Signal Arcs
    for (let r = 0; r < 3; r++) {
      const cycle = ((t * 0.0014) + r * 0.33) % 1;
      const radius = 14 + cycle * 30;
      const alpha = (1 - cycle) * 0.65;
      ctx.strokeStyle = `rgba(2, 132, 199, ${alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sensorX, topY - 4, radius, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
  }

  function drawFloatingSensorBuoy(waterY, t) {
    const bx = W * 0.46;
    const waveY = waterY + Math.sin(bx * 0.008 + t * 0.0018) * 5;
    const tilt = Math.cos(bx * 0.008 + t * 0.0018) * 0.14;

    ctx.save();
    ctx.translate(bx, waveY);
    ctx.rotate(tilt);

    // Buoy yellow hull
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, Math.PI, 0);
    ctx.lineTo(8, 5);
    ctx.lineTo(-8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Antenna mast & blinking telemetry beacon
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, -24);
    ctx.stroke();

    const blink = 0.45 + 0.55 * Math.sin(t * 0.009);
    ctx.fillStyle = `rgba(22, 163, 74, ${blink})`;
    ctx.beginPath();
    ctx.arc(0, -25, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Concentric surface ripple around buoy
    const ripCycle = (t * 0.0008) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ripCycle) * 0.55})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(bx, waveY + 4, 10 + ripCycle * 26, 2.5 + ripCycle * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawFish(fx, fy, len, dir, t, phase, hue, belly) {
    const tailWag = Math.sin(t * 0.012 + phase) * (len * 0.22);
    const bob = Math.sin(t * 0.003 + phase) * 2.5;
    ctx.save();
    ctx.translate(fx, fy + bob);
    ctx.scale(dir, 1);

    // Two-tone realistic fish body
    const fg = ctx.createLinearGradient(0, -len * 0.25, 0, len * 0.25);
    fg.addColorStop(0, hue);
    fg.addColorStop(1, belly);
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(len * 0.55, 0);
    ctx.quadraticCurveTo(len * 0.1, -len * 0.28, -len * 0.42, 0);
    ctx.quadraticCurveTo(len * 0.1, len * 0.28, len * 0.55, 0);
    ctx.closePath();
    ctx.fill();

    // Forked tail fin
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(-len * 0.38, 0);
    ctx.lineTo(-len * 0.72, -len * 0.24 + tailWag);
    ctx.lineTo(-len * 0.62, tailWag * 0.5);
    ctx.lineTo(-len * 0.72, len * 0.24 + tailWag);
    ctx.closePath();
    ctx.fill();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -len * 0.18);
    ctx.lineTo(-len * 0.16, -len * 0.32);
    ctx.lineTo(-len * 0.18, -len * 0.14);
    ctx.closePath();
    ctx.fill();

    // Eye glint
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.32, -len * 0.05, Math.max(1.1, len * 0.055), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawRiverAndFish(waterY, t) {
    const waterDepth = Math.max(70, H - waterY);

    // Rich color-graded translucent river water
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, H);
    waterGrad.addColorStop(0.0, 'rgba(56, 189, 248, 0.62)');
    waterGrad.addColorStop(0.32, 'rgba(2, 132, 199, 0.74)');
    waterGrad.addColorStop(0.75, 'rgba(12, 74, 110, 0.84)');
    waterGrad.addColorStop(1.0, 'rgba(6, 38, 68, 0.92)');

    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) {
      const y = waterY + Math.sin(x * 0.008 + t * 0.0018) * 5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Warm sunlit sky reflection shimmer column on water
    const reflGrad = ctx.createLinearGradient(W * 0.52, waterY, W * 0.52, waterY + waterDepth * 0.7);
    reflGrad.addColorStop(0, 'rgba(255, 248, 225, 0.34)');
    reflGrad.addColorStop(1, 'rgba(255, 248, 225, 0)');
    ctx.fillStyle = reflGrad;
    ctx.beginPath();
    ctx.ellipse(W * 0.52, waterY + 26, W * 0.16, waterDepth * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Underwater Swimming Fish
    fishes.forEach((f) => {
      f.x += f.dir * f.speed * 16;
      if (f.dir === 1 && f.x > 1.08) f.x = -0.08;
      if (f.dir === -1 && f.x < -0.08) f.x = 1.08;
      drawFish(f.x * W, waterY + f.depth * waterDepth, f.len, f.dir, t, f.phase, f.hue, f.belly);
    });

    // Rising water bubbles
    bubbles.forEach((b) => {
      const cycle = (b.offset + t * b.speed) % 1;
      const by = H - cycle * (waterDepth - 10);
      const bx = b.x * W + Math.sin(t * 0.004 + b.offset * 10) * 4;
      const alpha = Math.sin(cycle * Math.PI) * 0.48;
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Flowing foreground wave layers
    const waveLayers = [
      { amp: 6.5, freq: 0.011, speed: -0.0022, yOff: 16, color: 'rgba(14, 165, 233, 0.22)' },
      { amp: 8.5, freq: 0.007, speed: 0.0015, yOff: 38, color: 'rgba(6, 38, 68, 0.26)' }
    ];
    waveLayers.forEach((L) => {
      ctx.fillStyle = L.color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 12; x += 12) {
        const y = waterY + L.yOff + Math.sin(x * L.freq + t * L.speed) * L.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    });

    // Sunlight surface sparkles
    sparkles.forEach((sp) => {
      const a = 0.22 + 0.58 * Math.abs(Math.sin(t * 0.003 + sp.phase));
      const sx = sp.rx * W;
      const sy = waterY + 6 + sp.ry * (waterDepth - 16);
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.fillRect(sx, sy, 18, 1.4);
    });

    // Camera-Measured AI Optical Waterline Lock
    const lockAlpha = Math.min(1, Math.max(0, (t - 1050) / 800));
    if (lockAlpha > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(22, 163, 74, ${0.85 * lockAlpha})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      ctx.lineTo(W, waterY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Live Camera Water-Level Readout Pill
      const tagW = 204;
      const tagH = 25;
      const tagX = Math.max(20, Math.min(W - tagW - 20, W * 0.52 - tagW / 2));
      const tagY = waterY - tagH - 10;

      ctx.fillStyle = `rgba(6, 25, 49, ${0.88 * lockAlpha})`;
      ctx.beginPath();
      ctx.roundRect(tagX, tagY, tagW, tagH, 6);
      ctx.fill();

      ctx.fillStyle = `rgba(22, 163, 74, ${lockAlpha})`;
      ctx.beginPath();
      ctx.arc(tagX + 12, tagY + tagH / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(248, 250, 252, ${lockAlpha})`;
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText('CAMERA LOCK  1.72m  SAFE', tagX + 22, tagY + tagH / 2);
      ctx.restore();
    }
  }

  let startTs = null;
  function render(ts) {
    if (!startTs) startTs = ts;
    const t = ts - startTs;

    ctx.clearRect(0, 0, W, H);

    // Living water baseline (~72% down the viewport)
    const waterY = H * 0.72 - Math.sin(t * 0.0012) * 3;

    // 1. Color-graded atmospheric sky & sunbeams
    drawSkyAndAtmosphere(waterY);

    // 2. Shaded drifting clouds
    clouds.forEach((c) => {
      c.x = (c.x + c.v * 16) % 1.18;
      drawCloud((c.x - 0.09) * W, c.y * H, c.s);
    });

    // 3. Multi-plane faceted mountains, pine forests & right embankment
    drawMountainsForestAndBanks(waterY, t);

    // 4. Gliding valley birds
    birds.forEach((b) => {
      b.x = (b.x + b.vx * 16) % 1.15;
      drawBird((b.x - 0.07) * W, b.y * H, b.s, t, b.phase);
    });

    // 5. Realistic concrete dam, spillway arches & mist
    drawRealisticDam(waterY, t);

    // 6. Monitoring Station (Control Cabin, Pole-Mounted Camera, Staff Gauge, Solar Sensor Tower)
    drawMonitoringStation(waterY, t);

    // 7. Floating yellow hydrological telemetry buoy bobbing on the river
    drawFloatingSensorBuoy(waterY, t);

    // 8. Rich translucent river water, reflections, swimming fish, bubbles & waterline lock
    drawRiverAndFish(waterY, t);

    if (!redirected) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
})();
