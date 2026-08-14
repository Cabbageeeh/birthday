/**
 * game-maze.js
 * Labirin Hati - Navigasi titik lewat labirin grid sampai mencapai tujuan (ikon hati)
 * 
 * Pattern: renderGameMaze(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

// ===================================
// KONFIGURASI LABIRIN - GAMPANG DIUBAH!
// ===================================

/**
 * MAZE_GRID: Array 2D yang merepresentasikan labirin
 * 0 = jalan (bisa dilewati)
 * 1 = tembok (tidak bisa dilewati)
 * 
 * Desain labirin 8x8 dengan LORONG GANDA (versi mudah):
 * - Jalur utama: START (0,0) → kanan ke (0,3) → turun ke (3,3)
 * - AREA LORONG GANDA: baris 3 DAN baris 4, kolom 3-6 (2 jalur sejajar)
 *   • Penjaga HANYA patroli di baris 3
 *   • Baris 4 SELALU AMAN (tidak pernah ada penjaga) - jalur alternatif tanpa timing presisi
 * - Dari lorong ganda: turun ke (6,6) → kanan ke (6,7) → turun ke GOAL (7,7)
 * - JANGAN hapus baris 4 di area kolom 3-6 (ini jalur aman yang disengaja, bukan redundant)
 */
const MAZE_GRID = [
    [0, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 0]
];

/**
 * START_POS: Posisi awal pemain (pojok kiri atas)
 * GOAL_POS: Posisi tujuan/hati (pojok kanan bawah)
 */
const START_POS = { row: 0, col: 0 };
const GOAL_POS = { row: 7, col: 7 };

/**
 * GUARDS_CONFIG: Konfigurasi penjaga patroli
 * - path: array koordinat yang dilalui penjaga (loop)
 * - stepIntervalMs: interval waktu perpindahan (ms)
 * 
 * Penjaga berpatroli HANYA di baris 3 (lorong atas), kolom 3-6:
 * - Timing 700ms - cukup cepat tapi ada jalur alternatif
 * - Pemain bisa pilih: timing lewat baris 3, atau 100% aman lewat baris 4
 * - Baris 4 (jalur bawah) TIDAK PERNAH ada penjaga - always safe route
 */
const GUARDS_CONFIG = [
    {
        path: [
            {row: 3, col: 3},
            {row: 3, col: 4},
            {row: 3, col: 5},
            {row: 3, col: 6},
            {row: 3, col: 5},
            {row: 3, col: 4}
        ],
        stepIntervalMs: 700
    }
];

