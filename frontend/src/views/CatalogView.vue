<template>
  <div class="catalog">
    <h1>Каталог чая</h1>
    
    <div class="filters">
      <input v-model="search" placeholder="Поиск чая..." class="search-input" />
      <select v-model="category" class="filter-select">
        <option value="">Все категории</option>
        <option value="Улун">Улун</option>
        <option value="Зеленый">Зеленый</option>
        <option value="Черный">Черный</option>
        <option value="Пуэр">Пуэр</option>
        <option value="Белый">Белый</option>
      </select>
    </div>
    
    <div class="products-grid">
      <div v-for="product in filteredProducts" :key="product.id" class="product-card">
        <div class="product-image">
          <img :src="getProductImage(product.id)" :alt="product.name" />
        </div>
        <h3>{{ product.name }}</h3>
        <p class="type">{{ product.type }}</p>
        <p class="origin">{{ product.origin }}</p>
        <p class="price">{{ product.price }} ₽</p>
        <button class="add-btn" @click="addToCart(product)">В корзину</button>
      </div>
    </div>
    
    <div v-if="filteredProducts.length === 0" class="no-products">
      <p>Товары не найдены</p>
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
      search: '',
      category: '',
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
  async mounted() {
    const res = await axios.get('http://localhost:3000/api/products')
    this.products = res.data
  },
  computed: {
    filteredProducts() {
      return this.products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(this.search.toLowerCase())
        const matchCat = this.category ? p.type === this.category : true
        return matchSearch && matchCat
      })
    }
  },
  methods: {
    getProductImage(id) {
      return this.productImages[id] || tea1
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
.catalog {
  padding: 40px 20px;
  position: relative;
}


.catalog::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-image: url('../assets/dragon-bg2.png');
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

.filters {
  display: flex;
  gap: 15px;
  margin-bottom: 40px;
  justify-content: center;
  flex-wrap: wrap;
}

.search-input,
.filter-select {
  padding: 12px 20px;
  border: 1px solid #d4af37;
  border-radius: 8px;
  background: #0a0a0a;
  color: #f0e6d2;
  font-size: 15px;
  min-width: 200px;
}

.search-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #d4af37;
  box-shadow: 0 0 10px rgba(212, 175, 55, 0.3);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
  max-width: 1400px;
  margin: 0 auto;
}

.product-card {
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  border: 1px solid #d4af37;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 40px rgba(212, 175, 55, 0.2);
  border-color: #f0e6d2;
}

.product-image {
  width: 100%;
  height: 220px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
  border: 1px solid #333;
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
  margin-bottom: 5px;
}

.product-card .origin {
  color: #666;
  font-size: 13px;
  margin-bottom: 15px;
  flex-grow: 1;
}

.product-card .price {
  color: #d4af37;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 15px;
}

.add-btn {
  width: 100%;
  padding: 12px;
  background: transparent;
  border: 1px solid #d4af37;
  color: #d4af37;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: bold;
}

.add-btn:hover {
  background: #d4af37;
  color: #0a0a0a;
}

.no-products {
  text-align: center;
  color: #888;
  padding: 50px;
  font-size: 18px;
}

@media (max-width: 768px) {
  .filters {
    flex-direction: column;
    align-items: center;
  }
  
  .search-input,
  .filter-select {
    width: 100%;
    max-width: 300px;
  }
  
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}
</style>