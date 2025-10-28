// Основные функции конструктора комиксов

// Счетчики облачков для каждой панели
let bubbleCounters = {};

// Переменные для перетаскивания
let isDragging = false;
let isResizing = false;
let currentBubble = null;
let dragOffset = { x: 0, y: 0 };
let resizeStart = { x: 0, y: 0, width: 0, height: 0 };

// Переменные для сенсорного управления
let touchStartTime = 0;
let lastTapTime = 0;
let touchStartPos = { x: 0, y: 0 };
let isTouchDragging = false;

// Инициализация интерактивных облачков
function initInteractiveBubbles() {
    const bubbles = document.querySelectorAll('.draggable-bubble');
    
    bubbles.forEach(bubble => {
        // Перетаскивание
        bubble.addEventListener('mousedown', startDrag);
        
        // Изменение размера
        const resizeHandles = bubble.querySelectorAll('.resize-handle');
        resizeHandles.forEach(handle => {
            handle.addEventListener('mousedown', startResize);
        });
        
        // Двойной клик для смены направления хвостика
        bubble.addEventListener('dblclick', toggleTailDirection);
    });
    
    // Глобальные обработчики
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

// Начало перетаскивания
function startDrag(e) {
    if (e.target.classList.contains('resize-handle')) return;
    
    isDragging = true;
    currentBubble = e.currentTarget;
    currentBubble.classList.add('dragging');
    
    const rect = currentBubble.getBoundingClientRect();
    const containerRect = currentBubble.parentElement.getBoundingClientRect();
    
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    
    e.preventDefault();
}

// Начало изменения размера
function startResize(e) {
    isResizing = true;
    currentBubble = e.currentTarget.closest('.speech-bubble');
    
    const rect = currentBubble.getBoundingClientRect();
    resizeStart.x = e.clientX;
    resizeStart.y = e.clientY;
    resizeStart.width = rect.width;
    resizeStart.height = rect.height;
    
    e.preventDefault();
    e.stopPropagation();
}

// Обработка движения мыши
function handleMouseMove(e) {
    if (isDragging && currentBubble) {
        const containerRect = currentBubble.parentElement.getBoundingClientRect();
        const newX = e.clientX - containerRect.left - dragOffset.x;
        const newY = e.clientY - containerRect.top - dragOffset.y;
        
        // Ограничиваем перемещение в пределах контейнера
        const maxX = containerRect.width - currentBubble.offsetWidth;
        const maxY = containerRect.height - currentBubble.offsetHeight;
        
        if (currentBubble) {
            currentBubble.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
            currentBubble.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
        }
    }
    
    if (isResizing && currentBubble) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        const newWidth = Math.max(100, resizeStart.width + deltaX);
        const newHeight = Math.max(50, resizeStart.height + deltaY);
        
        if (currentBubble) {
            currentBubble.style.width = newWidth + 'px';
            currentBubble.style.height = newHeight + 'px';
        }
    }
}

// Обработка отпускания мыши
function handleMouseUp(e) {
    if (isDragging && currentBubble) {
        currentBubble.classList.remove('dragging');
        saveBubblePosition(currentBubble);
    }
    
    isDragging = false;
    isResizing = false;
    currentBubble = null;
}

// Переключение направления хвостика
function toggleTailDirection(e) {
    const bubble = e.currentTarget;
    const tail = bubble.querySelector('.bubble-tail');
    
    if (tail.classList.contains('tail-left')) {
        tail.classList.remove('tail-left');
        tail.classList.add('tail-right');
    } else {
        tail.classList.remove('tail-right');
        tail.classList.add('tail-left');
    }
    
    saveBubblePosition(bubble);
}

// Улучшенное сенсорное управление облачками
function handleTouchStart(e) {
    // Проверяем, не нажали ли на resize handle
    if (e.target.classList.contains('resize-handle')) {
        return; // Обрабатывается в handleTouchResize
    }
    
    // Улучшаем работу с касаниями
    const touch = e.touches[0];
    const currentTarget = e.target.closest('.speech-bubble');
    
    if (!currentTarget) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const rect = currentTarget.getBoundingClientRect();
    
    touchStartTime = Date.now();
    touchStartPos = { x: touch.clientX, y: touch.clientY };
    isTouchDragging = false;
    
    currentBubble = currentTarget;
    
    // Улучшенный расчет смещения
    dragOffset.x = touch.clientX - rect.left;
    dragOffset.y = touch.clientY - rect.top;
    
    // Добавляем визуальную обратную связь
    currentBubble.style.transform = 'scale(1.02)';
    currentBubble.style.transition = 'transform 0.1s ease';
    
    // Показываем resize handles на касание
    const resizeHandles = currentBubble.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
        handle.style.opacity = '1';
        handle.style.transform = 'scale(1.2)';
    });
}

function handleTouchMove(e) {
    if (!currentBubble) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStartPos.x);
    const deltaY = Math.abs(touch.clientY - touchStartPos.y);
    
    // Увеличиваем порог для начала перетаскивания для лучшей точности
    if (deltaX > 8 || deltaY > 8) {
        if (!isTouchDragging) {
            isTouchDragging = true;
            // Добавляем класс для улучшения производительности
            currentBubble.classList.add('dragging');
            // Улучшаем визуальную обратную связь
            currentBubble.style.transform = 'scale(1.05)';
            currentBubble.style.zIndex = '1000';
            currentBubble.style.boxShadow = '0 0 30px rgba(52, 152, 219, 0.6), 0 8px 25px rgba(0, 0, 0, 0.4)';
        }
        
        if (isTouchDragging) {
            const container = currentBubble.closest('.comic-image-container');
            if (container) {
                const containerRect = container.getBoundingClientRect();
                const newX = touch.clientX - containerRect.left - dragOffset.x;
                const newY = touch.clientY - containerRect.top - dragOffset.y;
                
                // Улучшенное ограничение с учетом границ
                const bubbleRect = currentBubble.getBoundingClientRect();
                const maxX = containerRect.width - bubbleRect.width;
                const maxY = containerRect.height - bubbleRect.height;
                
                const constrainedX = Math.max(-10, Math.min(newX, maxX + 10)); // Небольшой запас для края
                const constrainedY = Math.max(-10, Math.min(newY, maxY + 10));
                
                currentBubble.style.left = constrainedX + 'px';
                currentBubble.style.top = constrainedY + 'px';
                
                // Принудительно обновляем layout для плавности
                currentBubble.offsetHeight;
            }
        }
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const touchDuration = Date.now() - touchStartTime;
    
    if (currentBubble) {
        // Восстанавливаем стили после перетаскивания
        currentBubble.classList.remove('dragging');
        currentBubble.style.transform = '';
        currentBubble.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
        currentBubble.style.zIndex = '';
        currentBubble.style.boxShadow = '';
        
        // Скрываем resize handles после окончания касания
        const resizeHandles = currentBubble.querySelectorAll('.resize-handle');
        resizeHandles.forEach(handle => {
            handle.style.opacity = '';
            handle.style.transform = '';
        });
        
        if (isTouchDragging) {
            // Сохраняем позицию после перетаскивания
            saveBubblePosition(currentBubble);
            
            // Плавное возвращение к нормальному состоянию
            setTimeout(() => {
                if (currentBubble) {
                    currentBubble.style.transition = '';
                }
            }, 300);
        } else if (!isResizing && touchDuration < 300) {
            // Быстрый тап - показываем анимацию обратной связи
            currentBubble.style.transform = 'scale(1.05)';
            
            const bubble = currentBubble; // Сохраняем ссылку
            setTimeout(() => {
                if (bubble) {
                    bubble.style.transform = 'scale(1)';
                }
            }, 150);
        }
    }
    
    // Сбрасываем состояния
    isTouchDragging = false;
    currentBubble = null;
}

function handleDoubleTap(e) {
    // Проверяем, не было ли перетаскивания или изменения размера
    if (isTouchDragging || isResizing) {
        return;
    }
    
    // Проверяем, что тап не по resize handle
    if (e.target.classList.contains('resize-handle')) {
        return;
    }
    
    e.preventDefault();
    const currentTime = Date.now();
    
    if (currentTime - lastTapTime < 300) {
        // Двойной тап - смена направления хвостика
        const bubble = e.target.closest('.speech-bubble');
        if (bubble) {
            // Создаем событие для toggleTailDirection
            const event = {
                currentTarget: bubble,
                preventDefault: () => {}
            };
            toggleTailDirection(event);
            
            // Визуальная обратная связь
            bubble.style.transform = 'scale(1.1)';
            setTimeout(() => {
                bubble.style.transform = 'scale(1)';
            }, 200);
        }
    }
    
    lastTapTime = currentTime;
}

// Улучшенное сенсорное изменение размера облачка
function handleTouchResize(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const handle = e.target;
    const bubble = handle.closest('.speech-bubble');
    const touch = e.touches[0];
    
    if (bubble && handle) {
        isResizing = true;
        currentBubble = bubble;
        
        const rect = bubble.getBoundingClientRect();
        resizeStart = {
            x: touch.clientX,
            y: touch.clientY,
            width: rect.width,
            height: rect.height,
            handleType: handle.className // Запоминаем тип handle для правильного изменения размера
        };
        
        // Добавляем визуальную обратную связь
        bubble.style.border = '3px solid #3498db';
        bubble.style.transition = 'border 0.2s ease';
        
        // Увеличиваем размер активного handle
        handle.style.background = '#e74c3c';
        handle.style.transform = 'scale(1.5)';
        handle.style.zIndex = '1001';
        
        // Добавляем обработчики для изменения размера
        document.addEventListener('touchmove', handleTouchResizeMove, { passive: false });
        document.addEventListener('touchend', handleTouchResizeEnd, { passive: false });
    }
}

// Обработка пинч-жестов для изменения размера
let initialPinchDistance = 0;
let initialBubbleSize = { width: 0, height: 0 };

function handleTouchStartMultiple(e) {
    // Обработка мультитач для пинч-жестов
    if (e.touches.length === 2) {
        const bubble = e.target.closest('.speech-bubble');
        if (bubble) {
            e.preventDefault();
            
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            
            // Вычисляем начальное расстояние между пальцами
            initialPinchDistance = Math.sqrt(
                Math.pow(touch2.clientX - touch1.clientX, 2) +
                Math.pow(touch2.clientY - touch1.clientY, 2)
            );
            
            const rect = bubble.getBoundingClientRect();
            initialBubbleSize = {
                width: rect.width,
                height: rect.height
            };
            
            currentBubble = bubble;
            isResizing = true;
            
            // Визуальная обратная связь для пинч-жеста
            bubble.style.border = '3px solid #9b59b6';
            bubble.style.boxShadow = '0 0 20px rgba(155, 89, 182, 0.5)';
        }
    }
}

