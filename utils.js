// utils.js - УЛУЧШЕННЫЕ ВСПОМОМОГАТЕЛЬНЫЕ ФУНКЦИИ v2.0
console.log('🛠️ Загрузка утилит v2.0 (улучшены уведомления)...');

// Хранилище для уведомлений
const notificationStore = {
    notifications: [],
    unreadCount: 0,
    maxNotifications: 50
};

// Показать уведомление (улучшенная версия)
function showNotification(message, type = 'info', options = {}) {
    console.log(`📢 ${type.toUpperCase()}: ${message}`);
    
    // Создаем уникальный ID для уведомления
    const notificationId = 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Сохраняем уведомление в хранилище
    const notificationData = {
        id: notificationId,
        message: message,
        type: type,
        timestamp: new Date().toISOString(),
        read: false,
        ...options
    };
    
    notificationStore.notifications.unshift(notificationData);
    if (!notificationData.read) {
        notificationStore.unreadCount++;
    }
    
    // Ограничиваем количество уведомлений
    if (notificationStore.notifications.length > notificationStore.maxNotifications) {
        const removed = notificationStore.notifications.pop();
        if (!removed.read) {
            notificationStore.unreadCount = Math.max(0, notificationStore.unreadCount - 1);
        }
    }
    
    // Сохраняем в localStorage
    saveNotificationsToStorage();
    
    // Обновляем бейдж уведомлений
    updateNotificationBadge();
    
    // Создаем визуальное уведомление
    createVisualNotification(message, type, notificationId, options);
    
    return notificationId;
}

