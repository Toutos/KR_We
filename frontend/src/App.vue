<template>
  <div id="app">
    <!-- Уведомление (Toast) - в дизайне сайта -->
    <transition name="slide-fade">
      <div v-if="notification.show" :class="['toast', notification.type]">
        <div class="toast-icon">
          <span v-if="notification.type === 'success'">✅</span>
          <span v-else>❌</span>
        </div>
        <div class="toast-message">{{ notification.message }}</div>
        <button class="toast-close" @click="closeNotification">×</button>
      </div>
    </transition>

    <!-- Драконы по краям -->
    <div class="dragon-left">
      <img src="https://cdn-icons-png.flaticon.com/512/263/263115.png" alt="Dragon" />
    </div>
    <div class="dragon-right">
      <img src="https://cdn-icons-png.flaticon.com/512/263/263115.png" alt="Dragon" />
    </div>

    <!-- ФИКСИРОВАННАЯ ШАПКА -->
    <nav class="navbar">
      <div class="navbar-container">
        <div class="logo">🍵 Tea Leaf</div>
        <div class="nav-links">
          <router-link to="/" class="nav-item">Главная</router-link>
          <router-link to="/catalog" class="nav-item">Каталог</router-link>
          <router-link v-if="!currentUser" to="/login" class="nav-item">Вход</router-link>
          <router-link v-if="currentUser" to="/profile" class="nav-item">Профиль</router-link>
          <template v-if="currentUser && currentUser.role === 'admin'">
            <router-link to="/admin" class="nav-item admin-link">Админ панель</router-link>
            <router-link to="/admin/users" class="nav-item admin-link">Пользователи</router-link>
          </template>
          <a href="#" @click.prevent="logout" v-if="currentUser" class="nav-item">Выход</a>
          <router-link to="/cart" class="nav-item cart-btn">Корзина ({{ cartCount }})</router-link>
        </div>
      </div>
    </nav>
    
    <!-- Основной контент -->
    <main class="main-content">
      <router-view :notify="showNotification" :user="currentUser" :refreshCart="updateCartCount" />
    </main>
    
    <!-- Подвал -->
    <footer class="footer">
      <p>© 2026 Tea Leaf. Элитный чай со всего мира</p>
    </footer>
  </div>
</template>

<script>
export default {
  data() {
    return { 
      currentUser: null,
      notification: { show: false, message: '', type: 'success' },
      cartCount: 0,
      refreshKey: 0
    }
  },
  watch: {
    currentUser: {
      handler(newVal, oldVal) {
        console.log('🔄 User изменился:', oldVal, '→', newVal)
        this.refreshKey++
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.loadUser()
    this.updateCartCount()
    
    window.addEventListener('storage', (e) => {
      console.log('📦 Storage event:', e.key)
      if (e.key === 'cart') {
        this.updateCartCount()
      }
      if (e.key === 'user') {
        this.loadUser()
      }
    })
    
    window.addEventListener('user-updated', () => {
      console.log('🔄 User updated event')
      this.loadUser()
    })
    
    window.addEventListener('cart-updated', () => {
      this.updateCartCount()
    })
  },
  methods: {
    loadUser() {
      const userData = localStorage.getItem('user')
      console.log('📥 Loading user from localStorage:', userData)
      this.currentUser = userData ? JSON.parse(userData) : null
      console.log('✅ currentUser установлен:', this.currentUser)
    },
    updateCartCount() {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]')
      this.cartCount = cart.reduce((acc, item) => acc + (item.quantity || 1), 0)
      console.log('🛒 Cart count:', this.cartCount)
    },
    logout() {
      console.log('🚪 Logout')
      localStorage.removeItem('user')
      this.currentUser = null
      window.dispatchEvent(new Event('user-updated'))
      this.$router.push('/')
    },
    showNotification(message, type = 'success') {
      console.log('🔔 Notification:', message, type)
      this.notification = { show: true, message, type }
      setTimeout(() => {
        this.notification.show = false
      }, 3000)
    },
    closeNotification() {
      this.notification.show = false
    }
  }
}
</script>

<style>
/* === БАЗОВЫЕ СТИЛИ === */
body {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Georgia', 'Times New Roman', serif;
  background-color: #0a0a0a;
  color: #f0e6d2;
  line-height: 1.6;
  min-height: 100vh;
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background-color: #0a0a0a;
}

/* === ДРАКОНЫ ПО КРАЯМ === */
.dragon-left, .dragon-right {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  z-index: 50;
  opacity: 0.15;
  pointer-events: none;
  width: 150px;
}

.dragon-left { left: 10px; }
.dragon-right { right: 10px; transform: translateY(-50%) scaleX(-1); }

.dragon-left img, .dragon-right img {
  width: 100%;
  filter: drop-shadow(0 0 20px rgba(212, 175, 55, 0.5));
  animation: dragonFloat 4s ease-in-out infinite;
}

@keyframes dragonFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

/* === ФИКСИРОВАННАЯ ШАПКА === */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  border-bottom: 3px solid #d4af37;
  padding: 15px 0;
  z-index: 2000;
  box-shadow: 0 5px 30px rgba(0,0,0,0.8);
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 26px;
  font-weight: bold;
  color: #d4af37;
  text-shadow: 0 0 15px rgba(212, 175, 55, 0.5);
  letter-spacing: 2px;
}

