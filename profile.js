// profile.js - ПОЛНЫЙ МОДУЛЬ ПРОФИЛЯ (С ДРУЗЬЯМИ И СТЕНОЙ) - ИСПРАВЛЕННЫЙ
console.log('👤 Загрузка модуля профиля v2.0 (исправлена плашка друзей)...');

let postAttachments = [];
let friendsPanelOpen = false;
let friendsPanelInitialized = false; // Новое: отслеживание инициализации

// ОБНОВИТЬ UI ПРОФИЛЯ
function updateProfileUI() {
    if (!window.currentUser) return;
    
    console.log('🎨 Обновление UI профиля v2.0...');
    
    // Аватар в сайдбаре
    const avatarSidebar = document.getElementById('userAvatarSidebar');
    if (avatarSidebar) {
        avatarSidebar.src = window.currentUser.avatar || generateAvatar(window.currentUser.username);
        updateVoiceStatusIndicatorsInProfile();
    }
    
    // Имя в сайдбаре
    const nameSidebar = document.getElementById('userNameSidebar');
    if (nameSidebar) {
        nameSidebar.textContent = window.currentUser.username || 'Пользователь';
    }
    
    // Статус в сайдбаре
    const statusSidebar = document.getElementById('userStatusSidebar');
    if (statusSidebar) {
        statusSidebar.textContent = window.currentUser.online ? '● онлайн' : '● офлайн';
    }
    
    // Аватар в профиле
    const profileAvatar = document.getElementById('profileAvatar');
    if (profileAvatar) {
        profileAvatar.src = window.currentUser.avatar || generateAvatar(window.currentUser.username);
        profileAvatar.onclick = () => {
            if (window.currentUser.voiceStatus) {
                playVoiceStatusFromAvatar();
            } else {
                changeAvatar();
            }
        };
        updateVoiceStatusIndicatorsInProfile();
    }
    
    // Имя в профиле
    const profileName = document.getElementById('profileName');
    if (profileName) {
        profileName.textContent = window.currentUser.username || 'Пользователь';
    }
    
    // ID в профиле
    const profileUserID = document.getElementById('profileUserID');
    if (profileUserID) {
        profileUserID.textContent = window.currentUser.userID || '@username';
    }
    
    // Статус в профиле
    const profileStatus = document.getElementById('profileStatusText');
    if (profileStatus) {
        profileStatus.textContent = window.currentUser.status || '● В сети';
    }
    
    // Биография
    const profileBio = document.getElementById('profileBio');
    if (profileBio) {
        if (window.currentUser.bio) {
            profileBio.innerHTML = `<p style="margin:0; line-height:1.6;">${window.currentUser.bio}</p>`;
            profileBio.style.display = 'block';
        } else {
            profileBio.style.display = 'none';
        }
    }
    
    // Обложка профиля
    if (window.currentUser.coverPhoto) {
        const cover = document.querySelector('.profile-cover');
        if (cover) {
            cover.style.backgroundImage = `url('${window.currentUser.coverPhoto}')`;
            cover.style.backgroundSize = 'cover';
            cover.style.backgroundPosition = 'center';
        }
    }
    
    // ГОЛОСОВОЙ СТАТУС
    updateVoiceStatusSection();
    
    // ПАНЕЛЬ ДРУЗЕЙ - инициализация только один раз
    if (!friendsPanelInitialized) {
        createFriendsPanel();
        friendsPanelInitialized = true;
    } else {
        updateFriendsPanel();
    }
    
    // Загружаем посты стены
    loadWallPosts();
    
    console.log('✅ UI профиля обновлен');
}

