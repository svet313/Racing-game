
// Инициализация игры
let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

let carWidth = 50;
let carHeight = 100;
let carX = canvas.width / 2 - carWidth / 2;
let carY = canvas.height - carHeight - 10;
let carSpeed = 5;

let obstacleWidth = 50;
let obstacleHeight = 50;
let obstacleSpeed = 3;
let obstacles = [];

let score = 0;
let experience = 0;

// Функция для отрисовки игровых объектов
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Отрисовка машины игрока
    ctx.fillStyle = "blue";
    ctx.fillRect(carX, carY, carWidth, carHeight);

    // Отрисовка препятствий
    ctx.fillStyle = "red";
    for (let i = 0; i < obstacles.length; i++) {
        ctx.fillRect(obstacles[i].x, obstacles[i].y, obstacleWidth, obstacleHeight);
    }

    // Отрисовка счета и опыта
    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 10, 30);
    ctx.fillText("Experience: " + experience, 10, 60);
}

// Функция для обновления игры
function update() {
    // Движение машины влево
    if (leftPressed && carX > 0) {
        carX -= carSpeed;
    }
    // Движение машины вправо
    if (rightPressed && carX < canvas.width - carWidth) {
        carX += carSpeed;
    }

    // Генерация препятствий
    if (Math.random() < 0.02) {
        let obstacleX = Math.random() * (canvas.width - obstacleWidth);
        let obstacleY = -obstacleHeight;
        obstacles.push({ x: obstacleX, y: obstacleY });
    }

    // Движение препятствий вниз
    for (let i = 0; i < obstacles.length; i++) {
        obstacles[i].y += obstacleSpeed;
        // Проверка на столкновение с машиной
        if (obstacles[i].y + obstacleHeight > carY && obstacles[i].y < carY + carHeight &&
            obstacles[i].x + obstacleWidth > carX && obstacles[i].x < carX + carWidth) {
            gameOver();
        }
        // Увеличение счета и опыта при обгоне препятствия
        if (obstacles[i].y > canvas.height) {
            score++;
            experience++;
            obstacles.splice(i, 1);
            i--;
        }
    }
}

// Функция окончания игры
function gameOver() {
    alert("Game Over! Score: " + score + ", Experience: " + experience);
    document.location.reload();
}

// Обработчики нажатия клавиш
let leftPressed = false;
let rightPressed = false;

document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

function keyDownHandler(e) {
    if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true;
    } else if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    }
}

function keyUpHandler(e) {
    if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    } else if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    }
}

// Цикл игры
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
