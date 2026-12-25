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

  // Rising bubbles
  for (const b of bubbles) {
    b.y -= b.speed;
    b.wobble += 0.03;
    const drawX = b.x + Math.sin(b.wobble) * 1.5;

    if (b.y < -10) {
      b.y = HEIGHT + 10;
      b.x = Math.random() * WIDTH;
    }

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

  requestAnimationFrame(render);
}

requestAnimationFrame(render);

