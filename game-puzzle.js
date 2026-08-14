/**
 * game-puzzle.js
 * Game "Puzzle Pola" - Susun kembali 9 keping gambar abstrak yang diacak
 * 
 * Aturan:
 * - Grid 3x3 (9 keping) menampilkan satu artwork abstrak yang dipotong
 * - Posisi keping diacak di awal
 * - Tap dua keping untuk menukar posisi
 * - Susun sampai artwork utuh kembali
 */

// ===== KONSTANTA =====
const GRID_SIZE = 3;        // Grid 3x3
const CANVAS_PX = 300;      // Ukuran artwork utuh dalam px (tiap keping = 100px)
const JUMLAH_ACAKAN = 15;   // Berapa kali pairwise swap dilakukan saat mengacak

/**
 * Artwork sebagai background pattern bersama
 * GANTI URL di bawah ini dengan link gambar Anda sendiri
 * Gambar akan otomatis fit ke ukuran puzzle apapun ukuran aslinya
 */
const ARTWORK_IMAGE_URL = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSKI_oKW1NluS7Xhw-eihjynUt_A7WdTItwQPnVE-UBw&s=10';

/**
 * Render game Puzzle Pola
 * @param {HTMLElement} container - Container untuk game
 * @param {Object} callbacks - { onWin, onBack }
 */
