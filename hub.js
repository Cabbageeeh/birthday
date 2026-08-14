/**
 * hub.js
 * Hub Mini-Games - halaman pilihan 7 mini-game
 * User harus menyelesaikan MINIMAL 3 dari 7 game untuk bisa lanjut ke tahap berikutnya
 * 
 * Pattern callbacks untuk game-game di hub:
 * - Game dipanggil dengan: renderGameXXX(container, { onWin, onBack })
 * - onWin() → tandai game selesai dan kembali ke grid hub
 * - onBack() → kembali ke grid hub tanpa menandai selesai
 */

// ===================================
// KONFIGURASI GAMES (gampang diedit)
// ===================================
const GAMES_CONFIG = [
    {
        id: 'sudoku',
        name: 'Mini Sudoku',
        icon: '🔢',
        getRenderer: () => renderGameSudoku  // Lazy load - dipanggil saat diklik
    },
    {
        id: 'memory',
        name: 'Memory Match',
        icon: '🃏',
        getRenderer: () => renderGameMemory
    },
    {
        id: 'simon',
        name: 'Ikutin Pola',
        icon: '🎵',
        getRenderer: () => renderGameSimon
    },
    {
        id: 'maze',
        name: 'Labirin Hati',
        icon: '🌀',
        getRenderer: () => renderGameMaze
    },
    {
        id: 'emoji',
        name: 'Tebak Emoji',
        icon: '😊',
        getRenderer: () => renderGameEmoji
    },
    {
        id: 'whack',
        name: 'Tangkap yang Bener',
        icon: '🔨',
        getRenderer: () => renderGameWhack
    },
    {
        id: 'puzzle',
        name: 'Puzzle Pola',
        icon: '🧩',
        getRenderer: () => renderGamePuzzle
    },
    {
        id: 'dino',
        name: 'Dino Run',
        icon: '🦖',
        getRenderer: () => renderGameDino
    },
    {
        id: 'snake',
        name: 'Snake',
        icon: '🐍',
        getRenderer: () => renderGameSnake
    },
    {
        id: 'catch-talenta',
        name: 'Tangkap Talenta',
        icon: '🧺',
        getRenderer: () => renderGameCatch
    }
];

// ===================================
// STATE TRACKING (persistent selama sesi)
// ===================================
// Tracking status selesai tiap game by id
// Module-level scope supaya status tetap nyambung saat gonta-ganti antar game dan hub
let gamesSelesai = {};

// Initialize semua game status ke false
GAMES_CONFIG.forEach(game => {
    gamesSelesai[game.id] = false;
});

// Jumlah game yang harus diselesaikan untuk bisa lanjut
const REQUIRED_COUNT = 3;

// ===================================
// HELPER FUNCTIONS
// ===================================
/**
 * getCompletedGameNames()
 * Return array berisi "name" dari GAMES_CONFIG untuk setiap game yang sudah diselesaikan
 * Digunakan oleh sertifikat.js untuk menampilkan daftar game yang sudah diselesaikan
 * 
 * @returns {Array<string>} Array of completed game names
 */
function getCompletedGameNames() {
    const completedNames = [];
    
    GAMES_CONFIG.forEach(game => {
        if (gamesSelesai[game.id] === true) {
            completedNames.push(game.name);
        }
    });
    
    return completedNames;
}

// ===================================
// MAIN HUB FUNCTION
// ===================================
/**
 * renderHub(container, onNext)
 * Render hub page dengan grid 7 game tiles
 * Pattern konsisten dengan babak-babak lainnya: (container, onNext)
 */
function renderHub(container, onNext) {
    // Sembunyikan progress bar (sudah penuh 3/3, tidak relevan lagi di fase hub)
    const progressBarWrapper = document.getElementById('progress-bar-wrapper');
    if (progressBarWrapper) {
        progressBarWrapper.style.display = 'none';
    }
    
    // Tampilkan grid hub
    showGrid(container, onNext);
}

// ===================================
// INTERNAL HELPERS
// ===================================

/**
 * showGrid(container, onNext)
 * Menampilkan grid 7 tiles game + header counter + tombol lanjut
 */
