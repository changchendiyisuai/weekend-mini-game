// ==================== 游戏配置 ====================
const CONFIG = {
    playerSpeed: 5,           // 小新移动速度
    dogBaseSpeed: 2,          // 小白基础速度
    speedIncrease: 0.1,       // 每次抓到后速度增加10%
    gameTime: 60,             // 游戏时长（秒）
    catchDistance: 50,        // 判定追到的距离
};

// ==================== 游戏状态 ====================
let gameState = {
    isPlaying: false,         // 游戏是否进行中
    score: 0,                 // 得分
    timeLeft: CONFIG.gameTime,// 剩余时间
    dogSpeed: CONFIG.dogBaseSpeed, // 小白当前速度
    speedMultiplier: 1,       // 速度倍率
};

// ==================== DOM 元素 ====================
const elements = {
    player: document.getElementById('player'),
    dog: document.getElementById('dog'),
    gameArea: document.getElementById('gameArea'),
    overlay: document.getElementById('overlay'),
    startButton: document.getElementById('startButton'),
    scoreDisplay: document.getElementById('score'),
    timerDisplay: document.getElementById('timer'),
    speedDisplay: document.getElementById('speed'),
    modalTitle: document.getElementById('modalTitle'),
    modalText: document.getElementById('modalText'),
    finalScore: document.getElementById('finalScore'),
};

// ==================== 位置和方向 ====================
let playerPos = { x: 100, y: 100 };
let dogPos = { x: 400, y: 300 };
let dogDirection = { x: 1, y: 1 }; // 小白移动方向
let keys = {}; // 存储按键状态

// ==================== 初始化游戏 ====================
function initGame() {
    // 重置游戏状态
    gameState = {
        isPlaying: false,
        score: 0,
        timeLeft: CONFIG.gameTime,
        dogSpeed: CONFIG.dogBaseSpeed,
        speedMultiplier: 1,
    };

    // 重置位置
    playerPos = { x: 100, y: 100 };
    dogPos = { x: 400, y: 300 };
    dogDirection = { x: 1, y: 1 };

    // 更新显示
    updateDisplay();
    updatePositions();
}

// ==================== 开始游戏 ====================
function startGame() {
    initGame();
    gameState.isPlaying = true;
    elements.overlay.style.display = 'none';

    // 启动游戏循环
    requestAnimationFrame(gameLoop);

    // 启动计时器
    startTimer();
}

// ==================== 游戏主循环 ====================
function gameLoop() {
    if (!gameState.isPlaying) return;

    // 处理小新移动
    movePlayer();

    // 处理小白移动
    moveDog();

    // 检测碰撞
    checkCatch();

    // 更新位置显示
    updatePositions();

    // 继续循环
    requestAnimationFrame(gameLoop);
}

// ==================== 移动小新 ====================
function movePlayer() {
    const areaRect = elements.gameArea.getBoundingClientRect();
    const playerRect = elements.player.getBoundingClientRect();

    // 根据按键移动
    if (keys['ArrowUp']) playerPos.y -= CONFIG.playerSpeed;
    if (keys['ArrowDown']) playerPos.y += CONFIG.playerSpeed;
    if (keys['ArrowLeft']) playerPos.x -= CONFIG.playerSpeed;
    if (keys['ArrowRight']) playerPos.x += CONFIG.playerSpeed;

    // 边界检测
    playerPos.x = Math.max(0, Math.min(playerPos.x, areaRect.width - playerRect.width));
    playerPos.y = Math.max(0, Math.min(playerPos.y, areaRect.height - playerRect.height));
}