// Создать визуальное уведомление
function createVisualNotification(message, type, notificationId, options = {}) {
    const notification = document.createElement('div');
    notification.id = notificationId;
    notification.className = 'notification';
    notification.dataset.notificationId = notificationId;
    
    let icon = '💡';
    let className = 'info';
    let duration = options.duration || 3000;
    
    switch(type) {
        case 'success': 
            icon = '✅'; 
            className = 'success';
            break;
        case 'error': 
            icon = '❌'; 
            className = 'error';
            break;
        case 'warning': 
            icon = '⚠️'; 
            className = 'warning';
            break;
        case 'info': 
            icon = '💡'; 
            className = 'info';
            break;
        case 'friend':
            icon = '👥';
            className = 'info';
            break;
        case 'message':
            icon = '💬';
            className = 'info';
            break;
        case 'voice':
            icon = '🎤';
            className = 'info';
            break;
    }
    
    notification.className = `notification ${className}`;
    notification.innerHTML = `
        <div class="notification-icon">${icon}</div>
        <div class="notification-content">${message}</div>
        ${options.action ? `<button class="notification-action" onclick="${options.action}">${options.actionText || 'Открыть'}</button>` : ''}
        <button class="notification-close" onclick="closeNotification('${notificationId}')">×</button>
    `;
    
    // Добавляем стили для кнопок
    const style = document.createElement('style');
    style.textContent = `
        .notification-action {
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 12px;
            cursor: pointer;
            margin-left: 10px;
            transition: all 0.2s;
        }
        .notification-action:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-1px);
        }
        .notification-close {
            background: none;
            border: none;
            color: rgba(255,255,255,0.7);
            font-size: 18px;
            cursor: pointer;
            margin-left: auto;
            padding: 0 5px;
            transition: all 0.2s;
        }
        .notification-close:hover {
            color: white;
            transform: scale(1.1);
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Анимация появления
    notification.style.animation = 'slideInRight 0.3s ease';
    
    // Автоматическое удаление
    if (duration > 0) {
        setTimeout(() => {
            if (document.getElementById(notificationId)) {
                closeNotification(notificationId);
            }
        }, duration);
    }
    
    // Клик по уведомлению отмечает его как прочитанное
    notification.onclick = (e) => {
        if (!e.target.classList.contains('notification-action') && 
            !e.target.classList.contains('notification-close')) {
            markNotificationAsRead(notificationId);
            closeNotification(notificationId);
        }
    };
}

// Закрыть уведомление
function closeNotification(notificationId) {
    const notification = document.getElementById(notificationId);
    if (notification) {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}

// Отметить уведомление как прочитанное
function markNotificationAsRead(notificationId) {
    const notification = notificationStore.notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
        notification.read = true;
        notificationStore.unreadCount = Math.max(0, notificationStore.unreadCount - 1);
        saveNotificationsToStorage();
        updateNotificationBadge();
    }
}

// Отметить все уведомления как прочитанные
function markAllNotificationsAsRead() {
    notificationStore.notifications.forEach(notification => {
        notification.read = true;
    });
    notificationStore.unreadCount = 0;
    saveNotificationsToStorage();
    updateNotificationBadge();
}

// Сохранить уведомления в localStorage
function saveNotificationsToStorage() {
    try {
        localStorage.setItem('mxm_notifications', JSON.stringify({
            notifications: notificationStore.notifications,
            unreadCount: notificationStore.unreadCount
        }));
    } catch (e) {
        console.error('Ошибка сохранения уведомлений:', e);
    }
}

// Загрузить уведомления из localStorage
function loadNotificationsFromStorage() {
    try {
        const saved = localStorage.getItem('mxm_notifications');
        if (saved) {
            const data = JSON.parse(saved);
            notificationStore.notifications = data.notifications || [];
            notificationStore.unreadCount = data.unreadCount || 0;
        }
    } catch (e) {
        console.error('Ошибка загрузки уведомлений:', e);
    }
    updateNotificationBadge();
}

// Обновить бейдж уведомлений
function updateNotificationBadge() {
    const badge = document.getElementById('notifBadge');
    if (badge) {
        if (notificationStore.unreadCount > 0) {
            badge.textContent = notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount.toString();
            badge.style.display = 'flex';
            
            // Анимация пульсации для новых уведомлений
            if (notificationStore.unreadCount > 0) {
                badge.style.animation = 'pulse 1.5s infinite';
            }
        } else {
            badge.style.display = 'none';
            badge.style.animation = 'none';
        }
    }
}

// Показать все уведомления (для вкладки уведомлений)
function showAllNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (notificationStore.notifications.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 10px;">🔔</div>
                <h3 style="margin-bottom: 10px; color: #666;">Нет уведомлений</h3>
                <p>Здесь появятся ваши уведомления</p>
            </div>
        `;
        return;
    }
    
    // Заголовок с количеством
    const header = document.createElement('div');
    header.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        padding: 0 10px;
    `;
    header.innerHTML = `
        <h3 style="color: var(--text-light); font-size: 18px; display: flex; align-items: center; gap: 8px;">
            <span>🔔</span>
            <span>Уведомления</span>
            <span style="background: var(--primary-color); color: white; font-size: 12px; 
                   padding: 2px 8px; border-radius: 10px; margin-left: 8px;">
                ${notificationStore.unreadCount} непрочитанных
            </span>
        </h3>
        ${notificationStore.unreadCount > 0 ? `
            <button onclick="markAllNotificationsAsRead()" 
                    style="background: var(--primary-color); color: white; border: none; 
                           padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 14px;">
                Прочитать все
            </button>
        ` : ''}
    `;
    container.appendChild(header);
    
    // Список уведомлений
    const notificationsList = document.createElement('div');
    notificationsList.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 12px;
    `;
    
    notificationStore.notifications.forEach(notification => {
        const notificationElement = createNotificationElement(notification);
        notificationsList.appendChild(notificationElement);
    });
    
    container.appendChild(notificationsList);
}

