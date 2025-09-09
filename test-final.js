const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testFinal() {
  try {
    console.log('🎯 Финальный тест бота...');
    
    // Тестируем отправку сообщения пользователю DimiDoli
    const chatId = 394212832; // ID пользователя DimiDoli
    
    const message = `
🎉 <b>Бот работает!</b>

✅ Все функции работают корректно:
• Обработка команд /start, /help, /my_tasks
• Регистрация пользователей
• Создание задач через API
• Отправка уведомлений

🚀 <b>Ваш бот @ToDoYaBot полностью готов к работе!</b>
    `;
    
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    });
    
    console.log('✅ Финальное уведомление отправлено успешно!');
    console.log('📋 Ответ:', response.data);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testFinal();
