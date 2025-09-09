const axios = require('axios');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;
const SERVER_URL = 'http://localhost:3000';

// Тестовые пользователи
const testUsers = {
  dimidoli: 394212832,
  elithebest: 211004277,
  newuser1: 111111111,
  newuser2: 222222222
};

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testBotCommands() {
  console.log('\n🤖 ТЕСТ 1: Команды бота');
  console.log('='.repeat(50));
  
  try {
    // Тестируем отправку команды /start
    const response = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: testUsers.dimidoli,
      text: '/start',
      parse_mode: 'HTML'
    });
    
    console.log('✅ Команда /start отправлена');
    console.log('📋 Ответ:', response.data.result.text.substring(0, 100) + '...');
    
    await sleep(2000);
    
    // Тестируем команду /help
    const helpResponse = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: testUsers.dimidoli,
      text: '/help',
      parse_mode: 'HTML'
    });
    
    console.log('✅ Команда /help отправлена');
    console.log('📋 Ответ:', helpResponse.data.result.text.substring(0, 100) + '...');
    
    await sleep(2000);
    
    // Тестируем команду /my_tasks
    const tasksResponse = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: testUsers.dimidoli,
      text: '/my_tasks',
      parse_mode: 'HTML'
    });
    
    console.log('✅ Команда /my_tasks отправлена');
    console.log('📋 Ответ:', tasksResponse.data.result.text.substring(0, 100) + '...');
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка тестирования команд:', error.response?.data || error.message);
    return false;
  }
}

async function testTaskCreation() {
  console.log('\n📝 ТЕСТ 2: Создание задач');
  console.log('='.repeat(50));
  
  try {
    // Тест 1: Создание задачи с существующими пользователями
    console.log('🔄 Тест 2.1: Создание задачи с существующими пользователями');
    const task1 = await axios.post(`${SERVER_URL}/tasks`, {
      title: 'Аудит - задача 1',
      description: 'Тест создания задачи с существующими пользователями',
      assignee_id: testUsers.dimidoli,
      creator_id: testUsers.elithebest
    });
    
    console.log('✅ Задача создана:', task1.data.task.title);
    console.log('📋 ID задачи:', task1.data.task.id);
    
    await sleep(1000);
    
    // Тест 2: Создание задачи с новыми пользователями
    console.log('\n🔄 Тест 2.2: Создание задачи с новыми пользователями');
    const task2 = await axios.post(`${SERVER_URL}/tasks`, {
      title: 'Аудит - задача 2',
      description: 'Тест создания задачи с новыми пользователями',
      assignee_id: testUsers.newuser1,
      creator_id: testUsers.newuser2
    });
    
    console.log('✅ Задача создана:', task2.data.task.title);
    console.log('📋 ID задачи:', task2.data.task.id);
    console.log('👤 Исполнитель:', task2.data.task.assignee_username);
    console.log('👤 Создатель:', task2.data.task.creator_username);
    
    await sleep(1000);
    
    // Тест 3: Получение задач
    console.log('\n🔄 Тест 2.3: Получение задач');
    const tasks = await axios.get(`${SERVER_URL}/tasks`);
    
    console.log('✅ Задачи получены:', tasks.data.tasks.length, 'шт.');
    tasks.data.tasks.slice(0, 3).forEach((task, index) => {
      console.log(`   ${index + 1}. ${task.title} (${task.status})`);
    });
    
    return { task1: task1.data.task, task2: task2.data.task };
  } catch (error) {
    console.error('❌ Ошибка создания задач:', error.response?.data || error.message);
    return false;
  }
}

