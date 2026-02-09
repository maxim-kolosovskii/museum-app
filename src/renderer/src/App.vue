<template>
  <router-view></router-view>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// --- НАСТРОЙКИ ---
const IDLE_TIMEOUT = 5 * 60 * 1000 // 5 минут в миллисекундах
// const IDLE_TIMEOUT = 10000 // 10 секунд (для теста)

let timerId = null

// Функция, которая выполняется, когда время вышло
const onIdle = () => {
  console.log('Пользователь неактивен. Возврат на главную.')
  // Переходим на главную
  router.push('/')
}

// Функция сброса таймера (вызывается при любом действии)
const resetTimer = () => {
  // 1. Очищаем старый таймер
  if (timerId) clearTimeout(timerId)
  
  // 2. Запускаем новый
  timerId = setTimeout(onIdle, IDLE_TIMEOUT)
}

// Список событий, которые считаются "активностью"
const events = ['click', 'touchstart', 'mousemove', 'keydown', 'scroll']

onMounted(() => {
  // Вешаем слушатели на всё окно
  events.forEach(event => {
    window.addEventListener(event, resetTimer)
  })
  
  // Запускаем таймер первый раз
  resetTimer()
})

onUnmounted(() => {
  // Обязательно убираем слушатели, если приложение закроется (чистота кода)
  events.forEach(event => {
    window.removeEventListener(event, resetTimer)
  })
  if (timerId) clearTimeout(timerId)
})
</script>

<style>
  body { margin: 0; }
</style>