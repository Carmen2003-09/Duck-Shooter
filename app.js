const gameArea = document.getElementById("game-area");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const scoreFooterEl = document.getElementById("score-footer");
const levelFooterEl = document.getElementById("level-footer");

const duckSound = document.getElementById("duck-sound");
const endMessage = document.getElementById("end-message");
const failMessage = document.getElementById("fail-message");
const restartBtn = document.getElementById("restart-btn");
const startMessage = document.getElementById("start-message");
const startBtn = document.getElementById("start-btn");
const levelMessage = document.getElementById("level-message");

let score = 0;
let level = 1;
let ducksTotal = 6;
let ducksShot = 0;
let gameActive = false;
let ducks = [];

// 📌 Clase pato
class Duck {
  constructor(index, speed) {
    this.img = document.createElement("img");
    this.img.src = `assets/ducks/duck${(index % 6) + 1}.png`;
    this.img.classList.add("duck");

    // Límites verticales (entre header y footer)
    const headerHeight = document.getElementById("game-header").offsetHeight;
    const footerHeight = document.getElementById("game-footer").offsetHeight;
    const minTop = headerHeight + 20;
    const maxTop = gameArea.offsetHeight - footerHeight - 100;

    this.x = -80;
    this.y = minTop + Math.random() * (maxTop - minTop);

    // 📌 Niveles 4 y 5 con hitbox más grande
    this.size = (level === 4 || level === 5) ? 90 : 70;

    this.dx = speed;

    this.img.style.width = this.size + "px";
    this.img.style.left = this.x + "px";
    this.img.style.top = this.y + "px";

    gameArea.appendChild(this.img);

    this.img.addEventListener("click", () => this.shoot());
  }

  move() {
    if (!gameActive) return;
    this.x += this.dx;

    if (this.x + this.size > gameArea.offsetWidth) {
      gameOver();
    }

    this.updatePosition();
  }

  updatePosition() {
    this.img.style.left = this.x + "px";
    this.img.style.top = this.y + "px";
  }

  shoot() {
    if (!gameActive || this.img.classList.contains("shoot")) return;

    this.img.classList.add("shoot"); // fade-out
    score += 10;
    ducksShot++;
    scoreEl.textContent = score;
    scoreFooterEl.textContent = score;

    setTimeout(() => {
      this.img.remove();
      ducks = ducks.filter(d => d !== this);
      checkLevel();
    }, 500);
  }
}

// Bucle principal
function gameLoop() {
  if (!gameActive) return;
  ducks.forEach(duck => duck.move());
  requestAnimationFrame(gameLoop);
}

// Game Over
function gameOver() {
  gameActive = false;
  failMessage.classList.add("show");
  ducks.forEach(d => d.img.remove());
  ducks = [];
}

// Verificar nivel
function checkLevel() {
  if (!gameActive) return;
  if (ducks.length === 0) {
    if (ducksShot === ducksTotal) {
      if (level < 5) {
        level++;
        levelEl.textContent = level;
        levelFooterEl.textContent = level;
        ducksShot = 0;

        duckSound.currentTime = 0;
        duckSound.play();

        levelMessage.textContent = `Nivel ${level}`;
        levelMessage.classList.add("show");
        setTimeout(() => levelMessage.classList.remove("show"), 1200);

        startLevel();
      } else {
        endMessage.classList.add("show");
      }
    } else {
      gameOver();
    }
  }
}

// Velocidades por nivel
function getDuckSpeed(level) {
  if (level === 1 || level === 2) return 1;
  if (level === 3 || level === 4) return 1.3;
  if (level === 5) return 0.8; // 📌 más lento y fácil
  return 1;
}

// Iniciar nivel
function startLevel() {
  gameActive = true;
  ducks = [];
  let speed = getDuckSpeed(level);

  for (let i = 0; i < ducksTotal; i++) {
    setTimeout(() => {
      let d = new Duck(i, speed);
      ducks.push(d);
    }, i * 700);
  }
  requestAnimationFrame(gameLoop);
}

// Reiniciar juego
function restartGame() {
  score = 0;
  level = 1;
  ducksShot = 0;
  gameActive = true;
  scoreEl.textContent = score;
  levelEl.textContent = level;
  scoreFooterEl.textContent = score;
  levelFooterEl.textContent = level;
  document.querySelectorAll(".duck").forEach(duck => duck.remove());
  failMessage.classList.remove("show");
  endMessage.classList.remove("show");
  duckSound.currentTime = 0;
  duckSound.play();
  startLevel();
}

// Botones
restartBtn.addEventListener("click", restartGame);
startBtn.addEventListener("click", () => {
  startMessage.classList.remove("show");
  duckSound.currentTime = 0;
  duckSound.play();
  restartGame();
});
