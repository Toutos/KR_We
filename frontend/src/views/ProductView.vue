<template>
  <div v-if="product">
    <h1>{{ product.name }}</h1>
    <p><strong>Тип:</strong> {{ product.type }}</p>
    <p><strong>Происхождение:</strong> {{ product.origin }}</p>
    <p><strong>Описание:</strong> {{ product.description }}</p>
    <p><strong>Заваривание:</strong> {{ product.brewing }}</p>
    <h2>{{ product.price }} ₽</h2>
    
    <label>Вес: </label>
    <select v-model="selectedWeight">
      <option v-for="w in product.weight_options" :key="w">{{ w }}</option>
    </select>
    
    <button class="btn" @click="addToCart">Добавить в корзину</button>
  </div>
</template>

<script>
import axios from 'axios'
export default {
  data() { return { product: null, selectedWeight: '' } },
  async mounted() {
    const res = await axios.get(`http://localhost:3000/api/products/${this.$route.params.id}`)
    const all = await axios.get('http://localhost:3000/api/products')
    this.product = all.data.find(p => p.id == this.$route.params.id)
    if(this.product && this.product.weight_options) this.selectedWeight = this.product.weight_options[0]
  },
  methods: {
    addToCart() {
      let cart = JSON.parse(localStorage.getItem('cart') || '[]')
      const existing = cart.find(i => i.id === this.product.id && i.weight === this.selectedWeight)
      if (existing) existing.quantity++
      else cart.push({ ...this.product, weight: this.selectedWeight, quantity: 1 })
      localStorage.setItem('cart', JSON.stringify(cart))
      alert('Добавлено!')
    }
  }
}
</script>