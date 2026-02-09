<template>
  <div class="article-page">
    
    <div v-if="currentArticle" class="container">
      <div class="header">
        <h1 class="title">{{ currentArticle.title }}</h1>
      </div>

      <div class="content" :class="{ 'one-column': !hasMedia }">

        <div class="image-col" v-if="hasMedia">          
          <div class="gallery-wrapper">
            <swiper
              :modules="[Pagination, Navigation]"
              :slides-per-view="1"
              :space-between="20"
              :pagination="{ clickable: true }"
              navigation
              class="my-swiper"
            >
              <swiper-slide v-for="(item, index) in mediaList" :key="index">
                
                <div v-if="item.type === 'video'" class="video-slide-inner">
                  <video 
                    :src="item.src" 
                    :poster="item.poster"
                    controls 
                    controlsList="nodownload"
                    class="main-video"
                  >
                    Ваш браузер не поддерживает видео.
                  </video>
                </div>

                <figure v-else class="figure-wrapper" @click="openFullscreen(index)">
                  <figcaption v-if="item.caption">
                    {{ item.caption }}
                  </figcaption>
                  <img :src="item.src" alt="Gallery Image" />
                  <div class="zoom-hint">🔍 Нажми для увеличения</div>
                </figure>

              </swiper-slide>
            </swiper>
          </div>
        </div>

        <div class="text-col custom-scroll" :class="{ 'full-width': !hasMedia }">

          <div class="article-body">
            <template v-for="(block, index) in currentArticle.text" :key="index">
              
              <p 
                v-if="typeof block === 'string'" 
                v-html="block" 
                class="paragraph-text"
              ></p>

              <div 
                v-else-if="typeof block === 'object' && block.type === 'table'" 
                class="table-wrapper"
              >
                <table class="museum-table">
                  <caption v-if="block.caption">
                    {{ block.caption }}
                  </caption>
                  <thead>
                    <tr>
                      <th v-for="(head, hIndex) in block.headers" :key="hIndex">
                        {{ head }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rIndex) in block.rows" :key="rIndex">
                      <td v-for="(cell, cIndex) in row" :key="cIndex" v-html="cell"></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div 
                v-else-if="typeof block === 'object' && block.type === 'list'" 
                class="list-wrapper"
              >
                <ul class="museum-list" :class="{ 'ordered-list': block.style === 'ordered' }">
                  <li v-for="(item, iIndex) in block.items" :key="iIndex">
                    
                    <span v-if="block.style === 'ordered'" class="list-marker">
                      {{ getListMarker(iIndex) }}
                    </span>
                    
                    <span class="list-text" v-html="item"></span>
                  </li>
                </ul>
              </div>
            </template>
          </div>
        </div>

      </div>

      <div class="footer">
        <router-link :to="backLink" class="btn">В меню раздела</router-link>
      </div>
    </div>

    <div v-else class="error-screen">
      <h1>Статья не найдена</h1>
      <p>Статья с id {{ $route.params.id }} не найдена в базе.</p>
      <router-link to="/menu" class="btn">В меню</router-link>
    </div>

    <div v-if="isFullscreen" class="fullscreen-modal">
      <button class="close-btn" @click="closeFullscreen">✕</button>
      
      <swiper
        :modules="[Pagination, Navigation]"
        :slides-per-view="1"
        :space-between="50"
        :initial-slide="activeSlideIndex"
        navigation
        :pagination="{ clickable: true }"
        class="fullscreen-swiper"
      >
        <swiper-slide v-for="(item, index) in mediaList" :key="index">
          <div class="fs-slide-content">
            
            <div v-if="item.type === 'video'" class="fs-video-wrapper">
              <video 
                :src="item.src" 
                controls 
                class="fs-video"
              ></video>
            </div>

            <template v-else>
              <p v-if="item.caption" class="fs-caption">{{ item.caption }}</p>
              <img :src="item.src" class="fs-img" />
            </template>

          </div>
        </swiper-slide>
      </swiper>
    </div>

  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import allData from '../data.json'

// Импортируем Swiper и его стили
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Pagination, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

const route = useRoute()

// --- 1. ФУНКЦИЯ ПОЧИНКИ ПУТЕЙ ---
const resolvePath = (path) => {
  if (!path) return ''
  // Если это внешняя ссылка (http...) — не трогаем
  if (path.startsWith('http') || path.startsWith('https')) return path

  // Убираем слэш, если он есть, чтобы получить чистый путь
  const cleanPath = path.startsWith('/') ? path.slice(1) : path

  // В Dev режиме ВСЕГДА возвращаем путь со слэшем /images/...
  if (import.meta.env.DEV) {
    return '/' + cleanPath
  } else {
    // В Build режиме (.exe) возвращаем путь без слэша images/...
    return cleanPath
  }
}

