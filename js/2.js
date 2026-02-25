const expressionEl = document.getElementById("taskExpression");
const fieldEl = document.getElementById("taskField");
const answersGrid = document.getElementById("answersGrid");
const progressFill = document.getElementById("progressFill");
const modeButtons = document.querySelectorAll(".mode-btn");

let correctAnswer,
    score = Number(localStorage.getItem("score")) || 0,
    level = Number(localStorage.getItem("level")) || 1,
    highScore = Number(localStorage.getItem("highScore")) || 0,
    timeLeft = 30,
    timerInterval,
    mode = "timed",
    progress = 100;

init();

function init() {
    createTopInfo();
    setupModeButtons();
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

function setupModeButtons() {
    modeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            modeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            mode = btn.dataset.mode;
            resetGame();
        });
    });
}

function startGame() {
    timeLeft = mode === "timed" ? 30 : 0;
    progress = 100;
    updateProgress();
    generateTask();
    clearInterval(timerInterval);

    if (mode === "timed") {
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
}

function updateProgress() {
    progressFill.style.width = mode === "timed" ? `${progress}%` : "100%";
}

/* ===== ДЕЛЕНИЕ ===== */
function generateTask() {
    const max = level * 5;

    // Сначала выбираем правильный ответ
    const answer = Math.floor(Math.random() * max) + 1;
    // Потом делитель
    const b = Math.floor(Math.random() * max) + 1;
    // И делимое
    const a = answer * b;

    correctAnswer = answer;
    expressionEl.textContent = `${a} ÷ ${b} =`;
    fieldEl.textContent = "";

    generateAnswers(correctAnswer);
}

function generateAnswers(correct) {
    answersGrid.innerHTML = "";
    const answers = new Set([correct]);
    let attempts = 0;

    while (answers.size < 6 && attempts < 50) { // ограничение, чтобы не зависало
        let fake = correct + Math.floor(Math.random() * 11 - 5); // ±5 вокруг правильного
        if (fake > 0 && !answers.has(fake)) answers.add(fake);
        attempts++;
    }

    [...answers].sort(() => Math.random() - 0.5).forEach(num => {
        const btn = document.createElement("button");
        btn.className = "btn";
        btn.textContent = num;
        btn.addEventListener("click", () => checkAnswer(btn, num));
        answersGrid.appendChild(btn);
    });
}

function checkAnswer(button, value) {
    if (value === correctAnswer) {
        playSound(true);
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
        playSound(false);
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