// СОЗДАТЬ ПАНЕЛЬ ДРУЗЕЙ (один раз при инициализации)
function createFriendsPanel() {
    if (!window.currentUser) return;
    
    // Проверяем, не создана ли уже панель
    const existingPanel = document.getElementById('friendsPanelContainer');
    if (existingPanel) {
        existingPanel.remove();
    }
    
    // Создаем контейнер панели друзей
    const friendsSection = document.createElement('div');
    friendsSection.id = 'friendsPanelContainer';
    friendsSection.className = 'friends-section';
    friendsSection.style.cssText = `
        background: var(--bg-light);
        border-radius: 20px;
        padding: 25px;
        margin: 0 20px 25px;
        border: 1px solid var(--border-light);
        box-shadow: var(--card-shadow);
        transition: all 0.3s ease;
    `;
    
    // Если темная тема, обновляем стили
    if (document.body.classList.contains('dark-theme')) {
        friendsSection.style.background = 'var(--surface-dark)';
        friendsSection.style.borderColor = 'var(--border-dark)';
        friendsSection.style.boxShadow = 'var(--card-shadow-dark)';
    }
    
    friendsSection.innerHTML = `
        <div class="friends-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 20px; color: var(--text-light);">👥</span>
                <h3 style="font-size: 18px; font-weight: 700; color: var(--text-light);">Друзья</h3>
                <span id="friendsCountBadge" style="background: var(--primary-color); color: white; font-size: 12px; padding: 2px 8px; border-radius: 10px;">
                    ${window.currentUser.friends ? window.currentUser.friends.length : 0}
                </span>
            </div>
            <button id="toggleFriendsPanelBtn" onclick="toggleFriendsPanel()" style="background: var(--surface-light); color: var(--text-light); border: 2px solid var(--border-light); cursor: pointer; font-size: 14px; padding: 8px 12px; border-radius: 8px; transition: all 0.3s;">
                ${friendsPanelOpen ? 'Скрыть' : 'Показать всех'}
            </button>
        </div>
        <div id="friendsListContainer" style="display: ${friendsPanelOpen ? 'block' : 'grid'}; 
                                              grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); 
                                              gap: 15px; ${friendsPanelOpen ? 'max-height: 400px; overflow-y: auto; padding-right: 10px;' : ''}">
            <!-- Друзья будут загружены здесь -->
        </div>
        <div id="addFriendSection" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border-light); display: none;">
            <input type="text" id="friendSearchInput" placeholder="Введите ID друга..." 
                   style="width: 100%; padding: 12px; border: 2px solid var(--border-light); 
                          border-radius: 10px; margin-bottom: 10px; background: var(--surface-light); 
                          color: var(--text-light);">
            <button onclick="sendFriendRequest()" style="background: var(--primary-color); color: white; 
                   border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; width: 100%;">
                Отправить заявку
            </button>
        </div>
        <button onclick="toggleAddFriend()" style="background: var(--surface-light); color: var(--text-light); 
               border: 2px solid var(--primary-color); padding: 10px; border-radius: 10px; 
               cursor: pointer; width: 100%; margin-top: 15px; font-weight: 600; transition: all 0.3s;">
            + Добавить друга
        </button>
    `;
    
    // Вставляем панель перед стеной профиля
    const wallSection = document.querySelector('.wall-section');
    if (wallSection) {
        wallSection.parentNode.insertBefore(friendsSection, wallSection);
    } else {
        // Если стены нет, вставляем в конец профиля
        const profileContent = document.querySelector('.profile-content');
        if (profileContent) {
            profileContent.appendChild(friendsSection);
        }
    }
    
    // Загружаем список друзей
    loadFriendsList();
    
    // Обновляем стили для темной темы
    updateFriendsPanelTheme();
}

// ОБНОВИТЬ ТЕМУ ПАНЕЛИ ДРУЗЕЙ
function updateFriendsPanelTheme() {
    const friendsSection = document.getElementById('friendsPanelContainer');
    if (!friendsSection) return;
    
    const isDarkTheme = document.body.classList.contains('dark-theme');
    
    if (isDarkTheme) {
        friendsSection.style.background = 'var(--surface-dark)';
        friendsSection.style.borderColor = 'var(--border-dark)';
        friendsSection.style.boxShadow = 'var(--card-shadow-dark)';
        
        // Обновляем элементы внутри
        const buttons = friendsSection.querySelectorAll('button');
        buttons.forEach(btn => {
            if (!btn.id.includes('toggle') && !btn.onclick.toString().includes('sendFriendRequest')) {
                btn.style.background = 'rgba(45, 45, 70, 0.5)';
                btn.style.color = 'var(--text-dark)';
                btn.style.borderColor = 'var(--border-dark)';
            }
        });
        
        const input = friendsSection.querySelector('input');
        if (input) {
            input.style.background = 'rgba(45, 45, 70, 0.8)';
            input.style.borderColor = 'var(--border-dark)';
            input.style.color = 'var(--text-dark)';
        }
    } else {
        friendsSection.style.background = 'var(--bg-light)';
        friendsSection.style.borderColor = 'var(--border-light)';
        friendsSection.style.boxShadow = 'var(--card-shadow)';
        
        const buttons = friendsSection.querySelectorAll('button');
        buttons.forEach(btn => {
            if (!btn.id.includes('toggle') && !btn.onclick.toString().includes('sendFriendRequest')) {
                btn.style.background = 'var(--surface-light)';
                btn.style.color = 'var(--text-light)';
                btn.style.borderColor = 'var(--border-light)';
            }
        });
        
        const input = friendsSection.querySelector('input');
        if (input) {
            input.style.background = 'var(--surface-light)';
            input.style.borderColor = 'var(--border-light)';
            input.style.color = 'var(--text-light)';
        }
    }
}

