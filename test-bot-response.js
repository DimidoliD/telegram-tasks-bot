const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function testBotResponse() {
  try {
    console.log('🤖 Тестирование ответа бота...');
    
    // Получаем информацию о боте
    const botInfo = await axios.get(`${API_URL}/getMe`);
    console.log('✅ Бот:', botInfo.data.result.first_name, `(@${botInfo.data.result.username})`);
    
    // Получаем последние обновления
    const updates = await axios.get(`${API_URL}/getUpdates`);
    console.log('📨 Обновлений в очереди:', updates.data.result.length);
    
    if (updates.data.result.length > 0) {
      console.log('📋 Последние обновления:');
      updates.data.result.forEach((update, index) => {
        if (update.message) {
          console.log(`  ${index + 1}. От: @${update.message.from.username} (${update.message.from.id})`);
          console.log(`     Текст: ${update.message.text}`);
          console.log(`     Чат: ${update.message.chat.id}`);
        }
      });
    } else {
      console.log('📝 Нет новых сообщений.');
      console.log('💡 Для тестирования:');
      console.log('   1. Найдите бота @ToDoYaBot в Telegram');
      console.log('   2. Отправьте ему /start');
      console.log('   3. Запустите этот скрипт снова');
    }
    
    // Проверяем webhook
    const webhookInfo = await axios.get(`${API_URL}/getWebhookInfo`);
    console.log('🔗 Webhook URL:', webhookInfo.data.result.url || 'Не настроен');
    console.log('📊 Ожидающих обновлений:', webhookInfo.data.result.pending_update_count);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testBotResponse();
