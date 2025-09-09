# Telegram Tasks Bot Backend

Backend для Telegram Mini App "Задачи" на Node.js + Express + SQLite.

## 🚀 Быстрый старт

### Локальный запуск
```bash
# Установка зависимостей
npm install

# Создание .env файла
cp env.example .env

# Запуск сервера
npm start
```

### Деплой на Railway
1. Зайдите на [railway.app](https://railway.app)
2. Создайте новый проект
3. Подключите GitHub репозиторий
4. Railway автоматически задеплоит

## 📁 Структура проекта

- `bot-simple.js` - Основной сервер с API и ботом
- `db.js` - Подключение к SQLite и создание таблиц
- `routes/users.js` - API для пользователей
- `routes/tasks.js` - API для задач
- `telegram.js` - Интеграция с Telegram Bot API

## 🔧 API Endpoints

- `POST /users` - Регистрация пользователя
- `GET /users` - Получить всех пользователей
- `GET /users/:telegram_id` - Получить пользователя по ID
- `POST /tasks` - Создать задачу
- `GET /tasks?assignee_id=<telegram_id>` - Получить задачи пользователя
- `POST /tasks/:id/status` - Изменить статус задачи

## 🤖 Telegram Bot

Бот автоматически:
- Регистрирует пользователей при первом обращении
- Отправляет уведомления о новых задачах
- Уведомляет об изменении статуса задач

## 📝 Переменные окружения

Создайте файл `.env`:
```
TELEGRAM_BOT_TOKEN=your_bot_token_here
PORT=3000
```

## 🛠 Технологии

- Node.js
- Express.js
- SQLite
- Telegram Bot API
- CORS