function handleTouchMoveMultiple(e) {
    // Обработка пинч-жеста для изменения размера
    if (e.touches.length === 2 && currentBubble && isResizing) {
        e.preventDefault();
        
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        
        // Вычисляем текущее расстояние между пальцами
        const currentDistance = Math.sqrt(
            Math.pow(touch2.clientX - touch1.clientX, 2) +
            Math.pow(touch2.clientY - touch1.clientY, 2)
        );
        
        // Вычисляем масштаб
        const scale = currentDistance / initialPinchDistance;
        
        // Применяем новый размер с ограничениями
        const newWidth = Math.max(60, Math.min(300, initialBubbleSize.width * scale));
        const newHeight = Math.max(30, Math.min(200, initialBubbleSize.height * scale));
        
        currentBubble.style.width = newWidth + 'px';
        currentBubble.style.height = newHeight + 'px';
    }
}

function handleTouchResizeMove(e) {
    e.preventDefault();
    
    if (isResizing && currentBubble) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - resizeStart.x;
        const deltaY = touch.clientY - resizeStart.y;
        
        const newWidth = Math.max(60, resizeStart.width + deltaX);
        const newHeight = Math.max(30, resizeStart.height + deltaY);
        
        if (currentBubble) {
            currentBubble.style.width = newWidth + 'px';
            currentBubble.style.height = newHeight + 'px';
        }
    }
}

function handleTouchResizeEnd(e) {
    e.preventDefault();
    
    if (currentBubble) {
        // Восстанавливаем стили облачка
        currentBubble.style.border = '';
        currentBubble.style.transition = '';
        currentBubble.style.boxShadow = '';
        
        // Восстанавливаем стили всех handles
        const handles = currentBubble.querySelectorAll('.resize-handle');
        handles.forEach(handle => {
            handle.style.background = '';
            handle.style.transform = '';
            handle.style.zIndex = '';
        });
        
        if (isResizing) {
            saveBubblePosition(currentBubble);
        }
    }
    
    isResizing = false;
    currentBubble = null;
    initialPinchDistance = 0;
    
    // Убираем обработчики
    document.removeEventListener('touchmove', handleTouchResizeMove);
    document.removeEventListener('touchend', handleTouchResizeEnd);
}

// Сохранение позиции облачка
function saveBubblePosition(bubble) {
    const position = {
        left: bubble.style.left,
        top: bubble.style.top,
        width: bubble.style.width,
        height: bubble.style.height,
        tailDirection: bubble.querySelector('.bubble-tail').classList.contains('tail-left') ? 'left' : 'right'
    };
    
    localStorage.setItem(`bubble-${bubble.id}`, JSON.stringify(position));
}

// Привязка размера облачка к тексту
function bindBubbleToText(bubble, text) {
    const textElement = bubble.querySelector('.bubble-text');
    if (!textElement) return;
    
    // Сбрасываем размеры для корректного измерения
    bubble.style.width = 'auto';
    bubble.style.height = 'auto';
    
    // Измеряем текст
    const tempDiv = document.createElement('div');
    tempDiv.style.cssText = `
        position: absolute;
        visibility: hidden;
        white-space: nowrap;
        font-family: Arial, sans-serif;
        font-size: ${textElement.style.fontSize || '12px'};
        padding: ${bubble.style.padding || '5px'};
    `;
    tempDiv.textContent = text;
    document.body.appendChild(tempDiv);
    
    const textWidth = tempDiv.offsetWidth;
    const textHeight = tempDiv.offsetHeight;
    document.body.removeChild(tempDiv);
    
    // Устанавливаем размеры с небольшим запасом
    const padding = 10;
    const newWidth = Math.max(60, textWidth + padding);
    const newHeight = Math.max(30, textHeight + padding);
    
    bubble.style.width = `${newWidth}px`;
    bubble.style.height = `${newHeight}px`;
    bubble.style.minWidth = `${newWidth}px`;
    bubble.style.minHeight = `${newHeight}px`;
    
    // Сохраняем позицию
    saveBubblePosition(bubble);
}

// Загрузка позиции облачка
function loadBubblePosition(bubble) {
    const saved = localStorage.getItem(`bubble-${bubble.id}`);
    if (saved) {
        const position = JSON.parse(saved);
        bubble.style.left = position.left;
        bubble.style.top = position.top;
        bubble.style.width = position.width;
        bubble.style.height = position.height;
        
        const tail = bubble.querySelector('.bubble-tail');
        if (position.tailDirection === 'left') {
            tail.classList.remove('tail-right');
            tail.classList.add('tail-left');
        } else {
            tail.classList.remove('tail-left');
            tail.classList.add('tail-right');
        }
    }
}

// Применение текста в облачко
function applyText(bubbleId) {
    const inputId = `input-${bubbleId}`;
    const textId = `text-${bubbleId}`;
    
    const input = document.getElementById(inputId);
    const bubble = document.getElementById(bubbleId);
    const textElement = document.getElementById(textId);
    
    if (!input || !bubble || !textElement) {
        console.error(`Элементы не найдены для облачка ${bubbleId}`);
        console.log('Ищем:', inputId, bubbleId, textId);
        return;
    }
    
    const text = input.value.trim();
    
    if (text === '') {
        alert('Пожалуйста, введите текст!');
        return;
    }
    
    // Обновляем текст в облачке
    textElement.textContent = text;
    
    // Показываем облачко (убираем скрытие)
    bubble.style.display = 'block';
    bubble.style.visibility = 'visible';
    bubble.style.opacity = '1';
    
    // Принудительно показываем хвостик
    const tail = bubble.querySelector('.bubble-tail');
    if (tail) {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
        tail.style.position = 'absolute';
        tail.style.zIndex = '20';
        
        // Принудительно показываем круги хвостика
        const circles = tail.querySelectorAll('.tail-circle');
        circles.forEach((circle, index) => {
            circle.style.display = 'block';
            circle.style.visibility = 'visible';
            circle.style.opacity = '1';
            circle.style.background = 'white';
            circle.style.border = '2px solid #000';
            circle.style.borderRadius = '50%';
            circle.style.position = 'relative';
            
            // Разные размеры для разных кругов
            if (circle.classList.contains('circle-1')) {
                circle.style.width = '8px';
                circle.style.height = '8px';
            } else if (circle.classList.contains('circle-2')) {
                circle.style.width = '6px';
                circle.style.height = '6px';
            } else if (circle.classList.contains('circle-3')) {
                circle.style.width = '4px';
                circle.style.height = '4px';
            }
        });
    }
    
    // Автоматически подстраиваем размер облачка под текст
    adjustBubbleSize(bubble, text);
    
    // НЕ очищаем поле ввода - текст остается
    // input.value = '';
    
    // Сохраняем прогресс
    saveProgress();
    
    // Показываем анимацию успеха
    showSuccessAnimation(bubble);
    
    console.log('Текст применен:', text);
}

// Автоматическая подстройка размера облачка
function adjustBubbleSize(bubble, text) {
    // Сбрасываем размеры для корректного измерения
    bubble.style.width = 'auto';
    bubble.style.height = 'auto';
    
    // Рассчитываем размеры на основе длины текста
    const textLength = text.length;
    
    let minWidth, minHeight;
    
        // Компактные размеры для всех устройств
        if (textLength <= 5) {
            minWidth = 50;
            minHeight = 25;
        } else if (textLength <= 10) {
            minWidth = 60;
            minHeight = 30;
        } else if (textLength <= 15) {
            minWidth = 70;
            minHeight = 35;
        } else if (textLength <= 20) {
            minWidth = 80;
            minHeight = 40;
        } else if (textLength <= 30) {
            minWidth = 100;
            minHeight = 45;
        } else if (textLength <= 40) {
            minWidth = 120;
            minHeight = 50;
        } else {
            minWidth = Math.min(150, textLength * 3);
            minHeight = Math.max(35, Math.ceil(textLength / 15) * 15);
        }
    
    // Применяем размеры
    bubble.style.minWidth = `${minWidth}px`;
    bubble.style.minHeight = `${minHeight}px`;
    bubble.style.width = `${minWidth}px`;
    bubble.style.height = `${minHeight}px`;
    
    
    // Центрируем текст
    bubble.style.display = 'flex';
    bubble.style.alignItems = 'center';
    bubble.style.justifyContent = 'center';
    
    // Настраиваем отображение текста
    const textElement = bubble.querySelector('.bubble-text');
    if (textElement) {
        textElement.style.wordBreak = 'normal';
        textElement.style.overflowWrap = 'break-word';
        textElement.style.hyphens = 'none';
        textElement.style.whiteSpace = 'normal';
        textElement.style.overflow = 'hidden';
        textElement.style.textAlign = 'center';
        textElement.style.display = 'block';
        textElement.style.width = '100%';
        textElement.style.boxSizing = 'border-box';
        textElement.style.wordWrap = 'break-word';
    }
    
    // Принудительно обновляем размеры после изменения текста
    setTimeout(() => {
        const bubbleRect = bubble.getBoundingClientRect();
        const textRect = textElement.getBoundingClientRect();
        
        // Если текст не помещается, увеличиваем облачко
        if (textRect.width > bubbleRect.width - 20) {
            bubble.style.width = (textRect.width + 20) + 'px';
        }
        if (textRect.height > bubbleRect.height - 20) {
            bubble.style.height = (textRect.height + 20) + 'px';
        }
        
        // Сохраняем позицию после изменения размера
        saveBubblePosition(bubble);
    }, 10);
}

// Анимация успешного применения
function showSuccessAnimation(bubble) {
    bubble.style.transform = 'scale(1.1)';
    bubble.style.transition = 'transform 0.3s ease';
    
    setTimeout(() => {
        bubble.style.transform = 'scale(1)';
    }, 300);
}

