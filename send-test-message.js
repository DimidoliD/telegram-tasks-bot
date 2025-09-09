const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function sendTestMessage() {
  try {
    console.log('📤 Отправка тестового сообщения...');
    
    // Отправляем сообщение боту (это должно вызвать /start)
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: 123456789, // Замените на ваш реальный chat_id
      text: 'Тестовое сообщение для проверки бота'
    });
    
    console.log('✅ Сообщение отправлено:', response.data);
    
  } catch (error) {
    console.error('❌ Ошибка отправки сообщения:', error.response?.data || error.message);
  }
}

// Получаем chat_id из аргументов командной строки
const chatId = process.argv[2];
if (chatId) {
  sendTestMessage();
} else {
  console.log('Использование: node send-test-message.js <chat_id>');
  console.log('Пример: node send-test-message.js 123456789');
}