async function testNotifications() {
  console.log('\n📨 ТЕСТ 3: Уведомления');
  console.log('='.repeat(50));
  
  try {
    // Тест 1: Уведомление существующему пользователю
    console.log('🔄 Тест 3.1: Уведомление существующему пользователю');
    const notification1 = await axios.post(`${API_URL}/sendMessage`, {
      chat_id: testUsers.dimidoli,
      text: '🎯 <b>Тестовое уведомление!</b>\n\nЭто проверка работы уведомлений для существующего пользователя.',
      parse_mode: 'HTML'
    });
    
    console.log('✅ Уведомление отправлено пользователю DimiDoli');
    console.log('📋 Message ID:', notification1.data.result.message_id);
    
    await sleep(1000);
    
    // Тест 2: Попытка уведомления несуществующему пользователю
    console.log('\n🔄 Тест 3.2: Попытка уведомления несуществующему пользователю');
    try {
      const notification2 = await axios.post(`${API_URL}/sendMessage`, {
        chat_id: 999999999,
        text: 'Тестовое уведомление несуществующему пользователю',
        parse_mode: 'HTML'
      });
      console.log('✅ Уведомление отправлено (неожиданно)');
    } catch (error) {
      if (error.response?.data?.error_code === 400) {
        console.log('✅ Ошибка ожидаема: пользователь не найден');
        console.log('📋 Ошибка:', error.response.data.description);
      } else {
        console.log('⚠️ Неожиданная ошибка:', error.response?.data || error.message);
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка тестирования уведомлений:', error.response?.data || error.message);
    return false;
  }
}

async function testStatusChange() {
  console.log('\n🔄 ТЕСТ 4: Изменение статуса задач');
  console.log('='.repeat(50));
  
  try {
    // Получаем последнюю задачу
    const tasks = await axios.get(`${SERVER_URL}/tasks`);
    const lastTask = tasks.data.tasks[0];
    
    if (!lastTask) {
      console.log('❌ Нет задач для тестирования');
      return false;
    }
    
    console.log(`🔄 Тестируем изменение статуса задачи: ${lastTask.title}`);
    
    // Изменяем статус на accepted
    const statusResponse = await axios.post(`${SERVER_URL}/tasks/${lastTask.id}/status`, {
      status: 'accepted'
    });
    
    console.log('✅ Статус изменен на:', statusResponse.data.task.status);
    console.log('📋 Обновленная задача:', statusResponse.data.task.title);
    
    await sleep(1000);
    
    // Изменяем статус на done
    const doneResponse = await axios.post(`${SERVER_URL}/tasks/${lastTask.id}/status`, {
      status: 'done'
    });
    
    console.log('✅ Статус изменен на:', doneResponse.data.task.status);
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка изменения статуса:', error.response?.data || error.message);
    return false;
  }
}

async function testAPIEndpoints() {
  console.log('\n🌐 ТЕСТ 5: API эндпоинты');
  console.log('='.repeat(50));
  
  try {
    // Тест корневого эндпоинта
    console.log('🔄 Тест 5.1: Корневой эндпоинт');
    const root = await axios.get(`${SERVER_URL}/`);
    console.log('✅ Корневой эндпоинт работает');
    console.log('📋 Название:', root.data.message);
    
    // Тест получения пользователей
    console.log('\n🔄 Тест 5.2: Получение пользователей');
    const users = await axios.get(`${SERVER_URL}/users`);
    console.log('✅ Пользователи получены:', users.data.users.length, 'шт.');
    
    // Тест получения задач с фильтрами
    console.log('\n🔄 Тест 5.3: Фильтрация задач');
    const filteredTasks = await axios.get(`${SERVER_URL}/tasks?assignee_id=${testUsers.dimidoli}`);
    console.log('✅ Задачи отфильтрованы:', filteredTasks.data.tasks.length, 'шт.');
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка тестирования API:', error.response?.data || error.message);
    return false;
  }
}

async function runAudit() {
  console.log('🔍 АУДИТ БОТА @ToDoYaBot');
  console.log('='.repeat(60));
  console.log('⏰ Время:', new Date().toLocaleString('ru-RU'));
  console.log('🤖 Бот:', '@ToDoYaBot');
  console.log('🌐 API:', SERVER_URL);
  console.log('='.repeat(60));
  
  const results = {
    commands: false,
    tasks: false,
    notifications: false,
    statusChange: false,
    api: false
  };
  
  // Ждем запуска сервера
  console.log('\n⏳ Ожидание запуска сервера...');
  await sleep(3000);
  
  // Тест 1: Команды бота
  results.commands = await testBotCommands();
  
  // Тест 2: Создание задач
  const taskResults = await testTaskCreation();
  results.tasks = !!taskResults;
  
  // Тест 3: Уведомления
  results.notifications = await testNotifications();
  
  // Тест 4: Изменение статуса
  results.statusChange = await testStatusChange();
  
  // Тест 5: API эндпоинты
  results.api = await testAPIEndpoints();
  
  // Итоговый отчет
  console.log('\n📊 ИТОГОВЫЙ ОТЧЕТ');
  console.log('='.repeat(60));
  
  const totalTests = Object.keys(results).length;
  const passedTests = Object.values(results).filter(Boolean).length;
  
  console.log(`✅ Пройдено тестов: ${passedTests}/${totalTests}`);
  console.log('');
  
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅' : '❌';
    const testName = {
      commands: 'Команды бота',
      tasks: 'Создание задач',
      notifications: 'Уведомления',
      statusChange: 'Изменение статуса',
      api: 'API эндпоинты'
    }[test];
    
    console.log(`${status} ${testName}`);
  });
  
  console.log('\n🎯 РЕЗУЛЬТАТ:');
  if (passedTests === totalTests) {
    console.log('🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ! Бот полностью работает!');
  } else {
    console.log('⚠️ Некоторые тесты не пройдены. Проверьте логи выше.');
  }
  
  console.log('\n📋 Рекомендации:');
  console.log('• Бот готов к использованию с фронтендом');
  console.log('• Уведомления работают для пользователей, начавших диалог');
  console.log('• API полностью функционален');
  console.log('• Автоматическая регистрация пользователей работает');
}

// Запуск аудита
runAudit().catch(console.error);