// Нормализация облачков для PDF (перевод из мобильного в десктопный формат)
function normalizeBubblesForPDF() {
    return; // Всегда используем десктопные стили
    
    const bubbles = document.querySelectorAll('.speech-bubble');
    const originalStyles = [];
    
    bubbles.forEach((bubble, index) => {
        // Сохраняем оригинальные стили
        originalStyles[index] = {
            minWidth: bubble.style.minWidth,
            minHeight: bubble.style.minHeight,
            width: bubble.style.width,
            height: bubble.style.height,
            fontSize: bubble.style.fontSize,
            padding: bubble.style.padding
        };
        
        // Применяем десктопные размеры
        const textElement = bubble.querySelector('.bubble-text');
        const text = textElement ? textElement.textContent : '';
        const textLength = text.length;
        
        // Десктопные размеры
        let minWidth, minHeight;
        if (textLength <= 10) {
            minWidth = 80;
            minHeight = 40;
        } else if (textLength <= 20) {
            minWidth = 120;
            minHeight = 50;
        } else if (textLength <= 30) {
            minWidth = 150;
            minHeight = 60;
        } else if (textLength <= 40) {
            minWidth = 180;
            minHeight = 70;
        } else {
            minWidth = Math.min(250, textLength * 6);
            minHeight = Math.max(60, Math.ceil(textLength / 20) * 20);
        }
        
        // Применяем нормализованные размеры
        bubble.style.minWidth = `${minWidth}px`;
        bubble.style.minHeight = `${minHeight}px`;
        bubble.style.width = `${minWidth}px`;
        bubble.style.height = `${minHeight}px`;
        bubble.style.fontSize = '12px';
        bubble.style.padding = '5px';
        bubble.style.maxWidth = 'none';
        bubble.style.transform = 'none';
        
        // Нормализуем хвостик
        const tail = bubble.querySelector('.bubble-tail');
        if (tail) {
            tail.style.transform = 'scale(1)';
        }
        
        // Нормализуем текст
        if (textElement) {
            textElement.style.fontSize = '12px';
            textElement.style.lineHeight = '1.2';
            textElement.style.padding = '5px';
            textElement.style.wordBreak = 'normal';
            textElement.style.hyphens = 'none';
            textElement.style.wordWrap = 'break-word';
            textElement.style.whiteSpace = 'normal';
            textElement.style.overflow = 'hidden';
            textElement.style.maxWidth = '100%';
        }
    });
    
    return originalStyles;
}

// Восстановление оригинальных стилей после PDF
function restoreOriginalBubbleStyles(originalStyles) {
    const bubbles = document.querySelectorAll('.speech-bubble');
    
    bubbles.forEach((bubble, index) => {
        if (originalStyles[index]) {
            const styles = originalStyles[index];
            bubble.style.minWidth = styles.minWidth;
            bubble.style.minHeight = styles.minHeight;
            bubble.style.width = styles.width;
            bubble.style.height = styles.height;
            bubble.style.fontSize = styles.fontSize;
            bubble.style.padding = styles.padding;
        }
    });
}

// Генерация статичных изображений для каждой панели
async function generateStaticImages() {
    const panels = document.querySelectorAll('.comic-panel');
    const staticImages = [];
    
    for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        const imageContainer = panel.querySelector('.comic-image-container');
        const bubbles = panel.querySelectorAll('.speech-bubble');
        
        try {
            // Генерация изображения для всех устройств
            const canvas = await html2canvas(imageContainer, {
                backgroundColor: null,
                scale: 2, // Высокое качество
                useCORS: true,
                allowTaint: true,
                logging: false
            });
            
            // Конвертируем в blob
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1.0));
            const imageUrl = URL.createObjectURL(blob);
            staticImages.push(imageUrl);
            
            console.log(`Сгенерировано статичное изображение для панели ${i + 1} (облачков: ${bubbles.length})`);
        } catch (error) {
            console.error(`Ошибка генерации изображения для панели ${i + 1}:`, error);
            staticImages.push(null);
        }
    }
    
    return staticImages;
}

