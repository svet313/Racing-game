const registerButton = document.getElementById('registerButton');
const loginButton = document.getElementById('loginButton');
const startButton = document.getElementById('startButton');
const easyButton = document.getElementById('easyButton');
const mediumButton = document.getElementById('mediumButton');
const hardButton = document.getElementById('hardButton');
const restartButton = document.getElementById('restartButton');
const leaderboardButton = document.getElementById('leaderboardButton');
const closeLeaderboard = document.getElementById('closeLeaderboard');
const registerDiv = document.querySelector('.register');
const loginDiv = document.querySelector('.login');
const menu = document.querySelector('.menu');
const difficultyMenu = document.querySelector('.difficulty-menu');
const gameOverMenu = document.querySelector('.game-over');
const leaderboardContainer = document.getElementById('leaderboardContainer');
const leaderboardContent = document.getElementById('leaderboardContent');
const gameCanvas = document.getElementById('gameCanvas');
const ctx = gameCanvas.getContext('2d');

const background = new Image();
const car = new Image();
const enemycar = new Image();

background.src = 'png/background.png';
car.src = 'png/car.png';
enemycar.src = 'png/enemycar1.png';

ctx.font = '30px arial';
ctx.fillStyle = 'black';

// Adjust canvas to full screen
function resizeCanvas() {
    gameCanvas.width = window.innerWidth;
    gameCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function calcTroublePosition() {
    const roadWidth = gameCanvas.width - 1000; // Ширина дороги: ширина экрана минус 500 пикселей с каждой стороны
    const roadStart = 500; // Левая граница дороги (500 пикселей от левого края)
    return roadStart + Math.random() * roadWidth;
}


let carPosition = gameCanvas.width / 2;
let yTrouble = 0;
let xTrouble = calcTroublePosition();
let animation;
let score = 0;
let currentDifficulty = null;
let currentUser = null;

// Difficulty settings
let difficultySettings = {
    easy: { enemyCarSpeed: 4, koefficent: 1 },
    medium: { enemyCarSpeed: 4, koefficent: 2 },
    hard: { enemyCarSpeed: 5, koefficent: 3 }
};

// ====== Server functions ======

// Register user
async function registerUser(username) {
    try {
        const response = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
        });
        const data = await response.json();
        if (data.success) {
            currentUser = username;
            registerDiv.style.display = 'none';
            loginDiv.style.display = 'none';
            menu.style.display = 'block';
            getLeaderboard();
        } else {
            alert(data.message);
        }
    } catch (err) {
        console.error('Registration error:', err);
    }
}

// Login user
async function loginUser(username) {
    try {
        const response = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
        });
        const data = await response.json();
        if (data.success) {
            currentUser = username;
            registerDiv.style.display = 'none';
            loginDiv.style.display = 'none';
            menu.style.display = 'block';
            getLeaderboard();
        } else {
            alert(data.message);
        }
    } catch (err) {
        console.error('Login error:', err);
    }
}

// Submit game score
async function submitScore(score) {
    try {
        await fetch('http://localhost:3000/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: currentUser, score }),
        });
        getLeaderboard();
    } catch (err) {
        console.error('Score submission error:', err);
    }
}

// Fetch leaderboard
async function getLeaderboard() {
    try {
        const response = await fetch('http://localhost:3000/leaderboard');
        const leaderboard = await response.json();
        displayLeaderboard(leaderboard);
    } catch (err) {
        console.error('Leaderboard fetch error:', err);
    }
}

// Display leaderboard
function displayLeaderboard(leaderboard) {
    leaderboardContent.innerHTML = '';
    leaderboard.forEach((entry, index) => {
        const li = document.createElement('li');
        li.textContent = `${index + 1}. ${entry.username} - ${entry.score}`;
        leaderboardContent.appendChild(li);
    });
}

// Toggle leaderboard visibility
leaderboardButton.addEventListener('click', () => {
    leaderboardContainer.style.display = 'block';
    getLeaderboard();
});

closeLeaderboard.addEventListener('click', () => {
    leaderboardContainer.style.display = 'none';
});

// ====== Event handlers ======

registerButton.addEventListener('click', () => {
    const username = document.getElementById('registerusername').value.trim();
    if (username) {
        registerUser(username);
    } else {
        alert('Please enter a username');
    }
});

loginButton.addEventListener('click', () => {
    const username = document.getElementById('loginusername').value.trim();
    if (username) {
        loginUser(username);
    } else {
        alert('Please enter a username');
    }
});

startButton.addEventListener('click', () => {
    menu.style.display = 'none';
    difficultyMenu.style.display = 'block';
});

easyButton.addEventListener('click', () => prestartGame('easy'));
mediumButton.addEventListener('click', () => prestartGame('medium'));
hardButton.addEventListener('click', () => prestartGame('hard'));

restartButton.addEventListener('click', () => {
    gameOverMenu.style.display = 'none';
    menu.style.display = 'block';
    gameCanvas.style.display = 'none';
    location.reload();
});

// ====== Game logic ======

function prestartGame(difficulty) {
    currentDifficulty = difficultySettings[difficulty];
    difficultyMenu.style.display = 'none';
    gameCanvas.style.display = 'block';
    StartGame();
}

function StartGame() {
    let enemyCarSpeed = currentDifficulty.enemyCarSpeed;
    let koefficent = currentDifficulty.koefficent;

    function drawScene() {
        ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
        ctx.drawImage(background, 0, 0, gameCanvas.width, gameCanvas.height);
        ctx.drawImage(car, carPosition, gameCanvas.height - 350, 175, 300);
    }

    function moveCarLeft() {
        if (carPosition > 430) {
            carPosition -= 30;
        }
    }

    function moveCarRight() {
        if (carPosition < gameCanvas.width - 560) {
            carPosition += 30;
        }
    }

    function moveCar(event) {
        if (event.key === 'a') {
            moveCarLeft();
        } else if (event.key === 'd') {
            moveCarRight();
        }
        drawScene();
    }

    function drawScore() {
        ctx.fillStyle = 'black';
        ctx.font = '35px arial';
        ctx.fillText(`Score: ${score}`, 1333, 40);
    }

    function drawTrouble() {
        ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
        drawScene();
        drawScore();//размеры и отрисовка машины встречной
        ctx.drawImage(enemycar, xTrouble, yTrouble, 175, 300);
        yTrouble += enemyCarSpeed;
        if (yTrouble > gameCanvas.height) {
            yTrouble = -300;
            xTrouble = calcTroublePosition();
            score += koefficent;
        }

        animation = requestAnimationFrame(drawTrouble);
        if (
            carPosition < xTrouble + 150 &&
            carPosition + 150 > xTrouble &&
            yTrouble + 400 > gameCanvas.height - 200
        ) {
            cancelAnimationFrame(animation);
            alert(`Game Over! Your score: ${score}`);
            submitScore(score);
            gameCanvas.style.display = 'none';
            gameOverMenu.style.display = 'block';
        }
    }

    document.addEventListener('keypress', moveCar);
    drawTrouble();
}
