const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Ambient particles (bubbles and drifting plankton)
const bubbles = Array.from({ length: 35 }, () => ({
  x: Math.random() * WIDTH,
  y: Math.random() * HEIGHT,
  r: 1.5 + Math.random() * 4.5,
  speed: 0.4 + Math.random() * 1.1,
  wobble: Math.random() * Math.PI * 2,
  alpha: 0.2 + Math.random() * 0.45,
}));

const particles = Array.from({ length: 65 }, () => ({
  x: Math.random() * WIDTH,
  y: Math.random() * HEIGHT,
  r: 0.8 + Math.random() * 1.8,
  vx: (Math.random() - 0.5) * 0.25,
  vy: -0.1 + Math.random() * 0.2,
  alpha: 0.15 + Math.random() * 0.35,
}));

// Kelp strands along the seabed
const kelpStrands = [
  { x: 75, baseY: 645, height: 150, segments: 9, color: '#144d3c' },
  { x: 105, baseY: 652, height: 190, segments: 11, color: '#1a614b' },
  { x: 140, baseY: 648, height: 120, segments: 8, color: '#114233' },
  { x: 1020, baseY: 645, height: 175, segments: 10, color: '#144d3c' },
  { x: 1055, baseY: 650, height: 210, segments: 12, color: '#1a614b' },
  { x: 1095, baseY: 642, height: 140, segments: 9, color: '#114233' },
  { x: 1140, baseY: 638, height: 165, segments: 10, color: '#175743' },
];