// Генерация PDF с статичными изображениями
async function generatePDF() {
    // Убираем проверку на наличие облачков - генерируем PDF для всех панелей
    
    // Показываем индикатор загрузки
    const loadingDiv = document.createElement('div');
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 20px;
        border-radius: 10px;
        z-index: 10000;
        font-size: 18px;
    `;
    loadingDiv.textContent = 'СОЗДАЕМ ВАШ КОМИКС, ОДНУ СЕКУНДУ...';
    document.body.appendChild(loadingDiv);
    
    try {
        let originalStyles = null;
        
        // Нормализуем облачки для всех устройств
        originalStyles = normalizeBubblesForPDF();
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Генерируем статичные изображения
        const staticImages = await generateStaticImages();
        
        // Заменяем панели на статичные изображения
        const panels = document.querySelectorAll('.comic-panel');
        const originalImages = [];
        
        panels.forEach((panel, index) => {
            if (staticImages[index]) {
                const imageContainer = panel.querySelector('.comic-image-container');
                const originalImg = imageContainer.querySelector('.comic-image');
                const bubblesContainer = imageContainer.querySelector('.bubbles-container');
                
                // Сохраняем оригинальное изображение
                originalImages[index] = {
                    src: originalImg.src,
                    container: imageContainer
                };
                
                // Заменяем на статичное изображение
                originalImg.src = staticImages[index];
                originalImg.style.width = '100%';
                originalImg.style.height = '100%';
                originalImg.style.objectFit = 'cover';
                
                // Скрываем облачки (они уже встроены в изображение)
                if (bubblesContainer) {
                    bubblesContainer.style.display = 'none';
                }
            }
        });
        
        // Скрываем элементы управления
        const elementsToHide = document.querySelectorAll('.text-input-section, .controls, .header, .footer, .instructions');
        elementsToHide.forEach(el => {
            el.style.display = 'none';
        });
        
        // Скрываем заголовок страницы
        document.title = '';
        
        // Настраиваем стили для печати
        document.body.style.background = 'white';
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        
        // Генерируем PDF файл
        setTimeout(async () => {
            try {
                // Создаем PDF документ
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                
                // Размеры для 6 панелей на страницу (2x3) с отступами по бокам
                const gap = 1; // 1px отступ между панелями
                const sideMargin = 2; // 2px отступ по бокам
                const panelWidth = (pageWidth - gap - sideMargin * 2) / 2;
                const panelHeight = (pageHeight - gap * 2 - sideMargin * 2) / 3;
                
                // Добавляем каждую панель в PDF (по 6 панелей на страницу)
                for (let i = 0; i < panels.length; i++) {
                    const panel = panels[i];
                    const imageContainer = panel.querySelector('.comic-image-container');
                    const originalImg = imageContainer.querySelector('.comic-image');
                    
                    if (imageContainer) {
                        let imageToUse;
                        
                        if (staticImages[i]) {
                            // Используем статичное изображение с облачками
                            imageToUse = staticImages[i];
                        } else {
                            // Используем оригинальное изображение без облачков
                            imageToUse = originalImg.src;
                        }
                        
                        // Получаем изображение
                        const img = new Image();
                        img.crossOrigin = 'anonymous';
                        
                        await new Promise((resolve) => {
                            img.onload = resolve;
                            img.src = imageToUse;
                        });
                        
                        // Добавляем новую страницу каждые 6 панелей
                        if (i > 0 && i % 6 === 0) {
                            pdf.addPage();
                        }
                        
                        // Позиция панели на странице с учетом отступов
                        const pageIndex = Math.floor(i / 6); // Номер страницы
                        const panelOnPage = i % 6; // Номер панели на странице (0-5)
                        const col = panelOnPage % 2;
                        const row = Math.floor(panelOnPage / 2);
                        const x = col * (panelWidth + gap) + gap + sideMargin;
                        const y = row * (panelHeight + gap) + gap + sideMargin;
                        
                        // Проверяем, что панель не выходит за границы
                        const maxX = pageWidth - panelWidth;
                        const maxY = pageHeight - panelHeight;
                        const finalX = Math.min(x, maxX);
                        const finalY = Math.min(y, maxY);
                        const finalWidth = Math.min(panelWidth, pageWidth - finalX);
                        const finalHeight = Math.min(panelHeight, pageHeight - finalY);
                        
                        // Добавляем изображение в PDF
                        pdf.addImage(img, 'PNG', finalX, finalY, finalWidth, finalHeight);
                        
                        console.log(`Добавлена панель ${i + 1} на страницу ${pageIndex + 1} в PDF`);
                    }
                }
                
                // Используем улучшенную систему скачивания PDF для всех устройств
                try {
                    // Получаем PDF как blob
                    const pdfBlob = pdf.output('blob');
                    
                    console.log(`📄 PDF создан успешно! Размер: ${(pdfBlob.size / 1024 / 1024).toFixed(2)} MB`);
                    
                    // Используем новую оптимизированную функцию скачивания
                    downloadPDFMobileOptimized(pdfBlob);
                    
                    // Показываем уведомление о готовности скачивания
                    setTimeout(() => {
                        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
                        
                        if (isMobile) {
                            alert('📄 PDF создан! Файл должен скачаться автоматически. Если этого не произошло, проверьте уведомления браузера или используйте функцию "Поделиться".');
                        } else {
                            alert('🎉 PDF комикс создан и скачивается!');
                        }
                    }, 1000);
                    
                } catch (error) {
                    console.error('Ошибка при создании PDF blob:', error);
                    // В крайнем случае используем старый способ
                    try {
                        pdf.save('комикс.pdf');
                        alert('📄 PDF создан через резервный метод. Если скачивание не началось, попробуйте еще раз.');
                    } catch (fallbackError) {
                        console.error('Критическая ошибка при скачивании PDF:', fallbackError);
                        alert('❌ Не удалось создать PDF. Попробуйте обновить страницу и повторить попытку.');
                    }
                }
                
                // Восстанавливаем оригинальные изображения
                panels.forEach((panel, index) => {
                    if (originalImages[index]) {
                        const imageContainer = originalImages[index].container;
                        const originalImg = imageContainer.querySelector('.comic-image');
                        const bubblesContainer = imageContainer.querySelector('.bubbles-container');
                        
                        originalImg.src = originalImages[index].src;
                        
                        if (bubblesContainer) {
                            bubblesContainer.style.display = 'block';
                        }
                    }
                });
                
                elementsToHide.forEach(el => {
                    el.style.display = '';
                });
                document.body.style.background = '';
                document.body.style.margin = '';
                document.body.style.padding = '';
                
                // Восстанавливаем оригинальные стили облачков (если мобильный)
                if (originalStyles) {
                    restoreOriginalBubbleStyles(originalStyles);
                }
                
                // Восстанавливаем заголовок
                document.title = 'Конструктор комиксов - ЦЕНТР КИНО';
                
                // Удаляем индикатор загрузки
                document.body.removeChild(loadingDiv);
                
                // Освобождаем память
                staticImages.forEach(url => {
                    if (url) URL.revokeObjectURL(url);
                });
                
            } catch (error) {
                console.error('Ошибка генерации PDF:', error);
                alert('Ошибка при создании PDF файла');
                document.body.removeChild(loadingDiv);
            }
        }, 500);
        
    } catch (error) {
        console.error('Ошибка генерации PDF:', error);
        alert('Ошибка при генерации PDF. Попробуйте еще раз.');
        document.body.removeChild(loadingDiv);
    }
}

// Очистка всех полей
function clearAll() {
    if (confirm('Вы уверены, что хотите очистить все поля?')) {
        // Очищаем все поля ввода
        const inputs = document.querySelectorAll('input[type="text"]');
        inputs.forEach(input => {
            input.value = '';
        });
        
        // Сбрасываем все облачки
        const bubbles = document.querySelectorAll('.speech-bubble');
        bubbles.forEach(bubble => {
            const textElement = bubble.querySelector('.bubble-text');
            if (textElement) {
                if (bubble.id.includes('3a')) {
                    textElement.textContent = 'Текст 1';
                } else if (bubble.id.includes('3b')) {
                    textElement.textContent = 'Текст 2';
                } else {
                    textElement.textContent = 'Введите текст здесь';
                }
            }
            
            // Сбрасываем размеры
            bubble.style.width = 'auto';
            bubble.style.height = 'auto';
            bubble.style.minWidth = '100px';
            bubble.style.minHeight = '50px';
        });
        
        // Очищаем сохраненные данные
        localStorage.removeItem('comicProgress');
        
        alert('Все поля очищены!');
    }
}

// Сохранение прогресса
function saveProgress() {
    const progress = {
        bubbles: {},
        timestamp: new Date().toISOString()
    };
    
    // Собираем данные всех облачков
    const bubbles = document.querySelectorAll('.speech-bubble');
    bubbles.forEach(bubble => {
        const textElement = bubble.querySelector('.bubble-text');
        if (textElement) {
            progress.bubbles[bubble.id] = {
                text: textElement.textContent,
                width: bubble.style.width,
                height: bubble.style.height,
                minWidth: bubble.style.minWidth,
                minHeight: bubble.style.minHeight
            };
        }
    });
    
    localStorage.setItem('comicProgress', JSON.stringify(progress));
    console.log('Прогресс сохранен');
}

// Загрузка сохраненного прогресса
function loadProgress() {
    const saved = localStorage.getItem('comicProgress');
    if (!saved) {
        // Убираем alert - просто тихо возвращаемся
        return;
    }
    
    try {
        const progress = JSON.parse(saved);
        
        // Восстанавливаем все облачки
        Object.keys(progress.bubbles).forEach(bubbleId => {
            const bubble = document.getElementById(bubbleId);
            const bubbleData = progress.bubbles[bubbleId];
            
            if (bubble && bubbleData) {
                const textElement = bubble.querySelector('.bubble-text');
                if (textElement) {
                    textElement.textContent = bubbleData.text;
                    
                    // Восстанавливаем размеры
                    if (bubbleData.width) bubble.style.width = bubbleData.width;
                    if (bubbleData.height) bubble.style.height = bubbleData.height;
                    if (bubbleData.minWidth) bubble.style.minWidth = bubbleData.minWidth;
                    if (bubbleData.minHeight) bubble.style.minHeight = bubbleData.minHeight;
                }
            }
        });
        
        // Убираем alert - прогресс загружается тихо
        console.log('Прогресс восстановлен автоматически');
    } catch (error) {
        console.error('Ошибка загрузки прогресса:', error);
        // Убираем alert - просто логируем ошибку
    }
}

// Добавление нового облачка
function addBubble(panelId) {
    if (!bubbleCounters[panelId]) {
        // Считаем существующие облачки
        const container = document.getElementById(`bubbles-container-${panelId}`);
        bubbleCounters[panelId] = container ? container.children.length : 0;
    }
    
    bubbleCounters[panelId]++;
    const bubbleId = `bubble-${panelId}-${bubbleCounters[panelId]}`;
    
    // Получаем контейнер для облачков
    const container = document.getElementById(`bubbles-container-${panelId}`);
    if (!container) {
        console.error(`Контейнер bubbles-container-${panelId} не найден`);
        return;
    }
    
    // Создаем новое облачко
    const bubble = createBubbleElement(bubbleId, panelId);
    container.appendChild(bubble);
    
    // Создаем поле ввода для нового облачка
    addTextInput(panelId, bubbleId, bubbleCounters[panelId]);
    
    // Инициализируем интерактивность для нового облачка
    initBubbleInteractivity(bubble);
    
    // Позиционируем облачко
    positionNewBubble(bubble, panelId);
    
    // Показываем облачко
    bubble.style.display = 'block';
    bubble.style.visibility = 'visible';
    bubble.style.opacity = '1';
    
    // Принудительно показываем хвостик
    const tail = bubble.querySelector('.bubble-tail');
    if (tail) {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
        tail.style.position = 'absolute';
        tail.style.zIndex = '20';
        
        // Принудительно показываем круги хвостика
        const circles = tail.querySelectorAll('.tail-circle');
        circles.forEach((circle, index) => {
            circle.style.display = 'block';
            circle.style.visibility = 'visible';
            circle.style.opacity = '1';
            circle.style.background = 'white';
            circle.style.border = '2px solid #000';
            circle.style.borderRadius = '50%';
            circle.style.position = 'relative';
            
            // Разные размеры для разных кругов
            if (circle.classList.contains('circle-1')) {
                circle.style.width = '8px';
                circle.style.height = '8px';
            } else if (circle.classList.contains('circle-2')) {
                circle.style.width = '6px';
                circle.style.height = '6px';
            } else if (circle.classList.contains('circle-3')) {
                circle.style.width = '4px';
                circle.style.height = '4px';
            }
        });
    }
    
    console.log(`Добавлено облачко ${bubbleId} для панели ${panelId}`);
}

// Удаление конкретного облачка
function removeBubble(panelId, bubbleId) {
    const container = document.getElementById(`bubbles-container-${panelId}`);
    const bubble = document.getElementById(bubbleId);
    
    if (bubble && container) {
        container.removeChild(bubble);
        removeTextInput(panelId, bubbleId);
        console.log(`Удалено облачко ${bubbleId} для панели ${panelId}`);
    }
}

// Добавление кнопки "+" в конец секции ввода
function addAddButton(panelId) {
    const inputsContainer = document.getElementById(`text-inputs-${panelId}`);
    
    // Удаляем старую кнопку "+" если есть
    const oldButton = inputsContainer.querySelector('.add-bubble-btn');
    if (oldButton) {
        oldButton.remove();
    }
    
    // Добавляем новую кнопку "+"
    const addButton = document.createElement('div');
    addButton.className = 'add-bubble-btn';
    addButton.innerHTML = `
        <button class="bubble-btn add-bubble" onclick="addBubble(${panelId})" title="Добавить облачко">ДОБАВИТЬ ОБЛАЧКО</button>
    `;
    
    inputsContainer.appendChild(addButton);
}

// Создание элемента облачка
function createBubbleElement(bubbleId, panelId) {
    const bubble = document.createElement('div');
    bubble.className = 'speech-bubble draggable-bubble';
    bubble.id = bubbleId;
    bubble.setAttribute('data-bubble', bubbleId);
    
    bubble.innerHTML = `
        <div class="bubble-content">
            <span class="bubble-text" id="text-${bubbleId}">Введите текст здесь</span>
            <div class="bubble-controls">
                <label class="follow-character-label">
                    <input type="checkbox" class="follow-character-checkbox" data-bubble="${bubbleId}">
                    Следовать за персонажем
                </label>
            </div>
        </div>
        <div class="bubble-tail tail-left">
            <div class="tail-circle circle-1"></div>
            <div class="tail-circle circle-2"></div>
            <div class="tail-circle circle-3"></div>
        </div>
        <div class="resize-handles">
            <div class="resize-handle nw"></div>
            <div class="resize-handle ne"></div>
            <div class="resize-handle sw"></div>
            <div class="resize-handle se"></div>
            <div class="resize-handle n"></div>
            <div class="resize-handle s"></div>
            <div class="resize-handle w"></div>
            <div class="resize-handle e"></div>
        </div>
    `;
    
    return bubble;
}

// Добавление поля ввода для облачка
function addTextInput(panelId, bubbleId, bubbleNumber) {
    const inputsContainer = document.getElementById(`text-inputs-${panelId}`);
    
    const inputGroup = document.createElement('div');
    inputGroup.className = 'input-group';
    inputGroup.innerHTML = `
        <label for="input-${bubbleId}">Текст для облачка ${bubbleNumber}:</label>
        <div class="input-container">
            <input type="text" id="input-${bubbleId}" placeholder="Введите ваш текст...">
            <button class="apply-btn" onclick="applyText('${bubbleId}')">✓</button>
            <button class="remove-btn" onclick="removeBubble('${panelId}', '${bubbleId}')" title="Удалить это облачко">-</button>
        </div>
    `;
    
    inputsContainer.appendChild(inputGroup);
    
    // Добавляем кнопку "+" в конец секции ввода
    addAddButton(panelId);
    
    // Добавляем обработчики для нового поля
    const input = inputGroup.querySelector('input');
    input.addEventListener('input', function() {
        clearTimeout(input.saveTimeout);
        input.saveTimeout = setTimeout(saveProgress, 2000);
    });
    
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyText(bubbleId);
        }
    });
}

// Удаление поля ввода
function removeTextInput(panelId, bubbleId) {
    const input = document.getElementById(`input-${bubbleId}`);
    if (input) {
        const inputGroup = input.closest('.input-group');
        if (inputGroup) {
            inputGroup.remove();
        }
    }
}

// Позиционирование нового облачка
function positionNewBubble(bubble, panelId) {
    const container = bubble.parentElement;
    const containerRect = container.getBoundingClientRect();
    
    // Случайная позиция в пределах контейнера
    const maxX = containerRect.width - 100;
    const maxY = containerRect.height - 60;
    
    const x = Math.random() * maxX;
    const y = Math.random() * maxY;
    
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
}

// Инициализация интерактивности для облачка
function initBubbleInteractivity(bubble) {
    // Перетаскивание (мышь)
    bubble.addEventListener('mousedown', startDrag);
    
    // Улучшенное сенсорное управление
    bubble.addEventListener('touchstart', handleTouchStart, { passive: false });
    bubble.addEventListener('touchmove', handleTouchMove, { passive: false });
    bubble.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    // Поддержка пинч-жестов для изменения размера
    bubble.addEventListener('touchstart', handleTouchStartMultiple, { passive: false });
    bubble.addEventListener('touchmove', handleTouchMoveMultiple, { passive: false });
    
    // Изменение размера через handles
    const resizeHandles = bubble.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', startResize);
        handle.addEventListener('touchstart', handleTouchResize, { passive: false });
        
        // Улучшенная визуальная обратная связь для handle
        handle.addEventListener('mouseenter', function() {
            if (!isResizing) {
                this.style.transform = 'scale(1.2)';
                this.style.background = '#2980b9';
            }
        });
        
        handle.addEventListener('mouseleave', function() {
            if (!isResizing) {
                this.style.transform = '';
                this.style.background = '';
            }
        });
    });
    
    // Двойной клик/тап для смены направления хвостика
    bubble.addEventListener('dblclick', toggleTailDirection);
    bubble.addEventListener('touchend', handleDoubleTap, { passive: false });
    
    // Улучшенная обратная связь при наведении (только для десктопа)
    if (!('ontouchstart' in window)) {
        bubble.addEventListener('mouseenter', function() {
            if (!isDragging && !isResizing) {
                this.style.transform = 'scale(1.02)';
                this.style.transition = 'transform 0.2s ease';
            }
        });
        
        bubble.addEventListener('mouseleave', function() {
            if (!isDragging && !isResizing) {
                this.style.transform = '';
                this.style.transition = '';
            }
        });
    }
}

// Принудительное отображение хвостиков
function forceShowTails() {
    const tails = document.querySelectorAll('.bubble-tail');
    tails.forEach(tail => {
        tail.style.display = 'flex';
        tail.style.visibility = 'visible';
        tail.style.opacity = '1';
    });
}

// Простейший показ модального окна (для отладки)
function simpleShowModal() {
    console.log('🚀 ПРОСТОЙ ПОКАЗ МОДАЛЬНОГО ОКНА');
    const modal = document.getElementById('welcome-modal');
    if (modal) {
        // Убираем все классы
        modal.className = 'welcome-modal';
        
        // Добавляем базовые стили принудительно
        modal.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            background: rgba(44, 62, 80, 0.95) !important;
            z-index: 999999 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            opacity: 1 !important;
            visibility: visible !important;
        `;
        
        const content = modal.querySelector('.welcome-modal-content');
        if (content) {
            content.style.cssText = `
                background: white !important;
                padding: 20px !important;
                border-radius: 15px !important;
                max-width: 90vw !important;
                max-height: 80vh !important;
                overflow: auto !important;
                text-align: center !important;
            `;
        }
        
        document.body.style.overflow = 'hidden';
        console.log('✅ Модальное окно принудительно показано');
    } else {
        console.error('❌ Элемент welcome-modal не найден');
    }
}

