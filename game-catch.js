/**
 * game-catch.js
 * Tangkap Talenta - Game catcher: keranjang bergerak kiri-kanan, tangkap item bagus, hindari yang buruk
 * 
 * Pattern: renderGameCatch(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

function renderGameCatch(container, callbacks) {
    // ===================================
    // KONSTANTA GAME (scoped dalam fungsi untuk menghindari konflik global)
    // ===================================
    const TARGET_SCORE = 300;
    const SPAWN_INTERVAL_MS = 700;
    const FALL_SPEED_START = 2; // px per frame
    const FALL_SPEED_MAX = 5;
    const BASKET_WIDTH_PERCENT = 16; // lebar keranjang relatif terhadap lebar play-area, dalam persen
    const GOOD_ITEMS = ["⭐", "🎁", "🏆", "💎"]; // item bagus, dipilih random tiap spawn
    const BAD_ITEM = "💣"; // item yang harus dihindari
    const PELUANG_BAD_PERCENT = 25; // dari 100, peluang item yang muncul adalah BAD_ITEM
    
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // ===================================
    // STATE MANAGEMENT
    // ===================================
    let score = 0;
    let comboMultiplier = 1;
    let isGameActive = false;
    let isWinning = false;
    
    // Keranjang state
    let basketLeftPercent = 50; // Posisi horizontal keranjang (0-100%)
    
    // Item jatuh state
    let fallingItems = []; // Array of { element, x, y, type, width, height }
    let currentFallSpeed = FALL_SPEED_START;
    
    // Cleanup tracking
    let spawnIntervalId = null;
    let animationFrameId = null;
    
    // ===================================
    // CLEANUP FUNCTION
    // ===================================
    function cleanupGame() {
        if (spawnIntervalId) {
            clearInterval(spawnIntervalId);
            spawnIntervalId = null;
        }
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        isGameActive = false;
        
        // Hapus semua event listeners dari DOCUMENT
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('touchmove', handleTouchMove);
    }
    
    // ===================================
    // MAIN CONTAINER
    // ===================================
    const catchDiv = document.createElement('div');
    catchDiv.className = 'catch-container';
    
    // ===================================
    // HEADER - COPY PERSIS dari game-dino.js/game-snake.js (flex, TIDAK ada position:absolute)
    // ===================================
    const header = document.createElement('div');
    header.className = 'catch-header';
    
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        cleanupGame();
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    const title = document.createElement('h2');
    title.className = 'catch-title';
    title.textContent = 'TANGKAP TALENTA';
    header.appendChild(title);
    
    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'catch-score';
    scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
    header.appendChild(scoreDisplay);
    
    catchDiv.appendChild(header);
    
    // ===================================
    // AREA BERMAIN
    // ===================================
    const playArea = document.createElement('div');
    playArea.className = 'catch-play-area';
    playArea.id = 'catchPlayArea';
    
    // Keranjang
    const basket = document.createElement('div');
    basket.className = 'catch-basket';
    basket.id = 'catchBasket';
    basket.textContent = '🧺';
    basket.style.width = `${BASKET_WIDTH_PERCENT}%`;
    basket.style.left = `${basketLeftPercent}%`;
    playArea.appendChild(basket);
    
    // Combo display (disembunyikan awalnya)
    const comboDisplay = document.createElement('div');
    comboDisplay.className = 'catch-combo';
    comboDisplay.id = 'catchCombo';
    comboDisplay.textContent = 'Combo x1';
    comboDisplay.style.display = 'none';
    playArea.appendChild(comboDisplay);
    
    catchDiv.appendChild(playArea);
    container.appendChild(catchDiv);
    
    // Animasi fade in
    catchDiv.classList.add('fade-in');
    
    // ===================================
    // KONTROL KERANJANG (SEDERHANA - SET LANGSUNG)
    // ===================================
    function updateBasketPosition(clientX) {
        if (!isGameActive) return;
        
        const playRect = playArea.getBoundingClientRect();
        const relativeX = clientX - playRect.left;
        
        // Hitung posisi kursor dalam persen (0-100)
        // PENTING: CSS keranjang sudah pakai transform: translateX(-50%), 
        // jadi left% adalah posisi TENGAH keranjang, bukan tepi kiri
        let newLeftPercent = (relativeX / playRect.width) * 100;
        
        // Clamp supaya keranjang tidak keluar batas
        // Karena left adalah posisi TENGAH (karena translateX(-50%) di CSS),
        // batas adalah setengah lebar keranjang sampai (100% - setengah lebar)
        const halfBasketWidth = BASKET_WIDTH_PERCENT / 2;
        newLeftPercent = Math.max(halfBasketWidth, Math.min(100 - halfBasketWidth, newLeftPercent));
        
        // SET LANGSUNG ke state dan DOM
        basketLeftPercent = newLeftPercent;
        basket.style.left = `${basketLeftPercent}%`;
    }
    
    // Desktop mousemove - pasang di DOCUMENT supaya tetap terdeteksi meskipun kursor keluar play-area
    const handleMouseMove = (e) => {
        updateBasketPosition(e.clientX);
    };
    
    // Mobile touchmove - pasang di DOCUMENT, preventDefault hanya saat game aktif
    const handleTouchMove = (e) => {
        if (isGameActive) {
            e.preventDefault();
            if (e.touches.length > 0) {
                updateBasketPosition(e.touches[0].clientX);
            }
        }
    };
    
    // Pasang listener di DOCUMENT (bukan play-area) agar tetap terdeteksi saat kursor keluar batas
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    // ===================================
    // SPAWN ITEM
    // ===================================
    function spawnItem() {
        if (!isGameActive) return;
        
        const playRect = playArea.getBoundingClientRect();
        const playWidth = playRect.width;
        
        // Tentukan apakah GOOD atau BAD
        const isBad = Math.random() * 100 < PELUANG_BAD_PERCENT;
        const itemType = isBad ? 'bad' : 'good';
        const itemEmoji = isBad ? BAD_ITEM : GOOD_ITEMS[Math.floor(Math.random() * GOOD_ITEMS.length)];
        
        // Posisi horizontal random (sisakan margin)
        const marginPercent = 5;
        const randomLeftPercent = marginPercent + Math.random() * (100 - marginPercent * 2);
        
        // Buat elemen item
        const item = document.createElement('div');
        item.className = `catch-item catch-item-${itemType}`;
        item.textContent = itemEmoji;
        item.style.left = `${randomLeftPercent}%`;
        item.style.top = '-50px'; // Mulai dari atas (di luar play-area)
        
        playArea.appendChild(item);
        
        // Tambahkan ke array state
        fallingItems.push({
            element: item,
            x: randomLeftPercent,
            y: -50,
            type: itemType,
            width: 40, // Perkiraan lebar item dalam px
            height: 40
        });
    }
    
    // ===================================
    // COLLISION DETECTION
    // ===================================
    function checkCollision(itemData) {
        const playRect = playArea.getBoundingClientRect();
        const basketRect = basket.getBoundingClientRect();
        const itemRect = itemData.element.getBoundingClientRect();
        
        // Hitung overlap bounding box sederhana
        const collision = !(itemRect.right < basketRect.left ||
                           itemRect.left > basketRect.right ||
                           itemRect.bottom < basketRect.top ||
                           itemRect.top > basketRect.bottom);
        
        return collision;
    }
    
    // ===================================
    // VISUAL EFFECTS
    // ===================================
    function showCatchEffect(x, y) {
        const effect = document.createElement('div');
        effect.className = 'catch-effect';
        effect.textContent = '✨';
        effect.style.left = `${x}px`;
        effect.style.top = `${y}px`;
        
        playArea.appendChild(effect);
        
        setTimeout(() => {
            effect.remove();
        }, 500);
    }
    
    function shakeBasket() {
        basket.classList.add('basket-shake');
        setTimeout(() => {
            basket.classList.remove('basket-shake');
        }, 300);
    }
    
    // ===================================
    // GAME LOOP (JATUHNYA ITEM)
    // ===================================
    function gameLoop() {
        if (!isGameActive) return;
        
        const playRect = playArea.getBoundingClientRect();
        const playHeight = playRect.height;
        
        // Update posisi semua item jatuh
        for (let i = fallingItems.length - 1; i >= 0; i--) {
            const itemData = fallingItems[i];
            
            // Tambahkan kecepatan jatuh ke posisi Y
            itemData.y += currentFallSpeed;
            itemData.element.style.top = `${itemData.y}px`;
            
            // Cek tabrakan dengan keranjang
            if (checkCollision(itemData)) {
                if (itemData.type === 'good') {
                    // TANGKAP GOOD ITEM
                    const points = 5 * comboMultiplier;
                    score += points;
                    scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
                    
                    // Naikkan combo (maksimal x3)
                    comboMultiplier = Math.min(3, comboMultiplier + 1);
                    
                    // Update combo display
                    if (comboMultiplier > 1) {
                        comboDisplay.textContent = `Combo x${comboMultiplier}`;
                        comboDisplay.style.display = 'block';
                    }
                    
                    // Efek visual
                    const itemRect = itemData.element.getBoundingClientRect();
                    showCatchEffect(itemRect.left - playRect.left + 20, itemRect.top - playRect.top);
                    
                } else {
                    // TANGKAP BAD ITEM - TRIGGER GAME OVER
                    gameOver();
                    return;
                }
                
                // Hapus item dari array & DOM
                itemData.element.remove();
                fallingItems.splice(i, 1);
                
                // Cek kondisi menang
                if (score >= TARGET_SCORE) {
                    winGame();
                    return;
                }
                
                continue;
            }
            
            // Hapus item yang sudah melewati batas bawah
            if (itemData.y > playHeight) {
                itemData.element.remove();
                fallingItems.splice(i, 1);
            }
        }
        
        animationFrameId = requestAnimationFrame(gameLoop);
    }
    
    // ===================================
    // GAME OVER
    // ===================================
    function gameOver() {
        cleanupGame();
        
        // Clear obstacles
        fallingItems.forEach(item => item.element.remove());
        fallingItems = [];
        
        // Overlay game over
        const overlay = document.createElement('div');
        overlay.className = 'catch-overlay';
        overlay.innerHTML = `
            <div class="catch-overlay-content">
                <h2 style="
                    font-family: 'Press Start 2P', monospace;
                    font-size: 24px;
                    color: #EF4444;
                    margin-bottom: 16px;
                ">GAME OVER!</h2>
                <p style="
                    font-family: 'Press Start 2P', monospace;
                    font-size: 14px;
                    color: #FFD700;
                    margin-bottom: 24px;
                ">Skor: ${score}/${TARGET_SCORE}</p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button id="btn-retry" class="catch-btn-retry">Coba Lagi</button>
                    <button id="btn-back-gameover" class="btn-back-small">← Kembali</button>
                </div>
            </div>
        `;
        
        catchDiv.appendChild(overlay);
        
        document.getElementById('btn-retry').addEventListener('click', () => {
            overlay.remove();
            startGame();
        });
        
        document.getElementById('btn-back-gameover').addEventListener('click', () => {
            cleanupGame();
            callbacks.onBack();
        });
    }
    
    // ===================================
    // WIN GAME
    // ===================================
    function winGame() {
        isWinning = true;
        cleanupGame();
        
        // Hapus semua item yang masih jatuh
        fallingItems.forEach(item => item.element.remove());
        fallingItems = [];
        
        // Celebrasi ringan dengan confetti
        createConfetti();
        
        // Tahan 1.5 detik, lalu trigger onWin
        setTimeout(() => {
            callbacks.onWin();
        }, 1500);
    }
    
    // ===================================
    // CONFETTI (celebrasi ringan CSS/JS)
    // ===================================
    function createConfetti() {
        const emojis = ['🎉', '⭐', '✨', '🎊', '💫', '🎈'];
        
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'catch-confetti';
            confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.animationDelay = `${Math.random() * 0.5}s`;
            confetti.style.animationDuration = `${1 + Math.random()}s`;
            
            catchDiv.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 2000);
        }
    }
    
    // ===================================
    // START GAME
    // ===================================
    function startGame() {
        // Reset state
        score = 0;
        comboMultiplier = 1;
        isGameActive = true;
        isWinning = false;
        basketLeftPercent = 50;
        currentFallSpeed = FALL_SPEED_START;
        
        // Clear existing items
        fallingItems.forEach(item => item.element.remove());
        fallingItems = [];
        
        // Reset basket position
        basket.style.left = `${basketLeftPercent}%`;
        
        // Hide combo display
        comboDisplay.style.display = 'none';
        
        // Update score display
        scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
        
        // Pasang lagi event listeners ke DOCUMENT (untuk retry)
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        
        // Start spawning items
        spawnIntervalId = setInterval(() => {
            spawnItem();
            
            // Gradually increase fall speed based on score
            currentFallSpeed = Math.min(FALL_SPEED_MAX, FALL_SPEED_START + (score / 100));
        }, SPAWN_INTERVAL_MS);
        
        // Start game loop
        gameLoop();
    }
    
    // Override callbacks to ensure cleanup
    const originalOnBack = callbacks.onBack;
    const originalOnWin = callbacks.onWin;
    
    callbacks.onBack = () => {
        cleanupGame();
        originalOnBack();
    };
    
    callbacks.onWin = () => {
        cleanupGame();
        originalOnWin();
    };
    
    // Start game automatically
    startGame();
}
