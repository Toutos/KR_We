import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CatalogView from '../views/CatalogView.vue'
import ProductView from '../views/ProductView.vue'
import CartView from '../views/CartView.vue'
import LoginView from '../views/LoginView.vue'
import UserProfile from '../views/UserProfile.vue'
import AdminView from '../views/AdminView.vue'
import OrdersView from '../views/OrdersView.vue'
import ProductsView from '../views/ProductsView.vue'
import UsersView from '../views/UsersView.vue'

const routes = [
  // === ПУБЛИЧНЫЕ СТРАНИЦЫ (доступны всем) ===
  { path: '/', name: 'Home', component: HomeView },
  { path: '/catalog', name: 'Catalog', component: CatalogView },
  { path: '/product/:id', name: 'Product', component: ProductView },
  { path: '/cart', name: 'Cart', component: CartView },
  { path: '/login', name: 'Login', component: LoginView },
  
  // === ТРЕБУЮТ АВТОРИЗАЦИИ ===
  { path: '/profile', name: 'Profile', component: UserProfile, meta: { requiresAuth: true } },
  
  // === ТРЕБУЮТ ПРАВ АДМИНА ===
  { path: '/admin', name: 'Admin', component: AdminView, meta: { requiresAdmin: true } },
  { path: '/admin/orders', name: 'AdminOrders', component: OrdersView, meta: { requiresAdmin: true } },
  { path: '/admin/products', name: 'AdminProducts', component: ProductsView, meta: { requiresAdmin: true } },
  { path: '/admin/users', name: 'AdminUsers', component: UsersView, meta: { requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Прокрутка вверх при переходе между страницами
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('user'))
  
  console.log('🔍 Router guard:', to.path, 'User:', user)
  
  // Если страница требует авторизации
  if (to.meta.requiresAuth && !user) {
    console.log('❌ Требуется авторизация')
    next('/login')
  }
  // Если страница требует прав админа
  else if (to.meta.requiresAdmin && (!user || user.role !== 'admin')) {
    console.log('❌ Требуется роль админа')
    next('/')
  }
  // Если админ пытается зайти на страницу входа - редирект на главную
  else if (to.path === '/login' && user && user.role === 'admin') {
    console.log('👑 Админ перенаправлен на главную')
    next('/')
  }
  // Во всех остальных случаях - пропускаем
  else {
    console.log('✅ Доступ разрешён')
    next()
  }
})

export default router