// friends.js - ПОЛНОЦЕННАЯ СИСТЕМА ДРУЗЕЙ С ВКЛАДКОЙ В САЙДБАРЕ
console.log('👥 Загрузка модуля друзей v2.0...');

// Глобальные переменные
let friendsData = {
    friends: [], // {id, username, avatar, online, status, userID, voiceStatus}
    incomingRequests: [], // Заявки в друзья к нам
    outgoingRequests: [], // Заявки от нас к другим
    mutualFriends: {}, // Общие друзья по userId
    onlineFriends: [] // Онлайн друзья для быстрого доступа
};

// ИНИЦИАЛИЗАЦИЯ МОДУЛЯ
function initializeFriends() {
    console.log('👥 Инициализация системы друзей...');
    
    // Загружаем данные из localStorage
    loadFriendsData();
    
    // Добавляем вкладку в сайдбар
    addFriendsTabToSidebar();
    
    // Загружаем список друзей если вкладка активна
    if (window.currentUser && window.currentUser.friends) {
        refreshFriendsList();
        updateOnlineFriends();
    }
    
    console.log('✅ Система друзей инициализирована');
}

// ЗАГРУЗИТЬ ДАННЫЕ ДРУЗЕЙ
function loadFriendsData() {
    const saved = localStorage.getItem('mxm_friends_data');
    if (saved) {
        try {
            friendsData = JSON.parse(saved);
            console.log(`📂 Загружено ${friendsData.friends.length} друзей`);
        } catch (e) {
            console.error('❌ Ошибка загрузки данных друзей:', e);
            friendsData = {
                friends: [],
                incomingRequests: [],
                outgoingRequests: [],
                mutualFriends: {},
                onlineFriends: []
            };
        }
    }
}

// СОХРАНИТЬ ДАННЫЕ ДРУЗЕЙ
function saveFriendsData() {
    try {
        localStorage.setItem('mxm_friends_data', JSON.stringify(friendsData));
        console.log('💾 Данные друзей сохранены');
    } catch (e) {
        console.error('❌ Ошибка сохранения данных друзей:', e);
    }
}

// ДОБАВИТЬ ВКЛАДКУ ДРУЗЬЯ В САЙДБАР
function addFriendsTabToSidebar() {
    const navMenu = document.querySelector('.nav-menu');
    if (!navMenu) return;
    
    // Проверяем, нет ли уже вкладки
    if (document.querySelector('.nav-item[onclick*="friends"]')) {
        console.log('✅ Вкладка друзей уже есть в сайдбаре');
        return;
    }
    
    // Находим позицию после поиска, перед уведомлениями
    const searchTab = document.querySelector('.nav-item[onclick*="search"]');
    const notificationsTab = document.querySelector('.nav-item[onclick*="notifications"]');
    
    const friendsTab = document.createElement('a');
    friendsTab.className = 'nav-item';
    friendsTab.onclick = () => switchTab('friends');
    friendsTab.innerHTML = `
        <div class="nav-icon">👥</div>
        <div class="nav-text">Друзья</div>
    `;
    
    // Вставляем между поиском и уведомлениями
    if (searchTab && notificationsTab) {
        navMenu.insertBefore(friendsTab, notificationsTab);
    } else {
        navMenu.appendChild(friendsTab);
    }
    
    console.log('✅ Вкладка "Друзья" добавлена в сайдбар');
    
    // Создаем контейнер для вкладки друзей
    createFriendsTabContent();
}