// ОБНОВИТЬ ПАНЕЛЬ ДРУЗЕЙ
function updateFriendsPanel() {
    if (!window.currentUser) return;
    
    // Обновляем бейдж с количеством друзей
    const friendsCountBadge = document.getElementById('friendsCountBadge');
    if (friendsCountBadge) {
        const friendsCount = window.currentUser.friends ? window.currentUser.friends.length : 0;
        friendsCountBadge.textContent = friendsCount;
        friendsCountBadge.style.display = friendsCount > 0 ? 'inline-block' : 'none';
    }
    
    // Обновляем кнопку переключения
    const toggleBtn = document.getElementById('toggleFriendsPanelBtn');
    if (toggleBtn) {
        toggleBtn.textContent = friendsPanelOpen ? 'Скрыть' : 'Показать всех';
        
        // Обновляем стили кнопки
        const isDarkTheme = document.body.classList.contains('dark-theme');
        toggleBtn.style.background = isDarkTheme ? 'rgba(45, 45, 70, 0.5)' : 'var(--surface-light)';
        toggleBtn.style.color = isDarkTheme ? 'var(--text-dark)' : 'var(--text-light)';
        toggleBtn.style.borderColor = isDarkTheme ? 'var(--border-dark)' : 'var(--border-light)';
    }
    
    // Перезагружаем список друзей
    loadFriendsList();
}

