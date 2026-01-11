const symbols = ["🍎","🍌","🍒","🍇","🍉","🥝","🍍","🍓","🍑","🥥"];

let playerName = "";
let level = 1;
let cardsCount = 4;
let moves = 0;
let wrong = 0;
let score = 0;
let timer = 60;
let timerInt;
let first = null, second = null, lock = false;

const board = document.getElementById("gameBoard");
const playerNameInput = document.getElementById("playerNameInput");
const playerDisplay = document.getElementById("playerDisplay");
const nameModal = document.getElementById("nameModal");
const winOverlay = document.getElementById("winOverlay");
const levelScoreText = document.getElementById("levelScoreText");
const gameOver = document.getElementById("gameOver");
const finalScoreText = document.getElementById("finalScoreText");
const winSound = document.getElementById("winSound");
const gameOverSound = document.getElementById("gameOverSound");

/* ================= START GAME ================= */

function startFromName() {
  playerName = playerNameInput.value.trim();
  if (!playerName) return;
  playerDisplay.innerText = "PLAYER: " + playerName;
  nameModal.classList.add("hidden");
  startLevel();
}

/* ================= LEVEL ================= */

function startLevel() {
  clearInterval(timerInt);
  timer = 45;
  document.getElementById("timer").innerText = timer;
  timerInt = setInterval(countdown, 1000);

  moves = 0;
  wrong = 0;
  document.getElementById("moves").innerText = moves;
  document.getElementById("level").innerText = level;

  generateBoard();
  previewCards();
}

function countdown() {
  timer--;
  document.getElementById("timer").innerText = timer;
  if (timer <= 0) endGame();
}

/* ================= BOARD ================= */

function generateBoard() {
  board.innerHTML = "";
  board.setAttribute("data-count", cardsCount);
  const pick = symbols.slice(0, cardsCount / 2);
  const deck = [...pick, ...pick].sort(() => Math.random() - 0.5);

  deck.forEach(sym => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.sym = sym;

    card.innerHTML = `
      <div class="card-inner">
        <div class="front">${sym}</div>
        <div class="back">?</div>
      </div>
    `;

    card.addEventListener("click", () => flip(card));
    board.appendChild(card);
  });
}

function previewCards() {
  const cards = document.querySelectorAll(".card");
  cards.forEach(c => c.classList.add("flipped"));
  setTimeout(() => cards.forEach(c => c.classList.remove("flipped")), 1000);
}

/* ================= GAME LOGIC ================= */

function flip(card) {
  if (lock) return;
  if (card.classList.contains("flipped")) return;
  if (card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if (!first) {
    first = card;
  } else {
    second = card;
    moves++;
    document.getElementById("moves").innerText = moves;
    checkMatch();
  }
}

function checkMatch() {
  lock = true;

  if (first.dataset.sym === second.dataset.sym) {
    // MATCH
    first.classList.add("matched");
    second.classList.add("matched");

    score += 50;
    animateScore();
    resetTurn();

    if (!document.querySelector(".card:not(.matched)")) {
      levelComplete();
    }
  } else {
    // WRONG
    wrong++;

    if (wrong >= 3) {
      showHint();   // show hint
      wrong = 0;
    }

    setTimeout(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      resetTurn();
    }, 1000);
  }
}

function resetTurn() {
  first = null;
  second = null;
  lock = false;
}

/* ================= SCORE ================= */

function animateScore() {
  let el = document.getElementById("score");
  let start = parseInt(el.innerText);
  let end = score;

  let i = setInterval(() => {
    start += 5;
    el.innerText = start;
    if (start >= end) clearInterval(i);
  }, 20);
}

/* ================= HINT (FIXED & WORKING) ================= */

function showHint() {
  const cards = Array.from(document.querySelectorAll(".card"));
  const map = {};
  let pair = null;

  for (let card of cards) {
    if (card.classList.contains("matched")) continue;

    const sym = card.dataset.sym;
    if (map[sym]) {
      pair = [map[sym], card];
      break;
    }
    map[sym] = card;
  }

  if (!pair) {
    lock = false;
    return;
  }

  pair.forEach(card => card.classList.add("flipped"));

  setTimeout(() => {
    pair.forEach(card => {
      if (!card.classList.contains("matched")) {
        card.classList.remove("flipped");
      }
    });
    lock = false;
  }, 2000);
}

/* ================= LEVEL COMPLETE ================= */

function levelComplete() {
  clearInterval(timerInt);
  winSound.play();
  levelScoreText.innerText = "+50 POINTS";
  winOverlay.classList.remove("hidden");
}

function nextLevel() {
  winOverlay.classList.add("hidden");
  level++;
  cardsCount = Math.min(cardsCount + 2, 16);
  startLevel();
}

/* ================= GAME OVER ================= */

function endGame() {
  clearInterval(timerInt);
  gameOverSound.play();
  finalScoreText.innerText = `FINAL SCORE: ${score}`;
  gameOver.classList.remove("hidden");
}

/* ================= THEME ================= */

function toggleTheme() {
  document.body.classList.toggle("light");
  const btn = document.querySelector(".theme-btn");
  btn.textContent = document.body.classList.contains("light") ? "🌞" : "🌙";
}

function exitGame() {
  // Stop timer
  clearInterval(timerInt);

  // Play game over sound (optional)
  if (gameOverSound) gameOverSound.play();

  // Hide game board
  board.innerHTML = "";

  // Show final score
  finalScoreText.innerText = `TOTAL SCORE: ${score}`;

  // Show Game Over screen
  gameOver.classList.remove("hidden");
}
