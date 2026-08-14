/**
 * game-sudoku.js - VERSION 6x6
 * Mini Sudoku 6x6 - Isi grid 6x6 dengan angka 1-6 tanpa pengulangan
 * di setiap baris, kolom, dan kotak 2x3
 * 
 * Pattern: renderGameSudoku(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

// ===================================
// KONSTANTA PUZZLE - JANGAN DIUBAH!
// ===================================

/**
 * PUZZLE_GRID: Grid awal Sudoku 6x6
 * 0 = kotak kosong yang harus diisi pemain
 * 1-6 = angka "given" yang terkunci, tidak bisa diubah
 * 
 * Puzzle ini sudah diverifikasi manual - solusi lengkapnya:
 * [1,2,3,4,5,6]
 * [4,5,6,1,2,3]
 * [2,3,1,5,6,4]
 * [5,6,4,2,3,1]
 * [3,1,2,6,4,5]
 * [6,4,5,3,1,2]
 */
const PUZZLE_GRID = [
    [1, 0, 3, 0, 5, 0],
    [0, 5, 0, 1, 0, 3],
    [2, 0, 1, 0, 6, 0],
    [0, 6, 0, 2, 0, 1],
    [3, 0, 2, 0, 4, 0],
    [0, 4, 0, 3, 0, 2]
];

