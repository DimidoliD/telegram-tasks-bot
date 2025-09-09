// Тест подключения к API
const BACKEND_URL = 'http://localhost:3000';

async function testConnection() {
  console.log('🔧 Тестирование подключения к Backend API...');
  
  try {
    // Тест 1: Проверка доступности сервера
    console.log('🔄 Тест 1: Проверка доступности сервера');
    const response = await fetch(`${BACKEND_URL}/`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Сервер доступен!');
    console.log('📋 Ответ сервера:', data.message);
    
    // Тест 2: Проверка CORS
    console.log('\n🔄 Тест 2: Проверка CORS');
    const corsResponse = await fetch(`${BACKEND_URL}/users`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!corsResponse.ok) {
      throw new Error(`HTTP error! status: ${corsResponse.status}`);
    }
    
    const usersData = await corsResponse.json();
    console.log('✅ CORS работает!');
    console.log(`📋 Получено пользователей: ${usersData.users.length}`);
    
    // Тест 3: Создание задачи
    console.log('\n🔄 Тест 3: Создание задачи');
    const taskData = {
      title: 'Тест подключения API',
      description: 'Проверка работы API через JavaScript',
      assignee_id: '394212832',
      creator_id: '211004277'
    };
    
    const taskResponse = await fetch(`${BACKEND_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(taskData)
    });
    
    if (!taskResponse.ok) {
      throw new Error(`HTTP error! status: ${taskResponse.status}`);
    }
    
    const taskResult = await taskResponse.json();
    
    if (taskResult.success) {
      console.log('✅ Задача создана успешно!');
      console.log(`📋 ID задачи: ${taskResult.task.id}`);
      console.log(`📋 Название: ${taskResult.task.title}`);
      console.log(`📋 Статус уведомления: ${taskResult.notification.message}`);
    } else {
      throw new Error(taskResult.error);
    }
    
    console.log('\n🎉 ВСЕ ТЕСТЫ ПРОЙДЕНЫ! Backend API работает корректно!');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    console.error('💡 Возможные причины:');
    console.error('   - Backend сервер не запущен');
    console.error('   - Неправильный URL (должен быть http://localhost:3000)');
    console.error('   - Проблемы с CORS');
    console.error('   - Проблемы с сетью');
  }
}

// Запуск теста
testConnection();
