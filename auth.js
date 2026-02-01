// auth.js - АВТОРИЗАЦИЯ И РЕГИСТРАЦИЯ
console.log('🔐 Загрузка модуля авторизации...');

// Переключение табов авторизации
function switchAuthTab(tab) {
    console.log(`📱 Переключение на вкладку: ${tab}`);
    
    // Скрываем все формы
    document.querySelectorAll('.auth-form').forEach(form => {
        form.style.display = 'none';
        form.classList.remove('active');
    });
    
    // Обновляем активные табы
    document.querySelectorAll('.auth-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Показываем нужную форму
    if (tab === 'login') {
        document.querySelectorAll('.auth-tab')[0].classList.add('active');
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('loginForm').classList.add('active');
        
        // Фокус на поле телефона
        setTimeout(() => {
            document.getElementById('loginPhone').focus();
        }, 100);
    } else if (tab === 'register') {
        document.querySelectorAll('.auth-tab')[1].classList.add('active');
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('registerForm').classList.add('active');
        
        // Фокус на поле имени
        setTimeout(() => {
            document.getElementById('registerUsername').focus();
        }, 100);
    } else if (tab === 'verify') {
        document.getElementById('verifyForm').style.display = 'block';
        document.getElementById('verifyForm').classList.add('active');
    }
}

// Вход в систему
function login() {
    const country = document.getElementById('loginCountry').value;
    const phone = document.getElementById('loginPhone').value.replace(/\D/g, '');
    const password = document.getElementById('loginPassword').value;
    
    console.log('🔐 Попытка входа:', phone);
    
    if (!phone || phone.length < 10) {
        showNotification('Введите корректный номер телефона', 'error');
        return;
    }
    
    if (!password) {
        showNotification('Введите пароль', 'error');
        return;
    }
    
    const fullPhone = country + phone;
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.phone === fullPhone && u.password === password);
    
    if (user) {
        console.log('✅ Успешный вход:', user.username);
        window.currentUser = user;
        localStorage.setItem('mxm_current_user', JSON.stringify(user));
        
        hideAuthModal();
        
        // Инициализируем приложение
        if (typeof initializeApp === 'function') {
            initializeApp();
        }
        
        showNotification(`Добро пожаловать, ${user.username}!`, 'success');
    } else {
        console.log('❌ Неверные данные');
        showNotification('Неверный телефон или пароль', 'error');
    }
}

// Регистрация
function register() {
    const username = document.getElementById('registerUsername').value.trim();
    const country = document.getElementById('registerCountry').value;
    const phone = document.getElementById('registerPhone').value.replace(/\D/g, '');
    const userID = document.getElementById('registerUserID').value.trim();
    const password = document.getElementById('registerPassword').value;
    
    console.log('📝 Попытка регистрации:', username);
    
    // Валидация
    if (!username || username.length < 2) {
        showNotification('Введите имя (минимум 2 символа)', 'error');
        return;
    }
    
    if (!phone || phone.length < 10) {
        showNotification('Введите корректный номер телефона', 'error');
        return;
    }
    
    if (!userID || !userID.startsWith('@')) {
        showNotification('ID должен начинаться с @', 'error');
        return;
    }
    
    if (!password || password.length < 6) {
        showNotification('Пароль должен быть минимум 6 символов', 'error');
        return;
    }
    
    const fullPhone = country + phone;
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    
    // Проверка на существующего пользователя
    if (users.some(u => u.phone === fullPhone)) {
        showNotification('Этот телефон уже зарегистрирован', 'error');
        return;
    }
    
    if (users.some(u => u.userID === userID)) {
        showNotification('Этот ID уже занят', 'error');
        return;
    }
    
    // Создаем нового пользователя
    const newUser = {
        id: 'user_' + Date.now(),
        phone: fullPhone,
        username: username,
        userID: userID,
        avatar: generateAvatar(username),
        status: 'В сети',
        bio: '',
        online: true,
        createdAt: new Date().toISOString(),
        coverPhoto: '',
        posts: [],
        friends: [],
        password: password,
        lastIDChange: null,
        settings: {
            theme: 'light',
            notifications: true
        }
    };
    
    // Сохраняем пользователя
    users.push(newUser);
    localStorage.setItem('mxm_users', JSON.stringify(users));
    localStorage.setItem('mxm_current_user', JSON.stringify(newUser));
    
    window.currentUser = newUser;
    hideAuthModal();
    
    // Инициализируем приложение
    if (typeof initializeApp === 'function') {
        initializeApp();
    }
    
    showNotification('Регистрация успешна! Добро пожаловать!', 'success');
    console.log('✅ Пользователь зарегистрирован:', username);
}

// Скрыть модалку авторизации
function hideAuthModal() {
    const authModal = document.getElementById('authModal');
    const appContainer = document.querySelector('.app-container');
    
    if (authModal) authModal.style.display = 'none';
    if (appContainer) appContainer.style.display = 'flex';
    
    console.log('📱 Модалка авторизации скрыта');
}

// Показать модалку авторизации
function showAuthModal() {
    const authModal = document.getElementById('authModal');
    const appContainer = document.querySelector('.app-container');
    
    if (authModal) authModal.style.display = 'flex';
    if (appContainer) appContainer.style.display = 'none';
    
    switchAuthTab('login');
    console.log('📱 Модалка авторизации показана');
}

// Выйти из системы
function logout() {
    console.log('👋 Выход из системы');
    
    // Отключаем WebSocket
    if (typeof disconnectSocket === 'function') {
        disconnectSocket();
    }
    
    // Сбрасываем данные
    window.currentUser = null;
    window.currentContext = null;
    localStorage.removeItem('mxm_current_user');
    
    // Показываем авторизацию
    showAuthModal();
    
    showNotification('Вы вышли из системы', 'info');
}

// Экспортируем функции
window.switchAuthTab = switchAuthTab;
window.login = login;
window.register = register;
window.hideAuthModal = hideAuthModal;
window.showAuthModal = showAuthModal;
window.logout = logout;

console.log('✅ Модуль авторизации загружен');