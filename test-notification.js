const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testNotification() {
  try {
    console.log('📤 Тестирование отправки уведомления...');
    
    // Тестируем отправку сообщения пользователю DimiDoli
    const chatId = 394212832; // ID пользователя DimiDoli из логов
    
    const message = `
🎯 <b>Тестовое уведомление!</b>

Это тестовое сообщение для проверки работы бота.

📱 <b>Статус:</b> Бот работает корректно!
    `;
    
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    });
    
    console.log('✅ Уведомление отправлено успешно!');
    console.log('📋 Ответ:', response.data);
    
  } catch (error) {
    console.error('❌ Ошибка отправки уведомления:', error.response?.data || error.message);
  }
}

testNotification();
