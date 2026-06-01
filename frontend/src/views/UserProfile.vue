<template>
  <div>
    <h1>Личный кабинет</h1>
    <p>Привет, {{ user.name }}!</p>
    <h2>Мои заказы</h2>
    <table border="1" cellpadding="10" style="width:100%; border-collapse: collapse;">
      <thead>
        <tr>
          <th>ID</th>
          <th>Дата</th>
          <th>Сумма</th>
          <th>Статус</th>
          <th>Адрес</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in myOrders" :key="order.id">
          <td>{{ order.id }}</td>
          <td>{{ new Date(order.date).toLocaleDateString() }}</td>
          <td>{{ order.total_price }} ₽</td>
          <td>{{ order.status }}</td>
          <td>{{ order.address }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import axios from 'axios'
export default {
  data() { return { user: null, allOrders: [] } },
  computed: {
    myOrders() {
      return this.allOrders.filter(o => o.user_id == this.user.id)
    }
  },
  async mounted() {
    this.user = JSON.parse(localStorage.getItem('user'))
    const res = await axios.get('http://localhost:3000/api/orders')
    this.allOrders = res.data
  }
}
</script>