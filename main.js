// main.js - ГЛАВНЫЙ МОДУЛЬ (ИСПРАВЛЕННЫЙ + ВКЛАДКА ДРУЗЬИ)
console.log('🚀 Загрузка главного модуля MXM v2.1 (с вкладкой Друзья)...');

// Глобальные переменные
window.currentUser = null;
window.currentContext = null;
window.contexts = [];
window.messages = new Map();
window.attachments = [];

// Инициализация приложения
function initializeApp() {
    console.log('🎯 Инициализация приложения v2.1...');
    
    if (!window.currentUser) {
        console.log('⚠️ Пользователь не найден, показываю авторизацию');
        showAuthModal();
        return;
    }
    
    console.log('👤 Пользователь:', window.currentUser.username);
    
    // Обновляем UI профиля
    if (typeof updateProfileUI === 'function') {
        updateProfileUI();
    }
    
    // Инициализируем чат
    if (typeof initializeChat === 'function') {
        console.log('💬 Инициализация чата...');
        initializeChat();
    }
    
    // Инициализируем систему друзей
    if (typeof initializeFriends === 'function') {
        console.log('👥 Инициализация системы друзей...');
        initializeFriends();
    }
    
    // Настраиваем тему
    if (typeof setupTheme === 'function') {
        setupTheme();
    }
    
    // Настраиваем обработчики событий
    if (typeof setupEventListeners === 'function') {
        setupEventListeners();
    }
    
    // Инициализируем WebSocket
    setTimeout(() => {
        if (typeof initializeSocket === 'function') {
            console.log('🌐 Инициализация WebSocket...');
            initializeSocket();
        }
    }, 1000);
    
    // Инициализируем поиск
    setTimeout(() => {
        if (typeof initializeSearch === 'function') {
            console.log('🔍 Инициализация поиска...');
            initializeSearch();
        }
    }, 1500);
    
    showNotification(`Добро пожаловать, ${window.currentUser.username}!`, 'success');
    console.log('✅ Приложение инициализировано v2.1');
}

// Настройка темы
function setupTheme() {
    console.log('🎨 Настройка темы...');
    
    const savedTheme = window.currentUser?.settings?.theme || localStorage.getItem('mxm_theme') || 'light';
    const isDark = savedTheme === 'dark';
    
    if (isDark) {
        document.body.classList.add('dark-theme');
    }
    
    // Обновляем кнопку темы
    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        themeBtn.textContent = isDark ? '☀️' : '🌙';
        themeBtn.title = isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему';
    }
}

// Переключение темы
function toggleTheme() {
    console.log('🔄 Переключение темы...');
    
    const isDark = document.body.classList.toggle('dark-theme');
    const theme = isDark ? 'dark' : 'light';
    
    // Сохраняем настройку
    if (window.currentUser) {
        if (!window.currentUser.settings) window.currentUser.settings = {};
        window.currentUser.settings.theme = theme;
        saveCurrentUser();
    }
    
    localStorage.setItem('mxm_theme', theme);
    
    // Обновляем кнопку
    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        themeBtn.textContent = isDark ? '☀️' : '🌙';
        themeBtn.title = isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему';
    }
    
    showNotification(`Тема изменена на ${isDark ? 'тёмную' : 'светлую'}`, 'info');
}

// Настройка обработчиков событий
function setupEventListeners() {
    console.log('🔧 Настройка обработчиков событий...');
    
    // Закрытие выпадающих меню при клике вне их
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.attachment-btn')) {
            document.querySelectorAll('.attachment-options').forEach(opt => {
                opt.style.display = 'none';
            });
        }
        
        // Закрытие модалок по клику вне их
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Форматирование телефона при вводе
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            if (typeof formatPhoneInput === 'function') {
                formatPhoneInput(this);
            }
        });
    });
    
    // Кнопка закрытия чата на мобильных
    const closeChatBtn = document.querySelector('.close-chat-btn');
    if (closeChatBtn) {
        closeChatBtn.addEventListener('click', () => {
            const chatWindow = document.getElementById('chatWindow');
            if (chatWindow) {
                chatWindow.classList.remove('active');
                console.log('📱 Закрыто окно чата на мобильном');
            }
        });
    }
    
    // Поиск в верхней панели
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && typeof performGlobalSearch === 'function') {
                performGlobalSearch(searchInput.value.trim());
            }
        });
    }
    
    // Авторазмер textarea сообщений
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }
    
    console.log('✅ Обработчики событий настроены');
}