// ==================== 移动小白 ====================
function moveDog() {
    const areaRect = elements.gameArea.getBoundingClientRect();
    const dogRect = elements.dog.getBoundingClientRect();

    // 计算小白到小新的距离和方向
    const dx = playerPos.x - dogPos.x;
    const dy = playerPos.y - dogPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 如果小新靠得太近，小白逃跑
    if (distance < 150) {
        // 远离小新的方向
        dogDirection.x = -dx / distance;
        dogDirection.y = -dy / distance;
    } else {
        // 随机漫步
        if (Math.random() < 0.02) {
            dogDirection.x = (Math.random() - 0.5) * 2;
            dogDirection.y = (Math.random() - 0.5) * 2;
            // 归一化方向向量
            const length = Math.sqrt(dogDirection.x ** 2 + dogDirection.y ** 2);
            dogDirection.x /= length;
            dogDirection.y /= length;
        }
    }

    // 移动小白
    dogPos.x += dogDirection.x * gameState.dogSpeed * gameState.speedMultiplier;
    dogPos.y += dogDirection.y * gameState.dogSpeed * gameState.speedMultiplier;

    // 边界检测与反弹
    if (dogPos.x <= 0 || dogPos.x >= areaRect.width - dogRect.width) {
        dogDirection.x *= -1;
        dogPos.x = Math.max(0, Math.min(dogPos.x, areaRect.width - dogRect.width));
    }
    if (dogPos.y <= 0 || dogPos.y >= areaRect.height - dogRect.height) {
        dogDirection.y *= -1;
        dogPos.y = Math.max(0, Math.min(dogPos.y, areaRect.height - dogRect.height));
    }
}

// ==================== 检测是否追到 ====================
function checkCatch() {
    const dx = playerPos.x - dogPos.x;
    const dy = playerPos.y - dogPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 如果距离小于判定距离，算追到了
    if (distance < CONFIG.catchDistance) {
        onCatch();
    }
}

// ==================== 追到小白时的处理 ====================
function onCatch() {
    // 增加分数
    gameState.score++;

    // 增加速度
    gameState.speedMultiplier += CONFIG.speedIncrease;

    // 更新显示
    updateDisplay();

    // 将小白移到随机位置
    const areaRect = elements.gameArea.getBoundingClientRect();
    dogPos.x = Math.random() * (areaRect.width - 100);
    dogPos.y = Math.random() * (areaRect.height - 100);

    // 添加视觉反馈
    elements.dog.style.transform = `translate(${dogPos.x}px, ${dogPos.y}px) scale(1.2)`;
    setTimeout(() => {
        elements.dog.style.transform = `translate(${dogPos.x}px, ${dogPos.y}px) scale(1)`;
    }, 200);
}

// ==================== 计时器 ====================
function startTimer() {
    const timerInterval = setInterval(() => {
        if (!gameState.isPlaying) {
            clearInterval(timerInterval);
            return;
        }

        gameState.timeLeft--;
        updateDisplay();

        // 时间到，游戏结束
        if (gameState.timeLeft <= 0) {
            endGame();
            clearInterval(timerInterval);
        }
    }, 1000);
}

// ==================== 结束游戏 ====================
function endGame() {
    gameState.isPlaying = false;

    // 显示结束界面
    elements.modalTitle.textContent = '游戏结束！';
    elements.modalText.textContent = '你的最终成绩：';
    elements.finalScore.textContent = `${gameState.score} 分`;
    elements.finalScore.style.display = 'block';
    elements.startButton.textContent = '再玩一次';
    elements.overlay.style.display = 'flex';
}

// ==================== 更新显示 ====================
function updateDisplay() {
    elements.scoreDisplay.textContent = gameState.score;
    elements.timerDisplay.textContent = gameState.timeLeft;
    elements.speedDisplay.textContent = Math.round(gameState.speedMultiplier * 100) + '%';
}

// ==================== 更新角色位置 ====================
function updatePositions() {
    elements.player.style.transform = `translate(${playerPos.x}px, ${playerPos.y}px)`;
    elements.dog.style.transform = `translate(${dogPos.x}px, ${dogPos.y}px)`;
}

// ==================== 键盘事件监听 ====================
document.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        keys[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        keys[e.key] = false;
    }
});

// ==================== 开始按钮事件 ====================
elements.startButton.addEventListener('click', startGame);

// ==================== 初始化 ====================
initGame();