// Глобальные функции для отладки (доступны в консоли)
window.debugWelcomeModal = debugWelcomeModal;
window.resetWelcomeModal = resetWelcomeModal;
window.forceShowWelcomeModal = forceShowWelcomeModal;
window.hideWelcomeModal = hideWelcomeModal;
window.simpleShowModal = simpleShowModal;

// Автоматическое сохранение при изменении полей
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM загружен, инициализируем приложение...');
    
    // Показываем приветственное модальное окно
    showWelcomeModal();
    
    // Инициализируем мобильное меню
    initMobileMenu();
    
    // Детектируем Telegram WebView
    detectTelegramWebView();
    
    // Инициализируем интерактивные облачки
    initInteractiveBubbles();
    
    // Принудительно показываем хвостики
    forceShowTails();
    
    // Инициализируем все панели
    for (let i = 1; i <= 18; i++) {
        // Добавляем кнопку "+" для каждой панели
        addAddButton(i);
        
        // Инициализируем первое облачко для первой панели
        if (i === 1) {
            const firstBubble = document.getElementById('bubble-1-1');
            if (firstBubble) {
                initBubbleInteractivity(firstBubble);
                positionNewBubble(firstBubble, 1);
            }
        }
    }
    
    // Добавляем CSS для принудительного сохранения цветов
    const style = document.createElement('style');
    style.textContent = `
        @media print {
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
            img {
                -webkit-filter: none !important;
                filter: none !important;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Загружаем сохраненные позиции облачков
    const bubbles = document.querySelectorAll('.draggable-bubble');
    bubbles.forEach(bubble => {
        loadBubblePosition(bubble);
    });
    
    // Загружаем сохраненный прогресс при загрузке страницы
    loadProgress();
    
    // Принудительно показываем хвостики при изменении размера окна
    window.addEventListener('resize', () => {
        setTimeout(() => {
            forceShowTails();
        }, 50);
    });
    
    // Дополнительный вызов принудительного отображения хвостиков каждые 2 секунды
    setInterval(() => {
        forceShowTails();
    }, 2000);
    
    // Добавляем обработчики для автоматического сохранения
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            // Автосохранение каждые 2 секунды
            clearTimeout(input.saveTimeout);
            input.saveTimeout = setTimeout(saveProgress, 2000);
        });
    });
    
    // Добавляем обработчики клавиш для быстрого применения
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const bubbleId = input.id.replace('input-', '');
                applyText(bubbleId);
            }
        });
    });
});

// Дополнительные утилиты
function exportAsImage() {
    // Функция для экспорта как изображение (если понадобится)
    alert('Функция экспорта в изображение будет добавлена позже');
}

// Обработка ошибок
window.addEventListener('error', function(e) {
    console.error('Ошибка JavaScript:', e.error);
});

// Предотвращение случайного закрытия при наличии несохраненных изменений

// ==================== ФУНКЦИИ ДЛЯ СОЗДАНИЯ ВИДЕО ====================

// Полифилл для roundRect (для старых браузеров)
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        this.beginPath();
        this.moveTo(x + radius, y);
        this.lineTo(x + width - radius, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.lineTo(x + width, y + height - radius);
        this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.lineTo(x + radius, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.lineTo(x, y + radius);
        this.quadraticCurveTo(x, y, x + radius, y);
        this.closePath();
    };
}

// ==================== СЛАЙДШОУ ВИДЕО ====================
// Больше не используем видео файлы - теперь создаем слайдшоу из статических изображений с облачками пользователя

// Генерация видео-слайдшоу из комикса
async function generateVideo() {
    console.log('🎬 Начинаем создание видео-слайдшоу...');
    
    // Проверяем поддержку MediaRecorder
    if (!window.MediaRecorder) {
        alert('Ваш браузер не поддерживает создание видео. Попробуйте использовать Chrome, Firefox или Safari.');
        return;
    }
    
    // Показываем индикатор загрузки
    const loadingDiv = document.createElement('div');
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.9);
        color: white;
        padding: 30px;
        border-radius: 15px;
        z-index: 10000;
        font-size: 18px;
        text-align: center;
        min-width: 300px;
    `;
    loadingDiv.innerHTML = `
        <div>🎬 СОЗДАЕМ MP4 СЛАЙДШОУ...</div>
        <div style="margin-top: 10px; font-size: 14px;">Каждая сцена - 5 секунд в HD качестве</div>
        <div style="margin-top: 15px;">
            <div style="width: 200px; height: 4px; background: #333; border-radius: 2px; overflow: hidden;">
                <div id="video-progress" style="width: 0%; height: 100%; background: #9b59b6; transition: width 0.3s ease;"></div>
            </div>
        </div>
    `;
    document.body.appendChild(loadingDiv);
    
    try {
        // Получаем все панели с облачками
        const panels = document.querySelectorAll('.comic-panel');
        const slideshowData = [];
        
        // Обновляем прогресс
        const updateProgress = (percent) => {
            const progressBar = document.getElementById('video-progress');
            if (progressBar) {
                progressBar.style.width = percent + '%';
            }
        };
        
        updateProgress(10);
        
        // Собираем данные для каждой панели (слайда)
        for (let i = 0; i < panels.length; i++) {
            const panel = panels[i];
            const imageContainer = panel.querySelector('.comic-image-container');
            const bubbles = panel.querySelectorAll('.speech-bubble');
            
            if (!imageContainer) continue;
            
            // Получаем изображение
            const img = imageContainer.querySelector('.comic-image');
            if (!img) continue;
            
            // Собираем данные облачков с текстом
            const bubbleData = [];
            bubbles.forEach(bubble => {
                const textElement = bubble.querySelector('.bubble-text');
                if (textElement && textElement.textContent.trim() !== 'Введите текст здесь') {
                    const rect = bubble.getBoundingClientRect();
                    const containerRect = imageContainer.getBoundingClientRect();
                    
                    bubbleData.push({
                        text: textElement.textContent,
                        x: rect.left - containerRect.left,
                        y: rect.top - containerRect.top,
                        width: rect.width,
                        height: rect.height,
                        tailDirection: bubble.querySelector('.bubble-tail').classList.contains('tail-left') ? 'left' : 'right'
                    });
                }
            });
            
            // Добавляем слайд в данные (только если есть изображение)
            slideshowData.push({
                type: 'slide',
                imageSrc: img.src,
                bubbles: bubbleData,
                containerWidth: img.offsetWidth,
                containerHeight: img.offsetHeight,
                duration: 5, // 5 секунд на каждый слайд
                sceneNumber: i + 1
            });
            
            console.log(`✅ Слайд ${i + 1}: изображение + ${bubbleData.length} облачков`);
            updateProgress(10 + (i / panels.length) * 30);
        }
        
        updateProgress(40);
        
        console.log(`🎬 Создаем MP4 слайдшоу из ${slideshowData.length} слайдов (${slideshowData.length * 5} секунд)`);
        
        // Создаем видео-слайдшоу в формате MP4
        const videoBlob = await createSlideshowVideo(slideshowData, updateProgress);
        
        updateProgress(100);
        
        // Скачиваем видео
        downloadVideo(videoBlob);
        
        // Показываем уведомление о скачивании
        setTimeout(() => {
            alert('🎉 MP4 видео-слайдшоу создано! Каждая сцена показывается 5 секунд с вашими облачками.');
        }, 1000);
        
        // Удаляем индикатор загрузки
        setTimeout(() => {
            if (document.body.contains(loadingDiv)) {
                document.body.removeChild(loadingDiv);
            }
        }, 3000);
        
    } catch (error) {
        console.error('Ошибка создания слайдшоу:', error);
        alert('Ошибка при создании видео: ' + error.message);
        if (document.body.contains(loadingDiv)) {
            document.body.removeChild(loadingDiv);
        }
    }
}
// Создание видео-слайдшоу из слайдов
async function createSlideshowVideo(slideshowData, updateProgress) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Настройки видео
    const videoWidth = 1280;
    const videoHeight = 720;
    const fps = 30; // Стабильные 30 FPS для плавности
    
    canvas.width = videoWidth;
    canvas.height = videoHeight;
    
    // Создаем MediaRecorder
    const stream = canvas.captureStream(fps);
    
    // Приоритет MP4 формату
    let mimeType = 'video/mp4';
    let outputType = 'video/mp4';
    
    // Проверяем поддержку MP4 форматов
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')) {
        mimeType = 'video/mp4;codecs=avc1';
        outputType = 'video/mp4';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        mimeType = 'video/mp4';
        outputType = 'video/mp4';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=h264')) {
        // Fallback к WebM с H264 (который можно конвертировать в MP4)
        mimeType = 'video/webm;codecs=h264';
        outputType = 'video/mp4';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
        mimeType = 'video/webm;codecs=vp9';
        outputType = 'video/webm';
    } else {
        mimeType = 'video/webm';
        outputType = 'video/webm';
    }
    
    console.log(`📹 Используем формат: ${mimeType}, выход: ${outputType}`);
    
    const mediaRecorder = new MediaRecorder(stream, {
        mimeType: mimeType,
        videoBitsPerSecond: 4000000 // 4 Mbps для высокого качества MP4
    });
    
    const chunks = [];
    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            chunks.push(event.data);
        }
    };
    
    return new Promise((resolve, reject) => {
        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: outputType });
            resolve(blob);
        };
        
        mediaRecorder.start();
        
        // Анимация слайдшоу
        animateSlideshow(ctx, slideshowData, videoWidth, videoHeight, fps, updateProgress)
            .then(() => {
                setTimeout(() => {
                    mediaRecorder.stop();
                }, 500);
            })
            .catch(reject);
    });
}

