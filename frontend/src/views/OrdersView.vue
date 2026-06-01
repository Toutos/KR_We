<template>
  <div class="orders-page">
    <h1>Управление заказами</h1>
    
    <div v-if="orders.length === 0" class="empty-orders">
      <p>Заказов пока нет</p>
    </div>
    
    <div v-else class="orders-table">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Дата</th>
            <th>Клиент</th>
            <th>Товары</th>
            <th>Сумма</th>
            <th>Адрес</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td>#{{ order.id }}</td>
            <td>{{ formatDate(order.date) }}</td>
            <td>{{ order.user_id }}</td>
            <td>{{ getItemsCount(order.items) }}</td>
            <td class="price">{{ order.total_price }} ₽</td>
            <td>{{ order.address }}</td>
            <td>
              <select 
                :value="order.status" 
                @change="updateStatus(order.id, $event.target.value)"
                :class="['status-select', getStatusClass(order.status)]"
              >
                <option value="Новый">Новый</option>
                <option value="В работе">В работе</option>
                <option value="Отправлен">Отправлен</option>
                <option value="Доставлен">Доставлен</option>
                <option value="Отменен">Отменен</option>
              </select>
            </td>
            <td>
              <button @click="deleteOrder(order.id)" class="delete-btn">Удалить</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      orders: []
    }
  },
  async mounted() {
    await this.loadOrders()
  },
  methods: {
    async loadOrders() {
      try {
        const res = await axios.get('http://localhost:3000/api/orders')
        this.orders = res.data
      } catch (e) {
        console.error('Ошибка загрузки заказов:', e)
      }
    },
    formatDate(dateString) {
      if (!dateString) return '—'
      const date = new Date(dateString)
      return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    getItemsCount(itemsString) {
      try {
        const items = JSON.parse(itemsString)
        return items.reduce((acc, item) => acc + (item.quantity || 1), 0) + ' шт.'
      } catch {
        return '1 шт.'
      }
    },
    getStatusClass(status) {
      const classes = {
        'Новый': 'status-new',
        'В работе': 'status-processing',
        'Отправлен': 'status-shipped',
        'Доставлен': 'status-delivered',
        'Отменен': 'status-cancelled'
      }
      return classes[status] || ''
    },
    async updateStatus(id, newStatus) {
      try {
        await axios.put(`http://localhost:3000/api/orders/${id}`, {
          status: newStatus
        })
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify(`Статус заказа #${id} обновлён`, 'success')
        }
        await this.loadOrders()
      } catch (e) {
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Ошибка обновления статуса', 'error')
        }
      }
    },
    async deleteOrder(id) {
      if (!confirm(`Удалить заказ #${id}?`)) return
      try {
        this.orders = this.orders.filter(o => o.id !== id)
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify(`Заказ #${id} удалён`, 'success')
        }
      } catch (e) {
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Ошибка удаления заказа', 'error')
        }
      }
    }
  }
}
</script>

<style scoped>
.orders-page {
  padding: 40px 20px;
  max-width: 1400px;
  margin: 0 auto;
}

h1 {
  color: #d4af37;
  text-align: center;
  font-size: 36px;
  margin-bottom: 40px;
}

.empty-orders {
  text-align: center;
  padding: 60px;
  background: #1a1a1a;
  border-radius: 15px;
  border: 1px solid #333;
  color: #888;
}

.orders-table {
  overflow-x: auto;
  background: #1a1a1a;
  border-radius: 15px;
  border: 1px solid #d4af37;
  padding: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 15px 12px;
  text-align: left;
  border-bottom: 1px solid #333;
}

th {
  color: #d4af37;
  font-weight: bold;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

td {
  color: #f0e6d2;
  font-size: 14px;
}

tr:hover {
  background: rgba(212, 175, 55, 0.05);
}

.price {
  color: #d4af37;
  font-weight: bold;
  font-size: 16px;
}

.status-select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #333;
  background: #0a0a0a;
  color: #f0e6d2;
  font-size: 13px;
  cursor: pointer;
  min-width: 120px;
}

.status-select:focus {
  outline: none;
  border-color: #d4af37;
}

.status-new { border-color: #3498db; color: #3498db; }
.status-processing { border-color: #f39c12; color: #f39c12; }
.status-shipped { border-color: #9b59b6; color: #9b59b6; }
.status-delivered { border-color: #27ae60; color: #27ae60; }
.status-cancelled { border-color: #e74c3c; color: #e74c3c; }

.delete-btn {
  padding: 6px 15px;
  background: transparent;
  border: 1px solid #e74c3c;
  color: #e74c3c;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: 0.3s;
}

.delete-btn:hover {
  background: #e74c3c;
  color: white;
}

@media (max-width: 1024px) {
  table {
    font-size: 12px;
  }
  
  th, td {
    padding: 10px 8px;
  }
}
</style>