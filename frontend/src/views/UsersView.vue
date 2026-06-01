<template>
  <div class="users-page">
    <h1>👥 Пользователи</h1>
    
    <div v-if="users.length === 0" class="empty-users">
      <p>Пользователей пока нет</p>
    </div>
    
    <div v-else class="users-table">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Имя</th>
            <th>Email</th>
            <th>Телефон</th>
            <th>Роль</th>
            <th>Дата регистрации</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>#{{ user.id }}</td>
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>{{ user.phone || '—' }}</td>
            <td>
              <span :class="['role-badge', user.role === 'admin' ? 'role-admin' : 'role-client']">
                {{ user.role === 'admin' ? '👑 Админ' : '👤 Клиент' }}
              </span>
            </td>
            <td>{{ formatDate(user.registered_at) }}</td>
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
      users: []
    }
  },
  async mounted() {
    await this.loadUsers()
  },
  methods: {
    async loadUsers() {
      try {
        const res = await axios.get('http://localhost:3000/api/users')
        this.users = res.data
      } catch (e) {
        console.error('Ошибка загрузки пользователей:', e)
        if (this.$parent && this.$parent.notify) {
          this.$parent.notify('Не удалось загрузить пользователей', 'error')
        }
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
    }
  }
}
</script>

<style scoped>
.users-page {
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

.empty-users {
  text-align: center;
  padding: 60px;
  background: #1a1a1a;
  border-radius: 15px;
  border: 1px solid #333;
  color: #888;
}

.users-table {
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

.role-badge {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: bold;
}

.role-admin {
  background: rgba(212, 175, 55, 0.2);
  color: #d4af37;
  border: 1px solid #d4af37;
}

.role-client {
  background: rgba(52, 152, 219, 0.2);
  color: #3498db;
  border: 1px solid #3498db;
}

@media (max-width: 1024px) {
  table { font-size: 12px; }
  th, td { padding: 10px 8px; }
}
</style>