// Анимация слайдшоу
async function animateSlideshow(ctx, slideshowData, videoWidth, videoHeight, fps, updateProgress) {
    console.log(`🎬 Начинаем анимацию слайдшоу из ${slideshowData.length} слайдов`);
    
    const totalFrames = slideshowData.length * (5 * fps); // 5 секунд на слайд * FPS
    let currentFrame = 0;
    
    for (let slideIndex = 0; slideIndex < slideshowData.length; slideIndex++) {
        const slide = slideshowData[slideIndex];
        
        console.log(`🖼️ Обрабатываем слайд ${slideIndex + 1}/${slideshowData.length}: ${slide.bubbles.length} облачков`);
        
        // Загружаем изображение для слайда
        const img = await loadImage(slide.imageSrc);
        
        // Количество кадров для этого слайда (5 секунд)
        const framesForSlide = 5 * fps;
        
        // Анимируем каждый кадр этого слайда
        for (let frame = 0; frame < framesForSlide; frame++) {
            // Очищаем canvas
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, videoWidth, videoHeight);
            
            // Рисуем изображение (масштабируем под размер видео)
            const scale = Math.min(videoWidth / slide.containerWidth, videoHeight / slide.containerHeight);
            const scaledWidth = slide.containerWidth * scale;
            const scaledHeight = slide.containerHeight * scale;
            const x = (videoWidth - scaledWidth) / 2;
            const y = (videoHeight - scaledHeight) / 2;
            
            // Плавное появление слайда в первых кадрах
            if (frame < fps * 0.5) { // Первые 0.5 секунды
                const fadeIn = frame / (fps * 0.5);
                ctx.globalAlpha = fadeIn;
            } else if (frame > framesForSlide - fps * 0.5) { // Последние 0.5 секунды
                const fadeOut = (framesForSlide - frame) / (fps * 0.5);
                ctx.globalAlpha = fadeOut;
            } else {
                ctx.globalAlpha = 1;
            }
            
            ctx.drawImage(img, x, y, scaledWidth, scaledHeight);
            
            // Восстанавливаем прозрачность для облачков
            ctx.globalAlpha = 1;
            
            // Анимируем облачки для этого слайда
            animateSlideBubbles(ctx, slide.bubbles, frame, framesForSlide, x, y, scale, slideIndex + 1);
            
            currentFrame++;
            const progress = 40 + (currentFrame / totalFrames) * 50;
            updateProgress(progress);
            
            // Небольшая задержка для правильного FPS
            await new Promise(resolve => setTimeout(resolve, 1000 / fps));
        }
    }
}

// Анимация облачков для слайда
function animateSlideBubbles(ctx, bubbles, frame, totalFrames, offsetX, offsetY, scale, slideNumber) {
    bubbles.forEach((bubble, index) => {
        // Облачки появляются в начале слайда и остаются до конца
        const startFrame = Math.floor(totalFrames * 0.1); // Появляются через 0.5 секунды
        const endFrame = Math.floor(totalFrames * 0.9); // Исчезают за 0.5 секунды до конца
        
        // Показываем облачки только в нужном диапазоне кадров
        if (frame >= startFrame && frame <= endFrame) {
            // Плавное появление и исчезновение
            let alpha = 1;
            
            if (frame < startFrame + 15) { // Первые 15 кадров - появление
                alpha = (frame - startFrame) / 15;
            } else if (frame > endFrame - 15) { // Последние 15 кадров - исчезновение
                alpha = (endFrame - frame) / 15;
            }
            
            // Позиция с учетом масштаба и смещения
            const x = offsetX + bubble.x * scale;
            const y = offsetY + bubble.y * scale;
            const width = bubble.width * scale;
            const height = bubble.height * scale;
            
            // Рисуем облачко
            drawSpeechBubble(ctx, x, y, width, height, bubble.text, alpha, bubble.tailDirection);
        }
    });
}


// Рисование облачка речи
function drawSpeechBubble(ctx, x, y, width, height, text, alpha, tailDirection) {
    ctx.save();
    ctx.globalAlpha = alpha;
    
    // Сначала рассчитываем размер текста
    ctx.font = `${Math.max(12, height * 0.3)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Разбиваем текст на строки и рассчитываем нужную высоту
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    const maxWidth = width - 20; // Отступы от краев
    const lineHeight = Math.max(12, height * 0.3) * 1.2;
    
    for (const word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word;
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth) {
            if (currentLine) {
                lines.push(currentLine);
                currentLine = word;
            } else {
                // Если одно слово не помещается, обрезаем его
                let truncatedWord = word;
                while (ctx.measureText(truncatedWord + '...').width > maxWidth && truncatedWord.length > 0) {
                    truncatedWord = truncatedWord.slice(0, -1);
                }
                lines.push(truncatedWord + '...');
            }
        } else {
            currentLine = testLine;
        }
    }
    
    if (currentLine) {
        lines.push(currentLine);
    }
    
    // Рассчитываем новую высоту облачка на основе количества строк
    const textHeight = lines.length * lineHeight;
    const newHeight = Math.max(height, textHeight + 20); // Минимум исходная высота, плюс отступы
    
    // Основное облачко с новой высотой
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    
    // Скругленный прямоугольник
    const radius = 15;
    ctx.beginPath();
    ctx.roundRect(x, y, width, newHeight, radius);
    ctx.fill();
    ctx.stroke();
    
    // Хвостик
    const tailSize = 20;
    ctx.beginPath();
    
    if (tailDirection === 'left') {
        // Хвостик слева
        ctx.moveTo(x, y + newHeight - tailSize);
        ctx.lineTo(x - tailSize, y + newHeight);
        ctx.lineTo(x, y + newHeight - tailSize/2);
    } else {
        // Хвостик справа
        ctx.moveTo(x + width, y + newHeight - tailSize);
        ctx.lineTo(x + width + tailSize, y + newHeight);
        ctx.lineTo(x + width, y + newHeight - tailSize/2);
    }
    
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Текст
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Рисуем текст по центру облачка
    const textY = y + newHeight / 2;
    lines.forEach((line, index) => {
        const lineY = textY + (index - (lines.length - 1) / 2) * lineHeight;
        ctx.fillText(line, x + width / 2, lineY);
    });
    
    ctx.restore();
}

// Загрузка изображения
function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

// Загрузка видео больше не нужна - используем только статические изображения

// Скачивание видео (теперь использует оптимизированную функцию)
function downloadVideo(videoBlob) {
    // Используем новую оптимизированную функцию для мобильных устройств
    downloadVideoMobileOptimized(videoBlob);
}

// Функция печати комикса
function printComic() {
    // Скрываем элементы управления и интерфейс
    const elementsToHide = document.querySelectorAll('.text-input-section, .controls, .header, .footer, .instructions');
    elementsToHide.forEach(el => {
        el.style.display = 'none';
    });
    
    // Настраиваем стили для печати
    document.body.style.background = 'white';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    
    // Принудительно показываем хвостики для печати
    forceShowTails();
    
    // Небольшая задержка для применения стилей
    setTimeout(() => {
        // Открываем диалог печати
        window.print();
        
        // Восстанавливаем элементы после печати
        elementsToHide.forEach(el => {
            el.style.display = '';
        });
        
        // Восстанавливаем стили
        document.body.style.background = '';
        document.body.style.margin = '';
        document.body.style.padding = '';
    }, 100);
}

// ==================== МОДАЛЬНОЕ ПРИВЕТСТВЕННОЕ ОКНО ====================

// Показ приветственного модального окна
function showWelcomeModal() {
    console.log('🔍 Проверяем модальное окно...');
    
    const modal = document.getElementById('welcome-modal');
    if (modal) {
        console.log('✅ Модальное окно найдено в DOM');
        
        // Детектируем Telegram WebView
        const isTelegram = window.Telegram && window.Telegram.WebApp;
        const isTelegramUA = /Telegram/i.test(navigator.userAgent);
        
        console.log(`📱 Telegram WebView: ${isTelegram || isTelegramUA}`);
        
        // Проверяем, показывали ли уже это окно пользователю
        const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
        console.log(`💾 Пользователь уже видел окно: ${hasSeenWelcome}`);
        
        // Временно всегда показываем окно для отладки
        if (true) { // !hasSeenWelcome || (isTelegram || isTelegramUA)
            console.log('🎭 Показываем приветственное окно...');
            
            // Принудительно убираем класс hidden если он есть
            modal.classList.remove('hidden');
            
            // Для Telegram WebView показываем сразу, без задержки
            const delay = (isTelegram || isTelegramUA) ? 100 : 500;
            
            setTimeout(() => {
                modal.classList.add('show');
                modal.style.display = 'flex'; // Принудительно показываем
                modal.style.visibility = 'visible'; // Принудительно делаем видимым
                modal.style.opacity = '1'; // Принудительно делаем непрозрачным
                document.body.style.overflow = 'hidden'; // Блокируем прокрутку фона
                
                console.log('🎉 Модальное окно должно быть видимо!');
                console.log(`📏 Размеры модального окна: ${modal.offsetWidth}x${modal.offsetHeight}`);
                console.log(`🎨 Computed styles:`, window.getComputedStyle(modal));
            }, delay);
        } else {
            console.log('⏭️ Пользователь уже видел окно, скрываем его');
            modal.classList.add('hidden');
        }
    } else {
        console.error('❌ Модальное окно welcome-modal не найдено в DOM');
        console.log('🔍 Проверяем все элементы с id...');
        const allIds = Array.from(document.querySelectorAll('[id]')).map(el => el.id);
        console.log('📋 Найденные ID:', allIds);
    }
}

// Скрытие приветственного модального окна
function hideWelcomeModal() {
    const modal = document.getElementById('welcome-modal');
    if (modal) {
        modal.classList.remove('show');
        modal.classList.add('hidden');
        document.body.style.overflow = ''; // Восстанавливаем прокрутку
        
        // Запоминаем, что пользователь видел приветственное окно
        localStorage.setItem('hasSeenWelcome', 'true');
        
        console.log('🎉 Приветственное окно скрыто, доступ к конструктору комиксов открыт!');
    }
}

// Открытие канала и закрытие модального окна
function openChannelAndClose(url) {
    console.log(`🔗 Открываем канал: ${url}`);
    
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // Сначала закрываем модальное окно немедленно
    hideWelcomeModal();
    
    // Создаем временную ссылку для принудительного открытия в новом окне
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    
    // Добавляем ссылку в DOM
    document.body.appendChild(link);
    
    if (isMobile) {
        console.log('📱 Мобильное устройство - используем специальный метод открытия');
        
        // Для мобильных устройств используем несколько методов
        try {
            // Метод 1: Принудительный клик по ссылке
            link.click();
            console.log('✅ Ссылка открыта через click()');
            
            // Метод 2: Дополнительная попытка через window.open с задержкой
            setTimeout(() => {
                try {
                    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
                    if (newWindow) {
                        console.log('✅ Дополнительное окно открыто через window.open');
                    }
                } catch (e) {
                    console.log('⚠️ window.open заблокирован');
                }
            }, 100);
            
            // Метод 3: Показываем ненавязчивое уведомление
            setTimeout(() => {
                console.log('📋 Если новая вкладка не открылась, пользователь может вернуться к каналу позже');
            }, 2000);
            
        } catch (error) {
            console.error('❌ Ошибка открытия ссылки:', error);
            // Fallback - прямой переход
            window.location.href = url;
        }
        
    } else {
        console.log('💻 Десктопное устройство - стандартный метод');
        
        // Для десктопа используем стандартные методы
        try {
            // Метод 1: Клик по ссылке
            link.click();
            console.log('✅ Ссылка открыта через click()');
            
            // Метод 2: Дополнительный window.open как запасной вариант
            setTimeout(() => {
                const newWindow = window.open(url, '_blank', 'noopener,noreferrer,width=800,height=600');
                if (newWindow) {
                    console.log('✅ Дополнительное окно открыто');
                    // Фокусируемся на новом окне
                    newWindow.focus();
                }
            }, 50);
            
        } catch (error) {
            console.error('❌ Ошибка открытия ссылки:', error);
            // Fallback для десктопа тоже direct navigation
            window.location.href = url;
        }
    }
    
    // Очищаем временную ссылку
    setTimeout(() => {
        if (document.body.contains(link)) {
            document.body.removeChild(link);
        }
    }, 1000);
    
    console.log('🎉 Модальное окно закрыто, ссылка должна открыться в новом окне');
    
    // Показываем ненавязчивое уведомление пользователю
    showLinkNotification();
}

// Показ уведомления о переходе по ссылке
function showLinkNotification() {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        z-index: 10001;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        font-size: 14px;
        font-weight: 500;
        max-width: 280px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        pointer-events: none;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 18px;">🔗</span>
            <span>Канал открывается в новой вкладке</span>
        </div>
    `;
    
    // Добавляем в DOM
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Автоматическое скрытие
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        
        // Удаляем из DOM
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
    
    console.log('💬 Показано уведомление о переходе по ссылке');
}

