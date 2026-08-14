/**
 * game-dino.js
 * Dino Run - Lari otomatis, lompat lewatin kaktus, tunduk hindarin burung
 * Terinspirasi Chrome offline dino game
 * 
 * Pattern: renderGameDino(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

// ===================================
// KONSTANTA GAME
// ===================================

const TARGET_SCORE = 200;                  // Skor yang harus dicapai untuk menang
const GRAVITY = -0.6;                      // Gravitasi untuk lompat (NEGATIF = tarik ke bawah, mengurangi Y)
const JUMP_VELOCITY = 15;                  // Kecepatan lompat awal (POSITIF = ke atas, menambah Y)
const OBSTACLE_MIN_INTERVAL_MS = 1200;     // Interval minimum spawn obstacle - diperlambat
const OBSTACLE_MAX_INTERVAL_MS = 2000;     // Interval maksimum spawn obstacle - diperlambat
const SPEED_AWAL = 4;                      // Kecepatan awal (px per frame) - diperlambat
const SPEED_MAKS = 10;                     // Kecepatan maksimum - diperlambat

function renderGameDino(container, callbacks) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // ===================================
    // STATE MANAGEMENT
    // ===================================
    let score = 0;
    let gameSpeed = SPEED_AWAL;
    let isGameActive = false;
    let isWinning = false;
    
    // Dino state
    let dinoY = 0;              // Posisi Y relatif terhadap tanah (0 = di tanah)
    let dinoVelocityY = 0;      // Kecepatan vertikal
    let isJumping = false;      // Sedang di udara?
    
    // Cleanup tracking
    let animationFrameId = null;
    let spawnIntervalId = null;
    let scoreIntervalId = null;
    let obstacles = [];         // Array of { element, x, y, width, height, type }
    
    // ===================================
    // CLEANUP FUNCTION
    // ===================================
    function cleanupGame() {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        if (spawnIntervalId) {
            clearInterval(spawnIntervalId);
            spawnIntervalId = null;
        }
        if (scoreIntervalId) {
            clearInterval(scoreIntervalId);
            scoreIntervalId = null;
        }
        isGameActive = false;
    }
    
    // ===================================
    // MAIN CONTAINER
    // ===================================
    const dinoDiv = document.createElement('div');
    dinoDiv.className = 'dino-container';
    
    // ===================================
    // HEADER (copy pattern dari sudoku/maze)
    // ===================================
    const header = document.createElement('div');
    header.className = 'dino-header';
    
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        cleanupGame();
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    const title = document.createElement('h2');
    title.className = 'dino-title';
    title.textContent = 'DINO RUN';
    header.appendChild(title);
    
    const scoreDisplay = document.createElement('div');
    scoreDisplay.className = 'dino-score';
    scoreDisplay.textContent = `Skor: ${score}`;
    header.appendChild(scoreDisplay);
    
    dinoDiv.appendChild(header);
    
    // ===================================
    // AREA BERMAIN
    // ===================================
    const playArea = document.createElement('div');
    playArea.className = 'dino-play-area';
    
    // Garis tanah
    const ground = document.createElement('div');
    ground.className = 'dino-ground';
    playArea.appendChild(ground);
    
    // Dino
    const dino = document.createElement('div');
    dino.className = 'dino-player';
    dino.id = 'dinoPlayer';
    dino.textContent = '🦖'; // Karakter dino
    playArea.appendChild(dino);
    
    // Container untuk tombol kontrol mobile
    const controlsDiv = document.createElement('div');
    controlsDiv.className = 'dino-mobile-controls';
    
    // Tombol lompat untuk mobile
    const btnJump = document.createElement('button');
    btnJump.className = 'dino-btn-jump';
    btnJump.innerHTML = '⬆ Lompat';
    controlsDiv.appendChild(btnJump);
    
    playArea.appendChild(controlsDiv);
    
    dinoDiv.appendChild(playArea);
    container.appendChild(dinoDiv);
    
    // Animasi fade in
    dinoDiv.classList.add('fade-in');
    
    // ===================================
    // POSISI & UKURAN HELPERS
    // ===================================
    function getDinoRect() {
        const dinoEl = document.getElementById('dinoPlayer');
        if (!dinoEl) return null;
        
        const playRect = playArea.getBoundingClientRect();
        const dinoRect = dinoEl.getBoundingClientRect();
        
        return {
            left: dinoRect.left - playRect.left,
            top: dinoRect.top - playRect.top,
            right: dinoRect.right - playRect.left,
            bottom: dinoRect.bottom - playRect.top,
            width: dinoRect.width,
            height: dinoRect.height
        };
    }
    
    function updateDinoPosition() {
        const dinoEl = document.getElementById('dinoPlayer');
        if (!dinoEl) return;
        
        // Posisi Y dari bawah (0 = di tanah)
        const groundHeight = 60; // Jarak dari bawah play area (sesuai dengan garis tanah)
        const bottomPos = groundHeight + dinoY;
        dinoEl.style.bottom = `${bottomPos}px`;
    }
    
    // ===================================
    // KONTROL INPUT
    // ===================================
    function jump() {
        if (!isGameActive) return;
        if (isJumping) return; // Tidak bisa lompat ganda
        
        isJumping = true;
        dinoVelocityY = JUMP_VELOCITY;
    }
    
    // Desktop keyboard controls - immediate response
    const keyDownHandler = (e) => {
        if (!isGameActive) return;
        
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            e.preventDefault();
            jump();
        }
    };
    
    document.addEventListener('keydown', keyDownHandler, { passive: false });
    
    // Mobile touch controls - prioritas touchstart untuk response cepat
    btnJump.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        jump();
    }, { passive: false }); // Non-passive agar preventDefault() bekerja
    
    // Fallback untuk desktop/mouse click
    btnJump.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        jump();
    });
    
    // Play area click sebagai alternatif (hanya untuk desktop)
    playArea.addEventListener('click', (e) => {
        // Jangan trigger jump kalau klik tombol kontrol
        if (e.target === btnJump || e.target.closest('.dino-mobile-controls')) return;
        jump();
    });
    
    // ===================================
    // SPAWN OBSTACLE
    // ===================================
    function spawnObstacle() {
        if (!isGameActive) return;
        
        const playRect = playArea.getBoundingClientRect();
        const playWidth = playRect.width;
        const groundHeight = 60;
        
        // Random: pohon atau burung (keduanya harus dilompati)
        const type = Math.random() < 0.6 ? 'cactus' : 'bird'; // 60% pohon, 40% burung
        
        const obstacle = document.createElement('div');
        obstacle.className = `dino-obstacle dino-obstacle-${type}`;
        
        let obstacleHeight, obstacleWidth, obstacleY;
        
        if (type === 'cactus') {
            // Pohon: di tanah, harus dilompati
            obstacleHeight = 40;
            obstacleWidth = 30;
            obstacleY = groundHeight;
            obstacle.textContent = '🌳'; // Emoji pohon
            obstacle.style.fontSize = '36px';
        } else {
            // Burung: terbang lebih tinggi, harus dilompati
            obstacleHeight = 30;
            obstacleWidth = 35;
            obstacleY = groundHeight + 50; // Lebih tinggi dari tanah
            obstacle.textContent = '🦅'; // Emoji burung
            obstacle.style.fontSize = '32px';
        }
        
        obstacle.style.width = `${obstacleWidth}px`;
        obstacle.style.height = `${obstacleHeight}px`;
        obstacle.style.bottom = `${obstacleY}px`;
        obstacle.style.right = `-${obstacleWidth}px`; // Mulai dari luar kanan
        
        playArea.appendChild(obstacle);
        
        obstacles.push({
            element: obstacle,
            x: playWidth,
            y: obstacleY,
            width: obstacleWidth,
            height: obstacleHeight,
            type: type
        });
    }
    
    function scheduleNextSpawn() {
        if (!isGameActive) return;
        
        const delay = OBSTACLE_MIN_INTERVAL_MS + 
                     Math.random() * (OBSTACLE_MAX_INTERVAL_MS - OBSTACLE_MIN_INTERVAL_MS);
        
        spawnIntervalId = setTimeout(() => {
            spawnObstacle();
            scheduleNextSpawn();
        }, delay);
    }
    
    // ===================================
    // COLLISION DETECTION
    // ===================================
    function checkCollision(dinoRect, obstacleData) {
        const playRect = playArea.getBoundingClientRect();
        const obstacleRect = obstacleData.element.getBoundingClientRect();
        
        const obsLeft = obstacleRect.left - playRect.left;
        const obsRight = obstacleRect.right - playRect.left;
        const obsBottom = obstacleData.y;
        const obsTop = obstacleData.y + obstacleData.height;
        
        // Hitung posisi dino dari bawah
        const groundHeight = 60;
        const dinoBottom = groundHeight + dinoY;
        const dinoTop = dinoBottom + dinoRect.height;
        
        // Padding untuk hitbox lebih kecil (toleransi collision)
        const padding = 10; // Kurangi hitbox 10px dari setiap sisi
        
        // AABB collision dengan padding
        const collision = !(dinoRect.right - padding < obsLeft + padding ||
                           dinoRect.left + padding > obsRight - padding ||
                           dinoTop - padding < obsBottom + padding ||
                           dinoBottom + padding > obsTop - padding);
        
        return collision;
    }
    
    // ===================================
    // GAME LOOP
    // ===================================
    function gameLoop() {
        if (!isGameActive) return;
        
        // Update dino physics (lompat)
        if (isJumping) {
            dinoY += dinoVelocityY;
            dinoVelocityY += GRAVITY;
            
            // Cek landing
            if (dinoY <= 0) {
                dinoY = 0;
                dinoVelocityY = 0;
                isJumping = false;
            }
        }
        
        updateDinoPosition();
        
        // Update obstacles
        const playRect = playArea.getBoundingClientRect();
        const playWidth = playRect.width;
        const dinoRect = getDinoRect();
        
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            
            // Move obstacle to left
            obs.x -= gameSpeed;
            obs.element.style.right = `${playWidth - obs.x - obs.width}px`;
            
            // Check collision
            if (dinoRect && checkCollision(dinoRect, obs)) {
                gameOver();
                return;
            }
            
            // Remove if off screen
            if (obs.x + obs.width < 0) {
                obs.element.remove();
                obstacles.splice(i, 1);
            }
        }
        
        // Check win condition
        if (score >= TARGET_SCORE) {
            winGame();
            return;
        }
        
        animationFrameId = requestAnimationFrame(gameLoop);
    }
    
    // ===================================
    // GAME OVER
    // ===================================
    function gameOver() {
        cleanupGame();
        
        // Clear obstacles
        obstacles.forEach(obs => obs.element.remove());
        obstacles = [];
        
        // Overlay game over
        const overlay = document.createElement('div');
        overlay.className = 'dino-overlay';
        overlay.innerHTML = `
            <div class="dino-overlay-content">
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
                ">Skor: ${score}</p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button id="btn-retry" class="dino-btn-retry">Coba Lagi</button>
                    <button id="btn-back-gameover" class="btn-back-small">← Kembali</button>
                </div>
            </div>
        `;
        
        dinoDiv.appendChild(overlay);
        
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
        
        // Clear obstacles
        obstacles.forEach(obs => obs.element.remove());
        obstacles = [];
        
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
            confetti.className = 'dino-confetti';
            confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.animationDelay = `${Math.random() * 0.5}s`;
            confetti.style.animationDuration = `${1 + Math.random()}s`;
            
            dinoDiv.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 2000);
        }
    }
    
    // ===================================
    // START GAME
    // ===================================
    function startGame() {
        // Reset state - PENTING: set isGameActive SEBELUM gameLoop()!
        score = 0;
        gameSpeed = SPEED_AWAL;
        isGameActive = true;  // ✅ DIPINDAH KE ATAS - harus true sebelum gameLoop dipanggil
        isWinning = false;
        dinoY = 0;
        dinoVelocityY = 0;
        isJumping = false;
        
        // Clear existing obstacles
        obstacles.forEach(obs => obs.element.remove());
        obstacles = [];
        
        // Reset dino
        updateDinoPosition();
        
        // Update score display
        scoreDisplay.textContent = `Skor: ${score}`;
        
        // Start score increment (setiap 200ms, +1 skor) - diperlambat
        scoreIntervalId = setInterval(() => {
            if (!isGameActive) return;
            
            score++;
            scoreDisplay.textContent = `Skor: ${score}`;
            
            // Increase speed gradually (cap at SPEED_MAKS)
            gameSpeed = Math.min(SPEED_MAKS, SPEED_AWAL + (score / 150));
        }, 200);
        
        // Start spawning obstacles
        scheduleNextSpawn();
        
        // Start game loop (isGameActive sudah true di atas)
        gameLoop();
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