function renderGameSudoku(container, callbacks) {
    // Debug: pastikan ini versi 6x6
    console.log('🎮 Sudoku 6x6 loaded - Total cells:', 6 * 6);
    
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State game: copy grid untuk tracking isian pemain
    let currentGrid = PUZZLE_GRID.map(row => [...row]);
    let selectedCell = null; // { row, col } atau null
    let isWinning = false; // Flag untuk prevent input saat menang
    
    // Buat elemen sudoku container
    const sudokuDiv = document.createElement('div');
    sudokuDiv.className = 'sudoku-container';
    
    // === HEADER ===
    const header = document.createElement('div');
    header.className = 'sudoku-header';
    
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    const title = document.createElement('h2');
    title.className = 'sudoku-title';
    title.textContent = 'MINI SUDOKU';
    header.appendChild(title);
    
    sudokuDiv.appendChild(header);
    
    // === INSTRUKSI ===
    const instructions = document.createElement('p');
    instructions.className = 'sudoku-instructions';
    instructions.textContent = 'ISI SEMUA KOTAK KOSONG. TIAP BARIS, KOLOM, DAN KOTAK 2×3 HARUS BERISI 1-6 TANPA KEMBAR.';
    sudokuDiv.appendChild(instructions);
    
    // === GRID SUDOKU ===
    const gridContainer = document.createElement('div');
    gridContainer.className = 'sudoku-grid';
    
    // FUTURE-PROOF: Set grid size dynamically based on PUZZLE_GRID
    const gridSize = PUZZLE_GRID.length; // 6 untuk 6x6
    gridContainer.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    gridContainer.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;
    
    // Render grid 6x6 dengan garis pemisah kotak 2x3
    for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
            const cell = document.createElement('div');
            cell.className = 'sudoku-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const value = currentGrid[row][col];
            const isGiven = PUZZLE_GRID[row][col] !== 0;
            
            if (isGiven) {
                // Sel given/terkunci
                cell.classList.add('sudoku-given');
                cell.textContent = value;
            } else if (value !== 0) {
                // Sel terisi oleh pemain
                cell.textContent = value;
                cell.classList.add('sudoku-filled');
            }
            
            // Garis pemisah kotak 2x3 yang lebih tebal
            // Border tebal vertikal: setiap kelipatan 3 kolom (setelah col 2 dan 5)
            if (col === 2) cell.classList.add('border-right-thick');
            // Border tebal horizontal: setiap kelipatan 2 baris (setelah row 1 dan 3)
            if (row === 1 || row === 3) cell.classList.add('border-bottom-thick');
            
            // Click handler untuk sel non-given
            if (!isGiven) {
                cell.addEventListener('click', () => {
                    if (isWinning) return;
                    selectCell(row, col);
                });
            }
            
            gridContainer.appendChild(cell);
        }
    }
    
    console.log('✅ Grid rendered: 36 cells created (6x6)');
    
    sudokuDiv.appendChild(gridContainer);
    
    // === NUMBER PICKER ===
    const pickerContainer = document.createElement('div');
    pickerContainer.className = 'sudoku-picker-container';
    
    const pickerLabel = document.createElement('div');
    pickerLabel.className = 'sudoku-picker-label';
    pickerLabel.textContent = 'Pilih angka:';
    pickerContainer.appendChild(pickerLabel);
    
    const picker = document.createElement('div');
    picker.className = 'sudoku-picker';
    
    // Tombol angka 1-6
    for (let num = 1; num <= 6; num++) {
        const btn = document.createElement('button');
        btn.className = 'sudoku-picker-btn';
        btn.textContent = num;
        btn.dataset.number = num;
        btn.disabled = true; // Disabled sampai ada sel terpilih
        btn.addEventListener('click', () => {
            if (selectedCell) {
                fillCell(selectedCell.row, selectedCell.col, num);
            }
        });
        picker.appendChild(btn);
    }
    
    // Tombol Hapus
    const btnErase = document.createElement('button');
    btnErase.className = 'sudoku-picker-btn sudoku-picker-erase';
    btnErase.textContent = '✕';
    btnErase.disabled = true;
    btnErase.addEventListener('click', () => {
        if (selectedCell) {
            fillCell(selectedCell.row, selectedCell.col, 0);
        }
    });
    picker.appendChild(btnErase);
    
    pickerContainer.appendChild(picker);
    sudokuDiv.appendChild(pickerContainer);
    
    // === TOMBOL ULANG ===
    const btnReset = document.createElement('button');
    btnReset.className = 'sudoku-reset-btn';
    btnReset.textContent = '🔄 Ulang';
    btnReset.addEventListener('click', resetGrid);
    sudokuDiv.appendChild(btnReset);
    
    container.appendChild(sudokuDiv);
    
    // Animasi fade in
    sudokuDiv.classList.add('fade-in');
    
    // ===================================
    // FUNGSI HELPER
    // ===================================
    
    /**
     * selectCell: Pilih sel untuk di-isi/edit
     */
    function selectCell(row, col) {
        selectedCell = { row, col };
        
        // Update visual: hapus highlight sebelumnya
        document.querySelectorAll('.sudoku-cell-selected').forEach(el => {
            el.classList.remove('sudoku-cell-selected');
        });
        
        // Highlight sel terpilih
        const cellEl = document.querySelector(
            `.sudoku-cell[data-row="${row}"][data-col="${col}"]`
        );
        cellEl.classList.add('sudoku-cell-selected');
        
        // Enable number picker
        document.querySelectorAll('.sudoku-picker-btn').forEach(btn => {
            btn.disabled = false;
        });
    }
    
    /**
     * fillCell: Isi sel dengan angka (atau 0 untuk hapus)
     */
    function fillCell(row, col, num) {
        // Update state
        currentGrid[row][col] = num;
        
        // Update visual
        const cellEl = document.querySelector(
            `.sudoku-cell[data-row="${row}"][data-col="${col}"]`
        );
        
        if (num === 0) {
            cellEl.textContent = '';
            cellEl.classList.remove('sudoku-filled');
        } else {
            cellEl.textContent = num;
            cellEl.classList.add('sudoku-filled');
        }
        
        // Deselect cell
        cellEl.classList.remove('sudoku-cell-selected');
        selectedCell = null;
        
        // Disable picker
        document.querySelectorAll('.sudoku-picker-btn').forEach(btn => {
            btn.disabled = true;
        });
        
        // Check conflicts dan kondisi menang
        checkConflicts();
        checkWin();
    }
    
    /**
     * checkConflicts: Cek semua sel untuk konflik
     * Konflik = angka yang sama di baris/kolom/kotak 2x3 yang sama
     */
    function checkConflicts() {
        // Hapus semua highlight konflik
        document.querySelectorAll('.sudoku-conflict').forEach(el => {
            el.classList.remove('sudoku-conflict');
        });
        
        const conflicts = new Set(); // Set of "row,col" strings
        
        // Cek setiap sel yang terisi
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                const value = currentGrid[row][col];
                if (value === 0) continue; // Skip sel kosong
                
                // Cek baris (horizontal)
                for (let c = 0; c < 6; c++) {
                    if (c !== col && currentGrid[row][c] === value) {
                        conflicts.add(`${row},${col}`);
                        conflicts.add(`${row},${c}`);
                    }
                }
                
                // Cek kolom (vertical)
                for (let r = 0; r < 6; r++) {
                    if (r !== row && currentGrid[r][col] === value) {
                        conflicts.add(`${row},${col}`);
                        conflicts.add(`${r},${col}`);
                    }
                }
                
                // Cek kotak 2x3
                // Tentukan kotak mana sel ini berada
                // Grid 6x6 dibagi menjadi 6 kotak 2x3:
                // - Horizontal: 3 kotak (col/3)
                // - Vertical: 2 kotak (row/2)
                const boxStartRow = Math.floor(row / 2) * 2;
                const boxStartCol = Math.floor(col / 3) * 3;
                
                for (let r = boxStartRow; r < boxStartRow + 2; r++) {
                    for (let c = boxStartCol; c < boxStartCol + 3; c++) {
                        if (r !== row || c !== col) {
                            if (currentGrid[r][c] === value) {
                                conflicts.add(`${row},${col}`);
                                conflicts.add(`${r},${c}`);
                            }
                        }
                    }
                }
            }
        }
        
        // Apply conflict highlight ke semua sel berkonflik
        conflicts.forEach(key => {
            const [r, c] = key.split(',').map(Number);
            const cellEl = document.querySelector(
                `.sudoku-cell[data-row="${r}"][data-col="${c}"]`
            );
            if (cellEl) {
                cellEl.classList.add('sudoku-conflict');
            }
        });
    }
    
    /**
     * checkWin: Cek apakah puzzle sudah selesai (semua terisi + tidak ada konflik)
     */
    function checkWin() {
        // Cek 1: Apakah semua sel terisi?
        let allFilled = true;
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                if (currentGrid[row][col] === 0) {
                    allFilled = false;
                    break;
                }
            }
            if (!allFilled) break;
        }
        
        if (!allFilled) return; // Belum selesai
        
        // Cek 2: Apakah ada konflik?
        const hasConflict = document.querySelectorAll('.sudoku-conflict').length > 0;
        
        if (!hasConflict) {
            // MENANG! 🎉
            winGame();
        }
    }
    
    /**
     * resetGrid: Reset grid kembali ke PUZZLE_GRID awal
     */
    function resetGrid() {
        if (isWinning) return;
        
        // Reset state
        currentGrid = PUZZLE_GRID.map(row => [...row]);
        selectedCell = null;
        
        // Reset visual: render ulang semua sel
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                const cellEl = document.querySelector(
                    `.sudoku-cell[data-row="${row}"][data-col="${col}"]`
                );
                
                const value = currentGrid[row][col];
                const isGiven = PUZZLE_GRID[row][col] !== 0;
                
                // Reset classes
                cellEl.className = 'sudoku-cell';
                
                // Re-apply border classes
                if (col === 2) cellEl.classList.add('border-right-thick');
                if (row === 1 || row === 3) cellEl.classList.add('border-bottom-thick');
                
                if (isGiven) {
                    cellEl.classList.add('sudoku-given');
                    cellEl.textContent = value;
                } else {
                    cellEl.textContent = '';
                }
            }
        }
        
        // Disable picker
        document.querySelectorAll('.sudoku-picker-btn').forEach(btn => {
            btn.disabled = true;
        });
        
        // Shake animation untuk feedback
        gridContainer.classList.add('sudoku-reset-shake');
        setTimeout(() => {
            gridContainer.classList.remove('sudoku-reset-shake');
        }, 300);
    }
    
    /**
     * winGame: Kondisi menang - celebrasi penuh dengan confetti + callback
     */
    function winGame() {
        isWinning = true;
        
        // Animasi semua sel flash hijau
        document.querySelectorAll('.sudoku-cell').forEach(cell => {
            cell.classList.add('sudoku-win-flash');
        });
        
        // Spawn confetti penuh (konsisten dengan game lain)
        createConfetti();
        
        // Tahan 1.5 detik, lalu trigger onWin
        setTimeout(() => {
            callbacks.onWin();
        }, 1500);
    }
    
    /**
     * createConfetti: Animasi confetti ringan buatan sendiri (CSS/JS)
     * Konsisten dengan game-memory.js, game-simon.js, game-maze.js
     */
    function createConfetti() {
        const emojis = ['🎉', '⭐', '✨', '🎊', '💫', '🎈'];
        
        // Spawn 30 confetti particles tersebar di layar
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'sudoku-confetti';
            confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            
            // Posisi horizontal random (0-100%)
            confetti.style.left = `${Math.random() * 100}%`;
            
            // Delay random untuk efek bergelombang
            confetti.style.animationDelay = `${Math.random() * 0.5}s`;
            
            // Durasi random (1-2 detik)
            confetti.style.animationDuration = `${1 + Math.random()}s`;
            
            sudokuDiv.appendChild(confetti);
            
            // Hapus setelah animasi selesai
            setTimeout(() => {
                confetti.remove();
            }, 2000);
        }
    }
}
