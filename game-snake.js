/**
 * game-snake.js
 * Snake - Game ular klasik, gerak di grid, makan buat manjang, hindari nabrak dinding/badan sendiri
 * 
 * Pattern: renderGameSnake(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

function renderGameSnake(container, callbacks) {
    // ===================================
    // KONSTANTA GAME (scoped dalam fungsi untuk menghindari konflik global)
    // ===================================
    const GRID_SIZE = 14;              // Grid 14x14 sel
    const TICK_INTERVAL_MS = 180;      // Jeda antar pergerakan snake, FIXED (tidak perlu makin cepat, biar predictable)
    const TARGET_SCORE = 10;           // Jumlah makanan yang harus dimakan untuk menang
    const PANJANG_AWAL = 3;            // Jumlah segmen snake saat mulai
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // ===================================
    // STATE MANAGEMENT
    // ===================================
    let score = 0;
    let isGameActive = false;
    let isWinning = false;
    
    // Snake state - array koordinat {row, col}, index 0 = kepala
    let snake = [];
    let arahSekarang = 'right';      // Arah yang SEDANG berjalan
    let arahBerikutnya = 'right';    // Arah yang di-request lewat input
    
    // Makanan state
    let food = null;  // {row, col}
    
    // Cleanup tracking
    let tickIntervalId = null;
    
    // ===================================
    // CLEANUP FUNCTION
    // ===================================
    function cleanupGame() {
        if (tickIntervalId) {
            clearInterval(tickIntervalId);
            tickIntervalId = null;
        }
        isGameActive = false;
    }
    
    // ===================================
    // MAIN CONTAINER
    // ===================================
    const snakeDiv = document.createElement('div');
    snakeDiv.className = 'snake-container';
    
    // ===================================
    // HEADER - COPY PERSIS dari game-dino.js (flex, TIDAK ada position:absolute)
    // ===================================
    const header = document.createElement('div');
    header.className = 'snake-header';
    
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        cleanupGame();
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    const title = document.createElement('h2');
    title.className = 'snake-title';
    title.textContent = 'SNAKE';
    header.appendChild(title);
    
    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'snake-score';
    scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
    header.appendChild(scoreDisplay);
    
    snakeDiv.appendChild(header);
    
    // ===================================
    // AREA BERMAIN
    // ===================================
    const playArea = document.createElement('div');
    playArea.className = 'snake-play-area';
    
    // Grid container - position:relative sebagai parent untuk posisi absolute
    const gridContainer = document.createElement('div');
    gridContainer.className = 'snake-grid';
    gridContainer.id = 'snakeGrid';
    playArea.appendChild(gridContainer);
    
    // D-pad kontrol mobile (copy dari game-maze.js)
    const controls = document.createElement('div');
    controls.className = 'snake-controls';
    
    const btnUp = document.createElement('button');
    btnUp.className = 'snake-btn snake-btn-up';
    btnUp.innerHTML = '▲';
    controls.appendChild(btnUp);
    
    const btnLeft = document.createElement('button');
    btnLeft.className = 'snake-btn snake-btn-left';
    btnLeft.innerHTML = '◄';
    controls.appendChild(btnLeft);
    
    const btnDown = document.createElement('button');
    btnDown.className = 'snake-btn snake-btn-down';
    btnDown.innerHTML = '▼';
    controls.appendChild(btnDown);
    
    const btnRight = document.createElement('button');
    btnRight.className = 'snake-btn snake-btn-right';
    btnRight.innerHTML = '►';
    controls.appendChild(btnRight);
    
    playArea.appendChild(controls);
    
    snakeDiv.appendChild(playArea);
    container.appendChild(snakeDiv);
    
    // Animasi fade in
    snakeDiv.classList.add('fade-in');
    
    // ===================================
    // HELPER - Generate posisi makanan random
    // ===================================
    function generateFood() {
        // Cari posisi random yang TIDAK ditempati snake
        let validPositions = [];
        
        for (let row = 0; row < GRID_SIZE; row++) {
            for (let col = 0; col < GRID_SIZE; col++) {
                // Cek apakah posisi ini ditempati snake
                const occupied = snake.some(segment => segment.row === row && segment.col === col);
                if (!occupied) {
                    validPositions.push({ row, col });
                }
            }
        }
        
        // Pilih random dari posisi valid
        if (validPositions.length > 0) {
            const randomIndex = Math.floor(Math.random() * validPositions.length);
            food = validPositions[randomIndex];
        }
    }
    
    // ===================================
    // RENDER VISUAL
    // ===================================
    function renderGame() {
        const grid = document.getElementById('snakeGrid');
        if (!grid) return;
        
        // Bersihkan semua elemen sebelumnya
        grid.innerHTML = '';
        
        // Dapatkan ukuran grid container
        const gridRect = grid.getBoundingClientRect();
        const cellSize = Math.min(gridRect.width, gridRect.height) / GRID_SIZE;
        
        // Render semua segmen snake
        snake.forEach((segment, index) => {
            const segmentEl = document.createElement('div');
            segmentEl.className = 'snake-segment';
            
            // Kepala sedikit beda (lebih terang)
            if (index === 0) {
                segmentEl.classList.add('snake-head');
            }
            
            // Position absolute berdasar index row/col
            segmentEl.style.position = 'absolute';
            segmentEl.style.left = `${segment.col * cellSize}px`;
            segmentEl.style.top = `${segment.row * cellSize}px`;
            segmentEl.style.width = `${cellSize}px`;
            segmentEl.style.height = `${cellSize}px`;
            
            grid.appendChild(segmentEl);
        });
        
        // Render makanan
        if (food) {
            const foodEl = document.createElement('div');
            foodEl.className = 'snake-food';
            foodEl.textContent = '💝';
            
            foodEl.style.position = 'absolute';
            foodEl.style.left = `${food.col * cellSize}px`;
            foodEl.style.top = `${food.row * cellSize}px`;
            foodEl.style.width = `${cellSize}px`;
            foodEl.style.height = `${cellSize}px`;
            foodEl.style.fontSize = `${cellSize * 0.7}px`;
            foodEl.style.display = 'flex';
            foodEl.style.alignItems = 'center';
            foodEl.style.justifyContent = 'center';
            
            grid.appendChild(foodEl);
        }
    }
    
    // ===================================
    // KONTROL INPUT
    // ===================================
    function setArah(newDirection) {
        if (!isGameActive) return;
        
        // Validasi: tidak boleh reverse langsung (180 derajat)
        // Cek terhadap arah yang SEDANG berjalan, bukan request sebelumnya
        if (
            (arahSekarang === 'up' && newDirection === 'down') ||
            (arahSekarang === 'down' && newDirection === 'up') ||
            (arahSekarang === 'left' && newDirection === 'right') ||
            (arahSekarang === 'right' && newDirection === 'left')
        ) {
            return; // Invalid, abaikan
        }
        
        arahBerikutnya = newDirection;
    }
    
    // Desktop keyboard controls
    const keyDownHandler = (e) => {
        if (!isGameActive) return;
        
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                e.preventDefault();
                setArah('up');
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                e.preventDefault();
                setArah('down');
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                e.preventDefault();
                setArah('left');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                e.preventDefault();
                setArah('right');
                break;
        }
    };
    
    document.addEventListener('keydown', keyDownHandler);
    
    // Mobile D-pad controls
    btnUp.addEventListener('click', () => setArah('up'));
    btnDown.addEventListener('click', () => setArah('down'));
    btnLeft.addEventListener('click', () => setArah('left'));
    btnRight.addEventListener('click', () => setArah('right'));
    
    // ===================================
    // GAME TICK (pergerakan snake)
    // ===================================
    function gameTick() {
        if (!isGameActive) return;
        
        // Update arah sekarang dari request berikutnya (kalau valid)
        arahSekarang = arahBerikutnya;
        
        // Hitung posisi kepala baru berdasar arah
        const head = snake[0];
        let newHead = { ...head };
        
        switch (arahSekarang) {
            case 'up':
                newHead.row = head.row - 1;
                break;
            case 'down':
                newHead.row = head.row + 1;
                break;
            case 'left':
                newHead.col = head.col - 1;
                break;
            case 'right':
                newHead.col = head.col + 1;
                break;
        }
        
        // ===== CEK TABRAKAN SEBELUM UBAH STATE =====
        
        // 1. Keluar batas grid
        if (newHead.row < 0 || newHead.row >= GRID_SIZE || newHead.col < 0 || newHead.col >= GRID_SIZE) {
            gameOver();
            return;
        }
        
        // 2. Nabrak badan sendiri (semua segmen, termasuk ekor untuk simplifikasi)
        const hitSelf = snake.some(segment => segment.row === newHead.row && segment.col === newHead.col);
        if (hitSelf) {
            gameOver();
            return;
        }
        
        // ===== TIDAK TABRAKAN - UPDATE STATE =====
        
        // Tambahkan kepala baru di depan
        snake.unshift(newHead);
        
        // Cek apakah makan makanan
        if (food && newHead.row === food.row && newHead.col === food.col) {
            // MAKAN! Snake bertambah panjang (jangan hapus ekor)
            score++;
            scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
            
            // Cek menang
            if (score >= TARGET_SCORE) {
                winGame();
                return;
            }
            
            // Generate makanan baru
            generateFood();
        } else {
            // TIDAK MAKAN - hapus ekor (snake bergerak tanpa nambah panjang)
            snake.pop();
        }
        
        // Re-render visual
        renderGame();
    }
    
    // ===================================
    // GAME OVER
    // ===================================
    function gameOver() {
        cleanupGame();
        
        // Overlay game over
        const overlay = document.createElement('div');
        overlay.className = 'snake-overlay';
        overlay.innerHTML = `
            <div class="snake-overlay-content">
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
                    <button id="btn-retry" class="snake-btn-retry">Coba Lagi</button>
                    <button id="btn-back-gameover" class="btn-back-small">← Kembali</button>
                </div>
            </div>
        `;
        
        snakeDiv.appendChild(overlay);
        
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
            confetti.className = 'snake-confetti';
            confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.animationDelay = `${Math.random() * 0.5}s`;
            confetti.style.animationDuration = `${1 + Math.random()}s`;
            
            snakeDiv.appendChild(confetti);
            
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
        isGameActive = true;
        isWinning = false;
        arahSekarang = 'right';
        arahBerikutnya = 'right';
        
        // Inisialisasi snake di tengah grid, panjang PANJANG_AWAL, menghadap kanan
        const centerRow = Math.floor(GRID_SIZE / 2);
        const centerCol = Math.floor(GRID_SIZE / 2);
        
        snake = [];
        for (let i = 0; i < PANJANG_AWAL; i++) {
            snake.push({ row: centerRow, col: centerCol - i });
        }
        
        // Generate makanan pertama
        generateFood();
        
        // Update score display
        scoreDisplay.textContent = `Skor: ${score}/${TARGET_SCORE}`;
        
        // Render awal
        renderGame();
        
        // Start game tick interval
        tickIntervalId = setInterval(gameTick, TICK_INTERVAL_MS);
    }
    
    // Override callbacks to ensure cleanup
    const originalOnBack = callbacks.onBack;
    const originalOnWin = callbacks.onWin;
    
    callbacks.onBack = () => {
        cleanupGame();
        document.removeEventListener('keydown', keyDownHandler);
        originalOnBack();
    };
    
    callbacks.onWin = () => {
        cleanupGame();
        document.removeEventListener('keydown', keyDownHandler);
        originalOnWin();
    };
    
    // Start game automatically
    startGame();
}