function showGrid(container, onNext) {
    // Scroll ke atas saat kembali ke grid hub
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Bersihkan container
    container.innerHTML = '';
    
    // Hitung berapa game yang sudah selesai
    const completedCount = Object.values(gamesSelesai).filter(status => status === true).length;
    const isComplete = completedCount >= REQUIRED_COUNT;
    
    // Main hub container - 8-bit game select
    const hubDiv = document.createElement('div');
    hubDiv.className = 'hub-container';
    
    // ===== HEADER - HUD STYLE =====
    const headerDiv = document.createElement('div');
    headerDiv.className = 'hub-header';
    
    const titleDiv = document.createElement('h1');
    titleDiv.className = 'hub-title';
    titleDiv.textContent = '🎮 PILIH TANTANGANMU! 🎮';
    headerDiv.appendChild(titleDiv);
    
    // Counter - blocky HUD panel
    const counterDiv = document.createElement('div');
    counterDiv.className = 'hub-counter';
    
    const counterText = document.createElement('div');
    counterText.className = 'counter-text';
    counterText.textContent = `${completedCount} / ${REQUIRED_COUNT} SELESAI`;
    counterDiv.appendChild(counterText);
    
    // Hint atau complete message
    if (!isComplete) {
        const hintText = document.createElement('div');
        hintText.className = 'counter-hint';
        const remaining = REQUIRED_COUNT - completedCount;
        hintText.textContent = `(selesaikan ${remaining} lagi untuk lanjut)`;
        counterDiv.appendChild(hintText);
    } else {
        const completeText = document.createElement('div');
        completeText.className = 'counter-complete';
        completeText.textContent = '✨ KAMU SUDAH BISA LANJUT! ✨';
        counterDiv.appendChild(completeText);
    }
    
    headerDiv.appendChild(counterDiv);
    hubDiv.appendChild(headerDiv);
    
    // ===== GAMES GRID CONTAINER (scrollable) =====
    const gridContainerDiv = document.createElement('div');
    gridContainerDiv.className = 'games-grid-container';
    
    const gridDiv = document.createElement('div');
    gridDiv.className = 'games-grid';
    
    // Render semua game tiles - blocky card style
    GAMES_CONFIG.forEach(gameConfig => {
        const tileDiv = document.createElement('div');
        tileDiv.className = 'game-tile';
        
        // Tambahkan class selesai kalau game sudah selesai (untuk corner accent)
        if (gamesSelesai[gameConfig.id]) {
            tileDiv.classList.add('game-tile-selesai');
        }
        
        // Icon
        const iconDiv = document.createElement('div');
        iconDiv.className = 'game-icon';
        iconDiv.textContent = gameConfig.icon;
        tileDiv.appendChild(iconDiv);
        
        // Name
        const nameDiv = document.createElement('div');
        nameDiv.className = 'game-name';
        nameDiv.textContent = gameConfig.name;
        tileDiv.appendChild(nameDiv);
        
        // Status badge - blocky label, bukan pill halus
        const statusDiv = document.createElement('div');
        statusDiv.className = 'game-status';
        if (gamesSelesai[gameConfig.id]) {
            statusDiv.classList.add('status-selesai');
            statusDiv.textContent = 'SELESAI ✓';
        } else {
            statusDiv.classList.add('status-belum');
            statusDiv.textContent = 'BELUM';
        }
        tileDiv.appendChild(statusDiv);
        
        // Click handler - launch game
        tileDiv.addEventListener('click', () => {
            launchGame(container, onNext, gameConfig);
        });
        
        gridDiv.appendChild(tileDiv);
    });
    
    gridContainerDiv.appendChild(gridDiv);
    hubDiv.appendChild(gridContainerDiv);
    
    // ===== FOOTER (tombol lanjut) - 3D pixel button =====
    const footerDiv = document.createElement('div');
    footerDiv.className = 'hub-footer';
    
    const btnLanjut = document.createElement('button');
    btnLanjut.className = 'btn-primary btn-lanjut-hub';
    btnLanjut.textContent = 'LANJUT KE TAHAP BERIKUTNYA';
    
    // Disable tombol kalau belum cukup - desaturated/abu-abu tanpa shadow
    if (!isComplete) {
        btnLanjut.classList.add('btn-disabled');
        btnLanjut.disabled = true;
    } else {
        // Enable dan tambahkan click handler
        btnLanjut.addEventListener('click', () => {
            // Panggil callback onNext untuk lanjut ke tahap berikutnya
            onNext();
        });
    }
    
    footerDiv.appendChild(btnLanjut);
    hubDiv.appendChild(footerDiv);
    
    // Append ke container
    container.appendChild(hubDiv);
}

/**
 * launchGame(container, onNext, gameConfig)
 * Meluncurkan game tertentu dengan callbacks onWin dan onBack
 */
function launchGame(container, onNext, gameConfig) {
    // Dapatkan renderer function dari config (lazy load)
    const rendererFunction = gameConfig.getRenderer();
    
    // Callbacks untuk game
    const callbacks = {
        /**
         * onWin()
         * Dipanggil saat game berhasil diselesaikan (atau tombol "Tandai Selesai" diklik)
         * Tandai game sebagai selesai dan kembali ke grid hub dengan status terupdate
         */
        onWin: () => {
            gamesSelesai[gameConfig.id] = true;
            showGrid(container, onNext);
        },
        
        /**
         * onBack()
         * Dipanggil saat tombol "Kembali" diklik
         * Kembali ke grid hub tanpa mengubah status game
         */
        onBack: () => {
            showGrid(container, onNext);
        }
    };
    
    // Panggil renderer game dengan container dan callbacks
    // Pattern untuk semua game: renderGameXXX(container, { onWin, onBack })
    rendererFunction(container, callbacks);
}
