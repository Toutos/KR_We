<template>
  <div class="login-container">
    <h1>Вход в Tea Leaf</h1>
    
    <div class="tabs">
      <button :class="{active: isLogin}" @click="isLogin = true">Вход</button>
      <button :class="{active: !isLogin}" @click="isLogin = false">Регистрация</button>
    </div>

    <!-- ВХОД -->
    <div v-if="isLogin" class="form">
      <label>Email</label>
      <input v-model="form.email" type="email" placeholder="admin@tea.com" />
      
      <label>Пароль</label>
      <input v-model="form.password" type="password" placeholder="••••••" />
      
      <button class="gold-btn" @click="login" :disabled="loading">
        {{ loading ? 'Вход...' : 'Войти' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="successMessage" class="success">{{ successMessage }}</p>
      
      <!-- Подсказка для тестирования -->
      <div class="test-credentials">
        <p>📋 Тестовые аккаунты:</p>
        <p>Админ: <b>admin@tea.com</b> / <b>admin</b></p>
        <p>Клиент: <b>user@tea.com</b> / <b>user123</b></p>
      </div>
    </div>
    
    <!-- РЕГИСТРАЦИЯ -->
    <div v-else class="form">
      <label>Имя *</label>
      <input v-model="regForm.name" placeholder="Ваше имя" />
      
      <label>Email *</label>
      <input v-model="regForm.email" type="email" placeholder="email@example.com" />
      
      <label>Пароль *</label>
      <input v-model="regForm.password" type="password" placeholder="••••••" />
      
      <label>Телефон</label>
      <input v-model="regForm.phone" placeholder="+7 (___) ___-__-__" />
      
      <button class="gold-btn" @click="register" :disabled="loading">
        {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="successMessage" class="success">{{ successMessage }}</p>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return { 
      isLogin: true, 
      loading: false,
      form: { email: '', password: '' }, 
      regForm: { name: '', email: '', password: '', phone: '' }, 
      error: '',
      successMessage: ''
    }
  },
  methods: {
    async login() {
      this.error = ''
      this.successMessage = ''
      
      if (!this.form.email || !this.form.password) {
        this.error = 'Заполните email и пароль'
        return
      }
      
      this.loading = true
      console.log('🔐 Попытка входа:', this.form.email)
      
      try {
        const res = await axios.post('http://localhost:3000/api/login', this.form)
        console.log('✅ Вход успешен:', res.data.user)
        
        localStorage.setItem('user', JSON.stringify(res.data.user))
        
        // Отправляем события для обновления во всём приложении
        window.dispatchEvent(new Event('user-updated'))
        window.dispatchEvent(new Event('storage'))
        
        if (res.data.user.role === 'admin') {
          this.successMessage = '👑 Добро пожаловать, Администратор!'
          setTimeout(() => {
            this.$router.push('/')
          }, 1000)
        } else {
          this.successMessage = '✅ Вход выполнен успешно!'
          setTimeout(() => {
            this.$router.push('/profile')
          }, 1000)
        }
      } catch (e) {
        console.error('❌ Ошибка входа:', e)
        this.error = e.response?.data?.message || 'Неверный email или пароль'
      } finally {
        this.loading = false
      }
    },
    
    async register() {
      this.error = ''
      this.successMessage = ''
      
      // Валидация
      if (!this.regForm.name || !this.regForm.email || !this.regForm.password) {
        this.error = 'Заполните все обязательные поля (Имя, Email, Пароль)'
        return
      }
      
      if (this.regForm.password.length < 4) {
        this.error = 'Пароль должен быть не менее 4 символов'
        return
      }
      
      if (!this.regForm.email.includes('@')) {
        this.error = 'Введите корректный email'
        return
      }
      
      this.loading = true
      console.log('📝 Попытка регистрации:', this.regForm.email)
      
      try {
        const res = await axios.post('http://localhost:3000/api/users', this.regForm)
        console.log('✅ Регистрация успешна:', res.data)
        
        this.successMessage = '✅ Пользователь успешно зарегистрирован! Теперь войдите.'
        this.regForm = { name: '', email: '', password: '', phone: '' }
        
        setTimeout(() => {
          this.isLogin = true
          this.successMessage = ''
          this.loading = false
        }, 2500)
        
      } catch (e) {
        console.error('❌ Ошибка регистрации:', e)
        this.error = e.response?.data?.error || 'Ошибка регистрации. Попробуйте другой email.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  max-width: 450px;
  margin: 60px auto;
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  padding: 40px;
  border-radius: 15px;
  border: 2px solid #d4af37;
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
}

h1 {
  text-align: center;
  color: #d4af37;
  margin-bottom: 20px;
  font-size: 28px;
}

.tabs {
  display: flex;
  margin-bottom: 25px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #d4af37;
}

.tabs button {
  flex: 1;
  padding: 12px;
  border: none;
  background: #0a0a0a;
  color: #888;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tabs button.active {
  background: #d4af37;
  color: #0a0a0a;
  font-weight: bold;
}

.tabs button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

label {
  color: #d4af37;
  font-size: 14px;
  font-weight: bold;
}

input {
  padding: 12px 15px;
  border: 1px solid #333;
  border-radius: 8px;
  background: #0a0a0a;
  color: #f0e6d2;
  font-size: 15px;
}

input:focus {
  outline: none;
  border-color: #d4af37;
}

input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.gold-btn {
  width: 100%;
  padding: 14px;
  margin-top: 10px;
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.gold-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(212, 175, 55, 0.4);
}

.gold-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #e74c3c;
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  padding: 10px;
  background: rgba(231, 76, 60, 0.1);
  border-radius: 6px;
  word-break: break-word;
}

.success {
  color: #27ae60;
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  padding: 10px;
  background: rgba(39, 174, 96, 0.1);
  border-radius: 6px;
}

.test-credentials {
  margin-top: 20px;
  padding: 15px;
  background: rgba(212, 175, 55, 0.1);
  border: 1px dashed #d4af37;
  border-radius: 8px;
  font-size: 13px;
}

.test-credentials p {
  margin: 5px 0;
  color: #f0e6d2;
}

.test-credentials b {
  color: #d4af37;
}
</style>