// ЗАГРУЗИТЬ СПИСОК ДРУЗЕЙ
function loadFriendsList() {
    if (!window.currentUser) return;
    
    const container = document.getElementById('friendsListContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!window.currentUser.friends || window.currentUser.friends.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 20px; color: var(--text-light); grid-column: 1 / -1;">
                <div style="font-size: 48px; margin-bottom: 10px; opacity: 0.7;">👥</div>
                <p style="color: var(--text-light); opacity: 0.8;">У вас пока нет друзей</p>
                <button onclick="toggleAddFriend()" 
                        style="background: var(--primary-color); color: white; border: none; 
                               padding: 10px 20px; border-radius: 10px; cursor: pointer; margin-top: 10px;">
                    Добавить друзей
                </button>
            </div>
        `;
        return;
    }
    
    // Загружаем информацию о друзьях
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    
    // Если панель свернута - показываем только 6 друзей, иначе всех
    const friendsToShow = friendsPanelOpen ? 
        window.currentUser.friends : 
        window.currentUser.friends.slice(0, 6);
    
    friendsToShow.forEach(friendId => {
        const friend = users.find(u => u.id === friendId);
        if (friend) {
            const friendElement = createFriendCard(friend);
            container.appendChild(friendElement);
        }
    });
    
    // Если есть еще друзья и панель свернута
    if (!friendsPanelOpen && window.currentUser.friends.length > 6) {
        const moreFriends = document.createElement('div');
        moreFriends.style.cssText = `
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            background: var(--surface-light); border-radius: 10px; cursor: pointer;
            height: 100px; transition: all 0.3s; grid-column: span 2;
        `;
        
        // Обновляем стили для темной темы
        if (document.body.classList.contains('dark-theme')) {
            moreFriends.style.background = 'rgba(45, 45, 70, 0.5)';
        }
        
        moreFriends.onclick = toggleFriendsPanel;
        moreFriends.onmouseenter = () => {
            moreFriends.style.background = document.body.classList.contains('dark-theme') ? 
                'rgba(65, 65, 90, 0.7)' : 'var(--surface-light)';
            moreFriends.style.transform = 'scale(1.05)';
        };
        moreFriends.onmouseleave = () => {
            moreFriends.style.background = document.body.classList.contains('dark-theme') ? 
                'rgba(45, 45, 70, 0.5)' : 'var(--surface-light)';
            moreFriends.style.transform = 'scale(1)';
        };
        
        const remainingFriends = window.currentUser.friends.length - 6;
        moreFriends.innerHTML = `
            <div style="font-size: 24px; margin-bottom: 5px; color: var(--primary-color);">+${remainingFriends}</div>
            <div style="font-size: 12px; color: var(--primary-color); font-weight: 600;">Ещё друзья</div>
        `;
        
        container.appendChild(moreFriends);
    }
}

// СОЗДАТЬ КАРТОЧКУ ДРУГА
function createFriendCard(friend) {
    const hasVoiceStatus = friend.voiceStatus && new Date(friend.voiceStatus.expiresAt) > new Date();
    const isListened = hasVoiceStatus && friend.voiceStatus.listened;
    
    const card = document.createElement('div');
    card.style.cssText = `
        display: flex; flex-direction: column; align-items: center; 
        background: var(--surface-light); border-radius: 12px; padding: 15px 10px;
        cursor: pointer; transition: all 0.3s; position: relative;
        text-align: center;
    `;
    
    // Обновляем стили для темной темы
    if (document.body.classList.contains('dark-theme')) {
        card.style.background = 'rgba(45, 45, 70, 0.5)';
    }
    
    card.onclick = () => openUserProfile(friend.id);
    card.onmouseenter = () => {
        card.style.background = document.body.classList.contains('dark-theme') ? 
            'rgba(65, 65, 90, 0.7)' : 'var(--surface-light)';
        card.style.transform = 'translateY(-5px)';
    };
    card.onmouseleave = () => {
        card.style.background = document.body.classList.contains('dark-theme') ? 
            'rgba(45, 45, 70, 0.5)' : 'var(--surface-light)';
        card.style.transform = 'translateY(0)';
    };
    
    card.innerHTML = `
        <div style="position: relative; margin-bottom: 10px;">
            <img src="${friend.avatar || generateAvatar(friend.username)}" 
                 style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover;
                        border: 3px solid ${hasVoiceStatus ? (isListened ? '#666' : '#667eea') : 'var(--primary-color)'};"
                 alt="${friend.username}">
            ${friend.online ? `
                <div style="position: absolute; bottom: 0; right: 0; 
                            width: 14px; height: 14px; background: #4ade80; 
                            border-radius: 50%; border: 2px solid var(--bg-light);"></div>
            ` : ''}
        </div>
        <div style="font-weight: 600; font-size: 13px; color: var(--text-light); 
                    margin-bottom: 5px; white-space: nowrap; overflow: hidden; 
                    text-overflow: ellipsis; max-width: 100%;">
            ${friend.username}
        </div>
        <div style="font-size: 11px; color: #667eea; margin-bottom: 8px;">
            ${friend.userID || '@user'}
        </div>
        <div style="display: flex; gap: 8px; width: 100%;">
            <button onclick="startChatWithUser('${friend.id}'); event.stopPropagation();"
                    style="flex: 1; background: var(--primary-color); color: white; border: none;
                           padding: 6px; border-radius: 8px; cursor: pointer; font-size: 10px;
                           display: flex; align-items: center; justify-content: center;
                           transition: all 0.3s;"
                    onmouseenter="this.style.background='#764ba2'; this.style.transform='scale(1.1)'"
                    onmouseleave="this.style.background='var(--primary-color)'; this.style.transform='scale(1)'">
                💬
            </button>
            <button onclick="removeFriend('${friend.id}'); event.stopPropagation();"
                    style="flex: 1; background: #f87171; color: white; border: none;
                           padding: 6px; border-radius: 8px; cursor: pointer; font-size: 10px;
                           display: flex; align-items: center; justify-content: center;
                           transition: all 0.3s;"
                    onmouseenter="this.style.background='#ef4444'; this.style.transform='scale(1.1)'"
                    onmouseleave="this.style.background='#f87171'; this.style.transform='scale(1)'">
                ✕
            </button>
        </div>
    `;
    
    return card;
}

// ПЕРЕКЛЮЧИТЬ ПАНЕЛЬ ДРУЗЕЙ
function toggleFriendsPanel() {
    friendsPanelOpen = !friendsPanelOpen;
    
    // Обновляем контейнер
    const container = document.getElementById('friendsListContainer');
    if (container) {
        if (friendsPanelOpen) {
            container.style.display = 'block';
            container.style.maxHeight = '400px';
            container.style.overflowY = 'auto';
            container.style.paddingRight = '10px';
        } else {
            container.style.display = 'grid';
            container.style.maxHeight = '';
            container.style.overflowY = '';
            container.style.paddingRight = '';
            container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(100px, 1fr))';
            container.style.gap = '15px';
        }
    }
    
    updateFriendsPanel();
}

// ПЕРЕКЛЮЧИТЬ ФОРМУ ДОБАВЛЕНИЯ ДРУГА
function toggleAddFriend() {
    const addFriendSection = document.getElementById('addFriendSection');
    if (addFriendSection) {
        addFriendSection.style.display = addFriendSection.style.display === 'none' ? 'block' : 'none';
        
        if (addFriendSection.style.display === 'block') {
            const input = document.getElementById('friendSearchInput');
            if (input) {
                setTimeout(() => input.focus(), 100);
            }
        }
    }
}

// ОТПРАВИТЬ ЗАЯВКУ В ДРУЗЬЯ
function sendFriendRequest() {
    const input = document.getElementById('friendSearchInput');
    const friendID = input?.value?.trim();
    
    if (!friendID) {
        showNotification('Введите ID пользователя', 'warning');
        return;
    }
    
    if (!friendID.startsWith('@')) {
        showNotification('ID должен начинаться с @', 'warning');
        return;
    }
    
    // Ищем пользователя по ID
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const friend = users.find(u => u.userID === friendID);
    
    if (!friend) {
        showNotification('Пользователь не найден', 'error');
        return;
    }
    
    if (friend.id === window.currentUser.id) {
        showNotification('Нельзя добавить себя в друзья', 'warning');
        return;
    }
    
    // Проверяем, не добавлен ли уже
    if (window.currentUser.friends && window.currentUser.friends.includes(friend.id)) {
        showNotification('Этот пользователь уже у вас в друзьях', 'info');
        return;
    }
    
    // Добавляем в друзья
    if (!window.currentUser.friends) window.currentUser.friends = [];
    window.currentUser.friends.push(friend.id);
    
    // Сохраняем
    saveCurrentUser();
    
    // Обновляем UI
    updateFriendsPanel();
    
    // Очищаем поле
    if (input) input.value = '';
    
    // Скрываем форму
    toggleAddFriend();
    
    showNotification(`Заявка в друзья отправлена ${friend.username}`, 'success');
    
    // Отправляем уведомление другу через WebSocket
    if (window.socket && window.socket.connected) {
        window.socket.emit('friend_request', {
            fromUserId: window.currentUser.id,
            fromUserName: window.currentUser.username,
            toUserId: friend.id,
            toUserName: friend.username
        });
    }
}

// УДАЛИТЬ ИЗ ДРУЗЕЙ
function removeFriend(friendId) {
    if (!window.currentUser || !window.currentUser.friends) return;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const friend = users.find(u => u.id === friendId);
    
    if (!friend) return;
    
    if (confirm(`Удалить ${friend.username} из друзей?`)) {
        const index = window.currentUser.friends.indexOf(friendId);
        if (index !== -1) {
            window.currentUser.friends.splice(index, 1);
            saveCurrentUser();
            updateFriendsPanel();
            showNotification(`${friend.username} удален из друзей`, 'info');
        }
    }
}

// ОТКРЫТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ (улучшенная версия)
function openUserProfile(userId) {
    if (!window.currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        showNotification('Пользователь не найден', 'error');
        return;
    }
    
    // Переключаемся на вкладку профиля
    if (typeof switchTab === 'function') {
        switchTab('profile');
    }
    
    // Показываем профиль пользователя
    showUserProfile(user);
}

// ПОКАЗАТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ (полноценный)
function showUserProfile(user) {
    if (!user) return;
    
    // Обновляем заголовок профиля
    const profileName = document.getElementById('profileName');
    const profileUserID = document.getElementById('profileUserID');
    const profileStatus = document.getElementById('profileStatusText');
    const profileAvatar = document.getElementById('profileAvatar');
    const profileBio = document.getElementById('profileBio');
    
    if (profileName) profileName.textContent = user.username || 'Пользователь';
    if (profileUserID) profileUserID.textContent = user.userID || '@username';
    if (profileStatus) profileStatus.textContent = user.status || '● В сети';
    if (profileAvatar) {
        profileAvatar.src = user.avatar || generateAvatar(user.username);
        profileAvatar.onclick = () => {
            if (user.voiceStatus) {
                playUserVoiceStatus(user.id);
            }
        };
    }
    
    // Обновляем биографию
    if (profileBio) {
        if (user.bio) {
            profileBio.innerHTML = `<p style="margin:0; line-height:1.6;">${user.bio}</p>`;
            profileBio.style.display = 'block';
        } else {
            profileBio.style.display = 'none';
        }
    }
    
    // Обновляем кнопки действий
    updateProfileActions(user);
    
    // Показываем посты пользователя
    loadUserWallPosts(user);
    
    // Обновляем индикаторы голосового статуса
    updateVoiceStatusIndicatorsForUser(user);
}

// ОБНОВИТЬ КНОПКИ ДЕЙСТВИЙ В ПРОФИЛЕ
function updateProfileActions(user) {
    // Находим или создаем контейнер для кнопок
    let actionsContainer = document.getElementById('profileActions');
    if (!actionsContainer) {
        const profileInfo = document.querySelector('.profile-info');
        if (profileInfo) {
            actionsContainer = document.createElement('div');
            actionsContainer.id = 'profileActions';
            actionsContainer.style.cssText = `
                display: flex;
                gap: 10px;
                margin-top: 20px;
                justify-content: center;
                flex-wrap: wrap;
            `;
            profileInfo.appendChild(actionsContainer);
        }
    }
    
    if (!actionsContainer) return;
    
    const isOwnProfile = user.id === window.currentUser?.id;
    const isFriend = window.currentUser?.friends?.includes(user.id);
    
    actionsContainer.innerHTML = '';
    
    if (!isOwnProfile) {
        // Кнопка "Написать"
        const messageBtn = document.createElement('button');
        messageBtn.className = 'modal-btn';
        messageBtn.style.cssText = 'padding: 10px 20px; font-size: 14px;';
        messageBtn.innerHTML = '💬 Написать';
        messageBtn.onclick = () => startChatWithUser(user.id);
        actionsContainer.appendChild(messageBtn);
        
        // Кнопка "Добавить в друзья" или "Удалить из друзей"
        const friendBtn = document.createElement('button');
        friendBtn.className = 'secondary-btn';
        friendBtn.style.cssText = 'padding: 10px 20px; font-size: 14px;';
        
        if (isFriend) {
            friendBtn.innerHTML = '✕ Удалить из друзей';
            friendBtn.onclick = () => removeFriend(user.id);
        } else {
            friendBtn.innerHTML = '👥 Добавить в друзья';
            friendBtn.onclick = () => sendFriendRequestToUser(user.id);
        }
        
        actionsContainer.appendChild(friendBtn);
    } else {
        // Кнопки для своего профиля
        const editBtn = document.createElement('button');
        editBtn.className = 'modal-btn';
        editBtn.style.cssText = 'padding: 10px 20px; font-size: 14px;';
        editBtn.innerHTML = '✏️ Редактировать профиль';
        editBtn.onclick = showEditProfileModal;
        actionsContainer.appendChild(editBtn);
    }
}

// ОТПРАВИТЬ ЗАЯВКУ В ДРУЗЬЯ ПОЛЬЗОВАТЕЛЮ
function sendFriendRequestToUser(userId) {
    if (!window.currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (!user) return;
    
    // Проверяем, не добавлен ли уже
    if (window.currentUser.friends && window.currentUser.friends.includes(userId)) {
        showNotification('Этот пользователь уже у вас в друзьях', 'info');
        return;
    }
    
    // Добавляем в друзья
    if (!window.currentUser.friends) window.currentUser.friends = [];
    window.currentUser.friends.push(userId);
    
    // Сохраняем
    saveCurrentUser();
    
    // Обновляем UI
    updateFriendsPanel();
    updateProfileActions(user);
    
    showNotification(`Заявка в друзья отправлена ${user.username}`, 'success');
    
    // Отправляем уведомление через WebSocket
    if (window.socket && window.socket.connected) {
        window.socket.emit('friend_request', {
            fromUserId: window.currentUser.id,
            fromUserName: window.currentUser.username,
            toUserId: userId,
            toUserName: user.username
        });
    }
}

// ОБНОВИТЬ ИНДИКАТОРЫ ГОЛОСОВОГО СТАТУСА ДЛЯ ПОЛЬЗОВАТЕЛЯ
function updateVoiceStatusIndicatorsForUser(user) {
    const hasVoiceStatus = user.voiceStatus && new Date(user.voiceStatus.expiresAt) > new Date();
    const isListened = hasVoiceStatus && user.voiceStatus.listened;
    
    const avatarWrapper = document.querySelector('.avatar-wrapper');
    if (avatarWrapper) {
        avatarWrapper.classList.remove('has-voice-status', 'voice-status-played');
        
        if (hasVoiceStatus) {
            if (isListened) {
                avatarWrapper.classList.add('voice-status-played');
            } else {
                avatarWrapper.classList.add('has-voice-status');
            }
        }
    }
}

// ПРОСЛУШАТЬ ГОЛОСОВОЙ СТАТУС ПОЛЬЗОВАТЕЛЯ
function playUserVoiceStatus(userId) {
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (!user || !user.voiceStatus || !user.voiceStatus.audioUrl) {
        showNotification('У пользователя нет голосового статуса', 'info');
        return;
    }
    
    const audioUrl = user.voiceStatus.audioUrl;
    const audio = new Audio(audioUrl);
    
    showNotification('Воспроизводится голосовой статус...', 'info');
    
    audio.onended = () => {
        // Помечаем как прослушанный
        if (user.voiceStatus) {
            user.voiceStatus.listened = true;
            
            // Обновляем пользователя в localStorage
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex !== -1) {
                users[userIndex] = user;
                localStorage.setItem('mxm_users', JSON.stringify(users));
            }
            
            // Обновляем индикаторы
            updateVoiceStatusIndicatorsForUser(user);
            
            showNotification('Голосовой статус прослушан', 'success');
        }
    };
    
    audio.onerror = (err) => {
        console.error('❌ Ошибка воспроизведения статуса:', err);
        showNotification('Не удалось воспроизвести статус', 'error');
    };
    
    audio.play().catch(err => {
        console.error('❌ Ошибка запуска аудио:', err);
        showNotification('Не удалось начать воспроизведение', 'error');
    });
}

// ОБНОВИТЬ СЕКЦИЮ ГОЛОСОВОГО СТАТУСА
function updateVoiceStatusSection() {
    const audioContainer = document.getElementById('voiceStatusAudio');
    const profileVoiceBtn = document.getElementById('profileVoiceBtn');
    const voiceBtnText = document.getElementById('voiceBtnText');
    
    if (!audioContainer || !profileVoiceBtn || !voiceBtnText) return;
    
    audioContainer.innerHTML = '';
    
    if (window.currentUser.voiceStatus) {
        const expiresAt = new Date(window.currentUser.voiceStatus.expiresAt);
        const now = new Date();
        const hoursLeft = Math.max(0, Math.floor((expiresAt - now) / (1000 * 60 * 60)));
        const minutesLeft = Math.max(0, Math.floor((expiresAt - now) / (1000 * 60)) % 60);
        
        let timeLeftText = '';
        if (hoursLeft > 0) {
            timeLeftText = `${hoursLeft} час`;
            if (hoursLeft > 1 && hoursLeft < 5) timeLeftText += 'а';
            else if (hoursLeft >= 5) timeLeftText += 'ов';
        } else if (minutesLeft > 0) {
            timeLeftText = `${minutesLeft} мин`;
            if (minutesLeft > 1 && minutesLeft < 5) timeLeftText += 'ы';
            else if (minutesLeft >= 5) timeLeftText += 'ут';
        } else {
            timeLeftText = 'менее минуты';
        }
        
        audioContainer.innerHTML = `
            <div style="margin-top: 15px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <button onclick="playVoiceStatusFromButton()" 
                            style="background: var(--primary-color); color: white; border: none; 
                                   width: 40px; height: 40px; border-radius: 50%; font-size: 16px; 
                                   cursor: pointer; display: flex; align-items: center; justify-content: center;">
                        ▶️
                    </button>
                    <div>
                        <div style="font-weight: 600; font-size: 14px; color: var(--text-light);">
                            Голосовой статус ${window.currentUser.voiceStatus.listened ? '(прослушан)' : ''}
                        </div>
                        <div style="font-size: 12px; color: #666;">
                            Истекает через ${timeLeftText}
                        </div>
                    </div>
                </div>
                <button onclick="deleteVoiceStatus()" 
                        style="background: #f87171; color: white; border: none; padding: 8px 16px; 
                               border-radius: 8px; cursor: pointer; font-size: 14px; width: 100%;">
                    Удалить статус
                </button>
            </div>
        `;
        
        voiceBtnText.textContent = 'Обновить голосовой статус';
    } else {
        voiceBtnText.textContent = 'Записать голосовой статус';
    }
    
    updateVoiceStatusIndicatorsInProfile();
}

// ОБНОВИТЬ ИНДИКАТОРЫ ГОЛОСОВОГО СТАТУСА В ПРОФИЛЕ
function updateVoiceStatusIndicatorsInProfile() {
    if (!window.currentUser) return;
    
    const hasStatus = !!window.currentUser.voiceStatus;
    const isListened = hasStatus ? (window.currentUser.voiceStatus.listened || false) : false;
    
    const avatarWrapper = document.querySelector('.avatar-wrapper');
    if (avatarWrapper) {
        if (hasStatus) {
            avatarWrapper.classList.add('has-voice-status');
            if (isListened) {
                avatarWrapper.classList.add('voice-status-played');
                avatarWrapper.classList.remove('has-voice-status');
            } else {
                avatarWrapper.classList.remove('voice-status-played');
            }
        } else {
            avatarWrapper.classList.remove('has-voice-status', 'voice-status-played');
        }
    }
    
    const sidebarAvatar = document.getElementById('userAvatarSidebar');
    if (sidebarAvatar) {
        if (hasStatus) {
            sidebarAvatar.classList.add('has-voice-status');
            if (isListened) {
                sidebarAvatar.classList.add('voice-status-played');
                sidebarAvatar.classList.remove('has-voice-status');
            } else {
                sidebarAvatar.classList.remove('voice-status-played');
            }
        } else {
            sidebarAvatar.classList.remove('has-voice-status', 'voice-status-played');
        }
    }
}

// ИЗМЕНИТЬ АВАТАР
function changeAvatar() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const error = validateFile(file, 5);
        if (error) {
            showNotification(error, 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const size = Math.min(img.width, img.height);
                
                canvas.width = size;
                canvas.height = size;
                
                const ctx = canvas.getContext('2d');
                
                ctx.beginPath();
                ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2);
                ctx.closePath();
                ctx.clip();
                
                ctx.drawImage(img, (size - img.width)/2, (size - img.height)/2, img.width, img.height);
                
                const croppedAvatar = canvas.toDataURL('image/png');
                
                window.currentUser.avatar = croppedAvatar;
                saveCurrentUser();
                updateProfileUI();
                
                if (window.socket && window.socket.connected) {
                    window.socket.emit('user_update', {
                        id: window.currentUser.id,
                        username: window.currentUser.username,
                        avatar: croppedAvatar,
                        online: true
                    });
                }
                
                showNotification('Аватар обновлен!', 'success');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };
    
    input.click();
}

// ИЗМЕНИТЬ ОБЛОЖКУ
function changeCoverPhoto() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const error = validateFile(file, 10);
        if (error) {
            showNotification(error, 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                if (img.width < 1000 || img.height < 300) {
                    showNotification('Рекомендуемый размер обложки: 1500x500 пикселей', 'warning');
                }
                
                window.currentUser.coverPhoto = e.target.result;
                saveCurrentUser();
                updateProfileUI();
                
                showNotification('Обложка обновлена!', 'success');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };
    
    input.click();
}

// ЗАГРУЗИТЬ ПОСТЫ СТЕНЫ ПОЛЬЗОВАТЕЛЯ
function loadUserWallPosts(user) {
    if (!user) return;
    
    const container = document.getElementById('wallPosts');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!user.posts || user.posts.length === 0) {
        const isOwnProfile = user.id === window.currentUser?.id;
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 10px;">📝</div>
                <h3 style="margin-bottom: 10px; color: #666;">
                    ${isOwnProfile ? 'У вас пока нет постов' : 'У пользователя нет постов'}
                </h3>
                ${isOwnProfile ? `
                    <p>Будьте первым, кто поделится новостью!</p>
                    <button onclick="showNewPost()" 
                            style="background: var(--primary-color); color: white; border: none; 
                                   padding: 12px 24px; border-radius: 12px; cursor: pointer; margin-top: 15px;">
                        Создать первый пост
                    </button>
                ` : ''}
            </div>
        `;
        return;
    }
    
    // Сортируем посты по дате (новые сначала)
    const sortedPosts = user.posts.sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    sortedPosts.forEach(post => {
        const postElement = createPostElement(post, user);
        container.appendChild(postElement);
    });
}

