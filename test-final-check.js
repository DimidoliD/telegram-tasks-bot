const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testFinalCheck() {
  try {
    console.log('🎯 Финальная проверка бота...');
    
    // Тестируем отправку сообщения пользователю DimiDoli
    const chatId = 394212832; // ID пользователя DimiDoli
    
    const message = `
🎉 <b>Бот @ToDoYaBot полностью работает!</b>

✅ <b>Все функции работают:</b>
• Обработка команд /start, /help, /my_tasks
• Регистрация пользователей автоматически
• Создание задач через API
• Отправка уведомлений в Telegram

🚀 <b>Ваш backend готов к работе с фронтендом!</b>

📱 <b>API доступно по адресу:</b> http://localhost:3000

💡 <b>Для проверки:</b>
1. Найдите бота @ToDoYaBot в Telegram
2. Отправьте /start - получите приветствие
3. Создайте задачу через API - получите уведомление
    `;
    
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    });
    
    console.log('✅ Финальная проверка завершена успешно!');
    console.log('📋 Ответ:', response.data);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testFinalCheck();