// Сброс состояния приветственного окна (для тестирования)
function resetWelcomeModal() {
    localStorage.removeItem('hasSeenWelcome');
    console.log('🔄 Сброшено состояние приветственного окна');
    location.reload();
}

// Принудительный сброс и показ модального окна (для отладки в Telegram)
function debugWelcomeModal() {
    console.log('🐛 ОТЛАДКА: Принудительный показ модального окна');
    localStorage.removeItem('hasSeenWelcome');
    
    const modal = document.getElementById('welcome-modal');
    if (modal) {
        // Принудительно показываем модальное окно
        modal.classList.remove('hidden');
        modal.classList.add('show');
        modal.style.display = 'flex';
        modal.style.visibility = 'visible';
        modal.style.opacity = '1';
        modal.style.zIndex = '999999';
        document.body.style.overflow = 'hidden';
        
        console.log('🎭 Модальное окно принудительно показано');
        console.log('📏 Размеры:', modal.offsetWidth, 'x', modal.offsetHeight);
        console.log('🎨 Display:', window.getComputedStyle(modal).display);
        console.log('👁️ Visibility:', window.getComputedStyle(modal).visibility);
        console.log('⚡ Opacity:', window.getComputedStyle(modal).opacity);
    } else {
        console.error('❌ Модальное окно не найдено!');
    }
}

// Принудительный показ модального окна (для тестирования)
function forceShowWelcomeModal() {
    const modal = document.getElementById('welcome-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        console.log('🎭 Модальное окно принудительно показано для тестирования');
    }
}

// ==================== МОБИЛЬНАЯ НАВИГАЦИЯ ====================

// Управление мобильным меню
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleMobileMenu();
        });
        
        // Закрытие меню при клике вне его
        document.addEventListener('click', function(e) {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                closeMobileMenu();
            }
        });
        
        // Закрытие меню при изменении размера экрана
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                closeMobileMenu();
            }
        });
    }
}

function toggleMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenu && mobileMenuBtn) {
        const isOpen = mobileMenu.classList.contains('active');
        
        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    }
}

function openMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenu && mobileMenuBtn) {
        mobileMenu.classList.add('active');
        mobileMenuBtn.classList.add('active');
        document.body.style.overflow = 'hidden'; // Предотвращаем прокрутку фона
    }
}

function closeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenu && mobileMenuBtn) {
        mobileMenu.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
        document.body.style.overflow = ''; // Восстанавливаем прокрутку
    }
}

// Функции навигации
function scrollToInstructions() {
    const instructions = document.getElementById('instructions');
    if (instructions) {
        instructions.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
    closeMobileMenu();
}

function scrollToConstructor() {
    const constructor = document.getElementById('comic-constructor');
    if (constructor) {
        constructor.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
    closeMobileMenu();
}

// Детекция Telegram WebView
function detectTelegramWebView() {
    const isTelegram = window.Telegram && window.Telegram.WebApp;
    const userAgent = navigator.userAgent;
    
    if (isTelegram || userAgent.includes('TelegramBot')) {
        document.body.classList.add('telegram-webview');
        
        // Настройки для Telegram WebApp
        if (window.Telegram && window.Telegram.WebApp) {
            const tg = window.Telegram.WebApp;
            tg.ready();
            tg.expand();
            
            // Настройка темы
            if (tg.colorScheme === 'dark') {
                document.body.classList.add('telegram-dark');
            }
            
            // Обработчик смены темы
            tg.onEvent('themeChanged', function() {
                if (tg.colorScheme === 'dark') {
                    document.body.classList.add('telegram-dark');
                } else {
                    document.body.classList.remove('telegram-dark');
                }
            });
        }
    }
}

// ==================== УЛУЧШЕННОЕ СКАЧИВАНИЕ ФАЙЛОВ ДЛЯ МОБИЛЬНЫХ ====================

// Улучшенная функция скачивания PDF для мобильных устройств
function downloadPDFMobileOptimized(pdfBlob) {
    console.log(`📥 Начинаем скачивание PDF для мобильного устройства...`);
    console.log(`📊 Размер файла: ${(pdfBlob.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`📋 Тип файла: ${pdfBlob.type}`);
    
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    const isTelegram = window.Telegram && window.Telegram.WebApp;
    
    const fileName = 'комикс.pdf';
    
    if (isMobile) {
        console.log(`📱 Мобильное устройство обнаружено: iOS=${isIOS}, Android=${isAndroid}, Telegram=${isTelegram}`);
        
        try {
            // Метод 1: Современный File System Access API (поддерживается в новых браузерах)
            if ('showSaveFilePicker' in window) {
                console.log('🔧 Пробуем File System Access API...');
                
                window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [{
                        description: 'PDF файлы',
                        accept: {
                            'application/pdf': ['.pdf']
                        }
                    }]
                }).then(fileHandle => {
                    return fileHandle.createWritable();
                }).then(writable => {
                    writable.write(pdfBlob);
                    writable.close();
                    console.log('✅ PDF сохранен через File System Access API');
                }).catch(error => {
                    console.log('❌ File System Access API не сработал, пробуем другие методы...');
                    downloadPDFFallback(pdfBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
                });
                return;
            }
            
            // Если нет поддержки современного API, используем fallback
            downloadPDFFallback(pdfBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
            
        } catch (error) {
            console.error('❌ Ошибка при скачивании PDF:', error);
            downloadPDFFallback(pdfBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
        }
    } else {
        // Для десктопа используем стандартный способ
        console.log('💻 Десктопное устройство, используем стандартный метод');
        downloadPDFStandard(pdfBlob, fileName);
    }
}

// Fallback методы для мобильных устройств (PDF)
function downloadPDFFallback(pdfBlob, fileName, isMobile, isIOS, isAndroid, isTelegram) {
    const url = URL.createObjectURL(pdfBlob);
    
    // Метод 2: Принудительное скачивание через data URL
    console.log('🔧 Пробуем data URL метод для PDF...');
    
    const reader = new FileReader();
    reader.onload = function() {
        const dataUrl = reader.result;
        
        // Создаем специальную ссылку для принудительного скачивания
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = fileName;
        link.style.display = 'none';
        
        // Добавляем атрибуты для принудительного скачивания
        link.setAttribute('type', 'application/pdf');
        link.setAttribute('data-downloadurl', `application/pdf:${fileName}:${dataUrl}`);
        
        document.body.appendChild(link);
        
        // Для iOS используем специальный подход
        if (isIOS) {
            console.log('🍎 iOS обнаружен, используем специальный метод для PDF...');
            
            // Создаем событие для принудительного скачивания
            const event = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: true
            });
            
            link.dispatchEvent(event);
            
            // Дополнительно пробуем через window.open с инструкциями
            setTimeout(() => {
                try {
                    const newWindow = window.open('', '_blank');
                    if (newWindow) {
                        newWindow.document.title = fileName;
                        // Добавляем инструкции для пользователя iOS
                        newWindow.document.write(`
                            <!DOCTYPE html>
                            <html>
                            <head>
                                <meta charset="UTF-8">
                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                <title>Скачать комикс</title>
                                <style>
                                    body { 
                                        font-family: Arial, sans-serif; 
                                        padding: 20px; 
                                        text-align: center; 
                                        background: #f5f5f5;
                                    }
                                    .container {
                                        max-width: 400px;
                                        margin: 0 auto;
                                        background: white;
                                        padding: 30px;
                                        border-radius: 15px;
                                        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                                    }
                                    .download-btn {
                                        display: inline-block;
                                        background: #007AFF;
                                        color: white;
                                        padding: 15px 30px;
                                        border-radius: 25px;
                                        text-decoration: none;
                                        margin: 20px 0;
                                        font-size: 18px;
                                        font-weight: bold;
                                    }
                                    .instructions {
                                        font-size: 14px;
                                        color: #666;
                                        margin-top: 20px;
                                        line-height: 1.5;
                                    }
                                </style>
                            </head>
                            <body>
                                <div class="container">
                                    <h2>📄 Ваш комикс готов!</h2>
                                    <p>Нажмите на кнопку ниже, чтобы скачать PDF:</p>
                                    <a href="${dataUrl}" download="${fileName}" class="download-btn">
                                        📥 Скачать комикс.pdf
                                    </a>
                                    <div class="instructions">
                                        <strong>Для iOS:</strong><br>
                                        После нажатия на кнопку выберите<br>
                                        "Сохранить в Файлы" или "Поделиться"
                                    </div>
                                </div>
                            </body>
                            </html>
                        `);
                    }
                } catch (e) {
                    console.log('❌ window.open заблокирован для PDF');
                }
            }, 500);
            
        } else if (isAndroid) {
            console.log('🤖 Android обнаружен, используем специальный метод для PDF...');
            
            // Для Android пробуем несколько методов
            link.click();
            
            // Альтернативный метод через Intent для Android
            setTimeout(() => {
                try {
                    const intentUrl = `intent:${dataUrl}#Intent;action=android.intent.action.VIEW;type=application/pdf;S.title=${fileName};end`;
                    window.location.href = intentUrl;
                } catch (e) {
                    console.log('❌ Intent не поддерживается для PDF');
                }
            }, 1000);
            
        } else {
            // Для других мобильных устройств
            console.log('📱 Общий мобильный метод для PDF...');
            link.click();
        }
        
        // Метод 3: Share API для мобильных устройств (PDF)
        if (navigator.share && isMobile) {
            console.log('🔧 Пробуем Share API для PDF...');
            
            setTimeout(() => {
                // Создаем File объект для Share API
                const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
                
                navigator.share({
                    title: 'Комикс PDF',
                    text: 'Мой созданный комикс в формате PDF',
                    files: [file]
                }).then(() => {
                    console.log('✅ PDF успешно расшарен через Share API');
                }).catch((error) => {
                    console.log('❌ Share API не сработал для PDF:', error);
                });
            }, 2000);
        }
        
        // Очистка
        setTimeout(() => {
            if (document.body.contains(link)) {
                document.body.removeChild(link);
            }
            URL.revokeObjectURL(url);
        }, 10000);
        
        console.log('🎉 Попытки скачивания PDF завершены!');
    };
    
    reader.onerror = function() {
        console.error('❌ Ошибка чтения PDF файла');
        // В крайнем случае используем стандартный метод
        downloadPDFStandard(pdfBlob, fileName);
    };
    
    reader.readAsDataURL(pdfBlob);
}

