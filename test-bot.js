const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testBot() {
  try {
    console.log('🤖 Тестирование бота...');
    
    // Получаем информацию о боте
    const botInfo = await axios.get(`${API_URL}/getMe`);
    console.log('✅ Информация о боте:', botInfo.data.result);
    
    // Получаем последние обновления
    const updates = await axios.get(`${API_URL}/getUpdates`);
    console.log('📨 Последние обновления:', updates.data.result.length);
    
    if (updates.data.result.length > 0) {
      console.log('📋 Последнее сообщение:', updates.data.result[updates.data.result.length - 1]);
    }
    
    // Проверяем webhook
    const webhookInfo = await axios.get(`${API_URL}/getWebhookInfo`);
    console.log('🔗 Webhook info:', webhookInfo.data.result);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testBot();
