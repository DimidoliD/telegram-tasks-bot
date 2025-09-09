#!/bin/bash

echo "🚀 Запуск бота @ToDoYaBot..."

# Останавливаем все процессы Node.js
echo "🛑 Останавливаем все процессы..."
pkill -f "node" 2>/dev/null || true
sleep 2

# Удаляем webhook
echo "🧹 Очищаем webhook..."
curl -s -X POST "https://api.telegram.org/bot8127780450:AAHaerKpn5LKutGijkLsRIxdFloqG4hz9Eg/deleteWebhook" > /dev/null

# Запускаем сервер
echo "🚀 Запускаем сервер..."
node start-bot.js
