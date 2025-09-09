// ПРАВИЛЬНЫЙ КОД ДЛЯ ФРОНТЕНДА
// Замените ваш текущий код на этот

// ✅ ПРАВИЛЬНЫЕ НАСТРОЙКИ
const API_URL = 'http://localhost:3000'; // Правильный URL backend API

// ✅ ПРАВИЛЬНАЯ ФУНКЦИЯ СОЗДАНИЯ ЗАДАЧ
async function createTask(taskData) {
  try {
    console.log('🔄 Создание задачи через API...');
    
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: taskData.title,
        description: taskData.description,
        assignee_id: taskData.assigneeId,
        creator_id: taskData.creatorId
      })
    });
    
    // Проверяем статус ответа
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Проверяем успешность операции
    if (!result.success) {
      throw new Error(result.error);
    }
    
    console.log('✅ Задача создана успешно!');
    console.log('📋 ID задачи:', result.task.id);
    console.log('📋 Название:', result.task.title);
    
    // Обрабатываем статус уведомления
    if (result.notification) {
      if (result.notification.sent) {
        console.log('✅ Уведомление отправлено исполнителю');
        showSuccessMessage('Задача создана! Уведомление отправлено исполнителю.');
      } else {
        console.log('⚠️ Уведомление не отправлено:', result.notification.message);
        showInfoMessage('Задача создана! ' + result.notification.message);
      }
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Ошибка создания задачи:', error);
    
    // Показываем понятное сообщение пользователю
    if (error.message.includes('Failed to fetch')) {
      showErrorMessage('Ошибка подключения к серверу. Проверьте, что backend запущен на http://localhost:3000');
    } else if (error.message.includes('HTTP error')) {
      showErrorMessage('Ошибка сервера. Попробуйте позже.');
    } else {
      showErrorMessage('Ошибка создания задачи: ' + error.message);
    }
    
    throw error;
  }
}

// ✅ ПРАВИЛЬНАЯ ФУНКЦИЯ ИЗМЕНЕНИЯ СТАТУСА
async function changeTaskStatus(taskId, status) {
  try {
    console.log(`🔄 Изменение статуса задачи ${taskId} на ${status}...`);
    
    const response = await fetch(`${API_URL}/tasks/${taskId}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    console.log('✅ Статус задачи изменен:', result.task.status);
    
    // Обрабатываем статус уведомления
    if (result.notification) {
      if (result.notification.sent) {
        console.log('✅ Уведомление о изменении статуса отправлено');
        showSuccessMessage('Статус изменен! Уведомление отправлено.');
      } else {
        console.log('⚠️ Уведомление не отправлено:', result.notification.message);
        showInfoMessage('Статус изменен! ' + result.notification.message);
      }
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Ошибка изменения статуса:', error);
    showErrorMessage('Ошибка изменения статуса: ' + error.message);
    throw error;
  }
}

// ✅ ПРАВИЛЬНАЯ ФУНКЦИЯ ПОЛУЧЕНИЯ ЗАДАЧ
async function getUserTasks(userId) {
  try {
    console.log(`🔄 Получение задач пользователя ${userId}...`);
    
    const response = await fetch(`${API_URL}/tasks?assignee_id=${userId}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    console.log(`✅ Получено задач: ${result.tasks.length}`);
    return result.tasks;
    
  } catch (error) {
    console.error('❌ Ошибка получения задач:', error);
    showErrorMessage('Ошибка получения задач: ' + error.message);
    throw error;
  }
}

// ✅ ФУНКЦИИ ДЛЯ ПОКАЗА СООБЩЕНИЙ ПОЛЬЗОВАТЕЛЮ
function showSuccessMessage(message) {
  // Замените на вашу логику показа сообщений
  alert('✅ ' + message);
  console.log('✅ ' + message);
}

function showInfoMessage(message) {
  // Замените на вашу логику показа сообщений
  alert('ℹ️ ' + message);
  console.log('ℹ️ ' + message);
}

function showErrorMessage(message) {
  // Замените на вашу логику показа сообщений
  alert('❌ ' + message);
  console.error('❌ ' + message);
}

// ✅ ПРИМЕР ИСПОЛЬЗОВАНИЯ
async function exampleUsage() {
  try {
    // Создание задачи
    const task = await createTask({
      title: 'Пример задачи',
      description: 'Описание примера задачи',
      assigneeId: '394212832',
      creatorId: '211004277'
    });
    
    // Изменение статуса задачи
    await changeTaskStatus(task.task.id, 'accepted');
    
    // Получение задач пользователя
    const tasks = await getUserTasks('394212832');
    console.log('Задачи пользователя:', tasks);
    
  } catch (error) {
    console.error('Ошибка в примере:', error);
  }
}

// ✅ ПРОВЕРКА ПОДКЛЮЧЕНИЯ К API
async function checkConnection() {
  try {
    console.log('🔧 Проверка подключения к API...');
    
    const response = await fetch(`${API_URL}/`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ API доступен!');
    console.log('📋 Ответ сервера:', data.message);
    return true;
    
  } catch (error) {
    console.error('❌ API недоступен:', error.message);
    showErrorMessage('API недоступен. Проверьте, что backend запущен на http://localhost:3000');
    return false;
  }
}

// Экспорт функций для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createTask,
    changeTaskStatus,
    getUserTasks,
    checkConnection,
    showSuccessMessage,
    showInfoMessage,
    showErrorMessage
  };
}

// Для использования в браузере
if (typeof window !== 'undefined') {
  window.TaskAPI = {
    createTask,
    changeTaskStatus,
    getUserTasks,
    checkConnection,
    showSuccessMessage,
    showInfoMessage,
    showErrorMessage
  };
}