// --- 2. ЛОГИКА ДАННЫХ ---
const currentArticle = computed(() => {
  return allData.articles.find(item => item.id == route.params.id)
})

const backLink = computed(() => {
  if (currentArticle.value) return '/category/' + currentArticle.value.categoryId
  return '/menu'
})

// --- 3. ЕДИНЫЙ СПИСОК МЕДИА (Видео + Фото) ---
const mediaList = computed(() => {
  const art = currentArticle.value
  if (!art) return []

  let items = []

  // 3.1. Если есть видео — добавляем его первым элементом
  if (art.video) {
    items.push({
      type: 'video', // Пометка, что это видео
      src: resolvePath(art.video),
      poster: resolvePath(art.videoPoster || '') // Постер, если есть
    })
  }

  // 3.2. Если есть галерея — добавляем фото следом
  if (art.gallery && Array.isArray(art.gallery)) {
    // Превращаем каждое фото в объект с типом 'image'
    const images = art.gallery.map(img => ({
      type: 'image',
      src: resolvePath(img.src),
      caption: img.caption || ''
    }))
    items = items.concat(images)
  } 
  // 3.3. Если галереи нет, но есть старое поле image
  else if (art.image) {
    items.push({
      type: 'image',
      src: resolvePath(art.image),
      caption: art.imageCaption || ''
    })
  }

  return items
})

// --- 4. ЕСТЬ ЛИ МЕДИА? ---
const hasMedia = computed(() => {
  // Проверяем длину нашего единого списка
  return mediaList.value.length > 0;
});

// --- 5. FULLSCREEN ---
const isFullscreen = ref(false)
const activeSlideIndex = ref(0)

const openFullscreen = (index) => {
  activeSlideIndex.value = index 
  isFullscreen.value = true
}

const closeFullscreen = () => {
  isFullscreen.value = false
}

// Строка с буквами для списков
const rusAlphabet = "абвгдежзиклмнопрстуфхцчшщэюя";

// Функция: получает номер (0), возвращает "а)"
const getListMarker = (index) => {
  // На всякий случай защита, если пунктов больше, чем букв
  const char = rusAlphabet[index] || '?'; 
  return `${char})`; // Здесь можно поменять скобку на точку, если нужно: `${char}.`
}
</script>

<style scoped>
/* --- Основной шаблон --- */
.article-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  flex-shrink: 0;
  padding: 5vh 0 0;
  text-align: center;
}

.content {
  flex: 1;
  display: flex;
  gap: 6vw;
  overflow: hidden;
  padding: 4vh 10vw;
}
.content.one-column {
  justify-content: center;
}
.footer {
  padding: 2vh 0 7vh;
  text-align: center;
}

/* --- Левая колонка со слайдером --- */
.image-col {
  width: 40%;
  overflow: hidden;
  position: relative;
}

/* Настройки Swiper */
.my-swiper {
  width: 100%;
  height: 100%;
}

