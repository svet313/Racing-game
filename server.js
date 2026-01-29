const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const app = express();

app.use(cors());
app.use(bodyParser.json());

// Подключение к базе данных SQLite
const db = new sqlite3.Database('./leaderboard.db');

// Создание таблиц, если их еще нет
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        username TEXT PRIMARY KEY,
        bestScore INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS leaderboard (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        score INTEGER,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// Регистрация пользователя
app.post('/register', (req, res) => {
    const { username } = req.body;
    db.run(
        `INSERT INTO users (username) VALUES (?)`,
        [username],
        function (err) {
            if (err) {
                if (err.code === 'SQLITE_CONSTRAINT') {
                    return res.status(400).json({ success: false, message: 'User already exists.' });
                }
                return res.status(500).json({ success: false, message: 'Database error.' });
            }
            res.json({ success: true });
        }
    );
});

// Логин пользователя
app.post('/login', (req, res) => {
    const { username } = req.body;
    db.get(
        `SELECT * FROM users WHERE username = ?`,
        [username],
        (err, row) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error.' });
            if (!row) return res.status(400).json({ success: false, message: 'User not found.' });
            res.json({ success: true });
        }
    );
});

// Сохранение результата игры
app.post('/score', (req, res) => {
    const { username, score } = req.body;
    db.get(
        `SELECT bestScore FROM users WHERE username = ?`,
        [username],
        (err, row) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error.' });
            if (!row) return res.status(400).json({ success: false, message: 'User not found.' });

            const bestScore = row.bestScore;
            if (score > bestScore) {
                db.run(
                    `UPDATE users SET bestScore = ? WHERE username = ?`,
                    [score, username],
                    (err) => {
                        if (err) return res.status(500).json({ success: false, message: 'Database error.' });
                    }
                );
            }

            db.run(
                `INSERT INTO leaderboard (username, score) VALUES (?, ?)`,
                [username, score],
                (err) => {
                    if (err) return res.status(500).json({ success: false, message: 'Database error.' });
                    res.json({ success: true });
                }
            );
        }
    );
});

// Получение таблицы лидеров
app.get('/leaderboard', (req, res) => {
    db.all(
        `SELECT username, MAX(score) as score FROM leaderboard GROUP BY username ORDER BY score DESC LIMIT 10`,
        [],
        (err, rows) => {
            if (err) return res.status(500).json({ success: false, message: 'Database error.' });
            res.json(rows);
        }
    );
});

// Запуск сервера
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
