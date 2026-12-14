/**
 * RiverGuard AI — 60fps Hydrological Surveillance Intro Canvas (intro.js)
 * Renders an animated river basin scene:
 *  - Soft sky clouds & gliding river birds
 *  - Layered mountain basin silhouette
 *  - Architectural concrete dam & spillway arches with mist
 *  - Solar-powered IoT hydrological sensor tower with pulsing telemetry arcs
 *  - Graduated metric staff gauge (0m - 5m)
 *  - Autonomous optical surveillance drone scanning the waterline
 *  - 3-layer flowing river waves with AI waterline lock laser & live depth pill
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

  // Click anywhere or press Enter/Space to enter immediately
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

  // Scene Entities
  const clouds = [
    { x: 0.12, y: 0.24, s: 1.0, v: 0.000018 },
    { x: 0.48, y: 0.19, s: 0.78, v: 0.000012 },
    { x: 0.80, y: 0.27, s: 1.12, v: 0.000015 }
  ];

  const birds = [
    { x: 0.18, y: 0.34, s: 1.0, phase: 0.0, vx: 0.00007 },
    { x: 0.23, y: 0.31, s: 0.78, phase: 1.4, vx: 0.000065 },
    { x: 0.72, y: 0.36, s: 0.85, phase: 2.6, vx: 0.000055 }
  ];

  const sparkles = Array.from({ length: 24 }, (_, i) => ({
    rx: (i * 0.043 + 0.03) % 1,
    ry: 0.05 + ((i * 0.17) % 0.75),
    phase: i * 0.9
  }));

  function drawCloud(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.arc(24, -6, 22, 0, Math.PI * 2);
    ctx.arc(46, 2, 18, 0, Math.PI * 2);
    ctx.arc(-22, 4, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBird(bx, by, scale, t, phase) {
    const flap = Math.sin(t * 0.007 + phase) * 5 * scale;
    ctx.save();
    ctx.translate(bx, by);
    ctx.strokeStyle = 'rgba(15, 39, 77, 0.42)';
    ctx.lineWidth = 1.6 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10 * scale, flap);
    ctx.quadraticCurveTo(-4 * scale, -4 * scale, 0, 0);
    ctx.quadraticCurveTo(4 * scale, -4 * scale, 10 * scale, flap);
    ctx.stroke();
    ctx.restore();
  }

  function drawMountains(waterY) {
    // Far basin ridge
    ctx.fillStyle = 'rgba(148, 184, 218, 0.30)';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, waterY - H * 0.16);
    ctx.quadraticCurveTo(W * 0.18, waterY - H * 0.28, W * 0.36, waterY - H * 0.15);
    ctx.quadraticCurveTo(W * 0.56, waterY - H * 0.25, W * 0.76, waterY - H * 0.14);
    ctx.quadraticCurveTo(W * 0.90, waterY - H * 0.22, W, waterY - H * 0.15);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    // Near riverbank hills
    ctx.fillStyle = 'rgba(100, 148, 194, 0.26)';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, waterY - H * 0.09);
    ctx.quadraticCurveTo(W * 0.22, waterY - H * 0.16, W * 0.46, waterY - H * 0.07);
    ctx.quadraticCurveTo(W * 0.72, waterY - H * 0.15, W, waterY - H * 0.08);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();
  }

  function drawDamStructure(waterY, t) {
    const damW = Math.min(W * 0.34, 380);
    const damX = W * 0.06;
    const damTop = waterY - Math.min(H * 0.14, 110);
    const damH = waterY - damTop + 14;

    // Main concrete dam body
    const damGrad = ctx.createLinearGradient(damX, damTop, damX, waterY);
    damGrad.addColorStop(0, '#cbd9ea');
    damGrad.addColorStop(1, '#9ab3ce');
    ctx.fillStyle = damGrad;
    ctx.beginPath();
    ctx.moveTo(damX, damTop);
    ctx.lineTo(damX + damW, damTop);
    ctx.lineTo(damX + damW + 24, waterY + 14);
    ctx.lineTo(damX - 10, waterY + 14);
    ctx.closePath();
    ctx.fill();

    // Dam crest railing
    ctx.fillStyle = '#527399';
    ctx.fillRect(damX - 2, damTop - 5, damW + 4, 5);

    // Spillway gates & animated water flow
    const gates = 4;
    const gateW = (damW - 44) / gates;
    for (let i = 0; i < gates; i++) {
      const gx = damX + 16 + i * (gateW + 4);
      const gy = damTop + 14;
      const gh = damH - 22;

      ctx.fillStyle = 'rgba(15, 39, 77, 0.28)';
      ctx.fillRect(gx, gy, gateW - 6, gh);

      // Gentle spillway cascade
      const spillGrad = ctx.createLinearGradient(gx, gy + 12, gx, waterY + 6);
      spillGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      spillGrad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx.fillStyle = spillGrad;
      const pulse = Math.sin(t * 0.006 + i * 1.1) * 2;
      ctx.fillRect(gx + 3, gy + 14, gateW - 12, gh - 12 + pulse);
    }
  }

  function drawSensorTowerAndGauge(waterY, t) {
    const baseX = W * 0.78;
    const mastH = Math.min(H * 0.24, 175);
    const topY = waterY - mastH;

    // 1. Graduated Metric Staff Gauge beside the tower
    const gaugeX = baseX - 46;
    const gaugeH = Math.min(H * 0.16, 120);
    const gaugeTop = waterY - gaugeH + 28;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.4;
    ctx.fillRect(gaugeX, gaugeTop, 16, gaugeH);
    ctx.strokeRect(gaugeX, gaugeTop, 16, gaugeH);

    // Metric tick marks
    ctx.fillStyle = '#0f274d';
    for (let i = 0; i < 10; i++) {
      const ty = gaugeTop + 8 + i * ((gaugeH - 16) / 10);
      const tw = i % 2 === 0 ? 9 : 5;
      ctx.fillRect(gaugeX + 1, ty, tw, 1.5);
    }
    // Red danger top band on gauge
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2, 3, gaugeH * 0.22);
    // Orange warning band
    ctx.fillStyle = '#f97316';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.22, 3, gaugeH * 0.24);
    // Green safe lower band
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(gaugeX + 12, gaugeTop + 2 + gaugeH * 0.46, 3, gaugeH * 0.50);

    // 2. Sensor Mast Pillar
    const mastGrad = ctx.createLinearGradient(baseX - 6, topY, baseX + 6, topY);
    mastGrad.addColorStop(0, '#334e70');
    mastGrad.addColorStop(0.5, '#6d8bad');
    mastGrad.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = mastGrad;
    ctx.fillRect(baseX - 5, topY + 26, 10, mastH - 12);

    // Optical Sensor Housing Box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(baseX - 18, topY + 34, 36, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing Cyan Camera Lens LED
    const ledAlpha = 0.55 + 0.45 * Math.sin(t * 0.008);
    ctx.fillStyle = `rgba(14, 165, 233, ${ledAlpha})`;
    ctx.beginPath();
    ctx.arc(baseX - 6, topY + 47, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f274d';
    ctx.fillRect(baseX + 3, topY + 43, 10, 7);

    // Tilted Solar Panel on top
    ctx.save();
    ctx.translate(baseX, topY + 18);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-26, -12, 52, 20, 3);
    ctx.fill();
    ctx.stroke();
    // Solar grid lines
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 0.8;
    for (let sx = -13; sx <= 13; sx += 13) {
      ctx.beginPath();
      ctx.moveTo(sx, -12);
      ctx.lineTo(sx, 8);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.lineTo(26, -2);
    ctx.stroke();
    ctx.restore();

    // Pulsing Telemetry Wi-Fi Signal Arcs above solar panel
    for (let r = 0; r < 3; r++) {
      const cycle = ((t * 0.0014) + r * 0.33) % 1;
      const radius = 14 + cycle * 32;
      const alpha = (1 - cycle) * 0.65;
      ctx.strokeStyle = `rgba(2, 132, 199, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(baseX, topY - 4, radius, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
  }

  function drawSurveillanceDrone(waterY, t) {
    const dx = W * 0.52 + Math.sin(t * 0.0012) * Math.min(W * 0.14, 130);
    const dy = waterY - Math.min(H * 0.26, 185) + Math.cos(t * 0.0024) * 8;

    // Optical Scan Beam Cone down to river surface
    const beamGrad = ctx.createLinearGradient(dx, dy + 8, dx, waterY);
    beamGrad.addColorStop(0, 'rgba(14, 165, 233, 0.24)');
    beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(dx - 6, dy + 8);
    ctx.lineTo(dx + 6, dy + 8);
    ctx.lineTo(dx + 58, waterY);
    ctx.lineTo(dx - 58, waterY);
    ctx.closePath();
    ctx.fill();

    // Drone body
    ctx.save();
    ctx.translate(dx, dy);
    ctx.strokeStyle = '#1e3a6d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();

    // Rotor blur discs
    const spin = Math.sin(t * 0.05) * 4;
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-28 + spin, -4);
    ctx.lineTo(-14 - spin, -4);
    ctx.moveTo(14 + spin, -4);
    ctx.lineTo(28 - spin, -4);
    ctx.stroke();

    // Central pod
    ctx.fillStyle = '#0f274d';
    ctx.beginPath();
    ctx.roundRect(-10, -4, 20, 9, 4);
    ctx.fill();

    // Blinking status light
    ctx.fillStyle = (Math.floor(t / 400) % 2 === 0) ? '#38bdf8' : '#16a34a';
    ctx.beginPath();
    ctx.arc(0, 5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRiverWaves(waterY, t) {
    const layers = [
      { amp: 6, freq: 0.008, speed: 0.0018, yOff: 0, color: 'rgba(14, 165, 233, 0.26)' },
      { amp: 8, freq: 0.011, speed: -0.0022, yOff: 14, color: 'rgba(2, 132, 199, 0.34)' },
      { amp: 10, freq: 0.007, speed: 0.0015, yOff: 32, color: 'rgba(12, 74, 110, 0.28)' }
    ];

    layers.forEach((L) => {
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

    // Specular water glints
    sparkles.forEach((sp) => {
      const a = 0.2 + 0.55 * Math.abs(Math.sin(t * 0.003 + sp.phase));
      const sx = sp.rx * W;
      const sy = waterY + 12 + sp.ry * (H - waterY - 24);
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.fillRect(sx, sy, 16, 1.5);
    });

    // AI Optical Waterline Lock Line
    const lockAlpha = Math.min(1, Math.max(0, (t - 1100) / 800));
    if (lockAlpha > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(22, 163, 74, ${0.72 * lockAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      ctx.lineTo(W, waterY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Waterline Telemetry Tag
      const tagW = 192;
      const tagH = 24;
      const tagX = Math.max(20, Math.min(W - tagW - 20, W * 0.5 - tagW / 2));
      const tagY = waterY - tagH - 8;

      ctx.fillStyle = `rgba(6, 25, 49, ${0.84 * lockAlpha})`;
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
      ctx.fillText('WATERLINE LOCK  1.72m  SAFE', tagX + 22, tagY + tagH / 2);
      ctx.restore();
    }
  }

  let startTs = null;
  function render(ts) {
    if (!startTs) startTs = ts;
    const t = ts - startTs;

    ctx.clearRect(0, 0, W, H);

    // Subtle rising water baseline (~73% down the viewport)
    const waterY = H * 0.74 - Math.sin(t * 0.0012) * 3;

    // 1. Drifting Sky Clouds
    clouds.forEach((c) => {
      c.x = (c.x + c.v * 16) % 1.18;
      drawCloud((c.x - 0.09) * W, c.y * H, c.s);
    });

    // 2. Distant Mountains
    drawMountains(waterY);

    // 3. Gliding River Birds
    birds.forEach((b) => {
      b.x = (b.x + b.vx * 16) % 1.15;
      drawBird((b.x - 0.07) * W, b.y * H, b.s, t, b.phase);
    });

    // 4. Concrete Dam & Spillway
    drawDamStructure(waterY, t);

    // 5. Solar Telemetry Sensor Tower & Metric Staff Gauge
    drawSensorTowerAndGauge(waterY, t);

    // 6. Surveillance Drone with Optical Scan Cone
    drawSurveillanceDrone(waterY, t);

    // 7. Animated 3-Layer River Water & AI Waterline Lock
    drawRiverWaves(waterY, t);

    if (!redirected) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
})();