// СОЗДАТЬ ЭЛЕМЕНТ ПОСТА (упрощенная версия)
function createPostElement(post, author) {
    const postDiv = document.createElement('div');
    postDiv.className = 'wall-post';
    postDiv.dataset.postId = post.id;
    
    const time = formatDate(post.timestamp);
    
    postDiv.innerHTML = `
        <div class="post-header">
            <img src="${author.avatar || generateAvatar(author.username)}" 
                 class="post-avatar" alt="${author.username}">
            <div>
                <div class="post-author">${author.username}</div>
                <div class="post-time">${time}</div>
            </div>
        </div>
        <div class="post-content">${post.text || ''}</div>
        <div class="post-actions">
            <button class="post-action ${post.liked ? 'liked' : ''}" onclick="likePost('${post.id}', ${author.id === window.currentUser?.id})">
                👍 ${post.likes || 0}
            </button>
            <button class="post-action" onclick="showPostComments('${post.id}')">
                💬 ${post.comments?.length || 0}
            </button>
            ${author.id === window.currentUser?.id ? `
                <button class="post-action" onclick="deletePost('${post.id}')" style="color: #f87171;">
                    🗑️ Удалить
                </button>
            ` : ''}
        </div>
    `;
    
    return postDiv;
}

// ИНИЦИАЛИЗАЦИЯ ПРОФИЛЯ
document.addEventListener('DOMContentLoaded', () => {
    console.log('👤 Инициализация модуля профиля v2.0');
    
    // Обработчик смены темы
    const observer = new MutationObserver(() => {
        updateFriendsPanelTheme();
    });
    
    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
    });
    
    setTimeout(() => {
        if (window.currentUser) {
            // Инициализируем панель друзей
            friendsPanelInitialized = false;
            updateProfileUI();
        }
    }, 500);
});

