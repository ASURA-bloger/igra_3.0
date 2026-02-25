const expressionEl = document.getElementById("taskExpression");
const fieldEl = document.getElementById("taskField");
const answersGrid = document.getElementById("answersGrid");
const progressFill = document.getElementById("progressFill");

let correctAnswer;
let score = Number(localStorage.getItem("score")) || 0;
let level = Number(localStorage.getItem("level")) || 1;
let highScore = Number(localStorage.getItem("highScore")) || 0;

let timeLeft = 30;
let timerInterval;
let progress = 100;

init();

function init() {
  createTopInfo();
  startGame();
}

function createTopInfo() {
  const header = document.querySelector(".header__text");
  const stats = document.createElement("div");
  stats.className = "stats";
  stats.innerHTML = `
    <span>Очки: <b id="score">${score}</b></span>
    <span>Уровень: <b id="level">${level}</b></span>
    <span>Рекорд: <b id="highScore">${highScore}</b></span>
  `;
  header.appendChild(stats);
}

function startGame() {
  timeLeft = 30;
  progress = 100;
  updateProgress();
  generateTask();
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    timeLeft -= 0.25;
    progress = (timeLeft / 30) * 100;
    updateProgress();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      alert(`Время вышло! Очки: ${score}`);
      resetGame();
    }
  }, 250);
}

function updateProgress() {
  progressFill.style.width = `${progress}%`;
}

/* ===== ВЫЧИТАНИЕ ===== */
function generateTask() {
  const max = level * 10;

  let a = Math.floor(Math.random() * max) + 1;
  let b = Math.floor(Math.random() * max) + 1;

  if (b > a) [a, b] = [b, a]; // без отрицательных

  correctAnswer = a - b;
  expressionEl.textContent = `${a} − ${b} =`;
  fieldEl.textContent = "";

  generateAnswers(correctAnswer);
}

function generateAnswers(correct) {
  answersGrid.innerHTML = "";
  const answers = new Set([correct]);
  let attempts = 0; // ограничение, чтобы не зависало

  while (answers.size < 6 && attempts < 50) {
    const fake = correct + Math.floor(Math.random() * 15 - 7);
    if (fake >= 0) answers.add(fake);
    attempts++;
  }

  [...answers]
    .sort(() => Math.random() - 0.5)
    .forEach(num => {
      const btn = document.createElement("button");
      btn.className = "btn";
      btn.textContent = num;
      btn.onclick = () => checkAnswer(btn, num);
      answersGrid.appendChild(btn);
    });
}

function checkAnswer(button, value) {
  if (value === correctAnswer) {
    playSound(true); // ✔ добавлен звук
    button.classList.add("btn--correct");
    fieldEl.textContent = value;

    score += 10;
    document.getElementById("score").textContent = score;

    if (score > highScore) {
      highScore = score;
      document.getElementById("highScore").textContent = highScore;
    }

    if (score % 50 === 0) {
      level++;
      document.getElementById("level").textContent = level;
    }

    saveProgress();
    setTimeout(generateTask, 500);
  } else {
    playSound(false); // ✔ добавлен звук
    button.classList.add("btn--wrong");
  }
}

function playSound(correct) {
  const audio = new Audio(
    correct
      ? "https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"
      : "https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"
  );
  audio.play();
}

function saveProgress() {
  localStorage.setItem("score", score);
  localStorage.setItem("level", level);
  localStorage.setItem("highScore", highScore);
}

function resetGame() {
  score = 0;
  level = 1;
  saveProgress();
  startGame();
}