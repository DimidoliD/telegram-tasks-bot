const axios = require('axios');

async function testWebhook() {
  try {
    console.log('🧪 Тестирование webhook...');
    
    // Тестируем команду /start
    const startMessage = {
      message: {
        message_id: 1,
        from: {
          id: 123456789,
          username: 'testuser'
        },
        chat: {
          id: 123456789
        },
        text: '/start'
      }
    };
    
    console.log('📤 Отправляем /start...');
    const response1 = await axios.post('http://localhost:3000/webhook', startMessage);
    console.log('✅ Ответ на /start:', response1.status);
    
    // Тестируем команду /help
    const helpMessage = {
      message: {
        message_id: 2,
        from: {
          id: 123456789,
          username: 'testuser'
        },
        chat: {
          id: 123456789
        },
        text: '/help'
      }
    };
    
    console.log('📤 Отправляем /help...');
    const response2 = await axios.post('http://localhost:3000/webhook', helpMessage);
    console.log('✅ Ответ на /help:', response2.status);
    
    // Тестируем команду /my_tasks
    const tasksMessage = {
      message: {
        message_id: 3,
        from: {
          id: 123456789,
          username: 'testuser'
        },
        chat: {
          id: 123456789
        },
        text: '/my_tasks'
      }
    };
    
    console.log('📤 Отправляем /my_tasks...');
    const response3 = await axios.post('http://localhost:3000/webhook', tasksMessage);
    console.log('✅ Ответ на /my_tasks:', response3.status);
    
    console.log('🎉 Все тесты прошли успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testWebhook();
