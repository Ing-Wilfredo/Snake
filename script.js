const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const screenFrame = document.querySelector(".screen-frame");

const scoreEl = document.querySelector("#score");
const bestScoreEl = document.querySelector("#bestScore");
const levelEl = document.querySelector("#level");
const overlay = document.querySelector("#overlay");
const overlayKicker = document.querySelector("#overlayKicker");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const centerButton = document.querySelector("#centerButton");
const soundButton = document.querySelector("#soundButton");
const soundIcon = document.querySelector("#soundIcon");

const gridSize = 24;
const tileCount = canvas.width / gridSize;
const startSpeed = 135;
const minSpeed = 72;
const bestKey = "snake-nokia-modern-best";

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore = Number(localStorage.getItem(bestKey)) || 0;
let level;
let speed;
let loopId;
let gameState = "ready";
let soundEnabled = true;
let touchStartX = 0;
let touchStartY = 0;

const tones = {
  eat: 660,
  move: 220,
  over: 120
};

function resetGame() {
  const center = Math.floor(tileCount / 2);

  snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  level = 1;
  speed = startSpeed;
  food = createFood();

  updateStats();
  drawGame();
}

function startGame() {
  if (gameState === "running") {
    return;
  }

  if (gameState === "gameover" || gameState === "ready") {
    resetGame();
  }

  gameState = "running";
  overlay.classList.add("hidden");
  startButton.textContent = "Reiniciar";
  pauseButton.textContent = "Pausar";
  runLoop();
}

function pauseGame() {
  if (gameState === "ready" || gameState === "gameover") {
    startGame();
    return;
  }

  if (gameState === "paused") {
    gameState = "running";
    overlay.classList.add("hidden");
    pauseButton.textContent = "Pausar";
    runLoop();
    return;
  }

  gameState = "paused";
  clearTimeout(loopId);
  pauseButton.textContent = "Seguir";
  showOverlay("Pausa", "Juego pausado", "Presiona espacio o el boton central para continuar.");
}

function runLoop() {
  clearTimeout(loopId);

  if (gameState !== "running") {
    return;
  }

  loopId = setTimeout(() => {
    updateGame();
    drawGame();
    runLoop();
  }, speed);
}

function updateGame() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  if (hasCollision(head)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    level = Math.floor(score / 50) + 1;
    speed = Math.max(minSpeed, startSpeed - (level - 1) * 8);
    food = createFood();
    playTone(tones.eat, 0.07, "triangle");
  } else {
    snake.pop();
  }

  updateStats();
}

function hasCollision(head) {
  const hitsWall = head.x < 0 || head.y < 0 || head.x >= tileCount || head.y >= tileCount;
  const hitsSnake = snake.some((segment) => segment.x === head.x && segment.y === head.y);
  return hitsWall || hitsSnake;
}

function createFood() {
  let newFood;

  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));

  return newFood;
}

function drawGame() {
  drawBackground();
  drawFood();
  drawSnake();
}

function drawBackground() {
  ctx.fillStyle = "#b9d58f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(34, 62, 26, 0.12)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= tileCount; i += 1) {
    const position = i * gridSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const inset = index === 0 ? 2 : 3;
    const x = segment.x * gridSize + inset;
    const y = segment.y * gridSize + inset;
    const size = gridSize - inset * 2;

    ctx.fillStyle = index === 0 ? "#14351f" : "#285f35";
    ctx.fillRect(x, y, size, size);

    ctx.fillStyle = "rgba(168, 255, 95, 0.35)";
    ctx.fillRect(x + 3, y + 3, size - 6, 4);

    if (index === 0) {
      drawEyes(segment);
    }
  });
}

function drawEyes(head) {
  const baseX = head.x * gridSize;
  const baseY = head.y * gridSize;
  const eyes = getEyePositions(baseX, baseY);

  ctx.fillStyle = "#d9ffd2";
  eyes.forEach((eye) => {
    ctx.fillRect(eye.x, eye.y, 4, 4);
  });
}

function getEyePositions(baseX, baseY) {
  if (direction.x === 1) {
    return [{ x: baseX + 15, y: baseY + 6 }, { x: baseX + 15, y: baseY + 14 }];
  }

  if (direction.x === -1) {
    return [{ x: baseX + 5, y: baseY + 6 }, { x: baseX + 5, y: baseY + 14 }];
  }

  if (direction.y === -1) {
    return [{ x: baseX + 6, y: baseY + 5 }, { x: baseX + 14, y: baseY + 5 }];
  }

  return [{ x: baseX + 6, y: baseY + 15 }, { x: baseX + 14, y: baseY + 15 }];
}

function drawFood() {
  const x = food.x * gridSize;
  const y = food.y * gridSize;

  ctx.fillStyle = "#ffca5f";
  ctx.fillRect(x + 4, y + 4, gridSize - 8, gridSize - 8);

  ctx.fillStyle = "#ff5f73";
  ctx.fillRect(x + 8, y + 8, gridSize - 16, gridSize - 16);
}

function changeDirection(newDirection) {
  const vectors = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  const vector = vectors[newDirection];

  if (!vector || vector.x + direction.x === 0 && vector.y + direction.y === 0) {
    return;
  }

  nextDirection = vector;
  playTone(tones.move, 0.025, "square", 0.025);
}

function endGame() {
  gameState = "gameover";
  clearTimeout(loopId);
  playTone(tones.over, 0.18, "sawtooth", 0.05);

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(bestKey, String(bestScore));
  }

  updateStats();
  showOverlay("Fin del juego", "Puntaje: " + score, "Presiona iniciar para jugar otra vez.");
  startButton.textContent = "Jugar otra vez";
}

function updateStats() {
  scoreEl.textContent = score;
  bestScoreEl.textContent = Math.max(bestScore, score);
  levelEl.textContent = level;
}

function showOverlay(kicker, title, text) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function playTone(frequency, duration, type = "sine", volume = 0.04) {
  if (!soundEnabled || !window.AudioContext && !window.webkitAudioContext) {
    return;
  }

  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const audio = new AudioEngine();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  oscillator.stop(audio.currentTime + duration);
}

function handleKeydown(event) {
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right"
  };

  if (keyMap[event.key]) {
    event.preventDefault();
    changeDirection(keyMap[event.key]);
  }

  if (event.code === "Space") {
    event.preventDefault();
    pauseGame();
  }

  if (event.key === "Enter") {
    startGame();
  }
}

function handleTouchStart(event) {
  const touch = event.changedTouches[0];

  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}

function handleTouchEnd(event) {
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  const minSwipe = 24;

  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < minSwipe) {
    return;
  }

  event.preventDefault();

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    changeDirection(deltaX > 0 ? "right" : "left");
    return;
  }

  changeDirection(deltaY > 0 ? "down" : "up");
}

document.addEventListener("keydown", handleKeydown);
screenFrame.addEventListener("touchstart", handleTouchStart, { passive: true });
screenFrame.addEventListener("touchend", handleTouchEnd, { passive: false });

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => changeDirection(button.dataset.direction));
});

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
centerButton.addEventListener("click", pauseGame);

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundIcon.textContent = soundEnabled ? "♪" : "×";
});

resetGame();