function renderGamePuzzle(container, callbacks) {
    // Reset container styles ke default sebelum render
    container.innerHTML = '';
    container.style.cssText = '';
    container.className = '';
    
    // Set game-specific styles
    container.style.cssText = `
        height: 100dvh;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: var(--space-xl);
        background: linear-gradient(135deg, var(--color-cream) 0%, var(--color-cream-secondary) 100%);
    `;

    // ===== STATE GAME =====
    // Array 9 elemen (index 0-8) merepresentasikan 9 slot DOM tetap di grid
    // Tiap elemen menyimpan homeIndex (0-8) yang menunjukkan artwork MANA yang ditampilkan di slot itu
    const slots = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({ 
        homeIndex: i // Inisialisasi: kondisi "selesai"
    }));
    
    let selectedSlot = null; // Slot yang sedang terpilih (untuk swap)

    // ===== ACAK POSISI =====
    // Lakukan JUMLAH_ACAKAN kali pertukaran homeIndex antara dua slot random berbeda
    let shuffleAttempt = 0;
    const maxShuffleAttempts = 10; // Proteksi infinite loop
    
    function shufflePuzzle() {
        for (let i = 0; i < JUMLAH_ACAKAN; i++) {
            const idx1 = Math.floor(Math.random() * slots.length);
            let idx2 = Math.floor(Math.random() * slots.length);
            // Pastikan idx2 berbeda dari idx1
            while (idx2 === idx1) {
                idx2 = Math.floor(Math.random() * slots.length);
            }
            // Tukar homeIndex
            const temp = slots[idx1].homeIndex;
            slots[idx1].homeIndex = slots[idx2].homeIndex;
            slots[idx2].homeIndex = temp;
        }
    }

    // Acak sampai hasilnya TIDAK sama dengan kondisi selesai
    do {
        shufflePuzzle();
        shuffleAttempt++;
        // Cek apakah sudah selesai (sangat jarang tapi mungkin)
        const isSolved = slots.every((slot, idx) => slot.homeIndex === idx);
        if (!isSolved) break;
    } while (shuffleAttempt < maxShuffleAttempts);

    // ===== HEADER =====
    const header = document.createElement('div');
    header.style.cssText = `
        width: 100%;
        max-width: 600px;
        margin-bottom: var(--space-lg);
        display: flex;
        flex-direction: column;
        gap: var(--space-sm);
    `;

    // Tombol kembali dengan styling 8-bit (konsisten dengan game-sudoku.js dan game-maze.js)
    const btnBack = document.createElement('button');
    btnBack.textContent = '← Kembali';
    btnBack.className = 'btn-back-small';
    btnBack.addEventListener('click', () => {
        cleanupPuzzleGame();
        callbacks.onBack();
    });
    header.appendChild(btnBack);

    // Judul
    const title = document.createElement('h1');
    title.textContent = 'Puzzle Pola';
    title.style.cssText = `
        font-family: var(--font-display);
        font-size: clamp(var(--text-2xl), 5vw, var(--text-4xl));
        font-weight: var(--weight-bold);
        color: var(--color-burgundy);
        text-align: center;
        margin: 0;
    `;
    header.appendChild(title);

    // Instruksi
    const instruction = document.createElement('p');
    instruction.textContent = 'Tap dua keping buat tukar posisi, susun sampai jadi utuh';
    instruction.style.cssText = `
        font-family: var(--font-body);
        font-size: var(--text-sm);
        color: var(--color-gray-medium);
        text-align: center;
        margin: 0;
    `;
    header.appendChild(instruction);

    container.appendChild(header);

    // ===== GRID PUZZLE =====
    const gridContainer = document.createElement('div');
    gridContainer.style.cssText = `
        position: relative;
        width: min(90vw, 400px);
        aspect-ratio: 1;
        background: var(--color-white);
        border-radius: var(--radius-xl);
        box-shadow: var(--shadow-xl);
        padding: var(--space-sm);
        display: grid;
        grid-template-columns: repeat(${GRID_SIZE}, 1fr);
        grid-template-rows: repeat(${GRID_SIZE}, 1fr);
        gap: 2px;
        overflow: hidden;
    `;

    // Buat 9 elemen keping
    const pieceElements = [];
    for (let i = 0; i < slots.length; i++) {
        const piece = document.createElement('div');
        piece.dataset.slotIndex = i;
        piece.style.cssText = `
            position: relative;
            border-radius: var(--radius-sm);
            cursor: pointer;
            overflow: hidden;
            transition: all var(--duration-fast) var(--easing-smooth);
            border: 2px solid var(--color-gray-lighter);
            background-size: ${CANVAS_PX}px ${CANVAS_PX}px;
            background-repeat: no-repeat;
        `;
        
        // Event listener untuk tap/click
        piece.addEventListener('click', () => handlePieceClick(i));
        
        pieceElements.push(piece);
        gridContainer.appendChild(piece);
    }

    container.appendChild(gridContainer);

    // ===== FUNGSI UPDATE TAMPILAN =====
    /**
     * Update background-position tiap keping berdasarkan homeIndex
     * Keping di baris R kolom C (0-indexed) dengan homeIndex H:
     * - H menentukan potongan artwork mana yang ditampilkan
     * - background-position: -(C_artwork × 100)px -(R_artwork × 100)px
     *   dimana C_artwork = H % GRID_SIZE, R_artwork = floor(H / GRID_SIZE)
     */
    function updatePiecesDisplay(animate = false) {
        slots.forEach((slot, slotIdx) => {
            const piece = pieceElements[slotIdx];
            const homeIdx = slot.homeIndex;
            
            // Hitung posisi artwork yang "benar" untuk homeIndex ini
            const colArtwork = homeIdx % GRID_SIZE;
            const rowArtwork = Math.floor(homeIdx / GRID_SIZE);
            
            // Hitung ukuran tiap keping (responsif terhadap ukuran grid)
            const pieceSize = 100; // px dalam artwork asli
            
            // Set background
            piece.style.backgroundImage = `url('${ARTWORK_IMAGE_URL}')`;
            piece.style.backgroundPosition = `${-colArtwork * pieceSize}px ${-rowArtwork * pieceSize}px`;
            
            // Animasi flash saat bertukar (jika animate = true)
            if (animate) {
                piece.style.animation = 'none';
                setTimeout(() => {
                    piece.style.animation = 'puzzleSwapFlash 0.3s ease-out';
                }, 10);
            }
        });
    }

    // Inject animasi flash untuk swap
    if (!document.getElementById('puzzle-swap-animation')) {
        const style = document.createElement('style');
        style.id = 'puzzle-swap-animation';
        style.textContent = `
            @keyframes puzzleSwapFlash {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.7; transform: scale(0.95); }
            }
        `;
        document.head.appendChild(style);
    }

    // Initial render
    updatePiecesDisplay();

    // ===== HANDLE KLIK KEPING =====
    function handlePieceClick(slotIdx) {
        if (selectedSlot === null) {
            // Belum ada yang terpilih -> pilih keping ini
            selectedSlot = slotIdx;
            const piece = pieceElements[slotIdx];
            piece.style.border = '3px solid var(--color-burgundy)';
            piece.style.boxShadow = '0 0 12px rgba(74, 144, 210, 0.6)';
        } else if (selectedSlot === slotIdx) {
            // Tap ulang keping yang sama -> batalkan pemilihan
            deselectPiece();
        } else {
            // Tap keping kedua -> tukar homeIndex
            const idx1 = selectedSlot;
            const idx2 = slotIdx;
            
            // Tukar homeIndex
            const temp = slots[idx1].homeIndex;
            slots[idx1].homeIndex = slots[idx2].homeIndex;
            slots[idx2].homeIndex = temp;
            
            // Update tampilan dengan animasi
            updatePiecesDisplay(true);
            
            // Batalkan pemilihan
            deselectPiece();
            
            // Cek kondisi menang (setelah sedikit delay supaya animasi selesai)
            setTimeout(() => {
                checkWinCondition();
            }, 350);
        }
    }

    function deselectPiece() {
        if (selectedSlot !== null) {
            const piece = pieceElements[selectedSlot];
            piece.style.border = '2px solid var(--color-gray-lighter)';
            piece.style.boxShadow = 'none';
            selectedSlot = null;
        }
    }

    // ===== CEK KONDISI MENANG =====
    function checkWinCondition() {
        // Cek apakah semua slot punya homeIndex = index slot
        const isSolved = slots.every((slot, idx) => slot.homeIndex === idx);
        
        if (isSolved) {
            // Hilangkan garis pemisah (border & gap) supaya artwork terlihat utuh
            gridContainer.style.gap = '0';
            pieceElements.forEach(piece => {
                piece.style.border = 'none';
            });
            
            // Animasi menang: sparkle confetti ringan
            createWinAnimation();
            
            // Tahan 1.5 detik, lalu panggil onWin
            setTimeout(() => {
                cleanupPuzzleGame(); // Cleanup sebelum panggil onWin
                callbacks.onWin();
            }, 1500);
        }
    }

    // ===== ANIMASI MENANG =====
    function createWinAnimation() {
        // Disable interaksi sementara
        pieceElements.forEach(piece => {
            piece.style.pointerEvents = 'none';
        });
        
        // Buat confetti/sparkle ringan dengan CSS/JS sendiri (tanpa library)
        const confettiContainer = document.createElement('div');
        confettiContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            pointer-events: none;
            z-index: 9999;
        `;
        document.body.appendChild(confettiContainer);

        // Inject keyframes confetti
        if (!document.getElementById('puzzle-confetti-animation')) {
            const style = document.createElement('style');
            style.id = 'puzzle-confetti-animation';
            style.textContent = `
                @keyframes puzzleConfettiFall {
                    0% {
                        transform: translateY(0) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        // Generate 30 particle confetti
        const colors = [
            'var(--color-burgundy)',       // sky blue
            'var(--color-gold)',           // teal accent
            'var(--color-gold-light)',     // light teal
            'var(--color-burgundy-dark)',  // dark sky blue
        ];
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: 50%;
                top: ${Math.random() * 20}vh;
                left: ${Math.random() * 100}vw;
                animation: puzzleConfettiFall ${1.5 + Math.random()}s ease-out forwards;
                animation-delay: ${Math.random() * 0.3}s;
            `;
            confettiContainer.appendChild(particle);
        }

        // Hapus confetti setelah animasi selesai
        setTimeout(() => {
            confettiContainer.remove();
        }, 2500);
    }
    
    // ===== CLEANUP FUNCTION =====
    /**
     * cleanupPuzzleGame()
     * Membersihkan styles dan classes yang di-inject oleh game puzzle
     * Dipanggil sebelum kembali ke hub
     */
    function cleanupPuzzleGame() {
        // Reset container styles
        container.style.cssText = '';
        container.className = '';
        
        // Hapus style elements yang di-inject
        const puzzleSwapAnim = document.getElementById('puzzle-swap-animation');
        if (puzzleSwapAnim) {
            puzzleSwapAnim.remove();
        }
        
        const puzzleConfettiAnim = document.getElementById('puzzle-confetti-animation');
        if (puzzleConfettiAnim) {
            puzzleConfettiAnim.remove();
        }
    }
}