function drawBackground(time) {
  // Deep ocean vertical gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  bgGrad.addColorStop(0, '#0c4f6e');
  bgGrad.addColorStop(0.28, '#083652');
  bgGrad.addColorStop(0.68, '#051f36');
  bgGrad.addColorStop(1, '#020e1c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle surface shimmer
  const surfaceGrad = ctx.createLinearGradient(0, 0, 0, 90);
  surfaceGrad.addColorStop(0, 'rgba(130, 230, 255, 0.22)');
  surfaceGrad.addColorStop(1, 'rgba(130, 230, 255, 0)');
  ctx.fillStyle = surfaceGrad;
  ctx.fillRect(0, 0, WIDTH, 90);

  // Animated sunbeams / light rays
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const baseX = 120 + i * 200 + Math.sin(time * 0.0004 + i) * 35;
    const topWidth = 45 + (i % 3) * 20;
    const bottomWidth = topWidth + 140;
    const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 60, HEIGHT * 0.85);
    const pulse = 0.05 + 0.03 * Math.sin(time * 0.001 + i * 1.3);
    rayGrad.addColorStop(0, `rgba(140, 235, 255, ${pulse * 1.6})`);
    rayGrad.addColorStop(0.6, `rgba(80, 190, 225, ${pulse * 0.6})`);
    rayGrad.addColorStop(1, 'rgba(40, 130, 180, 0)');

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(baseX - topWidth / 2, 0);
    ctx.lineTo(baseX + topWidth / 2, 0);
    ctx.lineTo(baseX + 90 + bottomWidth / 2, HEIGHT * 0.88);
    ctx.lineTo(baseX + 90 - bottomWidth / 2, HEIGHT * 0.88);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant underwater rock silhouettes
  ctx.fillStyle = '#041729';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  ctx.lineTo(0, 500);
  ctx.lineTo(130, 440);
  ctx.lineTo(260, 490);
  ctx.lineTo(390, 460);
  ctx.lineTo(540, 520);
  ctx.lineTo(740, 495);
  ctx.lineTo(900, 430);
  ctx.lineTo(1060, 470);
  ctx.lineTo(WIDTH, 420);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawSeabed() {
  // Back sand ridge
  ctx.fillStyle = '#182b38';
  ctx.beginPath();
  ctx.moveTo(0, 610);
  ctx.quadraticCurveTo(250, 575, 520, 605);
  ctx.quadraticCurveTo(820, 635, WIDTH, 590);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Foreground sandy floor
  const sandGrad = ctx.createLinearGradient(0, 600, 0, HEIGHT);
  sandGrad.addColorStop(0, '#2a3d45');
  sandGrad.addColorStop(0.4, '#1d2d36');
  sandGrad.addColorStop(1, '#101b22');
  ctx.fillStyle = sandGrad;
  ctx.beginPath();
  ctx.moveTo(0, 635);
  ctx.quadraticCurveTo(300, 615, 620, 642);
  ctx.quadraticCurveTo(940, 665, WIDTH, 625);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Seabed rocks
  const rocks = [
    { x: 185, y: 642, rx: 32, ry: 14, color: '#17252e' },
    { x: 225, y: 648, rx: 18, ry: 9, color: '#21333d' },
    { x: 960, y: 648, rx: 40, ry: 16, color: '#16232b' },
    { x: 1010, y: 654, rx: 22, ry: 10, color: '#22343e' },
  ];
  for (const rock of rocks) {
    ctx.fillStyle = rock.color;
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, rock.rx, rock.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSunkenGalleon(time) {
  ctx.save();
  // Position and tilt the galleon on the seabed
  ctx.translate(600, 560);
  ctx.rotate(-0.09);

  // Rear / broken masts
  ctx.strokeStyle = '#2d1e15';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';

  // Mizzenmast (broken)
  ctx.beginPath();
  ctx.moveTo(-165, -45);
  ctx.lineTo(-175, -185);
  ctx.stroke();

  // Mainmast (tall, slightly cracked)
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-15, -35);
  ctx.lineTo(-22, -285);
  ctx.stroke();

  // Foremast
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(135, -30);
  ctx.lineTo(148, -225);
  ctx.stroke();

  // Yardarms (crossbeams)
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-95, -210);
  ctx.lineTo(55, -202);
  ctx.moveTo(85, -165);
  ctx.lineTo(205, -155);
  ctx.stroke();

  // Crow's nest on mainmast
  ctx.fillStyle = '#38251a';
  ctx.fillRect(-38, -245, 32, 14);

  // Tattered sails swaying gently
  const sway = Math.sin(time * 0.0015) * 6;
  ctx.fillStyle = 'rgba(130, 155, 160, 0.25)';
  ctx.beginPath();
  ctx.moveTo(-88, -208);
  ctx.quadraticCurveTo(-20 + sway, -155, 48, -200);
  ctx.quadraticCurveTo(10 + sway, -135, -55, -145);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(92, -162);
  ctx.quadraticCurveTo(145 + sway * 0.7, -120, 198, -153);
  ctx.quadraticCurveTo(165 + sway * 0.7, -105, 115, -112);
  ctx.closePath();
  ctx.fill();

  // Rigging lines
  ctx.strokeStyle = 'rgba(120, 150, 165, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-22, -280);
  ctx.lineTo(-175, -180);
  ctx.moveTo(-22, -280);
  ctx.lineTo(148, -220);
  ctx.moveTo(148, -220);
  ctx.lineTo(295, -55);
  ctx.stroke();

  // Bowsprit
  ctx.strokeStyle = '#362419';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(215, -42);
  ctx.lineTo(315, -78);
  ctx.stroke();

  // Main Galleon Hull
  const hullGrad = ctx.createLinearGradient(0, -80, 0, 80);
  hullGrad.addColorStop(0, '#4a3122');
  hullGrad.addColorStop(0.5, '#332016');
  hullGrad.addColorStop(1, '#1c110b');

  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  // Stern (left) to Bow (right)
  ctx.moveTo(-245, -75);
  ctx.lineTo(-165, -75);
  ctx.lineTo(-145, -42);
  ctx.lineTo(165, -42);
  ctx.lineTo(235, -58);
  ctx.quadraticCurveTo(255, 10, 185, 68);
  ctx.lineTo(-185, 68);
  ctx.quadraticCurveTo(-245, 20, -245, -75);
  ctx.closePath();
  ctx.fill();

  // Hull plank lines
  ctx.strokeStyle = 'rgba(15, 8, 5, 0.55)';
  ctx.lineWidth = 2;
  for (let y = -25; y <= 45; y += 18) {
    ctx.beginPath();
    ctx.moveTo(-225, y);
    ctx.quadraticCurveTo(0, y + 10, 215, y - 5);
    ctx.stroke();
  }

  // Stern cabin windows (faintly glowing)
  ctx.fillStyle = 'rgba(110, 210, 220, 0.25)';
  ctx.fillRect(-230, -60, 18, 22);
  ctx.fillRect(-204, -60, 18, 22);

  // Portholes along the hull
  for (let i = 0; i < 5; i++) {
    const px = -105 + i * 62;
    const py = -10;
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c432d';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Coral & barnacle growths on the hull
  const corals = [
    { x: -160, y: 55, r: 12, color: '#8f3d52' },
    { x: -145, y: 60, r: 9, color: '#a84f65' },
    { x: 90, y: 58, r: 14, color: '#2b7a6b' },
    { x: 110, y: 62, r: 10, color: '#399986' },
    { x: 185, y: 40, r: 8, color: '#9e5c3b' },
  ];
  for (const c of corals) {
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Anchor resting on the sand near the bow
  ctx.save();
  ctx.translate(835, 628);
  ctx.rotate(0.45);
  ctx.strokeStyle = '#3b4852';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 18);
  ctx.moveTo(-14, 8);
  ctx.quadraticCurveTo(0, 24, 14, 8);
  ctx.stroke();
  ctx.restore();
}

function drawKelp(time) {
  for (const strand of kelpStrands) {
    ctx.strokeStyle = strand.color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(strand.x, strand.baseY);

    const segH = strand.height / strand.segments;
    for (let i = 1; i <= strand.segments; i++) {
      const sway = Math.sin(time * 0.002 + strand.x * 0.05 + i * 0.5) * (i * 2.2);
      ctx.lineTo(strand.x + sway, strand.baseY - i * segH);
    }
    ctx.stroke();
  }
}

function updateAndDrawParticles(time) {
  // Drifting plankton
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = WIDTH;
    if (p.x > WIDTH) p.x = 0;
    if (p.y < 0) p.y = HEIGHT;
    if (p.y > HEIGHT) p.y = 0;

    ctx.fillStyle = `rgba(170, 235, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising bubbles (affected by gravity rotation)
  const gx = Math.sin(gravityState.angle);
  const gy = -Math.cos(gravityState.angle);
  for (const b of bubbles) {
    b.x += gx * b.speed;
    b.y += gy * b.speed;
    b.wobble += 0.03;
    const drawX = b.x + Math.sin(b.wobble) * 1.5;

    if (b.y < -10) b.y = HEIGHT + 10;
    if (b.y > HEIGHT + 10) b.y = -10;
    if (b.x < -10) b.x = WIDTH + 10;
    if (b.x > WIDTH + 10) b.x = -10;

    ctx.strokeStyle = `rgba(190, 240, 255, ${b.alpha})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function render(time) {
  drawBackground(time);
  drawSeabed();
  drawSunkenGalleon(time);
  drawKelp(time);
  updateAndDrawParticles(time);

  updateCollimator(time);
  updateCannonballs(time);
  updateTargetApertures(time);
  drawParticleBeam(time);
  drawCannonballs();
  drawTargetApertures(time);
  drawCollimator(time);
  drawHUD();

  requestAnimationFrame(render);
}

// --- Collimator Mechanism & Particle Beam ---
const collimator = {
  x: 135,
  y: 310,
  targetY: 310,
  minY: 150,
  maxY: 520,
  angle: 0.18,
  targetAngle: 0.18,
  aperture: 0.35, // 0.15 (tight) to 1.0 (wide)
  riggingLocked: false,
  isFiring: false,
  power: 0, // 0 to 1 ramp-up
  barrelLength: 72,
};

const beamParticles = [];
const impactSparks = [];

// Shifting Cannonball Obstacles
const cannonballs = [
  { baseX: 350, baseY: 380, x: 350, y: 380, r: 16, ampY: 55, speed: 0.0018, phase: 0 },
  { baseX: 430, baseY: 450, x: 430, y: 450, r: 18, ampY: 65, speed: 0.0014, phase: 2.1 },
  { baseX: 520, baseY: 360, x: 520, y: 360, r: 15, ampY: 50, speed: 0.0021, phase: 4.2 },
];

// Target Aperture & Alignment Mechanics
const targetLocations = [
  { x: 540, y: 495, requiredAperture: 0.25 },
  { x: 660, y: 475, requiredAperture: 0.65 },
  { x: 460, y: 465, requiredAperture: 0.42 },
  { x: 720, y: 515, requiredAperture: 0.80 },
];

const targetApertures = [
  {
    x: targetLocations[0].x,
    y: targetLocations[0].y,
    requiredAperture: targetLocations[0].requiredAperture,
    tolerance: 0.12,
    radius: 24,
    locationIndex: 0,
    isHit: false,
    isApertureMatched: false,
    charge: 0,
    locked: false,
  },
  {
    x: targetLocations[1].x,
    y: targetLocations[1].y,
    requiredAperture: targetLocations[1].requiredAperture,
    tolerance: 0.12,
    radius: 24,
    locationIndex: 1,
    isHit: false,
    isApertureMatched: false,
    charge: 0,
    locked: false,
  },
];

const gameState = {
  level: 1,
  targetsInLevel: 3,
  targetsCompleted: 0,
  score: 0,
  levelComplete: false,
  hasAimed: false,
  hasFired: false,
  hasAdjustedAperture: false,
};

const gravityState = {
  actionCount: 0,
  step: 0, // 0, 1, 2, 3 -> 0°, 90°, 180°, 270°
  angle: 0,
  targetAngle: 0,
};

function registerAction() {
  gravityState.actionCount += 1;
  if (gravityState.actionCount % 5 === 0) {
    gravityState.step = (gravityState.step + 1) % 4;
    gravityState.targetAngle = gravityState.step * (Math.PI / 2);
    gravityState.angle = gravityState.targetAngle;
  }
}

// Mouse & Keyboard controls
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = WIDTH / rect.width;
  const scaleY = HEIGHT / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;
  collimator.targetAngle = Math.atan2(my - collimator.y, mx - collimator.x);
  gameState.hasAimed = true;
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    if (gameState.levelComplete) {
      advanceLevel();
      return;
    }
    collimator.isFiring = true;
    gameState.hasFired = true;
    registerAction();
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) collimator.isFiring = false;
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  collimator.aperture = Math.max(0.12, Math.min(1.0, collimator.aperture + e.deltaY * 0.0008));
  gameState.hasAdjustedAperture = true;
}, { passive: false });

