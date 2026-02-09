import { createRouter, createWebHashHistory } from 'vue-router'
// Импортируем наши страницы
import Home from './pages/Home.vue'
import Menu from './pages/Menu.vue'
import CategoryList from './pages/CategoryList.vue'
import Article from './pages/Article.vue' // <--- Импортируем новый файл

const routes = [
  { path: '/', component: Home },
  { path: '/menu', component: Menu },
  { path: '/category/:id', component: CategoryList }, // Новая прослойка
  // Динамический маршрут: всё, что после /page/, будет считаться ID
  // { path: '/page/:id', component: Article }
  { path: '/article/:id', component: Article } // Старая (но путь чуть сменил для красоты)
]

const router = createRouter({
  // Используем HashHistory (адреса будут выглядеть как #/menu)
  // Это важно для Electron, чтобы он не запутался в файлах
  history: createWebHashHistory(),
  routes
})

export default router