function renderGameMaze(container, callbacks) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State untuk tracking posisi pemain saat ini
    let playerPos = { ...START_POS };
    let previousPlayerPos = { ...START_POS }; // Track posisi sebelumnya untuk push-back
    let isWinning = false; // Flag untuk prevent input saat menang
    
    // State untuk penjaga patroli
    let guards = [];
    let guardIntervals = []; // Array untuk menyimpan interval IDs untuk cleanup
    
    // Buat elemen maze container
    const mazeDiv = document.createElement('div');
    mazeDiv.className = 'maze-container';
    
    // === HEADER ===
    const header = document.createElement('div');
    header.className = 'maze-header';
    
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    const title = document.createElement('h2');
    title.className = 'maze-title';
    title.textContent = 'LABIRIN HATI';
    header.appendChild(title);
    
    mazeDiv.appendChild(header);
    
    // === MAZE GRID ===
    const gridContainer = document.createElement('div');
    gridContainer.className = 'maze-grid';
    
    // Dapatkan ukuran grid dari MAZE_GRID array (otomatis 8x8, atau ukuran lain)
    const gridRows = MAZE_GRID.length;
    const gridCols = MAZE_GRID[0].length;
    
    // Set CSS grid template dinamis berdasarkan ukuran array
    gridContainer.style.gridTemplateColumns = `repeat(${gridCols}, 1fr)`;
    
    // Counter untuk verifikasi rendering
    let pathCount = 0;
    let wallCount = 0;
    
    // Render grid sesuai ukuran MAZE_GRID
    for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
            const cell = document.createElement('div');
            cell.className = 'maze-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            // ===== PEWARNAAN LEWAT INLINE STYLE (PASTI MENANG!) =====
            if (MAZE_GRID[row][col] === 0) {
                // JALAN: kuning cerah dengan border
                cell.style.background = '#FFC700';
                cell.style.border = '2px solid #FFE066';
                pathCount++;
            } else {
                // TEMBOK: transparan tanpa border
                cell.style.background = 'transparent';
                cell.style.border = 'none';
                wallCount++;
            }
            
            // Tambah ikon hati di posisi goal
            if (row === GOAL_POS.row && col === GOAL_POS.col) {
                const heart = document.createElement('div');
                heart.className = 'maze-goal';
                heart.textContent = '❤️';
                cell.appendChild(heart);
            }
            
            // Tambah ikon player di posisi start
            if (row === START_POS.row && col === START_POS.col) {
                const player = document.createElement('div');
                player.className = 'maze-player';
                player.id = 'mazePlayer';
                player.textContent = '●';
                cell.appendChild(player);
            }
            
            gridContainer.appendChild(cell);
        }
    }
    
    // Log verifikasi rendering
    console.log(`[MAZE] Grid rendered: ${pathCount} jalan (kuning), ${wallCount} tembok (transparan) dari total ${gridRows * gridCols} sel`)
    
    // Inisialisasi penjaga patroli
    GUARDS_CONFIG.forEach((config, index) => {
        const guard = {
            id: `guard-${index}`,
            pathIndex: 0,
            path: config.path,
            intervalMs: config.stepIntervalMs,
            element: null
        };
        
        // Buat elemen visual untuk penjaga
        const guardElement = document.createElement('div');
        guardElement.className = 'maze-guard';
        guardElement.id = guard.id;
        guardElement.textContent = '👻';
        guard.element = guardElement;
        
        // Tempatkan penjaga di posisi awal (path[0])
        const startPos = config.path[0];
        const startCell = gridContainer.querySelector(
            `.maze-cell[data-row="${startPos.row}"][data-col="${startPos.col}"]`
        );
        if (startCell) {
            startCell.appendChild(guardElement);
        }
        
        guards.push(guard);
    });
    
    mazeDiv.appendChild(gridContainer);
    
    // === KONTROL D-PAD ===
    const controls = document.createElement('div');
    controls.className = 'maze-controls';
    
    // Tombol atas
    const btnUp = document.createElement('button');
    btnUp.className = 'maze-btn maze-btn-up';
    btnUp.innerHTML = '▲';
    btnUp.addEventListener('click', () => movePlayer('up'));
    
    // Tombol kiri-bawah-kanan (baris tengah)
    const btnLeft = document.createElement('button');
    btnLeft.className = 'maze-btn maze-btn-left';
    btnLeft.innerHTML = '◄';
    btnLeft.addEventListener('click', () => movePlayer('left'));
    
    const btnDown = document.createElement('button');
    btnDown.className = 'maze-btn maze-btn-down';
    btnDown.innerHTML = '▼';
    btnDown.addEventListener('click', () => movePlayer('down'));
    
    const btnRight = document.createElement('button');
    btnRight.className = 'maze-btn maze-btn-right';
    btnRight.innerHTML = '►';
    btnRight.addEventListener('click', () => movePlayer('right'));
    
    // Susun D-pad layout
    controls.appendChild(btnUp);
    controls.appendChild(btnLeft);
    controls.appendChild(btnDown);
    controls.appendChild(btnRight);
    
    mazeDiv.appendChild(controls);
    container.appendChild(mazeDiv);
    
    // Animasi fade in
    mazeDiv.classList.add('fade-in');
    
    // Mulai pergerakan otomatis penjaga
    guards.forEach((guard) => {
        const intervalId = setInterval(() => {
            if (isWinning) return; // Stop saat menang
            
            // Pindah ke posisi berikutnya dalam path (loop)
            guard.pathIndex = (guard.pathIndex + 1) % guard.path.length;
            const nextPos = guard.path[guard.pathIndex];
            
            // Update posisi visual penjaga
            const targetCell = gridContainer.querySelector(
                `.maze-cell[data-row="${nextPos.row}"][data-col="${nextPos.col}"]`
            );
            if (targetCell && guard.element) {
                targetCell.appendChild(guard.element);
            }
            
            // Cek tabrakan dengan pemain SETELAH penjaga bergerak
            if (playerPos.row === nextPos.row && playerPos.col === nextPos.col) {
                handleGuardCollision();
            }
        }, guard.intervalMs);
        
        guardIntervals.push(intervalId);
    });
    
    // === LOGIC PERGERAKAN ===
    /**
     * movePlayer: Fungsi untuk menggerakkan pemain ke arah tertentu
     * 
     * Validasi:
     * 1. Cek apakah posisi target dalam batas grid (0-6)
     * 2. Cek apakah posisi target adalah jalan (MAZE_GRID[row][col] === 0)
     * 
     * Jika valid: update posisi, re-render player, cek tabrakan dengan penjaga, cek kondisi menang
     * Jika tidak valid: abaikan (beri shake feedback)
     */
    function movePlayer(direction) {
        if (isWinning) return; // Prevent input saat menang
        
        // Simpan posisi sebelumnya untuk push-back jika tabrakan
        previousPlayerPos = { ...playerPos };
        
        // Hitung posisi target berdasarkan arah
        let targetRow = playerPos.row;
        let targetCol = playerPos.col;
        
        switch (direction) {
            case 'up':
                targetRow = playerPos.row - 1;
                break;
            case 'down':
                targetRow = playerPos.row + 1;
                break;
            case 'left':
                targetCol = playerPos.col - 1;
                break;
            case 'right':
                targetCol = playerPos.col + 1;
                break;
        }
        
        // Validasi: apakah posisi target valid?
        // 1. Cek batas grid (dinamis sesuai ukuran MAZE_GRID)
        const maxRow = MAZE_GRID.length - 1;
        const maxCol = MAZE_GRID[0].length - 1;
        
        if (targetRow < 0 || targetRow > maxRow || targetCol < 0 || targetCol > maxCol) {
            shakeCell(playerPos.row, playerPos.col);
            return;
        }
        
        // 2. Cek apakah jalan (bukan tembok)
        if (MAZE_GRID[targetRow][targetCol] === 1) {
            shakeCell(playerPos.row, playerPos.col);
            return;
        }
        
        // Posisi valid! Update state
        playerPos = { row: targetRow, col: targetCol };
        
        // Re-render posisi player
        updatePlayerPosition();
        
        // Cek tabrakan dengan penjaga SETELAH pemain bergerak
        const collidedWithGuard = guards.some(guard => {
            const guardPos = guard.path[guard.pathIndex];
            return guardPos.row === playerPos.row && guardPos.col === playerPos.col;
        });
        
        if (collidedWithGuard) {
            handleGuardCollision();
            return; // Stop, jangan cek win
        }
        
        // Cek kondisi menang
        if (playerPos.row === GOAL_POS.row && playerPos.col === GOAL_POS.col) {
            winGame();
        }
    }
    
    /**
     * updatePlayerPosition: Update visual posisi player di grid
     */
    function updatePlayerPosition() {
        const player = document.getElementById('mazePlayer');
        
        // Cari cell target
        const targetCell = document.querySelector(
            `.maze-cell[data-row="${playerPos.row}"][data-col="${playerPos.col}"]`
        );
        
        if (targetCell) {
            // Pindahkan player ke cell target
            targetCell.appendChild(player);
        }
    }
    
    /**
     * shakeCell: Feedback visual saat nabrak tembok/batas
     */
    function shakeCell(row, col) {
        const cell = document.querySelector(
            `.maze-cell[data-row="${row}"][data-col="${col}"]`
        );
        
        if (cell) {
            cell.classList.add('maze-shake');
            setTimeout(() => {
                cell.classList.remove('maze-shake');
            }, 300);
        }
    }
    
    /**
     * handleGuardCollision: Handle tabrakan dengan penjaga
     * Push back pemain ke posisi sebelumnya + feedback visual
     */
    function handleGuardCollision() {
        // Push back ke posisi sebelum langkah terakhir
        playerPos = { ...previousPlayerPos };
        updatePlayerPosition();
        
        // Feedback visual: shake + flash merah
        const player = document.getElementById('mazePlayer');
        const currentCell = document.querySelector(
            `.maze-cell[data-row="${playerPos.row}"][data-col="${playerPos.col}"]`
        );
        
        if (player) {
            player.classList.add('maze-player-caught');
            setTimeout(() => {
                player.classList.remove('maze-player-caught');
            }, 400);
        }
        
        if (currentCell) {
            currentCell.classList.add('maze-shake');
            setTimeout(() => {
                currentCell.classList.remove('maze-shake');
            }, 300);
        }
        
        // Tampilkan teks feedback playful
        showCaughtMessage();
    }
    
    /**
     * showCaughtMessage: Tampilkan pesan "ups, ketahuan!" saat tabrakan
     */
    function showCaughtMessage() {
        const messages = [
            'Ups, ketahuan! 👻',
            'Awas penjaganya! 😱',
            'Hati-hati dong! 💨',
            'Jangan nabrak! 🚫'
        ];
        
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        
        const msgEl = document.createElement('div');
        msgEl.className = 'maze-caught-msg';
        msgEl.textContent = randomMsg;
        mazeDiv.appendChild(msgEl);
        
        setTimeout(() => {
            msgEl.remove();
        }, 1500);
    }
    
    /**
     * winGame: Kondisi menang - celebrasi ringan + callback
     */
    function winGame() {
        isWinning = true;
        
        // Stop semua interval penjaga
        guardIntervals.forEach(id => clearInterval(id));
        guardIntervals = [];
        
        // Animasi player berubah jadi hati
        const player = document.getElementById('mazePlayer');
        player.classList.add('maze-player-win');
        
        // Animasi goal cell
        const goalCell = document.querySelector(
            `.maze-cell[data-row="${GOAL_POS.row}"][data-col="${GOAL_POS.col}"]`
        );
        goalCell.classList.add('maze-goal-reached');
        
        // Spawn confetti sederhana (CSS-based)
        createConfetti(goalCell);
        
        // Tahan 1.5 detik, lalu trigger onWin
        setTimeout(() => {
            callbacks.onWin();
        }, 1500);
    }
    
    /**
     * createConfetti: Animasi confetti ringan buatan sendiri (CSS/JS)
     */
    function createConfetti(targetElement) {
        const colors = [
            'var(--color-gold)',           // teal accent
            'var(--color-burgundy)',       // sky blue
            'var(--color-gold-light)',     // light teal
            'var(--color-burgundy-light)', // light blue
        ];
        
        for (let i = 0; i < 12; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'maze-confetti';
            confetti.style.setProperty('--confetti-color', colors[i % colors.length]);
            confetti.style.setProperty('--confetti-delay', `${i * 0.05}s`);
            confetti.style.setProperty('--confetti-x', `${(Math.random() - 0.5) * 100}px`);
            confetti.style.setProperty('--confetti-rotation', `${Math.random() * 360}deg`);
            
            targetElement.appendChild(confetti);
            
            // Hapus setelah animasi selesai
            setTimeout(() => {
                confetti.remove();
            }, 1000);
        }
    }
    
    // Keyboard controls (bonus - opsional)
    const keyHandler = (e) => {
        if (isWinning) return;
        
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                e.preventDefault();
                movePlayer('up');
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                e.preventDefault();
                movePlayer('down');
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                e.preventDefault();
                movePlayer('left');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                e.preventDefault();
                movePlayer('right');
                break;
        }
    };
    
    document.addEventListener('keydown', keyHandler);
    
    // Store cleanup function to remove event listener
    // Called when callbacks.onBack() or callbacks.onWin() is invoked
    const cleanupMaze = () => {
        document.removeEventListener('keydown', keyHandler);
        // Clear semua interval penjaga
        guardIntervals.forEach(id => clearInterval(id));
        guardIntervals = [];
    };
    
    // Override callbacks to ensure cleanup happens
    const originalOnBack = callbacks.onBack;
    const originalOnWin = callbacks.onWin;
    
    callbacks.onBack = () => {
        cleanupMaze();
        originalOnBack();
    };
    
    callbacks.onWin = () => {
        cleanupMaze();
        originalOnWin();
    };
}