const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Enter' && gameState.levelComplete) {
    advanceLevel();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    if (gameState.levelComplete) {
      advanceLevel();
      return;
    }
    collimator.isFiring = true;
    gameState.hasFired = true;
    registerAction();
  } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
    collimator.aperture = Math.max(0.12, collimator.aperture - 0.06);
    gameState.hasAdjustedAperture = true;
    registerAction();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    collimator.aperture = Math.min(1.0, collimator.aperture + 0.06);
    gameState.hasAdjustedAperture = true;
    registerAction();
  } else if (e.code === 'KeyR') {
    collimator.riggingLocked = !collimator.riggingLocked;
    registerAction();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'Space') collimator.isFiring = false;
});

function getBeamPaths() {
  const cos = Math.cos(collimator.angle);
  const sin = Math.sin(collimator.angle);
  const nozzleX = collimator.x + cos * collimator.barrelLength;
  const nozzleY = collimator.y + sin * collimator.barrelLength;
  const perpX = -sin;
  const perpY = cos;
  const spacing = 8 + collimator.aperture * 14;

  return [
    { x: nozzleX, y: nozzleY },
    { x: nozzleX + perpX * spacing, y: nozzleY + perpY * spacing },
    { x: nozzleX - perpX * spacing, y: nozzleY - perpY * spacing },
  ];
}