// ЭКСПОРТИРУЕМ ВСЕ ФУНКЦИИ
window.updateProfileUI = updateProfileUI;
window.openUserProfile = openUserProfile;
window.showUserProfile = showUserProfile;
window.changeAvatar = changeAvatar;
window.changeCoverPhoto = changeCoverPhoto;
window.showEditProfileModal = showEditProfileModal;
window.updateProfile = updateProfile;
window.closeEditProfile = closeEditProfile;
window.changeUserID = changeUserID;
window.updateUserID = updateUserID;
window.closeChangeID = closeChangeID;
window.loadWallPosts = loadWallPosts;
window.showNewPost = showNewPost;
window.cancelPost = cancelPost;
window.attachPostFile = attachPostFile;
window.removePostAttachment = removePostAttachment;
window.createPost = createPost;
window.likePost = likePost;
window.sharePost = sharePost;
window.deletePost = deletePost;
window.repostToWall = repostToWall;
window.playVoiceStatusFromAvatar = playVoiceStatusFromAvatar;
window.playVoiceStatusFromButton = playVoiceStatusFromButton;
window.deleteVoiceStatus = deleteVoiceStatus;
window.updateVoiceStatusSection = updateVoiceStatusSection;
window.updateVoiceStatusIndicatorsInProfile = updateVoiceStatusIndicatorsInProfile;
window.toggleFriendsPanel = toggleFriendsPanel;
window.toggleAddFriend = toggleAddFriend;
window.sendFriendRequest = sendFriendRequest;
window.sendFriendRequestToUser = sendFriendRequestToUser;
window.removeFriend = removeFriend;
window.playUserVoiceStatus = playUserVoiceStatus;

console.log('✅ Модуль профиля v2.0 загружен (исправлена плашка друзей, добавлены полноценные профили)');