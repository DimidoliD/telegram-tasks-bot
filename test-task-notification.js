const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testTaskNotification() {
  try {
    console.log('📤 Тестирование уведомления о новой задаче...');
    
    // Тестируем отправку уведомления о новой задаче
    const assigneeId = 394212832; // DimiDoli
    const task = {
      title: 'Тестовая задача для уведомления',
      description: 'Описание тестовой задачи',
      deadline: '2024-01-01',
      creator_username: 'testuser'
    };
    
    const message = `
🎯 <b>Новая задача назначена!</b>

📝 <b>Название:</b> ${task.title}
📋 <b>Описание:</b> ${task.description || 'Без описания'}
⏰ <b>Срок:</b> ${task.deadline || 'Не указан'}
👤 <b>От:</b> @${task.creator_username || 'Неизвестно'}

Статус: <b>Ожидает принятия</b>
    `;
    
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: assigneeId,
      text: message,
      parse_mode: 'HTML'
    });
    
    console.log('✅ Уведомление о задаче отправлено успешно!');
    console.log('📋 Ответ:', response.data);
    
  } catch (error) {
    console.error('❌ Ошибка отправки уведомления о задаче:', error.response?.data || error.message);
  }
}

testTaskNotification();
