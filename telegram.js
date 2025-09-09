const axios = require('axios');

// Конфигурация Telegram Bot API
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';
const TELEGRAM_API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

/**
 * Отправляет уведомление пользователю в Telegram
 * @param {number} telegramId - ID пользователя в Telegram
 * @param {string} message - Текст сообщения
 * @returns {Promise<Object>} - Результат отправки сообщения
 */
const notifyUser = async (telegramId, message) => {
  try {
    if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
      console.warn('TELEGRAM_BOT_TOKEN не настроен. Уведомление не отправлено.');
      return { success: false, error: 'Bot token not configured' };
    }

    const response = await axios.post(`${TELEGRAM_API_URL}/sendMessage`, {
      chat_id: telegramId,
      text: message,
      parse_mode: 'HTML'
    });

    console.log(`Уведомление отправлено пользователю ${telegramId}:`, message);
    return { success: true, data: response.data };
  } catch (error) {
    const errorData = error.response?.data;
    const errorMessage = errorData?.description || error.message;
    
    // Если пользователь не начал диалог с ботом, не считаем это критической ошибкой
    if (errorData?.error_code === 403 && errorMessage.includes('bot was blocked by the user')) {
      console.log(`⚠️ Пользователь ${telegramId} заблокировал бота`);
      return { success: false, error: 'User blocked bot' };
    }
    
    if (errorData?.error_code === 400 && errorMessage.includes('chat not found')) {
      console.log(`⚠️ Пользователь ${telegramId} не начал диалог с ботом`);
      return { success: false, error: 'User not started chat' };
    }
    
    console.error('Ошибка отправки уведомления:', errorData || error.message);
    return { 
      success: false, 
      error: errorMessage
    };
  }
};

/**
 * Отправляет уведомление о новой задаче
 * @param {number} assigneeId - ID исполнителя задачи
 * @param {Object} task - Данные задачи
 * @returns {Promise<Object>} - Результат отправки уведомления
 */
const notifyNewTask = async (assigneeId, task) => {
  const message = `
🎯 <b>Новая задача назначена!</b>

📝 <b>Название:</b> ${task.title}
📋 <b>Описание:</b> ${task.description || 'Без описания'}
⏰ <b>Срок:</b> ${task.deadline || 'Не указан'}
👤 <b>От:</b> @${task.creator_username || 'Неизвестно'}

Статус: <b>Ожидает принятия</b>
  `;

  return await notifyUser(assigneeId, message);
};

/**
 * Отправляет уведомление об изменении статуса задачи
 * @param {number} creatorId - ID создателя задачи
 * @param {Object} task - Данные задачи
 * @param {string} newStatus - Новый статус
 * @returns {Promise<Object>} - Результат отправки уведомления
 */
const notifyStatusChange = async (creatorId, task, newStatus) => {
  const statusEmoji = {
    'accepted': '✅',
    'rejected': '❌',
    'done': '🎉'
  };

  const statusText = {
    'accepted': 'принята',
    'rejected': 'отклонена',
    'done': 'выполнена'
  };

  const message = `
${statusEmoji[newStatus]} <b>Задача "${task.title}" ${statusText[newStatus]}</b>

👤 <b>Исполнитель:</b> @${task.assignee_username || 'Неизвестно'}
📅 <b>Дата изменения:</b> ${new Date().toLocaleString('ru-RU')}
  `;

  return await notifyUser(creatorId, message);
};

module.exports = {
  notifyUser,
  notifyNewTask,
  notifyStatusChange
};
