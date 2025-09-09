const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Создаем подключение к базе данных
const db = new sqlite3.Database(path.join(__dirname, 'tasks.db'));

// Создаем таблицы
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Таблица пользователей
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          telegram_id INTEGER UNIQUE NOT NULL,
          username TEXT
        )
      `, (err) => {
        if (err) {
          console.error('Ошибка создания таблицы users:', err);
          reject(err);
        } else {
          console.log('Таблица users создана/проверена');
        }
      });

      // Таблица задач
      db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          deadline TEXT,
          creator_id INTEGER NOT NULL,
          assignee_id INTEGER NOT NULL,
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (creator_id) REFERENCES users (telegram_id),
          FOREIGN KEY (assignee_id) REFERENCES users (telegram_id)
        )
      `, (err) => {
        if (err) {
          console.error('Ошибка создания таблицы tasks:', err);
          reject(err);
        } else {
          console.log('Таблица tasks создана/проверена');
          resolve();
        }
      });
    });
  });
};

// Функция для выполнения запросов
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Функция для выполнения запросов на изменение данных
const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

module.exports = {
  db,
  initDatabase,
  query,
  run
};
