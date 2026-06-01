<template>
  <div>
    <h2>Товары</h2>
    <ul>
      <li v-for="p in products" :key="p.id">
        {{ p.name }} - {{ p.price }} ₽ 
        <button @click="editPrice(p)">Изменить цену</button>
      </li>
    </ul>
  </div>
</template>

<script>
import axios from 'axios'
export default {
  data() { return { products: [] } },
  async mounted() {
    const res = await axios.get('http://localhost:3000/api/products')
    this.products = res.data
  },
  methods: {
    async editPrice(p) {
      const newPrice = prompt('Новая цена:', p.price)
      if (newPrice) {
        await axios.put(`http://localhost:3000/api/products/${p.id}`, { price: Number(newPrice) })
        p.price = Number(newPrice)
      }
    }
  }
}
</script>