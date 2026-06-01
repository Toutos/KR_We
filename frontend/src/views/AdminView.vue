<template>
  <div class="admin-page">
    <h1>Админ панель</h1>
    
    <div class="admin-nav">
      <router-link to="/admin/orders" class="admin-nav-item">📋 Управление заказами</router-link>
      <router-link to="/admin/products" class="admin-nav-item">📦 Управление товарами</router-link>
    </div>
    
    <div class="admin-hint">
      <p>👋 Администратор имеет доступ ко всем разделам сайта</p>
      <div class="admin-links">
        <router-link to="/" class="hint-link">Главная</router-link>
        <router-link to="/catalog" class="hint-link">Каталог</router-link>
        <router-link to="/profile" class="hint-link">Профиль</router-link>
      </div>
    </div>
    
    <div class="admin-content">
      <router-view />
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminView'
}
</script>

<style scoped>
.admin-page {
  padding: 40px 20px;
  max-width: 1400px;
  margin: 0 auto;
}

h1 {
  color: #d4af37;
  text-align: center;
  font-size: 36px;
  margin-bottom: 30px;
}

.admin-nav {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.admin-nav-item {
  padding: 15px 30px;
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  border: 2px solid #d4af37;
  border-radius: 10px;
  color: #f0e6d2;
  text-decoration: none;
  font-size: 16px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.admin-nav-item:hover {
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(212, 175, 55, 0.3);
}

.admin-nav-item.router-link-active {
  background: linear-gradient(135deg, #d4af37 0%, #b89628 100%);
  color: #0a0a0a;
}

.admin-hint {
  text-align: center;
  padding: 20px;
  background: rgba(212, 175, 55, 0.1);
  border: 1px dashed #d4af37;
  border-radius: 10px;
  margin-bottom: 30px;
}

.admin-hint p {
  color: #f0e6d2;
  margin-bottom: 15px;
}

.admin-links {
  display: flex;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
}

.hint-link {
  color: #d4af37;
  text-decoration: none;
  padding: 8px 16px;
  border: 1px solid #d4af37;
  border-radius: 6px;
  transition: 0.3s;
}

.hint-link:hover {
  background: #d4af37;
  color: #0a0a0a;
}

.admin-content {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 15px;
  padding: 30px;
}
</style>