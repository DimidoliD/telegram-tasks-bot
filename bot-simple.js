const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const { initDatabase, query, run } = require('./db');
const usersRoutes = require('./routes/users');
const tasksRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

// Telegram Bot API
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

// Функция для отправки сообщений в Telegram
const sendMessage = async (chatId, text) => {
  try {
    const response = await axios.post(`${TELEGRAM_API_URL}/sendMessage`, {
      chat_id: chatId,
      text: text,
      parse_mode: 'HTML'
    });
    console.log(`✅ Сообщение отправлено в чат ${chatId}`);
    return response.data;
  } catch (error) {
    console.error('❌ Ошибка отправки сообщения:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};

// Функция для регистрации пользователя если его нет
const registerUserIfNotExists = async (telegramId, username, chatId) => {
  try {
    const existingUser = await query(
      'SELECT * FROM users WHERE telegram_id = ?',
      [telegramId]
    );

    if (existingUser.length === 0) {
      await run(
        'INSERT INTO users (telegram_id, username) VALUES (?, ?)',
        [telegramId, username || null]
      );
      console.log(`✅ Пользователь ${username} (${telegramId}) зарегистрирован`);
    }
  } catch (error) {
    console.error('❌ Ошибка регистрации пользователя:', error);
  }
};

// Функция для показа задач пользователя
const showUserTasks = async (chatId, userId) => {
  try {
    const tasks = await query(`
      SELECT t.*, 
             c.username as creator_username,
             a.username as assignee_username
      FROM tasks t
      LEFT JOIN users c ON t.creator_id = c.telegram_id
      LEFT JOIN users a ON t.assignee_id = a.telegram_id
      WHERE t.assignee_id = ? OR t.creator_id = ?
      ORDER BY t.created_at DESC
      LIMIT 10
    `, [userId, userId]);

    if (tasks.length === 0) {
      await sendMessage(chatId, '📝 У вас пока нет задач.\n\nСоздайте первую задачу через Mini App!');
      return;
    }

    let message = '📋 <b>Ваши задачи:</b>\n\n';
    
    tasks.forEach((task, index) => {
      const statusEmoji = {
        'pending': '⏳',
        'accepted': '✅',
        'rejected': '❌',
        'done': '🎉'
      };
      
      const role = task.assignee_id == userId ? 'Исполнитель' : 'Создатель';
      const otherUser = task.assignee_id == userId ? task.creator_username : task.assignee_username;
      
      message += `${index + 1}. ${statusEmoji[task.status]} <b>${task.title}</b>\n`;
      message += `   ${role}: @${otherUser || 'Неизвестно'}\n`;
      message += `   Статус: ${task.status}\n`;
      if (task.deadline) {
        message += `   Срок: ${task.deadline}\n`;
      }
      message += '\n';
    });

    message += '💡 <i>Для управления задачами используйте Mini App</i>';
    
    await sendMessage(chatId, message);
  } catch (error) {
    console.error('❌ Ошибка получения задач пользователя:', error);
    await sendMessage(chatId, '❌ Ошибка при получении задач. Попробуйте позже.');
  }
};

// Функция для обработки сообщений
const handleMessage = async (message) => {
  const chatId = message.chat.id;
  const text = message.text;
  const username = message.from.username;
  const userId = message.from.id;
  
  console.log(`👤 Сообщение от ${username} (${userId}): ${text}`);
  
  // Обработка команды /start
  if (text === '/start') {
    // Регистрируем пользователя если его нет
    await registerUserIfNotExists(userId, username, chatId);
    
    // Отправляем приветственное сообщение
    await sendMessage(chatId, `
🎯 <b>Добро пожаловать в бот "Задачи"!</b>

Этот бот поможет вам управлять задачами в Telegram Mini App.

📱 <b>Как использовать:</b>
• Откройте Mini App для создания и управления задачами
• Получайте уведомления о новых задачах
• Отслеживайте статус выполнения

🚀 <b>Начните работу:</b>
Откройте Mini App и создайте свою первую задачу!
    `);
  }
  
  // Обработка команды /help
  else if (text === '/help') {
    await sendMessage(chatId, `
📚 <b>Помощь по боту "Задачи"</b>

<b>Команды:</b>
/start - Начать работу с ботом
/help - Показать эту справку
/my_tasks - Показать мои задачи

<b>Функции:</b>
• Создание и назначение задач
• Уведомления о новых задачах
• Отслеживание статуса выполнения
• Управление через Mini App

<b>Поддержка:</b>
Если у вас есть вопросы, обратитесь к администратору.
    `);
  }
  
  // Обработка команды /my_tasks
  else if (text === '/my_tasks') {
    await showUserTasks(chatId, userId);
  }
};

// Функция для получения обновлений
const getUpdates = async () => {
  try {
    const response = await axios.get(`${TELEGRAM_API_URL}/getUpdates`);
    const updates = response.data.result;
    
    if (updates && updates.length > 0) {
      console.log(`📨 Получено ${updates.length} обновлений`);
      
      for (const update of updates) {
        if (update.message) {
          await handleMessage(update.message);
        }
      }
      
      // Получаем ID последнего обновления
      const lastUpdateId = updates[updates.length - 1].update_id;
      
      // Подтверждаем получение обновлений
      await axios.get(`${TELEGRAM_API_URL}/getUpdates?offset=${lastUpdateId + 1}`);
    }
  } catch (error) {
    console.error('❌ Ошибка получения обновлений:', error.response?.data || error.message);
  }
};

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Инициализация базы данных
initDatabase()
  .then(() => {
    console.log('✅ База данных инициализирована');
  })
  .catch((error) => {
    console.error('❌ Ошибка инициализации базы данных:', error);
    process.exit(1);
  });

// Маршруты
app.use('/users', usersRoutes);
app.use('/tasks', tasksRoutes);

// Корневой маршрут
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Telegram Mini App "Задачи" - Backend API',
    version: '1.0.0',
    endpoints: {
      users: {
        'POST /users': 'Регистрация пользователя',
        'GET /users': 'Получить всех пользователей',
        'GET /users/:telegram_id': 'Получить пользователя по telegram_id'
      },
      tasks: {
        'POST /tasks': 'Создать задачу',
        'GET /tasks': 'Получить задачи (с фильтрами)',
        'GET /tasks/:id': 'Получить задачу по ID',
        'PUT /tasks/:id': 'Обновить задачу',
        'DELETE /tasks/:id': 'Удалить задачу',
        'POST /tasks/:id/status': 'Изменить статус задачи'
      }
    }
  });
});

// Обработка 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Маршрут не найден'
  });
});

// Обработка ошибок
app.use((error, req, res, next) => {
  console.error('❌ Ошибка сервера:', error);
  res.status(500).json({
    success: false,
    error: 'Внутренняя ошибка сервера'
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📱 API доступно по адресу: http://localhost:${PORT}`);
  console.log(`📚 Документация: http://localhost:${PORT}`);
  
  if (!process.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
    console.warn('⚠️  TELEGRAM_BOT_TOKEN не настроен. Уведомления не будут отправляться.');
    console.log('💡 Создайте файл .env и добавьте: TELEGRAM_BOT_TOKEN=your_bot_token_here');
  } else {
    console.log('✅ Telegram Bot Token настроен');
  }
});

// Запуск polling каждые 2 секунды
setInterval(getUpdates, 2000);

console.log('🤖 Polling запущен - бот будет отвечать на сообщения!');

module.exports = app;