// Создать элемент уведомления для списка
function createNotificationElement(notification) {
    const element = document.createElement('div');
    element.className = 'notification-item';
    element.dataset.notificationId = notification.id;
    element.style.cssText = `
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 16px;
        background: ${notification.read ? 'var(--surface-light)' : 'rgba(102, 126, 234, 0.1)'};
        border-radius: 12px;
        border-left: 4px solid ${getNotificationColor(notification.type)};
        cursor: pointer;
        transition: all 0.3s;
        position: relative;
    `;
    
    if (document.body.classList.contains('dark-theme')) {
        element.style.background = notification.read ? 
            'rgba(45, 45, 70, 0.5)' : 'rgba(102, 126, 234, 0.15)';
    }
    
    element.onclick = () => {
        markNotificationAsRead(notification.id);
        element.style.background = document.body.classList.contains('dark-theme') ? 
            'rgba(45, 45, 70, 0.5)' : 'var(--surface-light)';
        
        // Выполняем действие если есть
        if (notification.action) {
            try {
                eval(notification.action);
            } catch (e) {
                console.error('Ошибка выполнения действия:', e);
            }
        }
    };
    
    element.onmouseenter = () => {
        element.style.transform = 'translateX(5px)';
        element.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
    };
    
    element.onmouseleave = () => {
        element.style.transform = 'translateX(0)';
        element.style.boxShadow = 'none';
    };
    
    const time = formatDate(notification.timestamp);
    const icon = getNotificationIcon(notification.type);
    
    element.innerHTML = `
        <div style="font-size: 20px; color: ${getNotificationColor(notification.type)};">
            ${icon}
        </div>
        <div style="flex: 1;">
            <div style="font-weight: ${notification.read ? '400' : '600'}; 
                       color: var(--text-light); margin-bottom: 4px;">
                ${notification.message}
            </div>
            <div style="font-size: 12px; color: #666;">
                ${time}
            </div>
        </div>
        ${!notification.read ? `
            <div style="width: 8px; height: 8px; background: var(--primary-color); 
                       border-radius: 50%; margin-top: 8px;"></div>
        ` : ''}
    `;
    
    return element;
}

// Получить цвет для типа уведомления
function getNotificationColor(type) {
    switch(type) {
        case 'success': return '#4ade80';
        case 'error': return '#f87171';
        case 'warning': return '#fbbf24';
        case 'friend': return '#667eea';
        case 'message': return '#8b5cf6';
        case 'voice': return '#ec4899';
        default: return '#60a5fa';
    }
}

// Получить иконку для типа уведомления
function getNotificationIcon(type) {
    switch(type) {
        case 'success': return '✅';
        case 'error': return '❌';
        case 'warning': return '⚠️';
        case 'friend': return '👥';
        case 'message': return '💬';
        case 'voice': return '🎤';
        default: return '💡';
    }
}