.nav-links {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.nav-item {
  color: #f0e6d2;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.3s ease;
  padding: 10px 18px;
  border-radius: 8px;
  background: transparent;
  white-space: nowrap;
}

.nav-item:hover {
  color: #d4af37;
  background: rgba(212, 175, 55, 0.15);
}

.nav-item.router-link-active {
  color: #d4af37;
  background: rgba(212, 175, 55, 0.25);
}

.admin-link {
  border: 2px solid #d4af37;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.3) 100%);
}

.admin-link:hover {
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
}

.cart-btn {
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%) !important;
  color: #0a0a0a !important;
  font-weight: bold;
}

.cart-btn:hover {
  background: linear-gradient(135deg, #f0e6d2 0%, #d4af37 100%) !important;
  transform: translateY(-2px);
}

.main-content {
  flex: 1;
  margin-top: 80px;
  padding: 40px 20px;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
  width: 100%;
  position: relative;
  z-index: 1;
}

.footer {
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  border-top: 3px solid #d4af37;
  padding: 25px;
  text-align: center;
  color: #888;
  font-size: 14px;
  margin-top: auto;
}

/* === УВЕДОМЛЕНИЯ (TOAST) В ДИЗАЙНЕ САЙТА === */
.toast {
  position: fixed;
  top: 100px;
  right: 30px;
  min-width: 350px;
  max-width: 450px;
  padding: 18px 25px;
  border-radius: 12px;
  font-weight: bold;
  z-index: 3000;
  box-shadow: 0 10px 40px rgba(0,0,0,0.6);
  border-left: 6px solid;
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  display: flex;
  align-items: center;
  gap: 15px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.toast.success {
  border-left-color: #27ae60;
  color: #27ae60;
}

.toast.error {
  border-left-color: #e74c3c;
  color: #e74c3c;
}

.toast-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.toast-message {
  flex: 1;
  font-size: 15px;
  color: #f0e6d2;
}

.toast-close {
  background: none;
  border: none;
  color: #888;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.toast-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #f0e6d2;
}

/* Анимация уведомления */
.slide-fade-enter-active {
  transition: all 0.4s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s ease-in;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(50px);
  opacity: 0;
}

/* === СКРОЛЛБАР === */
::-webkit-scrollbar {
  width: 12px;
}

::-webkit-scrollbar-track {
  background: #0a0a0a;
  border-left: 1px solid #333;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #d4af37 0%, #b89628 100%);
  border-radius: 6px;
  border: 2px solid #0a0a0a;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #f0e6d2 0%, #d4af37 100%);
}

/* === АДАПТИВНОСТЬ === */
@media (max-width: 1024px) {
  .dragon-left, .dragon-right {
    width: 60px;
    opacity: 0.08;
  }
  
  .toast {
    right: 15px;
    min-width: 300px;
  }
}

@media (max-width: 768px) {
  .dragon-left, .dragon-right {
    display: none;
  }
  
  .navbar-container {
    padding: 0 20px;
    flex-direction: column;
    gap: 15px;
  }
  
  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
  
  .nav-item {
    font-size: 14px;
    padding: 8px 14px;
  }
  
  .main-content {
    margin-top: 120px;
    padding: 20px 15px;
  }
  
  .toast {
    right: 10px;
    left: 10px;
    min-width: auto;
    max-width: none;
  }
}
</style>