// СОЗДАТЬ КОНТЕНТ ВКЛАДКИ ДРУЗЕЙ
function createFriendsTabContent() {
    const tabContainer = document.querySelector('.tab-container');
    if (!tabContainer) return;
    
    // Проверяем, нет ли уже вкладки
    if (document.getElementById('friendsTab')) {
        console.log('✅ Вкладка друзей уже создана');
        return;
    }
    
    const friendsTabContent = document.createElement('div');
    friendsTabContent.className = 'tab-content';
    friendsTabContent.id = 'friendsTab';
    friendsTabContent.innerHTML = `
        <div class="friends-content">
            <!-- Верхняя панель с навигацией -->
            <div class="friends-header">
                <div class="friends-tabs">
                    <button class="friends-tab active" onclick="showFriendsSection('all')">
                        <span>👥</span>
                        <span>Все друзья</span>
                        <span class="friends-count" id="allFriendsCount">0</span>
                    </button>
                    <button class="friends-tab" onclick="showFriendsSection('online')">
                        <span>🟢</span>
                        <span>Онлайн</span>
                        <span class="friends-count" id="onlineFriendsCount">0</span>
                    </button>
                    <button class="friends-tab" onclick="showFriendsSection('requests')">
                        <span>📨</span>
                        <span>Заявки</span>
                        <span class="friends-count" id="requestsCount">0</span>
                    </button>
                </div>
                <div class="friends-search">
                    <input type="text" id="friendsSearchInput" 
                           placeholder="Поиск по друзьям..." 
                           oninput="searchFriends(this.value)">
                    <button class="new-friend-btn" onclick="showAddFriendModal()">
                        <span>➕</span>
                        <span>Добавить друга</span>
                    </button>
                </div>
            </div>
            
            <!-- Контент вкладок -->
            <div class="friends-sections">
                <!-- Все друзья -->
                <div class="friends-section active" id="allFriendsSection">
                    <div class="friends-list" id="allFriendsList">
                        <!-- Друзья будут загружены динамически -->
                    </div>
                </div>
                
                <!-- Друзья онлайн -->
                <div class="friends-section" id="onlineFriendsSection">
                    <div class="friends-list" id="onlineFriendsList">
                        <!-- Онлайн друзья будут загружены динамически -->
                    </div>
                </div>
                
                <!-- Заявки в друзья -->
                <div class="friends-section" id="requestsFriendsSection">
                    <div class="requests-container">
                        <div class="requests-section">
                            <h3>📨 Входящие заявки</h3>
                            <div class="requests-list" id="incomingRequestsList">
                                <!-- Входящие заявки -->
                            </div>
                        </div>
                        <div class="requests-section">
                            <h3>📤 Исходящие заявки</h3>
                            <div class="requests-list" id="outgoingRequestsList">
                                <!-- Исходящие заявки -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    tabContainer.appendChild(friendsTabContent);
    
    // Добавляем стили для вкладки друзей
    addFriendsStyles();
}

// ДОБАВИТЬ СТИЛИ ДЛЯ ВКЛАДКИ ДРУЗЕЙ
function addFriendsStyles() {
    // Проверяем, нет ли уже стилей
    if (document.getElementById('friends-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'friends-styles';
    style.textContent = `
        /* СТИЛИ ДЛЯ ВКЛАДКИ ДРУЗЕЙ */
        .friends-content {
            height: 100%;
            display: flex;
            flex-direction: column;
            background: var(--bg-light);
        }
        
        .dark-theme .friends-content {
            background: var(--bg-dark);
        }
        
        .friends-header {
            padding: 20px;
            border-bottom: 1px solid var(--border-light);
            background: var(--bg-light);
            position: sticky;
            top: 0;
            z-index: 10;
        }
        
        .dark-theme .friends-header {
            background: var(--bg-dark);
            border-color: var(--border-dark);
        }
        
        .friends-tabs {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
            overflow-x: auto;
            padding-bottom: 10px;
        }
        
        .friends-tabs::-webkit-scrollbar {
            height: 4px;
        }
        
        .friends-tabs::-webkit-scrollbar-track {
            background: var(--border-light);
            border-radius: 2px;
        }
        
        .friends-tabs::-webkit-scrollbar-thumb {
            background: var(--primary-color);
            border-radius: 2px;
        }
        
        .friends-tab {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px 20px;
            background: var(--surface-light);
            border: 2px solid var(--border-light);
            border-radius: 12px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-light);
            white-space: nowrap;
            transition: all 0.3s;
            flex-shrink: 0;
        }
        
        .dark-theme .friends-tab {
            background: var(--surface-dark);
            border-color: var(--border-dark);
            color: var(--text-dark);
        }
        
        .friends-tab.active {
            background: var(--primary-gradient);
            color: white;
            border-color: var(--primary-color);
        }
        
        .friends-tab:hover:not(.active) {
            background: var(--surface-light);
            border-color: var(--primary-color);
            transform: translateY(-2px);
        }
        
        .dark-theme .friends-tab:hover:not(.active) {
            background: var(--surface-dark);
        }
        
        .friends-count {
            background: rgba(255,255,255,0.2);
            color: white;
            font-size: 12px;
            padding: 2px 8px;
            border-radius: 10px;
            margin-left: 4px;
        }
        
        .friends-tab:not(.active) .friends-count {
            background: var(--primary-color);
            color: white;
        }
        
        .friends-search {
            display: flex;
            gap: 12px;
            align-items: center;
        }
        
        .friends-search input {
            flex: 1;
            padding: 12px 16px;
            border: 2px solid var(--border-light);
            border-radius: 12px;
            background: var(--surface-light);
            color: var(--text-light);
            font-size: 14px;
            outline: none;
            transition: all 0.3s;
        }
        
        .dark-theme .friends-search input {
            background: var(--surface-dark);
            border-color: var(--border-dark);
            color: var(--text-dark);
        }
        
        .friends-search input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .new-friend-btn {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px 20px;
            background: var(--primary-gradient);
            color: white;
            border: none;
            border-radius: 12px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            transition: all 0.3s;
            white-space: nowrap;
        }
        
        .new-friend-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }
        
        .friends-sections {
            flex: 1;
            overflow: hidden;
        }
        
        .friends-section {
            height: 100%;
            overflow-y: auto;
            padding: 20px;
            display: none;
        }
        
        .friends-section.active {
            display: block;
        }
        
        .friends-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 15px;
        }
        
        @media (max-width: 768px) {
            .friends-list {
                grid-template-columns: 1fr;
            }
            
            .friends-search {
                flex-direction: column;
            }
            
            .friends-search input {
                width: 100%;
            }
            
            .new-friend-btn {
                width: 100%;
                justify-content: center;
            }
        }
        
        /* КАРТОЧКА ДРУГА */
        .friend-card {
            background: var(--surface-light);
            border-radius: 16px;
            padding: 20px;
            border: 2px solid var(--border-light);
            transition: all 0.3s;
            position: relative;
            overflow: hidden;
        }
        
        .dark-theme .friend-card {
            background: var(--surface-dark);
            border-color: var(--border-dark);
        }
        
        .friend-card:hover {
            border-color: var(--primary-color);
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .dark-theme .friend-card:hover {
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .friend-card.online {
            border-left: 4px solid #4ade80;
        }
        
        .friend-card.has-voice-status {
            border-right: 4px solid #667eea;
        }
        
        .friend-card-header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 15px;
        }
        
        .friend-avatar {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            object-fit: cover;
            border: 3px solid var(--primary-color);
            position: relative;
        }
        
        .friend-avatar.has-voice-status {
            border-color: #667eea;
            animation: pulse-voice 2s infinite;
        }
        
        .friend-avatar.voice-status-played {
            border-color: #666;
            animation: none;
        }
        
        .online-status {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 16px;
            height: 16px;
            background: #4ade80;
            border-radius: 50%;
            border: 3px solid var(--surface-light);
        }
        
        .dark-theme .online-status {
            border-color: var(--surface-dark);
        }
        
        .friend-info {
            flex: 1;
            min-width: 0;
        }
        
        .friend-name {
            font-weight: 700;
            font-size: 16px;
            color: var(--text-light);
            margin-bottom: 4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .dark-theme .friend-name {
            color: var(--text-dark);
        }
        
        .friend-userid {
            font-size: 13px;
            color: var(--primary-color);
            margin-bottom: 4px;
        }
        
        .friend-status {
            font-size: 12px;
            color: #666;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        
        .dark-theme .friend-status {
            color: #aaa;
        }
        
        .friend-actions {
            display: flex;
            gap: 8px;
            margin-top: 15px;
        }
        
        .friend-action-btn {
            flex: 1;
            padding: 8px 12px;
            border-radius: 10px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            border: 2px solid transparent;
        }
        
        .friend-action-btn.primary {
            background: var(--primary-color);
            color: white;
        }
        
        .friend-action-btn.primary:hover {
            background: #764ba2;
            transform: translateY(-2px);
        }
        
        .friend-action-btn.secondary {
            background: var(--surface-light);
            color: var(--text-light);
            border-color: var(--border-light);
        }
        
        .dark-theme .friend-action-btn.secondary {
            background: var(--surface-dark);
            color: var(--text-dark);
            border-color: var(--border-dark);
        }
        
        .friend-action-btn.secondary:hover {
            background: var(--primary-color);
            color: white;
            border-color: var(--primary-color);
        }
        
        .friend-action-btn.danger {
            background: #f87171;
            color: white;
        }
        
        .friend-action-btn.danger:hover {
            background: #ef4444;
            transform: translateY(-2px);
        }
        
        /* СЕКЦИЯ ЗАЯВОК */
        .requests-container {
            display: flex;
            flex-direction: column;
            gap: 25px;
        }
        
        .requests-section h3 {
            font-size: 18px;
            color: var(--text-light);
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .dark-theme .requests-section h3 {
            color: var(--text-dark);
        }
        
        .request-card {
            background: var(--surface-light);
            border-radius: 16px;
            padding: 20px;
            border: 2px solid var(--border-light);
            margin-bottom: 15px;
            transition: all 0.3s;
        }
        
        .dark-theme .request-card {
            background: var(--surface-dark);
            border-color: var(--border-dark);
        }
        
        .request-card:hover {
            border-color: var(--primary-color);
            transform: translateY(-3px);
        }
        
        .request-header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 15px;
        }
        
        .request-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            object-fit: cover;
            border: 3px solid var(--primary-color);
        }
        
        .request-info {
            flex: 1;
        }
        
        .request-name {
            font-weight: 700;
            color: var(--text-light);
            margin-bottom: 4px;
        }
        
        .dark-theme .request-name {
            color: var(--text-dark);
        }
        
        .request-time {
            font-size: 12px;
            color: #666;
        }
        
        .dark-theme .request-time {
            color: #888;
        }
        
        .request-actions {
            display: flex;
            gap: 10px;
        }
        
        .request-action-btn {
            flex: 1;
            padding: 10px 15px;
            border-radius: 10px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        .request-action-btn.accept {
            background: #4ade80;
            color: white;
            border: none;
        }
        
        .request-action-btn.accept:hover {
            background: #22c55e;
        }
        
        .request-action-btn.reject {
            background: #f87171;
            color: white;
            border: none;
        }
        
        .request-action-btn.reject:hover {
            background: #ef4444;
        }
        
        .request-action-btn.cancel {
            background: var(--surface-light);
            color: var(--text-light);
            border: 2px solid var(--border-light);
        }
        
        .dark-theme .request-action-btn.cancel {
            background: var(--surface-dark);
            color: var(--text-dark);
            border-color: var(--border-dark);
        }
        
        .request-action-btn.cancel:hover {
            background: var(--primary-color);
            color: white;
            border-color: var(--primary-color);
        }
        
        /* ПУСТЫЕ СОСТОЯНИЯ */
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: #999;
        }
        
        .empty-state-icon {
            font-size: 64px;
            margin-bottom: 15px;
            opacity: 0.5;
        }
        
        .empty-state-title {
            font-size: 20px;
            margin-bottom: 10px;
            color: #666;
        }
        
        .dark-theme .empty-state-title {
            color: #888;
        }
        
        .empty-state-description {
            font-size: 15px;
            color: #888;
            margin-bottom: 25px;
        }
        
        .dark-theme .empty-state-description {
            color: #666;
        }
        
        /* АНИМАЦИИ */
        @keyframes pulse-voice {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
    `;
    
    document.head.appendChild(style);
}

// ПОКАЗАТЬ СЕКЦИЮ ДРУЗЕЙ
function showFriendsSection(section) {
    // Обновляем активные табы
    document.querySelectorAll('.friends-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.friends-section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    // Активируем выбранную
    const activeTab = document.querySelector(`.friends-tab[onclick*="${section}"]`);
    const activeSection = document.getElementById(`${section}FriendsSection`);
    
    if (activeTab) activeTab.classList.add('active');
    if (activeSection) activeSection.classList.add('active');
    
    // Загружаем данные для выбранной секции
    switch(section) {
        case 'all':
            loadAllFriends();
            break;
        case 'online':
            loadOnlineFriends();
            break;
        case 'requests':
            loadFriendRequests();
            break;
    }
}

// ОБНОВИТЬ СПИСОК ДРУЗЕЙ
function refreshFriendsList() {
    if (!window.currentUser) return;
    
    console.log('🔄 Обновление списка друзей...');
    
    // Обновляем данные из localStorage пользователя
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const currentUser = users.find(u => u.id === window.currentUser.id);
    
    if (!currentUser || !currentUser.friends) {
        friendsData.friends = [];
        updateFriendsCounters();
        return;
    }
    
    // Загружаем информацию о друзьях
    friendsData.friends = [];
    currentUser.friends.forEach(friendId => {
        const friend = users.find(u => u.id === friendId);
        if (friend) {
            const friendInfo = {
                id: friend.id,
                username: friend.username,
                userID: friend.userID || '@user',
                avatar: friend.avatar || generateAvatar(friend.username),
                online: friend.online || false,
                status: friend.status || 'В сети',
                voiceStatus: friend.voiceStatus || null,
                isFriend: true,
                mutualFriends: calculateMutualFriends(friendId)
            };
            friendsData.friends.push(friendInfo);
        }
    });
    
    // Обновляем онлайн друзей
    updateOnlineFriends();
    
    // Сохраняем данные
    saveFriendsData();
    
    // Обновляем счетчики
    updateFriendsCounters();
    
    // Если вкладка друзей активна - обновляем отображение
    if (document.getElementById('friendsTab')?.classList.contains('active')) {
        showFriendsSection('all');
    }
    
    console.log(`✅ Обновлено ${friendsData.friends.length} друзей`);
}

// РАССЧИТАТЬ ОБЩИХ ДРУЗЕЙ
function calculateMutualFriends(friendId) {
    if (!window.currentUser || !window.currentUser.friends) return 0;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const friend = users.find(u => u.id === friendId);
    
    if (!friend || !friend.friends) return 0;
    
    // Находим пересечение списков друзей
    const currentUserFriends = window.currentUser.friends || [];
    const friendFriends = friend.friends || [];
    
    return currentUserFriends.filter(f => friendFriends.includes(f)).length;
}

// ОБНОВИТЬ ОНЛАЙН ДРУЗЕЙ
function updateOnlineFriends() {
    friendsData.onlineFriends = friendsData.friends.filter(friend => friend.online);
}

// ОБНОВИТЬ СЧЕТЧИКИ ДРУЗЕЙ
function updateFriendsCounters() {
    const allCount = document.getElementById('allFriendsCount');
    const onlineCount = document.getElementById('onlineFriendsCount');
    const requestsCount = document.getElementById('requestsCount');
    
    if (allCount) allCount.textContent = friendsData.friends.length;
    if (onlineCount) onlineCount.textContent = friendsData.onlineFriends.length;
    
    // Считаем заявки
    const totalRequests = friendsData.incomingRequests.length + friendsData.outgoingRequests.length;
    if (requestsCount) {
        requestsCount.textContent = totalRequests;
        requestsCount.style.display = totalRequests > 0 ? 'inline-block' : 'none';
    }
    
    // Обновляем бейдж в сайдбаре
    updateFriendsBadgeInSidebar(totalRequests);
}

// ОБНОВИТЬ БЕЙДЖ В САЙДБАРЕ
function updateFriendsBadgeInSidebar(count) {
    const friendsTab = document.querySelector('.nav-item[onclick*="friends"]');
    if (!friendsTab) return;
    
    // Убираем старый бейдж
    let badge = friendsTab.querySelector('.unread-badge');
    
    if (count > 0) {
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'unread-badge';
            friendsTab.appendChild(badge);
        }
        badge.textContent = count > 99 ? '99+' : count.toString();
        badge.style.display = 'flex';
    } else if (badge) {
        badge.style.display = 'none';
    }
}

// ЗАГРУЗИТЬ ВСЕХ ДРУЗЕЙ
function loadAllFriends() {
    const container = document.getElementById('allFriendsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (friendsData.friends.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">👥</div>
                <h3 class="empty-state-title">Нет друзей</h3>
                <p class="empty-state-description">
                    Добавьте друзей чтобы начать общение
                </p>
                <button class="new-friend-btn" onclick="showAddFriendModal()">
                    <span>➕</span>
                    <span>Добавить друзей</span>
                </button>
            </div>
        `;
        return;
    }
    
    // Сортируем друзей: онлайн первые, потом по имени
    const sortedFriends = [...friendsData.friends].sort((a, b) => {
        if (a.online && !b.online) return -1;
        if (!a.online && b.online) return 1;
        return a.username.localeCompare(b.username);
    });
    
    sortedFriends.forEach(friend => {
        const friendCard = createFriendCard(friend);
        container.appendChild(friendCard);
    });
}

// ЗАГРУЗИТЬ ОНЛАЙН ДРУЗЕЙ
function loadOnlineFriends() {
    const container = document.getElementById('onlineFriendsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (friendsData.onlineFriends.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">🟢</div>
                <h3 class="empty-state-title">Нет друзей онлайн</h3>
                <p class="empty-state-description">
                    Ваши друзья появятся здесь когда будут онлайн
                </p>
            </div>
        `;
        return;
    }
    
    // Сортируем по имени
    const sortedFriends = [...friendsData.onlineFriends].sort((a, b) => 
        a.username.localeCompare(b.username)
    );
    
    sortedFriends.forEach(friend => {
        const friendCard = createFriendCard(friend);
        container.appendChild(friendCard);
    });
}

// СОЗДАТЬ КАРТОЧКУ ДРУГА
function createFriendCard(friend) {
    const card = document.createElement('div');
    card.className = `friend-card ${friend.online ? 'online' : ''} ${friend.voiceStatus ? 'has-voice-status' : ''}`;
    
    const hasVoiceStatus = friend.voiceStatus && new Date(friend.voiceStatus.expiresAt) > new Date();
    const isListened = hasVoiceStatus && friend.voiceStatus.listened;
    
    const mutualFriendsText = friend.mutualFriends > 0 ? 
        `${friend.mutualFriends} общих ${getFriendsWord(friend.mutualFriends)}` : 
        'Нет общих друзей';
    
    card.innerHTML = `
        <div class="friend-card-header">
            <div style="position: relative;">
                <img src="${friend.avatar}" 
                     class="friend-avatar ${hasVoiceStatus ? (isListened ? 'voice-status-played' : 'has-voice-status') : ''}"
                     alt="${friend.username}">
                ${friend.online ? '<div class="online-status"></div>' : ''}
            </div>
            <div class="friend-info">
                <div class="friend-name">${friend.username}</div>
                <div class="friend-userid">${friend.userID}</div>
                <div class="friend-status">
                    <span>${friend.online ? '🟢 онлайн' : '⚫ офлайн'}</span>
                    <span>•</span>
                    <span>${mutualFriendsText}</span>
                </div>
            </div>
        </div>
        
        <div class="friend-actions">
            <button class="friend-action-btn primary" 
                    onclick="startChatWithUser('${friend.id}'); event.stopPropagation()">
                <span>💬</span>
                <span>Написать</span>
            </button>
            <button class="friend-action-btn secondary" 
                    onclick="openUserProfile('${friend.id}'); event.stopPropagation()">
                <span>👤</span>
                <span>Профиль</span>
            </button>
            <button class="friend-action-btn danger" 
                    onclick="removeFriend('${friend.id}'); event.stopPropagation()">
                <span>✕</span>
                <span>Удалить</span>
            </button>
        </div>
    `;
    
    card.onclick = () => openUserProfile(friend.id);
    
    return card;
}

// ПОЛУЧИТЬ СЛОВО ДЛЯ КОЛИЧЕСТВА ДРУЗЕЙ
function getFriendsWord(count) {
    if (count === 1) return 'друг';
    if (count >= 2 && count <= 4) return 'друга';
    return 'друзей';
}

// ЗАГРУЗИТЬ ЗАЯВКИ В ДРУЗЬЯ
function loadFriendRequests() {
    loadIncomingRequests();
    loadOutgoingRequests();
}

// ЗАГРУЗИТЬ ВХОДЯЩИЕ ЗАЯВКИ
function loadIncomingRequests() {
    const container = document.getElementById('incomingRequestsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (friendsData.incomingRequests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📨</div>
                <h3 class="empty-state-title">Нет входящих заявок</h3>
                <p class="empty-state-description">
                    Сюда придут заявки в друзья от других пользователей
                </p>
            </div>
        `;
        return;
    }
    
    friendsData.incomingRequests.forEach(request => {
        const requestCard = createRequestCard(request, 'incoming');
        container.appendChild(requestCard);
    });
}

// ЗАГРУЗИТЬ ИСХОДЯЩИЕ ЗАЯВКИ
function loadOutgoingRequests() {
    const container = document.getElementById('outgoingRequestsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (friendsData.outgoingRequests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📤</div>
                <h3 class="empty-state-title">Нет исходящих заявок</h3>
                <p class="empty-state-description">
                    Здесь будут ваши отправленные заявки в друзья
                </p>
            </div>
        `;
        return;
    }
    
    friendsData.outgoingRequests.forEach(request => {
        const requestCard = createRequestCard(request, 'outgoing');
        container.appendChild(requestCard);
    });
}

// СОЗДАТЬ КАРТОЧКУ ЗАЯВКИ
function createRequestCard(request, type) {
    const card = document.createElement('div');
    card.className = 'request-card';
    
    const time = formatDate(request.timestamp);
    
    card.innerHTML = `
        <div class="request-header">
            <img src="${request.avatar || generateAvatar(request.username)}" 
                 class="request-avatar" alt="${request.username}">
            <div class="request-info">
                <div class="request-name">${request.username}</div>
                <div class="request-userid">${request.userID || '@user'}</div>
                <div class="request-time">${time}</div>
            </div>
        </div>
        
        <div class="request-actions">
            ${type === 'incoming' ? `
                <button class="request-action-btn accept" 
                        onclick="acceptFriendRequest('${request.id}')">
                    Принять
                </button>
                <button class="request-action-btn reject" 
                        onclick="rejectFriendRequest('${request.id}')">
                    Отклонить
                </button>
            ` : `
                <button class="request-action-btn cancel" 
                        onclick="cancelFriendRequest('${request.id}')">
                    Отменить заявку
                </button>
            `}
            <button class="friend-action-btn secondary" 
                    onclick="openUserProfile('${request.userId || request.id}'); event.stopPropagation()">
                <span>👤</span>
                <span>Профиль</span>
            </button>
        </div>
    `;
    
    return card;
}

// ПОИСК ПО ДРУЗЬЯМ
function searchFriends(query) {
    if (!query.trim()) {
        // Если поиск пустой, показываем всех друзей
        const activeSection = document.querySelector('.friends-section.active');
        if (activeSection.id === 'allFriendsSection') loadAllFriends();
        if (activeSection.id === 'onlineFriendsSection') loadOnlineFriends();
        return;
    }
    
    const searchTerm = query.toLowerCase();
    let filteredFriends = [];
    
    // Определяем в какой секции ищем
    const activeSection = document.querySelector('.friends-section.active');
    
    if (activeSection.id === 'allFriendsSection') {
        filteredFriends = friendsData.friends.filter(friend =>
            friend.username.toLowerCase().includes(searchTerm) ||
            friend.userID.toLowerCase().includes(searchTerm) ||
            (friend.status && friend.status.toLowerCase().includes(searchTerm))
        );
    } else if (activeSection.id === 'onlineFriendsSection') {
        filteredFriends = friendsData.onlineFriends.filter(friend =>
            friend.username.toLowerCase().includes(searchTerm) ||
            friend.userID.toLowerCase().includes(searchTerm)
        );
    }
    
    // Показываем результаты
    const container = document.querySelector('.friends-section.active .friends-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (filteredFriends.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">🔍</div>
                <h3 class="empty-state-title">Не найдено</h3>
                <p class="empty-state-description">
                    По запросу "${query}" друзей не найдено
                </p>
            </div>
        `;
        return;
    }
    
    filteredFriends.forEach(friend => {
        const friendCard = createFriendCard(friend);
        container.appendChild(friendCard);
    });
}

// ПОКАЗАТЬ МОДАЛКУ ДОБАВЛЕНИЯ ДРУГА
function showAddFriendModal() {
    const modalId = 'addFriendModal';
    let modal = document.getElementById(modalId);
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            backdrop-filter: blur(5px);
        `;
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h2 style="display: flex; align-items: center; gap: 10px;">
                    <span>➕</span>
                    <span>Добавить друга</span>
                </h2>
                <button class="modal-close" onclick="closeModal('${modalId}')" style="background: none; border: none; color: white; font-size: 28px; cursor: pointer;">×</button>
            </div>
            <div class="modal-body" style="padding: 25px;">
                <div class="form-group">
                    <label>ID пользователя:</label>
                    <input type="text" id="addFriendUserID" 
                           placeholder="@username" 
                           style="width: 100%; padding: 14px; border: 2px solid var(--border-light); border-radius: 12px; font-size: 16px;"
                           onkeypress="if(event.key === 'Enter') sendFriendRequestFromModal()">
                    <small>ID начинается с @, например: @ivanov</small>
                </div>
                
                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border-light);">
                    <h3 style="margin-bottom: 15px; color: var(--text-light); font-size: 16px;">Поиск по пользователям</h3>
                    <input type="text" id="searchFriendInput" 
                           placeholder="Введите имя..." 
                           style="width: 100%; padding: 12px; border: 2px solid var(--border-light); border-radius: 12px; margin-bottom: 15px;"
                           oninput="searchUsersForAdd(this.value)">
                    <div id="searchUsersResults" style="max-height: 200px; overflow-y: auto; border: 1px solid var(--border-light); border-radius: 12px; padding: 10px;">
                        <!-- Результаты поиска -->
                    </div>
                </div>
            </div>
            <div class="modal-footer" style="display: flex; gap: 10px; padding: 20px; border-top: 1px solid var(--border-light);">
                <button class="secondary-btn" onclick="closeModal('${modalId}')" style="flex: 1;">Отмена</button>
                <button class="modal-btn" onclick="sendFriendRequestFromModal()" style="flex: 2;">Отправить заявку</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Фокус на поле ввода
    setTimeout(() => {
        const input = document.getElementById('addFriendUserID');
        if (input) input.focus();
    }, 100);
}

// ПОИСК ПОЛЬЗОВАТЕЛЕЙ ДЛЯ ДОБАВЛЕНИЯ В ДРУЗЬЯ
function searchUsersForAdd(query) {
    const container = document.getElementById('searchUsersResults');
    if (!container || !query.trim()) {
        if (container) container.innerHTML = '';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const currentUserId = window.currentUser?.id;
    
    const searchTerm = query.toLowerCase();
    const filteredUsers = users.filter(user => 
        user.id !== currentUserId &&
        !friendsData.friends.some(f => f.id === user.id) &&
        !friendsData.outgoingRequests.some(r => r.userId === user.id) &&
        (
            user.username.toLowerCase().includes(searchTerm) ||
            (user.userID && user.userID.toLowerCase().includes(searchTerm))
        )
    ).slice(0, 5); // Показываем только 5 результатов
    
    container.innerHTML = '';
    
    if (filterledUsers.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 20px; color: #666;">Пользователи не найдены</div>';
        return;
    }
    
    filteredUsers.forEach(user => {
        const userElement = document.createElement('div');
        userElement.style.cssText = `
            display: flex; align-items: center; gap: 12px; padding: 12px; 
            border-radius: 10px; cursor: pointer; transition: all 0.3s;
            margin-bottom: 8px; background: var(--surface-light);
        `;
        
        userElement.onmouseenter = () => {
            userElement.style.background = 'var(--surface-light)';
        };
        
        userElement.onmouseleave = () => {
            userElement.style.background = 'var(--surface-light)';
        };
        
        userElement.onclick = () => {
            document.getElementById('addFriendUserID').value = user.userID || `@${user.username}`;
            container.innerHTML = '';
        };
        
        userElement.innerHTML = `
            <img src="${user.avatar || generateAvatar(user.username)}" 
                 style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
            <div style="flex: 1;">
                <div style="font-weight: 600; color: var(--text-light);">${user.username}</div>
                <div style="font-size: 13px; color: var(--primary-color);">${user.userID || '@user'}</div>
            </div>
            <div style="color: #667eea; font-size: 20px;">➕</div>
        `;
        
        container.appendChild(userElement);
    });
}

// ОТПРАВИТЬ ЗАЯВКУ В ДРУЗЬЯ ИЗ МОДАЛКИ
function sendFriendRequestFromModal() {
    const userIDInput = document.getElementById('addFriendUserID');
    const userID = userIDInput?.value?.trim();
    
    if (!userID) {
        showNotification('Введите ID пользователя', 'error');
        return;
    }
    
    if (!userID.startsWith('@')) {
        showNotification('ID должен начинаться с @', 'error');
        return;
    }
    
    // Ищем пользователя
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const targetUser = users.find(u => u.userID === userID);
    
    if (!targetUser) {
        showNotification('Пользователь не найден', 'error');
        return;
    }
    
    if (targetUser.id === window.currentUser.id) {
        showNotification('Нельзя добавить себя в друзья', 'warning');
        return;
    }
    
    // Проверяем, не в друзьях ли уже
    if (friendsData.friends.some(f => f.id === targetUser.id)) {
        showNotification('Этот пользователь уже у вас в друзьях', 'info');
        closeModal('addFriendModal');
        return;
    }
    
    // Проверяем, не отправляли ли уже заявку
    if (friendsData.outgoingRequests.some(r => r.userId === targetUser.id)) {
        showNotification('Заявка уже отправлена', 'info');
        closeModal('addFriendModal');
        return;
    }
    
    // Создаем заявку
    const request = {
        id: `friend_req_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        userId: targetUser.id,
        username: targetUser.username,
        userID: targetUser.userID,
        avatar: targetUser.avatar || generateAvatar(targetUser.username),
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    
    // Добавляем в исходящие заявки
    friendsData.outgoingRequests.push(request);
    saveFriendsData();
    
    // Обновляем счетчики
    updateFriendsCounters();
    
    // Закрываем модалку и показываем уведомление
    closeModal('addFriendModal');
    showNotification(`Заявка отправлена ${targetUser.username}`, 'success');
    
    // Очищаем поле ввода
    if (userIDInput) userIDInput.value = '';
    
    // Если на вкладке заявок - обновляем список
    if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
        loadOutgoingRequests();
    }
}

