<template>
  <div class="home">
    <!-- Hero блок -->
    <div class="hero">
      <h1>Добро пожаловать в Tea Leaf</h1>
      <p>Лучшие сорта чая со всего мира</p>
      <router-link to="/catalog" class="btn">Перейти в каталог</router-link>
    </div>

    <!-- Авто-прокрутка -->
    <div class="popular-section">
      <h2>Популярные сорта</h2>
      <div class="carousel-container" @mouseenter="pauseScroll" @mouseleave="resumeScroll">
        <div class="carousel" :style="carouselStyle">
          <div v-for="product in products" :key="product.id" class="product-card" @click="$router.push(`/product/${product.id}`)">
            <div class="product-image">
              <img :src="getProductImage(product.id)" :alt="product.name" />
            </div>
            <h3>{{ product.name }}</h3>
            <p class="type">{{ product.type }}</p>
            <p class="price">{{ product.price }} ₽</p>
            <button class="add-btn" @click.stop="addToCart(product)">В корзину</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Преимущества -->
    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">🚚</div>
        <h3>Быстрая доставка</h3>
        <p>Доставим в день заказа</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🌿</div>
        <h3>Качественный чай</h3>
        <p>Прямые поставки из Китая</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">💎</div>
        <h3>Премиум качество</h3>
        <p>Гарантия подлинности</p>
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
  data() {
    return {
      products: [],
      scrollPosition: 0,
      scrollInterval: null,
      isPaused: false,
      productImages: {
        1: tea1,
        2: tea2,
        3: tea3,
        4: tea4,
        5: tea5,
        6: tea6,
        7: tea7
      }
    }
  },
  computed: {
    carouselStyle() {
      return {
        transform: `translateX(-${this.scrollPosition}px)`
      }
    }
  },
  async mounted() {
    const res = await axios.get('http://localhost:3000/api/products')
    this.products = res.data
    this.startAutoScroll()
  },
  beforeUnmount() {
    if (this.scrollInterval) {
      clearInterval(this.scrollInterval)
    }
  },
  methods: {
    getProductImage(id) {
      return this.productImages[id] || tea1
    },
    startAutoScroll() {
      if (this.scrollInterval) return
      this.scrollInterval = setInterval(() => {
        if (!this.isPaused) {
          const container = document.querySelector('.carousel-container')
          const carousel = document.querySelector('.carousel')
          if (container && carousel) {
            const maxScroll = carousel.scrollWidth - container.clientWidth
            this.scrollPosition += 0.8
            if (this.scrollPosition >= maxScroll) {
              this.scrollPosition = 0
            }
          }
        }
      }, 30)
    },
    pauseScroll() {
      this.isPaused = true
    },
    resumeScroll() {
      this.isPaused = false
    },
    addToCart(product) {
      let cart = JSON.parse(localStorage.getItem('cart') || '[]')
      const existing = cart.find(i => i.id === product.id)
      if (existing) {
        existing.quantity++
      } else {
        cart.push({ ...product, quantity: 1 })
      }
      localStorage.setItem('cart', JSON.stringify(cart))
      
      // Используем уведомление вместо alert
      if (this.$parent && this.$parent.notify) {
        this.$parent.notify(`${product.name} добавлен в корзину!`, 'success')
      }
      
      window.dispatchEvent(new Event('cart-updated'))
    }
  }
}
</script>

<style scoped>
.home {
  padding: 20px;
  position: relative;
}


.home::before {
  content: '';
  position: fixed; 
  top: 0;
  left: 0;
  width: 100vw; /* Ширина во весь экран */
  height: 100vh; /* Высота во весь экран */
  background-image: url('../assets/dragon-bg1.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.15;
  z-index: -1; 
  pointer-events: none; 
}

.hero {
  background: linear-gradient(135deg, rgba(20, 20, 20, 0.95) 0%, rgba(40, 40, 40, 0.95) 100%);
  padding: 80px 40px;
  text-align: center;
  border-radius: 15px;
  margin-bottom: 60px;
  border: 2px solid #d4af37;
  box-shadow: 0 0 30px rgba(212, 175, 55, 0.2);
}

.hero h1 {
  color: #d4af37;
  font-size: 42px;
  margin-bottom: 20px;
  text-shadow: 0 2px 15px rgba(0, 0, 0, 0.8);
}

.hero p {
  color: #f0e6d2;
  font-size: 20px;
  margin-bottom: 40px;
}

.btn {
  display: inline-block;
  padding: 15px 40px;
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
  text-decoration: none;
  border-radius: 8px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(212, 175, 55, 0.5);
}

.popular-section h2 {
  color: #d4af37;
  text-align: center;
  font-size: 32px;
  margin-bottom: 30px;
}

.carousel-container {
  overflow: hidden;
  padding: 20px 0;
}

.carousel {
  display: flex;
  gap: 25px;
  transition: transform 0.1s linear;
  width: max-content;
}

.product-card {
  background: #1a1a1a;
  border: 1px solid #d4af37;
  border-radius: 12px;
  padding: 20px;
  width: 280px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.4s ease;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(212, 175, 55, 0.2);
}

.product-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.1);
}

.product-card h3 {
  color: #f0e6d2;
  font-size: 18px;
  margin-bottom: 8px;
}

.product-card .type {
  color: #888;
  font-size: 14px;
  margin-bottom: 10px;
}

.product-card .price {
  color: #d4af37;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 15px;
}

.add-btn {
  width: 100%;
  padding: 10px;
  background: transparent;
  border: 1px solid #d4af37;
  color: #d4af37;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-btn:hover {
  background: #d4af37;
  color: #0a0a0a;
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-top: 50px;
}

.feature-card {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  transition: all 0.4s ease;
}

.feature-card:hover {
  border-color: #d4af37;
  transform: translateY(-10px);
}

.feature-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 15px;
}

.feature-card h3 {
  color: #d4af37;
  font-size: 22px;
  margin-bottom: 10px;
}

.feature-card p {
  color: #888;
  font-size: 15px;
}

@media (max-width: 768px) {
  .hero {
    padding: 60px 20px;
  }
  
  .hero h1 {
    font-size: 32px;
  }
  
  .carousel {
    gap: 20px;
  }
  
  .product-card {
    width: 260px;
    padding: 15px;
  }
  
  .features {
    grid-template-columns: 1fr;
  }
}
</style>