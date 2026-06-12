const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const targetEl = document.getElementById('target');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const W = canvas.width;
const H = canvas.height;
const groundY = H - 58;

let best = Number(localStorage.getItem('marry-poppins-best') || 0);
let score = 0;
let speed = 4;
let frame = 0;
let running = false;
let paused = false;
let gameOver = false;
let victory = false;
let lift = false;
const TARGET_SCORE = 150;
let chimneys = [];
let stars = [];

const player = {
  x: 145,
  y: 215,
  w: 56,
  h: 72,
  vy: 0,
};

bestEl.textContent = best;
targetEl.textContent = TARGET_SCORE;

function resetGame() {
  score = 0;
  speed = 4;
  frame = 0;
  chimneys = [];
  stars = [];
  player.y = 215;
  player.vy = 0;
  gameOver = false;
  victory = false;
  paused = false;
  running = true;
  scoreEl.textContent = score;
}

function startGame() {
  if (!running || gameOver || victory) resetGame();
  running = true;
  paused = false;
}

function togglePause() {
  if (!running || gameOver) return;
  paused = !paused;
}

function addChimney() {
  const h = 80 + Math.random() * 115;
  chimneys.push({ x: W + 20, y: groundY - h, w: 52, h });
}

function addStar() {
  stars.push({
    x: W + 40,
    y: 70 + Math.random() * 250,
    r: 13,
    taken: false,
  });
}

function update() {
  if (!running || paused || gameOver || victory) return;

  frame++;
  speed += 0.0018;

  player.vy += lift ? -0.42 : 0.26;
  player.vy = Math.max(-7.2, Math.min(6.4, player.vy));
  player.y += player.vy;

  if (player.y < 25) {
    player.y = 25;
    player.vy = 0;
  }

  if (player.y + player.h > groundY) endGame();

  if (frame % 92 === 0) addChimney();
  if (frame % 145 === 0) addStar();

  chimneys.forEach(c => c.x -= speed);
  stars.forEach(s => s.x -= speed * 1.04);

  chimneys = chimneys.filter(c => c.x + c.w > -10);
  stars = stars.filter(s => s.x + s.r > -10 && !s.taken);

  chimneys.forEach(c => {
    if (rectsOverlap(player.x + 8, player.y + 10, player.w - 16, player.h - 8, c.x, c.y, c.w, c.h)) {
      endGame();
    }
  });

  stars.forEach(s => {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    if (Math.hypot(px - s.x, py - s.y) < 42) {
      s.taken = true;
      score += 10;
      updateScore();
    }
  });

  if (frame % 30 === 0) {
    score += 1;
    updateScore();
  }
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > best) {
    best = score;
    bestEl.textContent = best;
    localStorage.setItem('marry-poppins-best', best);
  }
  if (score >= TARGET_SCORE && !victory) winGame();
}

function winGame() {
  victory = true;
  running = false;
}

function endGame() {
  gameOver = true;
  running = false;
}

function rectsOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

function drawSky() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#8bc8ff');
  grad.addColorStop(0.7, '#ffe8bb');
  grad.addColorStop(1, '#d79a60');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawCloud(130, 82, 1.1);
  drawCloud(435, 115, 0.85);
  drawCloud(735, 74, 1.0);

  ctx.fillStyle = '#6b432d';
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.fillStyle = '#8b5a39';
  for (let x = -20; x < W + 40; x += 80) {
    ctx.fillRect(x, groundY + 10, 54, 12);
  }
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.arc(0, 16, 24, 0, Math.PI * 2);
  ctx.arc(28, 0, 32, 0, Math.PI * 2);
  ctx.arc(64, 16, 25, 0, Math.PI * 2);
  ctx.fillRect(-8, 16, 88, 24);
  ctx.fill();
  ctx.restore();
}