// ПРИНЯТЬ ЗАЯВКУ В ДРУЗЬЯ
function acceptFriendRequest(requestId) {
    const requestIndex = friendsData.incomingRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) return;
    
    const request = friendsData.incomingRequests[requestIndex];
    
    // Добавляем в друзья
    if (window.currentUser && !window.currentUser.friends.includes(request.userId)) {
        if (!window.currentUser.friends) window.currentUser.friends = [];
        window.currentUser.friends.push(request.userId);
        
        // Сохраняем текущего пользователя
        saveCurrentUser();
    }
    
    // Удаляем заявку
    friendsData.incomingRequests.splice(requestIndex, 1);
    saveFriendsData();
    
    // Обновляем список друзей
    refreshFriendsList();
    
    // Обновляем счетчики
    updateFriendsCounters();
    
    // Обновляем список заявок если открыта вкладка
    if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
        loadIncomingRequests();
    }
    
    showNotification(`Теперь вы дружите с ${request.username}`, 'success');
}

// ОТКЛОНИТЬ ЗАЯВКУ В ДРУЗЬЯ
function rejectFriendRequest(requestId) {
    const requestIndex = friendsData.incomingRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) return;
    
    const request = friendsData.incomingRequests[requestIndex];
    friendsData.incomingRequests.splice(requestIndex, 1);
    saveFriendsData();
    
    updateFriendsCounters();
    
    if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
        loadIncomingRequests();
    }
    
    showNotification(`Заявка от ${request.username} отклонена`, 'info');
}

