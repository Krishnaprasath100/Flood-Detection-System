/**
 * RiverGuard AI — Realistic 60fps Hydrological Observatory Canvas (intro.js)
 * Renders a living, realistic river & dam monitoring scene:
 *  - Soft daylight horizon glow, shaded drifting clouds & gliding birds
 *  - Layered mountain valley & forested riverbanks
 *  - Realistic concrete dam, arched buttresses, bridge railings & cascading spillway with mist/foam
 *  - Pole-mounted Hydrological Optical CCTV Camera actively scanning the river & staff gauge
 *  - Solar-powered IoT water-level sensor mast with telemetry arcs & graduated metric staff gauge
 *  - Translucent multi-layer flowing river water with swimming fish, bubbles & AI waterline lock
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
    { x: 0.10, y: 0.22, s: 1.05, v: 0.000014 },
    { x: 0.46, y: 0.17, s: 0.80, v: 0.000010 },
    { x: 0.82, y: 0.25, s: 1.15, v: 0.000012 }
  ];

  // Gliding birds with natural wingbeat offsets
  const birds = [
    { x: 0.14, y: 0.36, s: 1.05, phase: 0.0, vx: 0.000058 },
    { x: 0.19, y: 0.33, s: 0.82, phase: 1.1, vx: 0.000054 },
    { x: 0.23, y: 0.37, s: 0.72, phase: 2.3, vx: 0.000060 },
    { x: 0.68, y: 0.31, s: 0.90, phase: 3.5, vx: 0.000048 },
    { x: 0.73, y: 0.34, s: 0.68, phase: 4.4, vx: 0.000052 }
  ];

  // Underwater swimming fish (varying depth, size, direction)
  const fishes = [
    { x: 0.18, depth: 0.34, len: 22, dir: 1, speed: 0.000065, phase: 0.0, alpha: 0.34 },
    { x: 0.24, depth: 0.44, len: 16, dir: 1, speed: 0.000072, phase: 1.8, alpha: 0.28 },
    { x: 0.62, depth: 0.56, len: 26, dir: -1, speed: 0.000055, phase: 0.9, alpha: 0.30 },
    { x: 0.69, depth: 0.64, len: 18, dir: -1, speed: 0.000060, phase: 2.7, alpha: 0.24 },
    { x: 0.42, depth: 0.72, len: 20, dir: 1, speed: 0.000050, phase: 4.1, alpha: 0.26 },
    { x: 0.86, depth: 0.42, len: 15, dir: -1, speed: 0.000068, phase: 3.1, alpha: 0.25 }
  ];

  // Rising underwater bubbles
  const bubbles = Array.from({ length: 16 }, (_, i) => ({
    x: 0.1 + ((i * 0.057) % 0.82),
    offset: (i * 0.19) % 1,
    r: 1.4 + (i % 3) * 0.9,
    speed: 0.00018 + (i % 4) * 0.00005
  }));

  // Spillway mist particles
  const mistParticles = Array.from({ length: 22 }, (_, i) => ({
    gateIdx: i % 4,
    phase: (i * 0.23) % 1,
    spread: ((i % 7) - 3) * 5,
    r: 5 + (i % 5) * 3
  }));

  // Sunlight surface glints
  const sparkles = Array.from({ length: 22 }, (_, i) => ({
    rx: (i * 0.047 + 0.02) % 1,
    ry: 0.04 + ((i * 0.13) % 0.55),
    phase: i * 0.85
  }));

  function drawSunGlow(waterY) {
    const sx = W * 0.50;
    const sy = waterY - H * 0.22;
    const sunGrad = ctx.createRadialGradient(sx, sy, 10, sx, sy, Math.min(W * 0.42, 420));
    sunGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    sunGrad.addColorStop(0.45, 'rgba(224, 242, 254, 0.28)');
    sunGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, waterY + 20);
  }

  function drawCloud(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Soft underside shadow
    ctx.fillStyle = 'rgba(186, 214, 238, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 5, 26, 0, Math.PI * 2);
    ctx.arc(24, 0, 22, 0, Math.PI * 2);
    ctx.arc(46, 6, 17, 0, Math.PI * 2);
    ctx.arc(-22, 7, 17, 0, Math.PI * 2);
    ctx.fill();

    // Bright sunlit top puffs
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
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
    ctx.strokeStyle = 'rgba(15, 39, 77, 0.52)';
    ctx.lineWidth = 1.65 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 * scale, flap);
    ctx.quadraticCurveTo(-5 * scale, -4.5 * scale, 0, 0);
    ctx.quadraticCurveTo(5 * scale, -4.5 * scale, 11 * scale, flap);
    ctx.stroke();
    ctx.restore();
  }

  function drawMountainsAndBanks(waterY) {
    // Distant mountain range
    const mGrad1 = ctx.createLinearGradient(0, waterY - H * 0.28, 0, waterY);
    mGrad1.addColorStop(0, 'rgba(148, 184, 218, 0.36)');
    mGrad1.addColorStop(1, 'rgba(195, 220, 242, 0.16)');
    ctx.fillStyle = mGrad1;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, waterY - H * 0.17);
    ctx.quadraticCurveTo(W * 0.16, waterY - H * 0.29, W * 0.34, waterY - H * 0.16);
    ctx.quadraticCurveTo(W * 0.55, waterY - H * 0.26, W * 0.74, waterY - H * 0.15);
    ctx.quadraticCurveTo(W * 0.90, waterY - H * 0.24, W, waterY - H * 0.16);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // Mid green-slate forested basin hills
    const mGrad2 = ctx.createLinearGradient(0, waterY - H * 0.16, 0, waterY);
    mGrad2.addColorStop(0, 'rgba(84, 138, 168, 0.32)');
    mGrad2.addColorStop(1, 'rgba(64, 118, 140, 0.22)');
    ctx.fillStyle = mGrad2;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, waterY - H * 0.10);
    ctx.quadraticCurveTo(W * 0.22, waterY - H * 0.17, W * 0.45, waterY - H * 0.08);
    ctx.quadraticCurveTo(W * 0.72, waterY - H * 0.16, W, waterY - H * 0.09);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // Right embankment pier where camera & sensor station stand
    const bankX = W * 0.66;
    const bankGrad = ctx.createLinearGradient(bankX, waterY - 22, W, waterY + 20);
    bankGrad.addColorStop(0, '#7c96b2');
    bankGrad.addColorStop(1, '#587595');
    ctx.fillStyle = bankGrad;
    ctx.beginPath();
    ctx.moveTo(bankX, waterY + 12);
    ctx.quadraticCurveTo(bankX + 24, waterY - 12, bankX + 56, waterY - 14);
    ctx.lineTo(W, waterY - 18);
    ctx.lineTo(W, waterY + 18);
    ctx.closePath();
    ctx.fill();
  }

  function drawRealisticDam(waterY, t) {
    const damW = Math.min(W * 0.38, 410);
    const damX = W * 0.04;
    const damTop = waterY - Math.min(H * 0.15, 118);
    const damH = waterY - damTop + 14;

    // Shaded concrete dam wall
    const wallGrad = ctx.createLinearGradient(damX, damTop, damX, waterY);
    wallGrad.addColorStop(0, '#d8e4f0');
    wallGrad.addColorStop(0.55, '#b6cadf');
    wallGrad.addColorStop(1, '#8ea9c6');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.moveTo(damX, damTop);
    ctx.lineTo(damX + damW, damTop);
    ctx.lineTo(damX + damW + 26, waterY + 14);
    ctx.lineTo(damX - 12, waterY + 14);
    ctx.closePath();
    ctx.fill();

    // Top bridge deck & parapet
    ctx.fillStyle = '#476589';
    ctx.fillRect(damX - 4, damTop - 6, damW + 8, 6);
    ctx.fillStyle = '#9bb4ce';
    ctx.fillRect(damX - 2, damTop - 10, damW + 4, 2);

    // Bridge lamp posts along dam crest
    for (let p = 0; p < 5; p++) {
      const lx = damX + 18 + p * ((damW - 36) / 4);
      ctx.strokeStyle = '#476589';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx, damTop - 6);
      ctx.lineTo(lx, damTop - 18);
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(lx, damTop - 19, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 Spillway arches, buttress piers & animated cascading water
    const gates = 4;
    const gateSpan = (damW - 36) / gates;
    for (let i = 0; i < gates; i++) {
      const gx = damX + 18 + i * gateSpan;
      const gw = gateSpan - 12;
      const gy = damTop + 12;
      const gh = damH - 18;

      // Dark spillway bay recess
      ctx.fillStyle = 'rgba(15, 39, 77, 0.34)';
      ctx.fillRect(gx, gy, gw, gh);

      // Steel sluice gate at top of bay
      ctx.fillStyle = '#334e70';
      ctx.fillRect(gx + 1, gy + 1, gw - 2, 16);

      // Realistic cascading water sheet
      const flowGrad = ctx.createLinearGradient(gx, gy + 16, gx, waterY + 8);
      flowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
      flowGrad.addColorStop(0.6, 'rgba(186, 230, 253, 0.78)');
      flowGrad.addColorStop(1, 'rgba(255, 255, 255, 0.94)');
      ctx.fillStyle = flowGrad;
      ctx.fillRect(gx + 3, gy + 17, gw - 6, gh - 15);

      // Vertical falling foam streaks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.2;
      for (let s = 0; s < 3; s++) {
        const sx = gx + 7 + s * ((gw - 14) / 2);
        const drop = ((t * 0.08 + i * 19 + s * 27) % (gh - 24));
        ctx.beginPath();
        ctx.moveTo(sx, gy + 18 + drop * 0.4);
        ctx.lineTo(sx, Math.min(waterY + 4, gy + 32 + drop));
        ctx.stroke();
      }
    }

    // Rising white mist & splash foam at base of spillway
    mistParticles.forEach((m) => {
      const cycle = ((t * 0.0009) + m.phase) % 1;
      const gx = damX + 18 + m.gateIdx * gateSpan + (gateSpan - 12) / 2;
      const mx = gx + m.spread + Math.sin(t * 0.003 + m.phase * 6) * 4;
      const my = waterY + 2 - cycle * 20;
      const alpha = (1 - cycle) * 0.55;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * (0.7 + cycle * 0.8), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCameraAndSensorStation(waterY, t) {
    // --- A. POLE-MOUNTED HYDROLOGICAL MONITORING CAMERA (left side of right pier) ---
    const camPoleX = W * 0.72;
    const camPoleH = Math.min(H * 0.22, 160);
    const camY = waterY - camPoleH;

    // Galvanized mounting stanchion
    const poleGrad = ctx.createLinearGradient(camPoleX - 4, camY, camPoleX + 4, camY);
    poleGrad.addColorStop(0, '#3b5678');
    poleGrad.addColorStop(0.5, '#8aa5c2');
    poleGrad.addColorStop(1, '#263e5c');
    ctx.fillStyle = poleGrad;
    ctx.fillRect(camPoleX - 3.5, camY + 6, 7, camPoleH + 4);

    // Concrete pole footing
    ctx.fillStyle = '#476589';
    ctx.fillRect(camPoleX - 10, waterY - 14, 20, 10);

    // Subtle pan oscillation watching the water surface & staff gauge
    const panAngle = -0.36 + Math.sin(t * 0.0014) * 0.06;
    const targetX = W * 0.52 + Math.sin(t * 0.0014) * 38;

    // Realistic Optical Vision Scan Cone from camera lens to river waterline
    const lensX = camPoleX - 24;
    const lensY = camY + 12;
    const coneGrad = ctx.createLinearGradient(lensX, lensY, targetX, waterY);
    coneGrad.addColorStop(0, 'rgba(14, 165, 233, 0.26)');
    coneGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.10)');
    coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0.01)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY);
    ctx.lineTo(targetX - 75, waterY);
    ctx.lineTo(targetX + 75, waterY);
    ctx.closePath();
    ctx.fill();

    // Sweeping laser measurement ray inside the camera cone
    const sweepRatio = 0.5 + 0.45 * Math.sin(t * 0.0032);
    const rayX = (targetX - 68) + sweepRatio * 136;
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY);
    ctx.lineTo(rayX, waterY);
    ctx.stroke();

    // Camera bracket & weatherproof housing
    ctx.save();
    ctx.translate(camPoleX - 4, camY + 10);
    ctx.rotate(panAngle);

    // Mounting arm
    ctx.fillStyle = '#334e70';
    ctx.fillRect(-10, -2, 14, 5);

    // White/silver weatherproof CCTV camera body
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-30, -9, 26, 15, 4);
    ctx.fill();
    ctx.stroke();

    // Sunshield hood on top
    ctx.fillStyle = '#cbd9ea';
    ctx.beginPath();
    ctx.roundRect(-34, -12, 28, 4, 2);
    ctx.fill();

    // Dark optical lens barrel
    ctx.fillStyle = '#0f274d';
    ctx.fillRect(-33, -6, 4, 9);

    // Blinking active recording LED (green/cyan)
    const ledOn = Math.floor(t / 450) % 2 === 0;
    ctx.fillStyle = ledOn ? '#16a34a' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(-11, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- B. GRADUATED METRIC STAFF GAUGE (in the river near the pier) ---
    const gaugeX = camPoleX - 58;
    const gaugeH = Math.min(H * 0.16, 118);
    const gaugeTop = waterY - gaugeH + 34;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.fillRect(gaugeX, gaugeTop, 16, gaugeH);
    ctx.strokeRect(gaugeX, gaugeTop, 16, gaugeH);

    // Risk color strip on right edge of staff gauge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2, 3, gaugeH * 0.22);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.22, 3, gaugeH * 0.22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.44, 3, gaugeH * 0.18);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.62, 3, gaugeH * 0.34);

    // Metric tick marks
    ctx.fillStyle = '#0f274d';
    for (let i = 0; i < 10; i++) {
      const ty = gaugeTop + 7 + i * ((gaugeH - 14) / 10);
      ctx.fillRect(gaugeX + 1, ty, i % 2 === 0 ? 9 : 5, 1.5);
    }

    // --- C. SOLAR HYDROLOGICAL SENSOR TOWER (right side of pier) ---
    const sensorX = W * 0.85;
    const mastH = Math.min(H * 0.24, 175);
    const topY = waterY - mastH;

    // Tower mast
    ctx.fillStyle = poleGrad;
    ctx.fillRect(sensorX - 4.5, topY + 24, 9, mastH - 12);

    // Submerged pressure/ultrasonic sensor probe extending down into the river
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

    // Pulsing sensor indicator LED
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
      const alpha = (1 - cycle) * 0.62;
      ctx.strokeStyle = `rgba(2, 132, 199, ${alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sensorX, topY - 4, radius, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
  }

  function drawFish(fx, fy, len, dir, t, phase, alpha) {
    const tailWag = Math.sin(t * 0.012 + phase) * (len * 0.22);
    const bob = Math.sin(t * 0.003 + phase) * 2.5;
    ctx.save();
    ctx.translate(fx, fy + bob);
    ctx.scale(dir, 1);

    // Streamlined realistic fish body
    ctx.fillStyle = `rgba(6, 42, 82, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(len * 0.55, 0);
    ctx.quadraticCurveTo(len * 0.1, -len * 0.28, -len * 0.42, 0);
    ctx.quadraticCurveTo(len * 0.1, len * 0.28, len * 0.55, 0);
    ctx.closePath();
    ctx.fill();

    // Animated forked tail fin
    ctx.beginPath();
    ctx.moveTo(-len * 0.38, 0);
    ctx.lineTo(-len * 0.72, -len * 0.24 + tailWag);
    ctx.lineTo(-len * 0.62, tailWag * 0.5);
    ctx.lineTo(-len * 0.72, len * 0.24 + tailWag);
    ctx.closePath();
    ctx.fill();

    // Subtle dorsal fin
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -len * 0.18);
    ctx.lineTo(-len * 0.16, -len * 0.32);
    ctx.lineTo(-len * 0.18, -len * 0.14);
    ctx.closePath();
    ctx.fill();

    // Tiny glint eye
    ctx.fillStyle = `rgba(224, 242, 254, ${alpha * 1.4})`;
    ctx.beginPath();
    ctx.arc(len * 0.32, -len * 0.05, Math.max(1.1, len * 0.055), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawRiverAndFish(waterY, t) {
    // Deep translucent water base gradient
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, H);
    waterGrad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
    waterGrad.addColorStop(0.45, 'rgba(2, 132, 199, 0.42)');
    waterGrad.addColorStop(1, 'rgba(7, 46, 88, 0.56)');

    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) {
      const y = waterY + Math.sin(x * 0.008 + t * 0.0018) * 5.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Underwater Swimming Fish (visible through translucent river water)
    const waterDepth = Math.max(60, H - waterY);
    fishes.forEach((f) => {
      f.x += f.dir * f.speed * 16;
      if (f.dir === 1 && f.x > 1.08) f.x = -0.08;
      if (f.dir === -1 && f.x < -0.08) f.x = 1.08;
      drawFish(f.x * W, waterY + f.depth * waterDepth, f.len, f.dir, t, f.phase, f.alpha);
    });

    // Subtle rising bubbles
    bubbles.forEach((b) => {
      const cycle = (b.offset + t * b.speed) % 1;
      const by = H - cycle * (waterDepth - 10);
      const bx = b.x * W + Math.sin(t * 0.004 + b.offset * 10) * 4;
      const alpha = Math.sin(cycle * Math.PI) * 0.42;
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Secondary & foreground flowing wave ripples
    const waveLayers = [
      { amp: 7, freq: 0.011, speed: -0.0022, yOff: 14, color: 'rgba(14, 165, 233, 0.24)' },
      { amp: 9, freq: 0.007, speed: 0.0015, yOff: 34, color: 'rgba(12, 74, 110, 0.22)' }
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

    // Sunlight specular shimmer streaks
    sparkles.forEach((sp) => {
      const a = 0.18 + 0.55 * Math.abs(Math.sin(t * 0.003 + sp.phase));
      const sx = sp.rx * W;
      const sy = waterY + 8 + sp.ry * (waterDepth - 18);
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.fillRect(sx, sy, 18, 1.4);
    });

    // Camera-Measured AI Optical Waterline Lock
    const lockAlpha = Math.min(1, Math.max(0, (t - 1050) / 800));
    if (lockAlpha > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(22, 163, 74, ${0.78 * lockAlpha})`;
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
      const tagX = Math.max(20, Math.min(W - tagW - 20, W * 0.50 - tagW / 2));
      const tagY = waterY - tagH - 9;

      ctx.fillStyle = `rgba(6, 25, 49, ${0.86 * lockAlpha})`;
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

    // Gentle living water baseline (~73% down the viewport)
    const waterY = H * 0.73 - Math.sin(t * 0.0012) * 3;

    // 1. Daylight horizon glow
    drawSunGlow(waterY);

    // 2. Shaded drifting clouds
    clouds.forEach((c) => {
      c.x = (c.x + c.v * 16) % 1.18;
      drawCloud((c.x - 0.09) * W, c.y * H, c.s);
    });

    // 3. Mountain valley & right monitoring pier
    drawMountainsAndBanks(waterY);

    // 4. Gliding flapping birds
    birds.forEach((b) => {
      b.x = (b.x + b.vx * 16) % 1.15;
      drawBird((b.x - 0.07) * W, b.y * H, b.s, t, b.phase);
    });

    // 5. Realistic concrete dam, spillway arches & mist
    drawRealisticDam(waterY, t);

    // 6. Pole-mounted Monitoring Camera + Staff Gauge + Solar Sensor Tower
    drawCameraAndSensorStation(waterY, t);

    // 7. Translucent multi-layer river water, swimming fish, bubbles & waterline lock
    drawRiverAndFish(waterY, t);

    if (!redirected) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
})();