function getBeamEndPoint(startX, startY, angle) {
  const maxDist = 1350;
  const step = 12;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  for (let d = 20; d < maxDist; d += step) {
    const px = startX + cos * d;
    const py = startY + sin * d;

    // Out of bounds
    if (px < 0 || px > WIDTH || py < 0 || py > HEIGHT) {
      return { x: px, y: py, dist: d, hit: false };
    }

    // Cannonball obstacle collision
    for (const cb of cannonballs) {
      if (Math.hypot(px - cb.x, py - cb.y) <= cb.r) {
        return { x: px, y: py, dist: d, hit: true };
      }
    }

    // Seabed collision
    if (py >= 630) {
      return { x: px, y: py, dist: d, hit: true };
    }

    // Sunken galleon hull approximate bounding box
    if (px > 365 && px < 825 && py > 495 && py < 625) {
      return { x: px, y: py, dist: d, hit: true };
    }
  }
  return { x: startX + cos * maxDist, y: startY + sin * maxDist, dist: maxDist, hit: false };
}

function updateCollimator(time) {
  // Keyboard aiming (A/D or Left/Right)
  if (keys['KeyA'] || keys['ArrowLeft']) {
    collimator.targetAngle -= 0.035;
  }
  if (keys['KeyD'] || keys['ArrowRight']) {
    collimator.targetAngle += 0.035;
  }

  // Ballast adjustment (Q/E)
  if (keys['KeyQ']) {
    collimator.targetY = Math.max(collimator.minY, collimator.targetY - 4);
  }
  if (keys['KeyE']) {
    collimator.targetY = Math.min(collimator.maxY, collimator.targetY + 4);
  }
  collimator.y += (collimator.targetY - collimator.y) * 0.12;

  // Subtle underwater current sway when rigging is unlocked
  const swayOffset = collimator.riggingLocked ? 0 : Math.sin(time * 0.0025) * 0.012;

  // Smooth angular tracking
  let diff = collimator.targetAngle + swayOffset - collimator.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  collimator.angle += diff * 0.14;

  // Power ramp up/down
  if (collimator.isFiring) {
    collimator.power = Math.min(1, collimator.power + 0.08);
  } else {
    collimator.power = Math.max(0, collimator.power - 0.06);
  }

  const paths = getBeamPaths();

  // Spawn parallel collimated beam particles across all beam paths
  if (collimator.power > 0.1) {
    const countPerPath = Math.max(1, Math.floor(2 * collimator.power));
    const cos = Math.cos(collimator.angle);
    const sin = Math.sin(collimator.angle);

    for (const path of paths) {
      const end = getBeamEndPoint(path.x, path.y, collimator.angle);
      for (let i = 0; i < countPerPath; i++) {
        const speed = 12 + Math.random() * 8;
        beamParticles.push({
          x: path.x,
          y: path.y,
          vx: cos * speed,
          vy: sin * speed,
          life: 1.0,
          maxDist: end.dist,
          traveled: 0,
          size: 1.5 + Math.random() * 2.0,
        });
      }

      // Spawn impact sparks if hitting galleon, cannonball, or seabed
      if (end.hit && Math.random() < 0.45 * collimator.power) {
        const sparkAngle = collimator.angle + Math.PI + (Math.random() - 0.5) * 1.6;
        const sparkSpeed = 1.5 + Math.random() * 3.5;
        impactSparks.push({
          x: end.x,
          y: end.y,
          vx: Math.cos(sparkAngle) * sparkSpeed,
          vy: Math.sin(sparkAngle) * sparkSpeed - 0.5,
          life: 1.0,
          size: 1.5 + Math.random() * 2.5,
        });
      }
    }
  }

  // Update beam particles
  for (let i = beamParticles.length - 1; i >= 0; i--) {
    const p = beamParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.traveled += Math.hypot(p.vx, p.vy);
    p.life -= 0.015;
    if (p.life <= 0 || p.traveled >= p.maxDist) {
      beamParticles.splice(i, 1);
    }
  }

  // Update impact sparks (affected by gravity rotation)
  const gravX = Math.sin(gravityState.angle) * 0.04;
  const gravY = Math.cos(gravityState.angle) * 0.04;
  for (let i = impactSparks.length - 1; i >= 0; i--) {
    const s = impactSparks[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vx += gravX;
    s.vy += gravY;
    s.life -= 0.04;
    if (s.life <= 0) {
      impactSparks.splice(i, 1);
    }
  }
}

function drawParticleBeam(time) {
  const paths = getBeamPaths();

  // Subtle aiming laser guides when idle
  if (collimator.power < 0.05) {
    ctx.save();
    ctx.strokeStyle = 'rgba(100, 240, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);
    for (const path of paths) {
      const end = getBeamEndPoint(path.x, path.y, collimator.angle);
      ctx.beginPath();
      ctx.moveTo(path.x, path.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const beamWidth = (4 + collimator.aperture * 8) * collimator.power;
  const pulse = 0.88 + 0.12 * Math.sin(time * 0.025);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const path of paths) {
    const end = getBeamEndPoint(path.x, path.y, collimator.angle);

    // Outer plasma aura
    const outerGrad = ctx.createLinearGradient(path.x, path.y, end.x, end.y);
    outerGrad.addColorStop(0, `rgba(0, 220, 255, ${0.42 * collimator.power * pulse})`);
    outerGrad.addColorStop(0.7, `rgba(0, 170, 255, ${0.25 * collimator.power * pulse})`);
    outerGrad.addColorStop(1, `rgba(0, 120, 255, ${0.05 * collimator.power})`);

    ctx.strokeStyle = outerGrad;
    ctx.lineWidth = beamWidth * 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(path.x, path.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();

    // Inner collimated core
    ctx.strokeStyle = `rgba(210, 252, 255, ${0.85 * collimator.power * pulse})`;
    ctx.lineWidth = beamWidth * 0.45;
    ctx.beginPath();
    ctx.moveTo(path.x, path.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();

    // Impact flare
    if (end.hit) {
      const flareRadius = (14 + collimator.aperture * 10) * collimator.power * pulse;
      const flareGrad = ctx.createRadialGradient(end.x, end.y, 2, end.x, end.y, flareRadius);
      flareGrad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * collimator.power})`);
      flareGrad.addColorStop(0.4, `rgba(80, 235, 255, ${0.55 * collimator.power})`);
      flareGrad.addColorStop(1, 'rgba(0, 150, 255, 0)');
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(end.x, end.y, flareRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // High-velocity beam particles
  for (const p of beamParticles) {
    ctx.fillStyle = `rgba(180, 250, 255, ${p.life * 0.9})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Impact flare
  if (end.hit) {
    const flareRadius = (18 + collimator.aperture * 14) * collimator.power * pulse;
    const flareGrad = ctx.createRadialGradient(end.x, end.y, 2, end.x, end.y, flareRadius);
    flareGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * collimator.power})`);
    flareGrad.addColorStop(0.4, `rgba(80, 235, 255, ${0.6 * collimator.power})`);
    flareGrad.addColorStop(1, 'rgba(0, 150, 255, 0)');
    ctx.fillStyle = flareGrad;
    ctx.beginPath();
    ctx.arc(end.x, end.y, flareRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Impact sparks
  for (const s of impactSparks) {
    ctx.fillStyle = `rgba(140, 245, 255, ${s.life})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCollimator(time) {
  // Rigging stabilizer cables anchored to seabed
  ctx.save();
  ctx.strokeStyle = collimator.riggingLocked ? 'rgba(80, 255, 160, 0.55)' : 'rgba(130, 170, 190, 0.35)';
  ctx.lineWidth = collimator.riggingLocked ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(collimator.x - 18, collimator.y + 12);
  ctx.lineTo(65, 635);
  ctx.moveTo(collimator.x + 18, collimator.y + 12);
  ctx.lineTo(205, 635);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(collimator.x, collimator.y);

  // Mounting tripod / underwater stand
  ctx.strokeStyle = '#2a3842';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(-28, 78);
  ctx.moveTo(0, 10);
  ctx.lineTo(26, 78);
  ctx.stroke();

  // Rotate barrel assembly
  ctx.rotate(collimator.angle);

  // Rear housing (brass & dark steel)
  ctx.fillStyle = '#33424d';
  ctx.fillRect(-26, -18, 48, 36);
  ctx.strokeStyle = '#576b7a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -18, 48, 36);

  // Glowing energy core
  const coreGlow = 0.5 + 0.5 * collimator.power + 0.1 * Math.sin(time * 0.008);
  ctx.fillStyle = `rgba(60, 235, 255, ${Math.min(1, coreGlow)})`;
  ctx.beginPath();
  ctx.arc(-4, 0, 8, 0, Math.PI * 2);
  ctx.fill();

  // Collimator barrel
  ctx.fillStyle = '#4a5c68';
  ctx.fillRect(22, -11, 36, 22);

  // Focusing / aperture rings (slide closer/wider based on aperture)
  const slitOffset = 4 + collimator.aperture * 8;
  ctx.fillStyle = '#b88644'; // brass rings
  ctx.fillRect(32, -15, 6, 30);
  ctx.fillRect(46, -15, 6, 30);

  // Nozzle / collimator slit jaws
  ctx.fillStyle = '#222d36';
  ctx.fillRect(58, -14, 14, 14 - slitOffset * 0.4);
  ctx.fillRect(58, slitOffset * 0.4, 14, 14 - slitOffset * 0.4);

  // Nozzle glow when firing
  if (collimator.power > 0.05) {
    ctx.fillStyle = `rgba(160, 250, 255, ${0.8 * collimator.power})`;
    ctx.beginPath();
    ctx.arc(collimator.barrelLength, 0, 4 + collimator.aperture * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function updateCannonballs(time) {
  for (const cb of cannonballs) {
    cb.x = cb.baseX + Math.cos(time * cb.speed * 0.7 + cb.phase) * 14;
    cb.y = cb.baseY + Math.sin(time * cb.speed + cb.phase) * cb.ampY;
  }
}

function drawCannonballs() {
  for (const cb of cannonballs) {
    ctx.save();
    const grad = ctx.createRadialGradient(cb.x - cb.r * 0.3, cb.y - cb.r * 0.3, 2, cb.x, cb.y, cb.r);
    grad.addColorStop(0, '#6a7885');
    grad.addColorStop(0.6, '#2f3842');
    grad.addColorStop(1, '#12161a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cb.x, cb.y, cb.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 190, 210, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function advanceLevel() {
  gameState.level += 1;
  gameState.targetsCompleted = 0;
  gameState.targetsInLevel = gameState.level === 2 ? 2 : 3 + (gameState.level - 1);
  gameState.levelComplete = false;
  const newTol = Math.max(0.06, 0.12 - (gameState.level - 1) * 0.015);
  targetApertures.forEach((t, idx) => {
    t.tolerance = newTol;
    t.charge = 0;
    t.locked = false;
    t.locationIndex = (t.locationIndex + idx + 1) % targetLocations.length;
    const next = targetLocations[t.locationIndex];
    t.x = next.x;
    t.y = next.y;
    t.requiredAperture = next.requiredAperture;
  });
}

function updateTargetApertures(time) {
  if (gameState.levelComplete) return;

  const paths = getBeamPaths();
  const cos = Math.cos(collimator.angle);
  const sin = Math.sin(collimator.angle);

  for (const target of targetApertures) {
    if (target.locked) continue;

    let hitByAnyPath = false;
    for (const path of paths) {
      const beamEnd = getBeamEndPoint(path.x, path.y, collimator.angle);
      const dx = target.x - path.x;
      const dy = target.y - path.y;
      const proj = dx * cos + dy * sin;

      if (proj > 0 && proj <= beamEnd.dist + target.radius) {
        const closestX = path.x + cos * proj;
        const closestY = path.y + sin * proj;
        if (Math.hypot(target.x - closestX, target.y - closestY) <= target.radius) {
          hitByAnyPath = true;
          break;
        }
      }
    }

    target.isHit = collimator.power > 0.5 && hitByAnyPath;
    target.isApertureMatched =
      Math.abs(collimator.aperture - target.requiredAperture) <= target.tolerance;

    if (target.isHit && target.isApertureMatched) {
      target.charge = Math.min(1, target.charge + 0.012);
      if (target.charge >= 1) {
        gameState.score += 1;
        gameState.targetsCompleted += 1;
        target.charge = 0;

        if (gameState.level === 2) {
          target.locked = true;
          if (targetApertures.every((t) => t.locked)) {
            gameState.levelComplete = true;
            collimator.isFiring = false;
          }
        } else if (gameState.targetsCompleted >= gameState.targetsInLevel) {
          gameState.levelComplete = true;
          collimator.isFiring = false;
        } else {
          target.locationIndex = (target.locationIndex + 2) % targetLocations.length;
          const next = targetLocations[target.locationIndex];
          target.x = next.x;
          target.y = next.y;
          target.requiredAperture = next.requiredAperture;
        }
      }
    } else {
      target.charge = Math.max(0, target.charge - 0.006);
    }
  }
}

function drawTargetApertures(time) {
  const pulse = 0.85 + 0.15 * Math.sin(time * 0.006);

  for (const target of targetApertures) {
    const { x, y, radius, requiredAperture, isHit, isApertureMatched, charge, locked } = target;

    ctx.save();
    ctx.translate(x, y);

    const ringColor = locked
      ? '#50ffa0'
      : isHit && isApertureMatched
        ? `rgba(80, 255, 160, ${0.9 * pulse})`
        : isHit
          ? `rgba(255, 200, 70, ${0.9 * pulse})`
          : 'rgba(255, 140, 60, 0.65)';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    const reqRadius = 4 + requiredAperture * 16;
    ctx.strokeStyle = 'rgba(200, 245, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, reqRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (charge > 0) {
      ctx.strokeStyle = '#50ffa0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawHUD() {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 18, 32, 0.72)';
  ctx.fillRect(16, 16, 430, 72);
  ctx.strokeStyle = 'rgba(100, 220, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(16, 16, 430, 72);

  ctx.fillStyle = '#c8f4ff';
  ctx.font = '13px system-ui, -apple-system, sans-serif';
  const aperturePct = Math.round(collimator.aperture * 100);
  const req1 = Math.round(targetApertures[0].requiredAperture * 100);
  const req2 = Math.round(targetApertures[1].requiredAperture * 100);
  const status = collimator.isFiring ? 'FIRING' : 'STANDBY';
  ctx.fillText(
    `Level ${gameState.level} (${gameState.targetsCompleted}/${gameState.targetsInLevel})  |  ${status}  |  Aperture: ${aperturePct}% (Targets: ${req1}%, ${req2}%)`,
    28,
    37
  );

  const activeHit = targetApertures.find((t) => t.isHit);
  const alignState = activeHit
    ? activeHit.isApertureMatched
      ? 'ALIGNED — CHARGING'
      : 'HIT — ADJUST APERTURE'
    : 'SEEKING TARGETS';
  const chargePct = activeHit ? Math.round(activeHit.charge * 100) : 0;
  const gravDeg = gravityState.step * 90;
  const actionsToFlip = 5 - (gravityState.actionCount % 5);
  ctx.fillStyle = activeHit && activeHit.isApertureMatched ? '#50ffa0' : '#ffd27d';
  ctx.fillText(
    `${alignState}  |  Charge: ${chargePct}%  |  Score: ${gameState.score}  |  Gravity: ${gravDeg}° (${actionsToFlip})`,
    28,
    57
  );

  ctx.fillStyle = 'rgba(170, 220, 235, 0.78)';
  ctx.font = '11px system-ui, -apple-system, sans-serif';
  const ballastPct = Math.round(((collimator.y - collimator.minY) / (collimator.maxY - collimator.minY)) * 100);
  const rigLabel = collimator.riggingLocked ? 'LOCKED' : 'FREE';
  ctx.fillText(
    `Aim: Mouse/A,D • Fire: Click/Space • Aperture: Scroll/W,S • Ballast (Q/E): ${ballastPct}% • Rigging (R): ${rigLabel}`,
    28,
    76
  );

  // Level 1 Tutorial Instructions
  if (gameState.level === 1 && !gameState.levelComplete) {
    let tip = 'Tutorial: 1. Aim at either glowing target ring on the galleon (Mouse or A/D).';
    if (gameState.hasAimed && !gameState.hasFired) {
      tip = 'Tutorial: 2. Hold Left Click or Space to fire the particle beam.';
    } else if (gameState.hasFired && (!activeHit || !activeHit.isApertureMatched)) {
      tip = 'Tutorial: 3. Match the dashed inner ring using Scroll or W/S to charge!';
    } else if (activeHit && activeHit.isApertureMatched) {
      tip = 'Great! Hold steady until the target ring charges to 100%.';
    }

    ctx.fillStyle = 'rgba(4, 18, 32, 0.78)';
    ctx.fillRect(WIDTH / 2 - 260, HEIGHT - 48, 520, 32);
    ctx.strokeStyle = 'rgba(100, 220, 255, 0.35)';
    ctx.strokeRect(WIDTH / 2 - 260, HEIGHT - 48, 520, 32);
    ctx.fillStyle = '#e0f8ff';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tip, WIDTH / 2, HEIGHT - 27);
    ctx.textAlign = 'left';
  }

  // Level 2 Dual-Target Objective Banner
  if (gameState.level === 2 && !gameState.levelComplete) {
    ctx.fillStyle = 'rgba(4, 18, 32, 0.78)';
    ctx.fillRect(WIDTH / 2 - 220, HEIGHT - 48, 440, 32);
    ctx.strokeStyle = 'rgba(80, 255, 160, 0.35)';
    ctx.strokeRect(WIDTH / 2 - 220, HEIGHT - 48, 440, 32);
    ctx.fillStyle = '#c8f4ff';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `Level 2 Objective: Lock BOTH target apertures (${gameState.targetsCompleted}/2)`,
      WIDTH / 2,
      HEIGHT - 27
    );
    ctx.textAlign = 'left';
  }

  // Level Complete Overlay
  if (gameState.levelComplete) {
    ctx.fillStyle = 'rgba(2, 12, 24, 0.72)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = 'rgba(8, 32, 52, 0.92)';
    ctx.fillRect(WIDTH / 2 - 210, HEIGHT / 2 - 75, 420, 150);
    ctx.strokeStyle = '#50ffa0';
    ctx.lineWidth = 2;
    ctx.strokeRect(WIDTH / 2 - 210, HEIGHT / 2 - 75, 420, 150);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#50ffa0';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Level ${gameState.level} Complete!`, WIDTH / 2, HEIGHT / 2 - 22);

    ctx.fillStyle = '#c8f4ff';
    ctx.font = '15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Score: ${gameState.score}  •  Next: Level ${gameState.level + 1}`, WIDTH / 2, HEIGHT / 2 + 12);

    ctx.fillStyle = '#ffd27d';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.fillText('Click anywhere or press Enter / Space to continue', WIDTH / 2, HEIGHT / 2 + 46);
    ctx.textAlign = 'left';
  }

  ctx.restore();
}

requestAnimationFrame(render);
