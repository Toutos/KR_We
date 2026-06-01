const express = require('express');
const cors = require('cors');
const XLSX = require('xlsx');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'data.xlsx');

app.use(cors());
app.use(bodyParser.json());

// === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===

function readExcel(sheetName) {
    try {
        if (!fs.existsSync(DB_PATH)) {
            console.log('❌ Файл data.xlsx не найден!')
            return []
        }
        const workbook = XLSX.readFile(DB_PATH)
        const sheet = workbook.Sheets[sheetName]
        if (!sheet) {
            console.log('❌ Лист не найден:', sheetName)
            return []
        }
        return XLSX.utils.sheet_to_json(sheet)
    } catch (error) {
        console.error('❌ Ошибка чтения Excel:', error.message)
        return []
    }
}

function writeExcel(sheetName, data) {
    try {
        let workbook
        if (fs.existsSync(DB_PATH)) {
            workbook = XLSX.readFile(DB_PATH)
        } else {
            workbook = XLSX.utils.book_new()
        }
        
        const worksheet = XLSX.utils.json_to_sheet(data)
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
        XLSX.writeFile(workbook, DB_PATH)
        console.log('✅ Данные записаны в лист:', sheetName)
    } catch (error) {
        console.error('❌ Ошибка записи Excel:', error.message)
    }
}

function getNextId(sheetName) {
    const data = readExcel(sheetName)
    if (data.length === 0) return 1
    const maxId = Math.max(...data.map(item => (item.id || 0)))
    return maxId + 1
}

// === API ENDPOINTS ===

// 1. ПОЛУЧЕНИЕ ВСЕХ ТОВАРОВ
app.get('/api/products', (req, res) => {
    console.log('📦 Запрос товаров')
    const products = readExcel('Товары')
    console.log('📦 Найдено товаров:', products.length)
    res.json(products)
})

// 2. ПОЛУЧЕНИЕ ОДНОГО ТОВАРА
app.get('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id)
    const products = readExcel('Товары')
    const product = products.find(p => p.id === id)
    
    if (product) {
        res.json(product)
    } else {
        res.status(404).json({ error: 'Товар не найден' })
    }
})

// 3. ОБНОВЛЕНИЕ ТОВАРА (админ)
app.put('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let products = readExcel('Товары')
    const index = products.findIndex(p => p.id === id)
    
    if (index !== -1) {
        products[index] = { ...products[index], ...req.body }
        writeExcel('Товары', products)
        res.json(products[index])
    } else {
        res.status(404).json({ error: 'Товар не найден' })
    }
})

// 4. УДАЛЕНИЕ ТОВАРА (админ)
app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let products = readExcel('Товары')
    products = products.filter(p => p.id !== id)
    writeExcel('Товары', products)
    res.json({ success: true })
})

// 5. ПОЛУЧЕНИЕ ВСЕХ ЗАКАЗОВ
app.get('/api/orders', (req, res) => {
    console.log('📋 Запрос заказов')
    const orders = readExcel('Заказы')
    orders.sort((a, b) => new Date(b.date) - new Date(a.date))
    res.json(orders)
})

// 6. СОЗДАНИЕ ЗАКАЗА
app.post('/api/orders', (req, res) => {
    console.log('🛒 Создание заказа:', req.body)
    const orders = readExcel('Заказы')
    
    const newOrder = {
        id: getNextId('Заказы'),
        user_id: req.body.userId || 'guest',
        items: JSON.stringify(req.body.items),
        total_price: req.body.total,
        status: 'Новый',
        date: new Date().toISOString(),
        address: req.body.address,
        comment: req.body.comment || ''
    }
    
    orders.push(newOrder)
    writeExcel('Заказы', orders)
    res.json(newOrder)
})

// 7. ОБНОВЛЕНИЕ СТАТУСА ЗАКАЗА (админ)
app.put('/api/orders/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let orders = readExcel('Заказы')
    const index = orders.findIndex(o => o.id === id)
    
    if (index !== -1) {
        orders[index].status = req.body.status
        writeExcel('Заказы', orders)
        res.json(orders[index])
    } else {
        res.status(404).json({ error: 'Заказ не найден' })
    }
})

// 8. УДАЛЕНИЕ ЗАКАЗА (админ)
app.delete('/api/orders/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let orders = readExcel('Заказы')
    orders = orders.filter(o => o.id !== id)
    writeExcel('Заказы', orders)
    res.json({ success: true })
})

