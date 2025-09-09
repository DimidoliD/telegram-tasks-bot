// Пример правильного использования backend API для фронтенда

const BACKEND_URL = 'http://localhost:3000';

/**
 * Создание задачи через backend API
 * @param {Object} taskData - Данные задачи
 * @returns {Promise<Object>} - Результат создания задачи
 */
async function createTask(taskData) {
  try {
    console.log('🔄 Создание задачи через API...');
    
    const response = await fetch(`${BACKEND_URL}/tasks`, {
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

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error);
    }

    console.log('✅ Задача создана успешно:', result.task.title);
    console.log('📋 ID задачи:', result.task.id);
    console.log('👤 Исполнитель:', result.task.assignee_username);
    console.log('👤 Создатель:', result.task.creator_username);
    
    // Обрабатываем статус уведомления
    if (result.notification) {
      if (result.notification.sent) {
        console.log('✅ Уведомление отправлено исполнителю');
        showNotificationStatus('success', 'Уведомление отправлено исполнителю');
      } else {
        console.log('⚠️ Уведомление не отправлено:', result.notification.message);
        showNotificationStatus('warning', result.notification.message);
      }
    }
    
    return result;
  } catch (error) {
    console.error('❌ Ошибка создания задачи:', error);
    showNotificationStatus('error', 'Ошибка создания задачи: ' + error.message);
    throw error;
  }
}

/**
 * Изменение статуса задачи
 * @param {number} taskId - ID задачи
 * @param {string} status - Новый статус
 * @returns {Promise<Object>} - Результат изменения статуса
 */
async function changeTaskStatus(taskId, status) {
  try {
    console.log(`🔄 Изменение статуса задачи ${taskId} на ${status}...`);
    
    const response = await fetch(`${BACKEND_URL}/tasks/${taskId}/status`, {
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
        showNotificationStatus('success', 'Уведомление о изменении статуса отправлено');
      } else {
        console.log('⚠️ Уведомление не отправлено:', result.notification.message);
        showNotificationStatus('warning', result.notification.message);
      }
    }
    
    return result;
  } catch (error) {
    console.error('❌ Ошибка изменения статуса:', error);
    showNotificationStatus('error', 'Ошибка изменения статуса: ' + error.message);
    throw error;
  }
}

/**
 * Получение задач пользователя
 * @param {string} userId - ID пользователя
 * @returns {Promise<Array>} - Список задач
 */
async function getUserTasks(userId) {
  try {
    console.log(`🔄 Получение задач пользователя ${userId}...`);
    
    const response = await fetch(`${BACKEND_URL}/tasks?assignee_id=${userId}`);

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
    throw error;
  }
}

/**
 * Показать статус уведомления пользователю
 * @param {string} type - Тип сообщения (success, warning, error)
 * @param {string} message - Текст сообщения
 */
function showNotificationStatus(type, message) {
  // Здесь можно добавить логику отображения уведомлений в UI
  const notificationElement = document.getElementById('notification');
  if (notificationElement) {
    notificationElement.className = `notification ${type}`;
    notificationElement.textContent = message;
    notificationElement.style.display = 'block';
    
    // Скрыть уведомление через 5 секунд
    setTimeout(() => {
      notificationElement.style.display = 'none';
    }, 5000);
  }
  
  // Также можно использовать alert для простого тестирования
  if (type === 'error') {
    alert('❌ ' + message);
  } else if (type === 'warning') {
    alert('⚠️ ' + message);
  } else {
    alert('✅ ' + message);
  }
}

/**
 * Пример использования API
 */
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

// Экспорт функций для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createTask,
    changeTaskStatus,
    getUserTasks,
    showNotificationStatus
  };
}

// Для использования в браузере
if (typeof window !== 'undefined') {
  window.TaskAPI = {
    createTask,
    changeTaskStatus,
    getUserTasks,
    showNotificationStatus
  };
}