// Стандартный метод для десктопа (PDF)
function downloadPDFStandard(pdfBlob, fileName) {
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    
    setTimeout(() => {
        if (document.body.contains(link)) {
            document.body.removeChild(link);
        }
        URL.revokeObjectURL(url);
    }, 1000);
    
    console.log('✅ Стандартное скачивание PDF завершено');
}

// Улучшенная функция скачивания видео для мобильных устройств
function downloadVideoMobileOptimized(videoBlob) {
    console.log(`📥 Начинаем скачивание видео для мобильного устройства...`);
    console.log(`📊 Размер файла: ${(videoBlob.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`📋 Тип файла: ${videoBlob.type}`);
    
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    const isTelegram = window.Telegram && window.Telegram.WebApp;
    
    // Определяем расширение файла по типу
    let extension = 'mp4'; // По умолчанию MP4
    if (videoBlob.type.includes('mp4')) {
        extension = 'mp4';
    } else if (videoBlob.type.includes('webm')) {
        extension = 'webm';
    }
    
    const fileName = `комикс-видео.${extension}`;
    
    if (isMobile) {
        console.log(`📱 Мобильное устройство обнаружено: iOS=${isIOS}, Android=${isAndroid}, Telegram=${isTelegram}`);
        
        try {
            // Метод 1: Современный File System Access API (поддерживается в новых браузерах)
            if ('showSaveFilePicker' in window) {
                console.log('🔧 Пробуем File System Access API...');
                
                window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [{
                        description: 'Видео файлы',
                        accept: {
                            'video/mp4': ['.mp4'],
                            'video/webm': ['.webm']
                        }
                    }]
                }).then(fileHandle => {
                    return fileHandle.createWritable();
                }).then(writable => {
                    writable.write(videoBlob);
                    writable.close();
                    console.log('✅ Файл сохранен через File System Access API');
                }).catch(error => {
                    console.log('❌ File System Access API не сработал, пробуем другие методы...');
                    downloadVideoFallback(videoBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
                });
                return;
            }
            
            // Если нет поддержки современного API, используем fallback
            downloadVideoFallback(videoBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
            
        } catch (error) {
            console.error('❌ Ошибка при скачивании:', error);
            downloadVideoFallback(videoBlob, fileName, isMobile, isIOS, isAndroid, isTelegram);
        }
    } else {
        // Для десктопа используем стандартный способ
        console.log('💻 Десктопное устройство, используем стандартный метод');
        downloadVideoStandard(videoBlob, fileName);
    }
}

// Fallback методы для мобильных устройств
function downloadVideoFallback(videoBlob, fileName, isMobile, isIOS, isAndroid, isTelegram) {
    const url = URL.createObjectURL(videoBlob);
    
    // Метод 2: Принудительное скачивание через data URL
    console.log('🔧 Пробуем data URL метод...');
    
    const reader = new FileReader();
    reader.onload = function() {
        const dataUrl = reader.result;
        
        // Создаем специальную ссылку для принудительного скачивания
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = fileName;
        link.style.display = 'none';
        
        // Добавляем атрибуты для принудительного скачивания MP4
        const mimeType = videoBlob.type.includes('mp4') ? 'video/mp4' : videoBlob.type;
        link.setAttribute('type', mimeType);
        link.setAttribute('data-downloadurl', `${mimeType}:${fileName}:${dataUrl}`);
        
        document.body.appendChild(link);
        
        // Для iOS используем специальный подход
        if (isIOS) {
            console.log('🍎 iOS обнаружен, используем специальный метод...');
            
            // Создаем событие для принудительного скачивания
            const event = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: true
            });
            
            link.dispatchEvent(event);
            
            // Дополнительно пробуем через window.open
            setTimeout(() => {
                try {
                    const newWindow = window.open(dataUrl, '_blank');
                    if (newWindow) {
                        newWindow.document.title = fileName;
                        // Добавляем инструкции для пользователя
                        newWindow.document.body.innerHTML = `
                            <div style="text-align: center; padding: 20px; font-family: Arial;">
                                <h2>Видео готово к скачиванию!</h2>
                                <p>Нажмите и удерживайте видео, затем выберите "Сохранить в Файлы" или "Поделиться"</p>
                                <video controls autoplay style="max-width: 100%; margin-top: 20px;">
                                    <source src="${dataUrl}" type="${videoBlob.type}">
                                </video>
                            </div>
                        `;
                    }
                } catch (e) {
                    console.log('❌ window.open заблокирован');
                }
            }, 500);
            
        } else if (isAndroid) {
            console.log('🤖 Android обнаружен, используем специальный метод...');
            
            // Для Android пробуем несколько методов
            link.click();
            
            // Альтернативный метод через Intent
            setTimeout(() => {
                try {
                    const intentMimeType = videoBlob.type.includes('mp4') ? 'video/mp4' : videoBlob.type;
                    const intentUrl = `intent:${dataUrl}#Intent;action=android.intent.action.VIEW;type=${intentMimeType};S.title=${fileName};end`;
                    window.location.href = intentUrl;
                } catch (e) {
                    console.log('❌ Intent не поддерживается для видео');
                }
            }, 1000);
            
        } else {
            // Для других мобильных устройств
            console.log('📱 Общий мобильный метод...');
            link.click();
        }
        
        // Метод 3: Share API для мобильных устройств
        if (navigator.share && isMobile) {
            console.log('🔧 Пробуем Share API...');
            
            setTimeout(() => {
                // Создаем File объект для Share API с правильным MIME-типом
                const shareType = videoBlob.type.includes('mp4') ? 'video/mp4' : videoBlob.type;
                const file = new File([videoBlob], fileName, { type: shareType });
                
                navigator.share({
                    title: 'Комикс-видео',
                    text: 'Мой созданный комикс в формате видео',
                    files: [file]
                }).then(() => {
                    console.log('✅ Файл успешно расшарен через Share API');
                }).catch((error) => {
                    console.log('❌ Share API не сработал:', error);
                });
            }, 2000);
        }
        
        // Очистка
        setTimeout(() => {
            if (document.body.contains(link)) {
                document.body.removeChild(link);
            }
            URL.revokeObjectURL(url);
        }, 10000);
        
        console.log('🎉 Попытки скачивания завершены!');
    };
    
    reader.onerror = function() {
        console.error('❌ Ошибка чтения файла');
        // В крайнем случае используем стандартный метод
        downloadVideoStandard(videoBlob, fileName);
    };
    
    reader.readAsDataURL(videoBlob);
}

// Стандартный метод для десктопа
function downloadVideoStandard(videoBlob, fileName) {
    const url = URL.createObjectURL(videoBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    
    // Добавляем правильный MIME-тип для MP4
    link.setAttribute('type', videoBlob.type || 'video/mp4');
    
    document.body.appendChild(link);
    link.click();
    
    setTimeout(() => {
        if (document.body.contains(link)) {
            document.body.removeChild(link);
        }
        URL.revokeObjectURL(url);
    }, 1000);
    
    console.log(`✅ Стандартное скачивание MP4 завершено: ${fileName}`);
}

window.addEventListener('beforeunload', function(e) {
    const hasUnsavedChanges = document.querySelectorAll('input[type="text"]:not([value=""])').length > 0;
    if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
    }
});