// Переключение вкладок (ОБНОВЛЕННОЕ - добавлена вкладка Друзья)
function switchTab(tabName) {
    console.log(`📱 Переключение на вкладку: ${tabName}`);
    
    if (!window.currentUser) {
        showNotification('Сначала авторизуйтесь', 'warning');
        return;
    }
    
    // Обновляем навигацию
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Активируем выбранную вкладку
    const activeNavItem = document.querySelector(`.nav-item[onclick*="${tabName}"]`);
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }
    
    const tabElement = document.getElementById(tabName + 'Tab');
    if (tabElement) {
        tabElement.classList.add('active');
    }
    
    // На мобилке скрываем окно чата если перешли не в чаты
    if (window.innerWidth <= 768 && tabName !== 'chats') {
        const chatWindow = document.getElementById('chatWindow');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }
    }
    
    // При переходе на вкладку поиска - фокус на поле поиска
    if (tabName === 'search') {
        setTimeout(() => {
            const searchInput = document.getElementById('userSearchInput');
            if (searchInput) {
                searchInput.focus();
            }
        }, 100);
    }
    
    // При переходе на вкладку друзей - загружаем список друзей
    if (tabName === 'friends') {
        setTimeout(() => {
            if (typeof loadFriendsTab === 'function') {
                loadFriendsTab();
            }
        }, 100);
    }
    
    // При переходе на вкладку уведомлений - загружаем уведомления
    if (tabName === 'notifications') {
        setTimeout(() => {
            if (typeof showAllNotifications === 'function') {
                showAllNotifications();
            }
        }, 100);
    }
}

// Закрыть окно чата
function closeChatWindow() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.remove('active');
        console.log('💬 Закрыто окно чата');
    }
}

// Показать модалку
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        console.log(`📋 Открыта модалка: ${modalId}`);
        
        // Автофокус на первом поле ввода
        setTimeout(() => {
            const input = modal.querySelector('input, textarea');
            if (input) {
                input.focus();
            }
        }, 100);
    }
}

// Закрыть модалку
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        console.log(`📋 Закрыта модалка: ${modalId}`);
    }
}

// Проверка авторизации
function checkAuth() {
    console.log('🔐 Проверка авторизации...');
    
    try {
        const userData = localStorage.getItem('mxm_current_user');
        
        if (userData) {
            window.currentUser = JSON.parse(userData);
            console.log('✅ Пользователь найден:', window.currentUser.username);
            
            // Прячем модалку авторизации и показываем приложение
            hideAuthModal();
            
            // Ждем загрузки всех модулей и инициализируем приложение
            setTimeout(() => {
                if (typeof initializeApp === 'function') {
                    initializeApp();
                }
            }, 500);
            
        } else {
            console.log('⚠️ Пользователь не найден, показываем авторизацию');
            showAuthModal();
        }
        
    } catch (e) {
        console.error('❌ Ошибка проверки авторизации:', e);
        showAuthModal();
    }
}

// Вспомогательные функции для общих нужд
function clearMessageInput() {
    const input = document.getElementById('messageInput');
    if (input) {
        input.value = '';
        input.style.height = 'auto';
    }
}

function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    if (container) {
        container.scrollTop = container.scrollHeight;
    }
}

// Сохранить текущего пользователя
function saveCurrentUser() {
    if (!window.currentUser) return;
    
    try {
        localStorage.setItem('mxm_current_user', JSON.stringify(window.currentUser));
        
        // Обновляем в списке пользователей
        const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
        const index = users.findIndex(u => u.id === window.currentUser.id);
        if (index !== -1) {
            users[index] = window.currentUser;
            localStorage.setItem('mxm_users', JSON.stringify(users));
        }
        
        console.log('💾 Пользователь сохранен');
    } catch (e) {
        console.error('❌ Ошибка сохранения пользователя:', e);
    }
}

// ПОКАЗАТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ (новая функция для перехода из поиска)
function showUserProfileFromSearch(userId) {
    if (!userId) return;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (user) {
        // Переключаемся на вкладку профиля
        if (typeof switchTab === 'function') {
            switchTab('profile');
        }
        
        // Показываем профиль пользователя
        if (typeof showUserProfile === 'function') {
            setTimeout(() => {
                showUserProfile(user);
            }, 200);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM загружен, запускаю приложение v2.1...');
    
    // Проверяем авторизацию
    checkAuth();
    
    // Автофокус на поле телефона при открытии авторизации
    setTimeout(() => {
        const loginPhoneInput = document.getElementById('loginPhone');
        const authModal = document.getElementById('authModal');
        
        if (loginPhoneInput && authModal && authModal.style.display === 'flex') {
            loginPhoneInput.focus();
        }
    }, 200);
    
    // Адаптивность для мобильных
    if (window.innerWidth <= 768) {
        const chatWindow = document.getElementById('chatWindow');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }
    }
    
    console.log('✅ Главный модуль v2.1 готов (добавлена вкладка Друзья)');
});

// Экспортируем важные функции в глобальную область видимости
window.switchTab = switchTab;
window.closeChatWindow = closeChatWindow;
window.showModal = showModal;
window.closeModal = closeModal;
window.toggleTheme = toggleTheme;
window.clearMessageInput = clearMessageInput;
window.scrollToBottom = scrollToBottom;
window.saveCurrentUser = saveCurrentUser;
window.checkAuth = checkAuth;
window.showUserProfileFromSearch = showUserProfileFromSearch;