.figure-wrapper {
  margin: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.figure-wrapper img {
  max-height: 85%;
  max-width: 100%;
  object-fit: contain;
}

.zoom-hint {
  position: absolute;
  right: 0;
  bottom: 30px;
  left: 0;
  background: rgba(0,0,0,0.2);
  border-radius: 5px;
  font-size: 14px;
  margin: auto;
  max-width: fit-content;
  padding: 5px 10px;
  pointer-events: none;
}

figcaption {
  color: #1a1a18;
  font-family: 'Hermes', sans-serif;
  font-size: clamp(16px, 1.1vw, 18px);
  margin-bottom: 15px;
  text-align: center;
}

/* --- Модалка FULLSCREEN --- */
.fullscreen-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: black;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

.close-btn {
  background: none;
  border: 2px solid rgba(255,255,255,0.35);
  border-radius: 50%;
  color: white;
  cursor: pointer;
  font-size: 28px;
  line-height: 1;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 30px;
  right: 30px;
  z-index: 10001;
}
.close-btn:active {
  background: white;
  color: black;
}

.fullscreen-swiper {
  width: 100%;
  height: 100%;
}

.fs-slide-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.fs-img {
  max-width: 95%;
  max-height: 85%;
  object-fit: contain;
}

.fs-caption {
  background: rgba(0,0,0,0.5);
  border-radius: 10px;
  color: #ccc;
  font-size: clamp(20px, 1.2vw, 22px);
  margin: 0 0 10px;
  padding: 10px 20px;
  text-align: center;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* --- Кастомизация SWIPER (стрелки и точки) --- */
:deep(.swiper-button-next), :deep(.swiper-button-prev) {
  background-color: rgba(0,0,0,0.15);
  border-radius: 50%;
  color: white;
  margin-top: -12px;
  padding: 7px;
}
:deep(.swiper-pagination-bullet) {
  background: #fff;
  border: 1px solid #1a1a18;
  width: 12px;
  height: 12px;
  opacity: .75;
}
:deep(.swiper-pagination-bullet-active) {
  background: #999;
}

/* Видео. Обертки, чтобы занимали все место */
.video-wrapper, .gallery-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Видео плеер */
.main-video {
  width: 100%;
  max-height: 100%;
  border-radius: 10px;
  background: black;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  outline: none;
}

/* Убираем лишние кнопки в плеере (для Chrome/Electron) */
video::-webkit-media-controls-enclosure {
  border-radius: 10px;
}

.video-slide-inner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: black;
}

/* Видео в фулскрине */
.fs-video-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fs-video {
  max-width: 95%;
  max-height: 95%;
  outline: none;
}

/* --- Правая колонка с текстом --- */
.text-col {
  max-width: 1400px;
  padding-right: 30px;
  overflow-y: auto;
  transition: width 0.3s;
}
.text-col:not(.full-width) {
  width: 56%;
}
.text-col.full-width {
  width: 100%;
}
.paragraph-text {
  color: #1a1a18;
  font-size: clamp(20px, 1.2vw, 22px);
  font-weight: 600;
  line-height: 1.74;
  margin: 0 0 25px;
  text-align: justify;
  text-indent: 1.25em;
}

/* Таблица */
.table-wrapper {
  margin: 30px 0;
  overflow-x: auto;
}

.museum-table {
  background: rgba(255, 255, 255, 0.25);
  border: 1px solid rgba(117, 32, 27, 0.5);
  border-collapse: collapse;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  font-size: clamp(20px, 1.2vw, 22px);
  width: 100%;
}

.museum-table thead th {
  background-color: rgba(90, 24, 21, 0.65);
  color: white;
  font-weight: 700;
  padding: 15px;
  text-align: left;
}

.museum-table td {
  color: #1a1a18;
  padding: 15px;
  vertical-align: top;
}

.museum-table tr:not(:last-child) td {
  border-bottom: 1px solid rgba(90, 24, 21, 0.25);
}

/* Зебра */
.museum-table tbody tr:nth-child(even) {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Подсветка строки при наведении */
.museum-table tbody tr:hover {
  background-color: rgba(117, 32, 27, 0.05);
}

/* Первый столбец */
.museum-table td:first-child {
  font-weight: 600;
}

.museum-table caption {
  caption-side: top;
  color: #75201b;
  font-size: clamp(18px, 1.1vw, 20px);
  margin-bottom: 5px;
  padding: 10px 15px;
  text-align: left;
}

/* СПИСКИ */
.museum-list {
  list-style: none;
  padding: 0;
  margin: 10px 0 30px;
}

.museum-list li {
  display: flex;
  align-items: baseline;
  color: #1a1a18;
  font-size: clamp(20px, 1.15vw, 22px);
  font-weight: 600;
  margin-bottom: 15px;
  position: relative;
}

.museum-list:not(.ordered-list) li {
  padding-left: 30px;
}
.museum-list:not(.ordered-list) li::before {
  content: "";
  background-color: #75201b;
  position: absolute;
  top: 8px;
  left: 4px;
  width: 10px;
  height: 10px;
  transform: rotate(45deg);
}

.list-marker {
  color: #75201b;
  flex-shrink: 0;
  font-weight: 600;
  width: 30px;
}

.list-text {
  flex: 1;
}
</style>

<style>
/* 1. Дорожка (Track) */
.custom-scroll::-webkit-scrollbar {
  background: transparent;
  width: 40px;
}

.custom-scroll::-webkit-scrollbar-track {
  background: transparent;
  border: 1px solid #1a1a18;
}

/* 2. Ползунок (Thumb) */
.custom-scroll::-webkit-scrollbar-thumb {
  background-color: transparent;
  background-clip: content-box;
  border: 2px solid #1a1a18;
  border-radius: 0;
}

/* 3. Активное состояние ползунка */
.custom-scroll::-webkit-scrollbar-thumb:active {
  background-color: rgba(26, 26, 24, 0.1);
  border-color: #700e00;
}

/* 4. Убираем кнопки сверху и снизу (стрелочки) */
.custom-scroll::-webkit-scrollbar-button {
  display: none;
  height: 0;
  width: 0;
}
</style>