function drawPlayer() {
  const x = player.x;
  const y = player.y;

  // Umbrella
  ctx.fillStyle = '#7a2440';
  ctx.beginPath();
  ctx.arc(x + 31, y + 12, 42, Math.PI, 0);
  ctx.lineTo(x - 11, y + 12);
  ctx.fill();
  ctx.strokeStyle = '#3d1d25';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 31, y + 12);
  ctx.lineTo(x + 31, y + 74);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f5c79a';
  ctx.beginPath();
  ctx.arc(x + 30, y + 34, 13, 0, Math.PI * 2);
  ctx.fill();

  // Hair / hat
  ctx.fillStyle = '#3c2319';
  ctx.fillRect(x + 18, y + 22, 25, 9);

  // Dress/coat
  ctx.fillStyle = '#263d6b';
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 49);
  ctx.lineTo(x + 44, y + 49);
  ctx.lineTo(x + 54, y + 86);
  ctx.lineTo(x + 7, y + 86);
  ctx.closePath();
  ctx.fill();

  // Scarf
  ctx.fillStyle = '#d9b45f';
  ctx.fillRect(x + 18, y + 47, 25, 6);

  // Feet
  ctx.fillStyle = '#2a1d18';
  ctx.fillRect(x + 8, y + 86, 14, 6);
  ctx.fillRect(x + 40, y + 86, 14, 6);
}

function drawChimneys() {
  chimneys.forEach(c => {
    ctx.fillStyle = '#7d3f2d';
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.fillStyle = '#5a2a20';
    ctx.fillRect(c.x - 7, c.y - 12, c.w + 14, 15);
    ctx.fillStyle = 'rgba(50, 45, 45, 0.2)';
    ctx.beginPath();
    ctx.arc(c.x + 18, c.y - 26, 12, 0, Math.PI * 2);
    ctx.arc(c.x + 33, c.y - 44, 17, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawStars() {
  stars.forEach(s => drawStar(s.x, s.y, s.r));
}

function drawStar(x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(frame * 0.04);
  ctx.fillStyle = '#ffd34f';
  ctx.strokeStyle = '#9d6b13';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMessage() {
  if (running && !paused) return;

  ctx.save();
  ctx.fillStyle = 'rgba(60, 35, 20, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8dc';
  ctx.textAlign = 'center';

  if (victory) {
    ctx.font = 'bold 40px Georgia';
    ctx.fillText('Bravo Clem !', W / 2, H / 2 - 92);
    ctx.font = 'bold 26px Georgia';
    ctx.fillText('Tu es officiellement digne de Marry Poppins.', W / 2, H / 2 - 46);
    ctx.font = 'bold 34px Georgia';
    ctx.fillText('Bon anniversaire ! 🎂', W / 2, H / 2 + 14);
    ctx.font = '21px Georgia';
    ctx.fillText('Que ta journée soit magique, légère et pleine d’étoiles.', W / 2, H / 2 + 56);
    ctx.fillText('Clique sur Recommencer pour refaire voler Clem.', W / 2, H / 2 + 94);
  } else if (gameOver) {
    ctx.font = 'bold 44px Georgia';
    ctx.fillText('Oh non Clem !', W / 2, H / 2 - 48);
    ctx.font = '24px Georgia';
    ctx.fillText('Les cheminées ont gagné cette manche.', W / 2, H / 2 - 6);
    ctx.fillText('Recommence pour prouver que tu es digne de Marry Poppins.', W / 2, H / 2 + 34);
  } else if (paused) {
    ctx.font = 'bold 44px Georgia';
    ctx.fillText('Pause', W / 2, H / 2);
  } else {
    ctx.font = 'bold 38px Georgia';
    ctx.fillText('Clem, prête pour ton défi ?', W / 2, H / 2 - 34);
    ctx.font = '24px Georgia';
    ctx.fillText('Atteins 150 points pour mériter le titre suprême.', W / 2, H / 2 + 8);
    ctx.fillText('Clique sur Commencer.', W / 2, H / 2 + 46);
  }

  ctx.restore();
}

function draw() {
  drawSky();
  drawStars();
  drawChimneys();
  drawPlayer();
  drawMessage();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function setLift(value) {
  lift = value;
}

window.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    setLift(true);
    if (!running && !gameOver) startGame();
  }
});

window.addEventListener('keyup', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') setLift(false);
});

canvas.addEventListener('pointerdown', () => {
  setLift(true);
  if (!running && !gameOver) startGame();
});
canvas.addEventListener('pointerup', () => setLift(false));
canvas.addEventListener('pointerleave', () => setLift(false));

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', resetGame);

loop();