// Генерация аватара
function generateAvatar(name) {
    if (!name) return '';
    
    const colors = [
        '#667eea', '#764ba2', '#f56565', '#ed8936', 
        '#ecc94b', '#48bb78', '#38b2ac', '#4299e1'
    ];
    
    const initials = name.charAt(0).toUpperCase();
    const colorIndex = initials.charCodeAt(0) % colors.length;
    const color = colors[colorIndex];
    
    // Создаем SVG аватар
    return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="${color}" rx="50"/>
        <text x="50" y="65" font-size="50" font-family="Arial" text-anchor="middle" fill="white">${initials}</text>
    </svg>`;
}

// Форматирование телефона
function formatPhoneInput(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.length > 0) {
        if (value.length <= 3) {
            value = value;
        } else if (value.length <= 6) {
            value = value.slice(0, 3) + ' ' + value.slice(3);
        } else if (value.length <= 8) {
            value = value.slice(0, 3) + ' ' + value.slice(3, 6) + '-' + value.slice(6);
        } else {
            value = value.slice(0, 3) + ' ' + value.slice(3, 6) + '-' + value.slice(6, 8) + '-' + value.slice(8, 10);
        }
        input.value = value;
    }
}

// Сохранение/загрузка из localStorage
function saveToStorage(key, data) {
    try {
        localStorage.setItem('mxm_' + key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Ошибка сохранения:', e);
        showNotification('Ошибка сохранения данных', 'error');
        return false;
    }
}

function loadFromStorage(key) {
    try {
        const data = localStorage.getItem('mxm_' + key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Ошибка загрузки:', e);
        return null;
    }
}

// Форматирование даты (улучшенное)
function formatDate(dateString) {
    if (!dateString) return 'недавно';
    
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (isNaN(diff)) return 'недавно';
    
    // Секунды
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return 'только что';
    
    // Минуты
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes} ${getTimeWord(minutes, 'минуту', 'минуты', 'минут')} назад`;
    }
    
    // Часы
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours} ${getTimeWord(hours, 'час', 'часа', 'часов')} назад`;
    }
    
    // Дни
    const days = Math.floor(hours / 24);
    if (days < 7) {
        return `${days} ${getTimeWord(days, 'день', 'дня', 'дней')} назад`;
    }
    
    // Недели
    const weeks = Math.floor(days / 7);
    if (weeks < 4) {
        return `${weeks} ${getTimeWord(weeks, 'неделю', 'недели', 'недель')} назад`;
    }
    
    // Месяцы
    const months = Math.floor(days / 30);
    if (months < 12) {
        return `${months} ${getTimeWord(months, 'месяц', 'месяца', 'месяцев')} назад`;
    }
    
    // Более года - показываем дату
    return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Вспомогательная функция для склонения
function getTimeWord(number, one, two, five) {
    number = Math.abs(number) % 100;
    if (number >= 5 && number <= 20) return five;
    
    number = number % 10;
    if (number === 1) return one;
    if (number >= 2 && number <= 4) return two;
    return five;
}

// Генерация ID
function generateId(prefix = '') {
    return prefix + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Проверка файла на размер и тип
function validateFile(file, maxSizeMB = 10, allowedTypes = ['image/jpeg', 'image/png', 'image/gif']) {
    if (file.size > maxSizeMB * 1024 * 1024) {
        return `Файл слишком большой (максимум ${maxSizeMB}MB)`;
    }
    
    if (!allowedTypes.includes(file.type)) {
        return 'Неподдерживаемый формат файла';
    }
    
    return null;
}

// ================= ФУНКЦИИ ДЛЯ РАБОТЫ С ДРУЗЬЯМИ =================

// Форматирование счетчиков друзей
function formatFriendsCount(count) {
    if (count === 0) return 'нет друзей';
    
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;
    
    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
        return `${count} друзей`;
    }
    
    switch(lastDigit) {
        case 1: return `${count} друг`;
        case 2:
        case 3:
        case 4: return `${count} друга`;
        default: return `${count} друзей`;
    }
}

// Форматирование счетчика лайков
function formatLikesCount(count) {
    if (count === 0) return '0';
    
    if (count >= 1000) {
        return (count / 1000).toFixed(1).replace('.0', '') + 'K';
    }
    
    return count.toString();
}

// Форматирование счетчика комментариев
function formatCommentsCount(count) {
    if (count === 0) return 'нет комментариев';
    
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;
    
    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
        return `${count} комментариев`;
    }
    
    switch(lastDigit) {
        case 1: return `${count} комментарий`;
        case 2:
        case 3:
        case 4: return `${count} комментария`;
        default: return `${count} комментариев`;
    }
}

// Валидация ID друга
function validateFriendID(friendID) {
    if (!friendID) return 'Введите ID друга';
    if (!friendID.startsWith('@')) return 'ID должен начинаться с @';
    if (friendID.length < 3) return 'ID слишком короткий';
    if (friendID.length > 20) return 'ID слишком длинный';
    if (!/^@[a-zA-Z0-9_.]+$/.test(friendID)) return 'ID может содержать только буквы, цифры, _ и .';
    
    return null;
}

// Проверка возможности добавления в друзья
function canAddFriend(currentUser, targetUser) {
    if (!currentUser || !targetUser) return 'Ошибка данных';
    if (currentUser.id === targetUser.id) return 'Нельзя добавить себя в друзья';
    
    if (currentUser.friends && currentUser.friends.includes(targetUser.id)) {
        return 'Этот пользователь уже у вас в друзьях';
    }
    
    return null;
}

// Получение статуса онлайн (улучшенное)
function getOnlineStatus(user) {
    if (!user) return { text: '⚫ офлайн', color: '#666' };
    
    if (user.online) {
        return { text: '🟢 онлайн', color: '#4ade80' };
    } else if (user.lastSeen) {
        const lastSeen = new Date(user.lastSeen);
        const diff = Date.now() - lastSeen;
        
        if (diff < 60000) return { text: '🟢 онлайн', color: '#4ade80' };
        if (diff < 300000) return { text: '🟡 был(а) только что', color: '#fbbf24' };
        if (diff < 3600000) return { 
            text: `⚫ был(а) ${Math.floor(diff / 60000)} мин назад`, 
            color: '#666' 
        };
        if (diff < 86400000) return { 
            text: `⚫ был(а) ${Math.floor(diff / 3600000)} ч назад`, 
            color: '#666' 
        };
        
        return { 
            text: `⚫ был(а) ${Math.floor(diff / 86400000)} дн назад`, 
            color: '#666' 
        };
    }
    
    return { text: '⚫ офлайн', color: '#666' };
}

// Форматирование времени голосового статуса
function formatVoiceStatusTime(expiresAt) {
    if (!expiresAt) return { text: 'истек', color: '#666' };
    
    const expires = new Date(expiresAt);
    const now = new Date();
    const diff = expires - now;
    
    if (diff <= 0) return { text: 'истек', color: '#666' };
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    let text = '';
    let color = '#667eea';
    
    if (hours > 0) {
        text = `${hours} ч ${minutes} мин`;
        color = '#4ade80';
    } else if (minutes > 0) {
        text = `${minutes} мин`;
        color = minutes < 10 ? '#fbbf24' : '#4ade80';
    } else {
        text = 'менее минуты';
        color = '#f87171';
    }
    
    return { text, color };
}

// Генерация уведомления о друзьях
function generateFriendNotification(fromUser, action) {
    switch(action) {
        case 'request':
            return `${fromUser} хочет добавить вас в друзья`;
        case 'accepted':
            return `${fromUser} принял(а) вашу заявку в друзья`;
        case 'added':
            return `Вы и ${fromUser} теперь друзья`;
        case 'removed':
            return `${fromUser} удалил(а) вас из друзей`;
        default:
            return `Действие от ${fromUser}`;
    }
}

// Обрезка длинного текста
function truncateText(text, maxLength = 50) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    
    return text.substring(0, maxLength) + '...';
}

// Создание ссылки на профиль
function createProfileLink(userId) {
    return `javascript:openUserProfile('${userId}')`;
}

// Создание ссылки на чат
function createChatLink(userId) {
    return `javascript:startChatWithUser('${userId}')`;
}

// Проверка голосового статуса
function checkVoiceStatus(user) {
    if (!user || !user.voiceStatus) return null;
    
    const expiresAt = new Date(user.voiceStatus.expiresAt);
    const now = new Date();
    
    if (now > expiresAt) {
        return null; // Статус истек
    }
    
    return {
        hasStatus: true,
        isListened: user.voiceStatus.listened || false,
        expiresAt: expiresAt,
        duration: user.voiceStatus.duration || 3
    };
}

// Получение цвета для аватара по имени
function getAvatarColor(name) {
    if (!name) return '#667eea';
    
    const colors = [
        '#667eea', '#764ba2', '#f56565', '#ed8936', 
        '#ecc94b', '#48bb78', '#38b2ac', '#4299e1',
        '#9f7aea', '#ed64a6', '#4c51bf', '#f56565'
    ];
    
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
}

// ================= УВЕДОМЛЕНИЯ О РЕАЛЬНЫХ СОБЫТИЯХ =================

// Обработка уведомлений от сервера
function setupNotificationListeners() {
    if (!window.socket) return;
    
    // Новое сообщение
    window.socket.on('new_message', (message) => {
        if (message.sender !== window.currentUser?.id) {
            const notificationId = showNotification(
                `${message.senderName}: ${truncateText(message.text, 30)}`,
                'message',
                {
                    duration: 5000,
                    action: `selectContextById('${message.contextId}')`,
                    actionText: 'Перейти'
                }
            );
        }
    });
    
    // Заявка в друзья
    window.socket.on('friend_request_received', (data) => {
        const notificationId = showNotification(
            `${data.fromUserName} хочет добавить вас в друзья`,
            'friend',
            {
                duration: 8000,
                action: `openUserProfile('${data.fromUserId}')`,
                actionText: 'Профиль'
            }
        );
    });
    
    // Друг принял заявку
    window.socket.on('friend_added', (data) => {
        const notificationId = showNotification(
            `Вы и ${data.userName} теперь друзья`,
            'success',
            {
                duration: 5000,
                action: `startChatWithUser('${data.userId}')`,
                actionText: 'Написать'
            }
        );
    });
    
    // Новый голосовой статус у друга
    window.socket.on('friend_voice_status', (data) => {
        const notificationId = showNotification(
            `${data.userName} обновил(а) голосовой статус`,
            'voice',
            {
                duration: 5000,
                action: `openUserProfile('${data.userId}')`,
                actionText: 'Послушать'
            }
        );
    });
    
    // Новый пост друга
    window.socket.on('friend_new_post', (data) => {
        const notificationId = showNotification(
            `${data.userName}: ${truncateText(data.postText, 40)}`,
            'info',
            {
                duration: 5000,
                action: `switchTab('profile'); showUserWallPosts('${data.userId}')`,
                actionText: 'Посмотреть'
            }
        );
    });
    
    // Пользователь онлайн
    window.socket.on('user_online', (user) => {
        if (window.currentUser?.friends?.includes(user.userId)) {
            const notificationId = showNotification(
                `${user.userName} сейчас онлайн`,
                'info',
                { duration: 3000 }
            );
        }
    });
}

// Инициализация уведомлений
function initializeNotifications() {
    console.log('🔔 Инициализация системы уведомлений...');
    
    // Загружаем сохраненные уведомления
    loadNotificationsFromStorage();
    
    // Настраиваем слушатели событий
    setupNotificationListeners();
    
    // Добавляем стили для анимации пульсации
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        .notification-item {
            animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        initializeNotifications();
    }, 1000);
});

// Экспортируем функции
window.showNotification = showNotification;
window.closeNotification = closeNotification;
window.markNotificationAsRead = markNotificationAsRead;
window.markAllNotificationsAsRead = markAllNotificationsAsRead;
window.showAllNotifications = showAllNotifications;
window.generateAvatar = generateAvatar;
window.formatPhoneInput = formatPhoneInput;
window.saveToStorage = saveToStorage;
window.loadFromStorage = loadFromStorage;
window.formatDate = formatDate;
window.generateId = generateId;
window.validateFile = validateFile;
window.formatFriendsCount = formatFriendsCount;
window.formatLikesCount = formatLikesCount;
window.formatCommentsCount = formatCommentsCount;
window.validateFriendID = validateFriendID;
window.canAddFriend = canAddFriend;
window.getOnlineStatus = getOnlineStatus;
window.formatVoiceStatusTime = formatVoiceStatusTime;
window.generateFriendNotification = generateFriendNotification;
window.truncateText = truncateText;
window.createProfileLink = createProfileLink;
window.createChatLink = createChatLink;
window.checkVoiceStatus = checkVoiceStatus;
window.getAvatarColor = getAvatarColor;
window.initializeNotifications = initializeNotifications;
window.setupNotificationListeners = setupNotificationListeners;

console.log('✅ Улучшенные утилиты v2.0 загружены (работают индикаторы уведомлений)');