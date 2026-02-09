<template>
  <div class="page category-page">
    <h1 class="header-container title" v-if="currentCategory">
      <span class="cat-label" v-if="currentCategory.label">
        {{ currentCategory.label }}
      </span>
      
      <span class="cat-value" v-html="currentCategory.value"></span>
    </h1>

    <div class="menu title articles-list">
      <router-link 
        v-for="article in filteredArticles" 
        :key="article.id"
        :to="'/article/' + article.id"
        class="menu_item article-card"
      >
        <h3>{{ article.title }}</h3>
      </router-link>
    </div>

    <router-link to="/menu" class="btn">В главное меню</router-link>

    <div class="drot drot_top"></div>
    <div class="drot drot_bottom"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import data from '../data.json'

const route = useRoute()
// Получаем id из адреса
const catId = route.params.id

// 1. Находим информацию о самой категории (чтобы показать заголовок)
const currentCategory = computed(() => {
  return data.categories.find(c => c.id === catId)
})

// 2. Фильтруем статьи, оставляем только нужные
const filteredArticles = computed(() => {
  return data.articles.filter(a => a.categoryId === catId)
})
</script>

<style scoped>
.page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 1vh;
}
.header-container {
  font-size: clamp(24px, 2.44vw, 66px);
  margin: -1.5vh 0 2.5vh;
  padding: 0;
  text-align: center;
}
.cat-label {
  color: #1a1a18;
  padding-right: 10px;
  white-space: nowrap;
}
.cat-value {
  color: #700e00;
}

.menu {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
}
.menu_item {
  background: url('../assets/img/check.png') 0 50% no-repeat;
  color: #1a1a18;
  display: flex;
  align-items: baseline;
  justify-content: flex-start;
  font-size: clamp(20px, 1.66vw, 22px);
  line-height: 1;
  padding: 5px 5px 5px 38px;
  text-decoration: none;
  transition: transform 0.2s;
  width: auto;
}
.menu_item:active {
  color: crimson;
  transform: scale(0.99);
}
.menu_item:active .cat-title {
  color: crimson;
}
.menu_item h3 {
  margin: 0;
}

.btn {
  position: absolute;
  bottom: 7vh;
}

.drot {
  background-repeat: no-repeat;
  background-size: 100% auto;
  background-position: center;
  width: 100%;
  position: absolute;
  left: 0;
  z-index: -1;
}
.drot_top {
  background-image: url('../assets/img/bg-drot-top.webp');
  height: 26vh;
  top: -2vh;
}
.drot_bottom {
  background-image: url('../assets/img/bg-drot-bottom.webp');
  bottom: 0;
  height: 26vh;
}
</style>