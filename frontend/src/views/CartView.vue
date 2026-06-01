<template>
  <div class="cart-page">
    <h1>Ваша корзина</h1>

    <!-- Пустая корзина -->
    <div v-if="cart.length === 0" class="empty-cart">
      <div class="empty-icon">🛒</div>
      <p>Корзина пуста</p>
      <router-link to="/catalog" class="btn">Перейти в каталог</router-link>
    </div>

    <!-- Корзина с товарами -->
    <div v-else class="cart-content">
      <!-- Список товаров -->
      <div class="cart-items">
        <div v-for="(item, index) in cart" :key="index" class="cart-item">
          <div class="item-image">
            <img :src="getProductImage(item.id)" :alt="item.name" />
          </div>
          <div class="item-details">
            <h3>{{ item.name }}</h3>
            <p class="item-type">{{ item.type }}</p>
            <p class="item-weight">{{ item.weight }}</p>
          </div>
          <div class="item-controls">
            <button @click="decreaseQty(index)">-</button>
            <span>{{ item.quantity }}</span>
            <button @click="increaseQty(index)">+</button>
          </div>
          <div class="item-price">{{ item.price * item.quantity }} ₽</div>
          <button class="remove-btn" @click="removeItem(index)">✕</button>
        </div>
      </div>

      <!-- Итого и оформление -->
      <div class="cart-summary">
        <h2>Итого</h2>
        <div class="summary-row">
          <span>Товаров:</span>
          <span>{{ totalCount }}</span>
        </div>
        <div class="summary-row total">
          <span>Сумма:</span>
          <span>{{ totalPrice }} ₽</span>
        </div>
        
        <!-- ДЛЯ ЗАРЕГИСТРИРОВАННЫХ -->
        <div v-if="isLoggedIn" class="checkout-form">
          <h3>📍 Оформление заказа</h3>
          <input v-model="address" placeholder="Адрес доставки" class="input-gold" />
          <textarea v-model="comment" placeholder="Комментарий к заказу" class="input-gold"></textarea>
          <button @click="submitOrder" class="btn-checkout" :disabled="loading">
            {{ loading ? 'Оформление...' : '✅ Оформить заказ' }}
          </button>
        </div>
        
        <!-- ДЛЯ НЕЗАРЕГИСТРИРОВАННЫХ -->
        <div v-else class="login-prompt">
          <div class="prompt-icon">🔒</div>
          <h3>Войдите для оформления</h3>
          <p>Для завершения заказа необходимо авторизоваться</p>
          <router-link to="/login" class="btn-login">Войти в аккаунт</router-link>
          <p class="register-hint">Нет аккаунта? <router-link to="/login">Зарегистрироваться</router-link></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import tea1 from '../assets/tea1.jpg'
import tea2 from '../assets/tea2.jpg'
import tea3 from '../assets/tea3.jpg'
import tea4 from '../assets/tea4.jpg'
import tea5 from '../assets/tea5.jpg'
import tea6 from '../assets/tea6.jpg'
import tea7 from '../assets/tea7.jpg'

export default {
  props: ['user', 'refreshCart'],
  data() {
    return { 
      cart: [], 
      address: '', 
      comment: '',
      loading: false,
      productImages: {
        1: tea1, 2: tea2, 3: tea3, 4: tea4, 5: tea5, 6: tea6, 7: tea7
      }
    }
  },
  computed: {
    isLoggedIn() {
      return this.user !== null && this.user !== undefined && this.user !== ''
    },
    totalPrice() {
      return this.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0)
    },
    totalCount() {
      return this.cart.reduce((acc, item) => acc + item.quantity, 0)
    }
  },
  mounted() {
    this.loadCart()
    window.addEventListener('storage', () => {
      this.loadCart()
    })
    window.addEventListener('cart-updated', () => {
      this.loadCart()
    })
  },
  methods: {
    loadCart() {
      this.cart = JSON.parse(localStorage.getItem('cart') || '[]')
    },
    getProductImage(id) {
      return this.productImages[id] || tea1
    },
    increaseQty(index) {
      this.cart[index].quantity++
      this.saveCart()
    },
    decreaseQty(index) {
      if (this.cart[index].quantity > 1) {
        this.cart[index].quantity--
        this.saveCart()
      }
    },
    removeItem(index) {
      const itemName = this.cart[index].name
      this.cart.splice(index, 1)
      this.saveCart()
      if (this.$parent && this.$parent.notify) {
        this.$parent.notify(`${itemName} удален из корзины`, 'error')
      }
    },
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart))
      window.dispatchEvent(new Event('cart-updated'))
      window.dispatchEvent(new Event('storage'))
    },
    async submitOrder() {
      if (!this.address.trim()) {
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Введите адрес доставки!', 'error')
        }
        return
      }
      
      this.loading = true
      
      try {
        await axios.post('http://localhost:3000/api/orders', {
          userId: this.user.id,
          items: this.cart,
          total: this.totalPrice,
          address: this.address,
          comment: this.comment
        })
        
        this.cart = []
        localStorage.setItem('cart', '[]')
        
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Заказ успешно оформлен!', 'success')
        }
        
        setTimeout(() => {
          this.$router.push('/profile')
        }, 1500)
      } catch (e) {
        console.error('Ошибка оформления заказа:', e)
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Ошибка оформления заказа', 'error')
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.cart-page {
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  min-height: 100vh;
}

.cart-page::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-image: url('../assets/dragon-bg3.png');
  background-size: cover;
  background-position: center;
  opacity: 0.15;
  z-index: -1;
  pointer-events: none;
}