// ОТМЕНИТЬ ЗАЯВКУ В ДРУЗЬЯ
function cancelFriendRequest(requestId) {
    const requestIndex = friendsData.outgoingRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) return;
    
    const request = friendsData.outgoingRequests[requestIndex];
    friendsData.outgoingRequests.splice(requestIndex, 1);
    saveFriendsData();
    
    updateFriendsCounters();
    
    if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
        loadOutgoingRequests();
    }
    
    showNotification(`Заявка к ${request.username} отменена`, 'info');
}

// УДАЛИТЬ ИЗ ДРУЗЕЙ
function removeFriend(friendId) {
    if (!confirm('Удалить из друзей?')) return;
    
    // Находим друга
    const friendIndex = friendsData.friends.findIndex(f => f.id === friendId);
    if (friendIndex === -1) return;
    
    const friend = friendsData.friends[friendIndex];
    
    // Удаляем из списка друзей текущего пользователя
    if (window.currentUser && window.currentUser.friends) {
        const userFriendIndex = window.currentUser.friends.indexOf(friendId);
        if (userFriendIndex !== -1) {
            window.currentUser.friends.splice(userFriendIndex, 1);
            saveCurrentUser();
        }
    }
    
    // Удаляем из локальных данных
    friendsData.friends.splice(friendIndex, 1);
    updateOnlineFriends();
    saveFriendsData();
    
    // Обновляем UI
    refreshFriendsList();
    updateFriendsCounters();
    
    showNotification(`${friend.username} удален из друзей`, 'info');
}

// ОТКРЫТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
function openUserProfile(userId) {
    // Используем существующую функцию из profile.js
    if (typeof window.openUserProfile === 'function') {
        window.openUserProfile(userId);
    } else {
        // Фолбэк
        const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
        const user = users.find(u => u.id === userId);
        if (user) {
            showNotification(`Профиль: ${user.username}`, 'info');
        }
    }
}

// НАЧАТЬ ЧАТ С ПОЛЬЗОВАТЕЛЕМ
function startChatWithUser(userId) {
    // Используем существующую функцию из chat.js
    if (typeof window.startChatWithUser === 'function') {
        window.startChatWithUser(userId);
    } else {
        showNotification('Чат с пользователем', 'info');
    }
}

// ОБРАБОТКА СОБЫТИЙ ОТ СЕРВЕРА
function setupFriendsSocketListeners() {
    if (!window.socket) return;
    
    // Получение заявки в друзья
    window.socket.on('friend_request_received', (data) => {
        console.log('📨 Получена заявка в друзья от:', data.fromUserName);
        
        // Добавляем во входящие заявки
        const request = {
            id: data.requestId,
            userId: data.fromUserId,
            username: data.fromUserName,
            userID: data.fromUserID || `@${data.fromUserName}`,
            avatar: data.fromUserAvatar,
            timestamp: data.timestamp,
            status: 'pending'
        };
        
        friendsData.incomingRequests.push(request);
        saveFriendsData();
        updateFriendsCounters();
        
        // Показываем уведомление
        showNotification(`${data.fromUserName} хочет добавить вас в друзья`, 'friend', {
            duration: 8000,
            action: `showFriendsSection('requests')`,
            actionText: 'Посмотреть'
        });
        
        // Если открыта вкладка заявок - обновляем
        if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
            loadIncomingRequests();
        }
    });
    
    // Принятие заявки в друзья
    window.socket.on('friend_added', (data) => {
        console.log('✅ Заявка принята:', data.userName);
        
        // Удаляем из исходящих заявок
        friendsData.outgoingRequests = friendsData.outgoingRequests.filter(
            r => r.userId !== data.userId
        );
        
        // Обновляем друзей
        refreshFriendsList();
        
        // Обновляем UI
        updateFriendsCounters();
        
        if (document.getElementById('requestsFriendsSection')?.classList.contains('active')) {
            loadOutgoingRequests();
        }
        
        showNotification(`Теперь вы дружите с ${data.userName}`, 'success');
    });
}

// ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ
document.addEventListener('DOMContentLoaded', () => {
    console.log('👥 Инициализация модуля друзей...');
    
    setTimeout(() => {
        initializeFriends();
        setupFriendsSocketListeners();
        
        // Периодическое обновление статусов онлайн
        setInterval(() => {
            if (window.currentUser && friendsData.friends.length > 0) {
                refreshFriendsList();
            }
        }, 30000); // Каждые 30 секунд
    }, 1000);
});

// ЭКСПОРТИРУЕМ ВСЕ ФУНКЦИИ
window.initializeFriends = initializeFriends;
window.showFriendsSection = showFriendsSection;
window.refreshFriendsList = refreshFriendsList;
window.showAddFriendModal = showAddFriendModal;
window.sendFriendRequestFromModal = sendFriendRequestFromModal;
window.acceptFriendRequest = acceptFriendRequest;
window.rejectFriendRequest = rejectFriendRequest;
window.cancelFriendRequest = cancelFriendRequest;
window.removeFriend = removeFriend;
window.searchFriends = searchFriends;
window.openUserProfile = openUserProfile;
window.startChatWithUser = startChatWithUser;

console.log('✅ Полный модуль друзей загружен (вкладка в сайдбаре, заявки, поиск)');