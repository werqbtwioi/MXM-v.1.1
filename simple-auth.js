// simple-auth.js - Простая авторизация без Supabase

console.log('🔐 Простая авторизация...');

// Глобальная функция для быстрого теста
window.simpleLogin = function(phone, password) {
    console.log(`Вход: ${phone}, пароль: ${password}`);
    
    // Получаем всех пользователей
    const users = JSON.parse(localStorage.getItem('mxm_users') || '[]');
    
    // Ищем пользователя
    const user = users.find(u => u.phone === phone && u.password === password);
    
    if (user) {
        // Сохраняем текущего пользователя
        localStorage.setItem('mxm_current_user', JSON.stringify(user));
        
        // Показываем успех
        alert(`✅ Вход успешен! Добро пожаловать, ${user.username}`);
        
        // Перезагружаем страницу
        location.reload();
        return true;
    } else {
        alert('❌ Неверный телефон или пароль');
        return false;
    }
};

// Создание тестового пользователя
window.createTestUser = function() {
    const testUser = {
        id: 'test_' + Date.now(),
        phone: '+79128556181',
        username: 'Тестовый Пользователь',
        userID: '@testuser',
        password: '123456',
        avatar: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#667eea"/><text x="50" y="65" font-size="45" text-anchor="middle" fill="white">Т</text></svg>',
        status: 'В сети',
        online: true,
        created_at: new Date().toISOString(),
        posts: [],
        settings: { theme: 'light' }
    };
    
    // Сохраняем
    const users = JSON.parse(localStorage.getItem('mxm_users') || '[]');
    users.push(testUser);
    localStorage.setItem('mxm_users', JSON.stringify(users));
    localStorage.setItem('mxm_current_user', JSON.stringify(testUser));
    
    console.log('✅ Тестовый пользователь создан!');
    alert(`✅ Тестовый пользователь создан!\nТелефон: ${testUser.phone}\nПароль: ${testUser.password}`);
    
    return testUser;
};

// Проверка авторизации
window.checkSimpleAuth = function() {
    const user = JSON.parse(localStorage.getItem('mxm_current_user') || 'null');
    
    if (user) {
        console.log(`👤 Авторизован как: ${user.username}`);
        return user;
    }
    
    console.log('👤 Не авторизован');
    return null;
};

// Добавляем кнопку для теста
document.addEventListener('DOMContentLoaded', function() {
    // Создаем кнопку для тестового пользователя
    const testBtn = document.createElement('button');
    testBtn.textContent = '🔧 Тестовый вход';
    testBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        border: none;
        padding: 10px 15px;
        border-radius: 5px;
        cursor: pointer;
        z-index: 10000;
        font-size: 12px;
    `;
    
    testBtn.onclick = function() {
        createTestUser();
    };
    
    document.body.appendChild(testBtn);
    
    console.log('✅ Простая авторизация готова');
});