// 9. АВТОРИЗАЦИЯ (LOGIN)
app.post('/api/login', (req, res) => {
    console.log('🔐 Попытка входа:', req.body.email)
    const { email, password } = req.body
    const users = readExcel('Пользователи')
    
    console.log('📋 Пользователей в базе:', users.length)
    
    const user = users.find(u => u.email === email && u.password === password)
    
    if (user) {
        console.log('✅ Вход успешен:', user.name)
        res.json({ 
            success: true, 
            user: { 
                id: user.id, 
                name: user.name, 
                email: user.email, 
                role: user.role 
            } 
        })
    } else {
        console.log('❌ Вход не удался')
        res.status(401).json({ 
            success: false, 
            message: 'Неверный email или пароль' 
        })
    }
})

// 10. РЕГИСТРАЦИЯ ПОЛЬЗОВАТЕЛЯ
app.post('/api/users', (req, res) => {
    console.log('📝 Регистрация:', req.body)
    
    try {
        const users = readExcel('Пользователи')
        
        // Проверка на существование email
        const existingUser = users.find(u => u.email === req.body.email)
        if (existingUser) {
            console.log('❌ Email уже занят:', req.body.email)
            return res.status(400).json({ error: 'Email уже зарегистрирован' })
        }
        
        const newUser = {
            id: getNextId('Пользователи'),
            email: req.body.email,
            password: req.body.password,
            name: req.body.name,
            phone: req.body.phone || '',
            role: 'client',
            registered_at: new Date().toISOString()
        }
        
        console.log('✅ Новый пользователь:', newUser)
        users.push(newUser)
        writeExcel('Пользователи', users)
        
        res.status(201).json(newUser)
    } catch (error) {
        console.error('❌ Ошибка регистрации:', error)
        res.status(500).json({ error: 'Ошибка сервера: ' + error.message })
    }
})

// 11. ПОЛУЧЕНИЕ ВСЕХ ПОЛЬЗОВАТЕЛЕЙ (админ)
app.get('/api/users', (req, res) => {
    try {
        const users = readExcel('Пользователи')
        // Не возвращаем пароли
        const safeUsers = users.map(u => ({
            id: u.id,
            email: u.email,
            name: u.name,
            phone: u.phone,
            role: u.role,
            registered_at: u.registered_at
        }))
        res.json(safeUsers)
    } catch (error) {
        console.error('❌ Ошибка получения пользователей:', error)
        res.status(500).json({ error: 'Ошибка сервера: ' + error.message })
    }
})

// 12. УДАЛЕНИЕ ПОЛЬЗОВАТЕЛЯ (админ)
app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let users = readExcel('Пользователи')
    users = users.filter(u => u.id !== id)
    writeExcel('Пользователи', users)
    res.json({ success: true })
})

// 13. ПОЛУЧЕНИЕ ОТЗЫВОВ
app.get('/api/reviews', (req, res) => {
    const reviews = readExcel('Отзывы')
    res.json(reviews)
})

// 14. ДОБАВЛЕНИЕ ОТЗЫВА
app.post('/api/reviews', (req, res) => {
    const reviews = readExcel('Отзывы')
    const newReview = {
        id: getNextId('Отзывы'),
        product_id: req.body.product_id,
        author: req.body.author,
        text: req.body.text,
        rating: req.body.rating || 5,
        status: 'pending',
        created_at: new Date().toISOString()
    }
    reviews.push(newReview)
    writeExcel('Отзывы', reviews)
    res.json(newReview)
})

// 15. ОДОБРЕНИЕ/ОТКЛОНЕНИЕ ОТЗЫВА (админ)
app.put('/api/reviews/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let reviews = readExcel('Отзывы')
    const index = reviews.findIndex(r => r.id === id)
    
    if (index !== -1) {
        reviews[index].status = req.body.status
        writeExcel('Отзывы', reviews)
        res.json(reviews[index])
    } else {
        res.status(404).json({ error: 'Отзыв не найден' })
    }
})

// 16. УДАЛЕНИЕ ОТЗЫВА (админ)
app.delete('/api/reviews/:id', (req, res) => {
    const id = parseInt(req.params.id)
    let reviews = readExcel('Отзывы')
    reviews = reviews.filter(r => r.id !== id)
    writeExcel('Отзывы', reviews)
    res.json({ success: true })
})

// === ЗАПУСК СЕРВЕРА ===

app.listen(PORT, () => {
    console.log('==========================================')
    console.log('🚀 Сервер запущен!')
    console.log('📍 Порт:', PORT)
    console.log('🌐 URL: http://localhost:' + PORT)
    console.log('📁 База данных:', DB_PATH)
    console.log('==========================================')
    
    // Проверка наличия файла базы данных
    if (!fs.existsSync(DB_PATH)) {
        console.log('⚠️  Файл data.xlsx не найден! Создайте его.')
    } else {
        console.log('✅ Файл data.xlsx найден')
        
        // Проверка листов
        const workbook = XLSX.readFile(DB_PATH)
        console.log('📑 Листы в файле:', workbook.SheetNames)
    }
})