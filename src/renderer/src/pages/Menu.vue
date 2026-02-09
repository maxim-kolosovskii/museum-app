<template>
  <div class="page menu-page">
    <div class="menu">
      <router-link 
        v-for="cat in data.categories"
        :key="cat.id"
        :to="'/category/' + cat.id"
        class="menu_item title"
      >
        <span class="cat-label" v-if="cat.label">
          {{ cat.label }}
        </span>

        <span class="cat-value" v-html="cat.value"></span>
      </router-link>
    </div>
    
    <router-link to="/" class="btn">На заставку</router-link>

    <div class="drot drot_top"></div>
    <div class="drot drot_bottom"></div>
  </div>
</template>

<script setup>
import data from '../data.json'
</script>

<style scoped>
.page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}
.menu {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 2.5vh;
  margin-bottom: 5vh;
}
.menu_item {
  display: flex;
  align-items: baseline;
  justify-content: flex-start;
  font-size: clamp(24px, 2.44vw, 66px);
  font-weight: 800;
  line-height: 1;
  padding: 5px;
  text-decoration: none;
  transition: transform 0.2s;
  width: auto;
}
.menu_item:active {
  transform: scale(0.99);
}
.menu_item:active .cat-title {
  color: crimson;
}
.cat-label {
  color: #1a1a18;
  padding-right: 10px;
  white-space: nowrap;
}
.cat-value {
  color: #700e00;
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
  height: 26vh;
  bottom: 0;
}
</style>