h1 {
  color: #d4af37;
  text-align: center;
  font-size: 36px;
  margin-bottom: 40px;
}

.empty-cart {
  text-align: center;
  padding: 60px 20px;
  background: #1a1a1a;
  border-radius: 15px;
  border: 1px solid #333;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
  display: block;
}

.btn {
  display: inline-block;
  padding: 12px 30px;
  background: #d4af37;
  color: #0a0a0a;
  text-decoration: none;
  border-radius: 8px;
  font-weight: bold;
  margin-top: 20px;
  transition: 0.3s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(212, 175, 55, 0.4);
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #1a1a1a;
  border: 1px solid #d4af37;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
  position: relative;
}

.cart-item:hover {
  box-shadow: 0 5px 20px rgba(212, 175, 55, 0.1);
}

.item-image {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid #333;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-details {
  flex: 1;
}

.item-details h3 {
  color: #f0e6d2;
  font-size: 18px;
  margin-bottom: 5px;
}

.item-type {
  color: #888;
  font-size: 14px;
  margin-bottom: 3px;
}

.item-weight {
  color: #d4af37;
  font-size: 13px;
  font-weight: bold;
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #0a0a0a;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid #333;
}

.item-controls button {
  background: none;
  border: none;
  color: #d4af37;
  font-size: 18px;
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  transition: 0.3s;
}

.item-controls button:hover {
  background: rgba(212, 175, 55, 0.2);
}

.item-controls span {
  color: #f0e6d2;
  font-weight: bold;
  width: 30px;
  text-align: center;
  font-size: 16px;
}

.item-price {
  color: #d4af37;
  font-size: 20px;
  font-weight: bold;
  width: 120px;
  text-align: right;
}

.remove-btn {
  background: none;
  border: 1px solid #e74c3c;
  color: #e74c3c;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
  font-size: 18px;
}

.remove-btn:hover {
  background: #e74c3c;
  color: white;
}

.cart-summary {
  background: #1a1a1a;
  border: 2px solid #d4af37;
  border-radius: 15px;
  padding: 30px;
  height: fit-content;
  position: sticky;
  top: 100px;
}

.cart-summary h2 {
  color: #d4af37;
  margin-bottom: 20px;
  border-bottom: 1px solid #333;
  padding-bottom: 15px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  color: #f0e6d2;
  font-size: 15px;
}

.summary-row.total {
  font-size: 22px;
  font-weight: bold;
  color: #d4af37;
  border-top: 1px solid #333;
  padding-top: 15px;
  margin-top: 10px;
}

.checkout-form {
  margin-top: 30px;
}

.checkout-form h3 {
  color: #f0e6d2;
  margin-bottom: 15px;
  font-size: 18px;
}

.input-gold {
  width: 100%;
  padding: 12px 15px;
  margin-bottom: 15px;
  background: #0a0a0a;
  border: 1px solid #333;
  border-radius: 8px;
  color: #f0e6d2;
  font-family: inherit;
  font-size: 14px;
}

.input-gold:focus {
  outline: none;
  border-color: #d4af37;
  box-shadow: 0 0 10px rgba(212, 175, 55, 0.2);
}

textarea.input-gold {
  height: 80px;
  resize: none;
}

.btn-checkout {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  border: none;
  border-radius: 8px;
  color: #0a0a0a;
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  transition: 0.3s;
}

.btn-checkout:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(212, 175, 55, 0.4);
}

.btn-checkout:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-prompt {
  margin-top: 30px;
  text-align: center;
  padding: 30px 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  border: 1px dashed #d4af37;
}

.prompt-icon {
  font-size: 48px;
  margin-bottom: 15px;
  display: block;
}

.login-prompt h3 {
  color: #d4af37;
  margin-bottom: 10px;
  font-size: 20px;
}

.login-prompt p {
  color: #888;
  margin-bottom: 20px;
  font-size: 14px;
}

.btn-login {
  display: inline-block;
  padding: 12px 30px;
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
  text-decoration: none;
  border-radius: 8px;
  font-weight: bold;
  transition: 0.3s;
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(212, 175, 55, 0.4);
}

.register-hint {
  margin-top: 15px;
  font-size: 14px;
}

.register-hint a {
  color: #d4af37;
  text-decoration: underline;
}

@media (max-width: 900px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
  
  .cart-summary {
    position: static;
  }
  
  .cart-item {
    flex-wrap: wrap;
  }
  
  .item-price {
    width: 100%;
    text-align: right;
    margin-top: 10px;
  }
  
  .remove-btn {
    position: absolute;
    top: 10px;
    right: 10px;
  }
}
</style>