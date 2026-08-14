/**
 * babak2.js
 * Babak 2: Susun Kata - ketuk huruf untuk menyusun jawaban yang benar
 * 
 * Pattern: renderBabak2(container, onNext)
 * - container: elemen DOM tempat konten akan dirender
 * - onNext: callback function yang dipanggil dengan parameter points (angka)
 *           onNext(points) akan dipanggil saat reward selesai ditampilkan
 */

// ===================================
// KONFIGURASI BABAK 2 - GAMPANG DIUBAH!
// ===================================
const CLUE_BABAK2 = "Minuman favorit Laili yang paling sering diminum?"; // Petunjuk/clue
const JAWABAN_BABAK2 = "MATCHA"; // Kata jawaban (KAPITAL, tanpa spasi)
const POIN_BABAK2 = 15; // Poin yang didapat kalau benar

// Fun facts yang muncul random sebagai reward
const FUN_FACTS = [
    "Laili said : matcha adalah aku, aku adalah matcha",
    "Kalo cari laili, cari aja ke orang jualan matcha terdekat :v",
    // "Plot twist: Laili pernah bikin bakso sendiri tapi gosong semua! 😅"
];

function renderBabak2(container, onNext) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State untuk tracking
    let isAnswered = false;
    
    // Prepare jawaban (array of characters)
    const jawabanArray = JAWABAN_BABAK2.split('');
    console.log('Original jawaban:', jawabanArray);
    
    // Prepare pool huruf (diacak) dengan index unik
    // Tambahkan huruf-huruf pengecoh selain huruf jawaban
    const extraLetters = ['B', 'E', 'I', 'L', 'N', 'O', 'R', 'S', 'D', 'K', 'P', 'U', 'F', 'G', 'W', 'Y'];
    
    // Pilih 8 huruf pengecoh secara random (fixed 8 huruf untuk layout 7+7)
    const numExtraLetters = 8;
    const selectedExtraLetters = [];
    const shuffledExtra = [...extraLetters].sort(() => Math.random() - 0.5);
    for (let i = 0; i < numExtraLetters && i < shuffledExtra.length; i++) {
        selectedExtraLetters.push(shuffledExtra[i]);
    }
    console.log('Extra letters:', selectedExtraLetters);
    
    // Acak huruf jawaban terlebih dahulu dengan Fisher-Yates
    const shuffledJawaban = [...jawabanArray];
    for (let i = shuffledJawaban.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledJawaban[i], shuffledJawaban[j]] = [shuffledJawaban[j], shuffledJawaban[i]];
    }
    console.log('Shuffled jawaban:', shuffledJawaban);
    
    // Gabungkan huruf jawaban (sudah diacak) dengan huruf pengecoh
    const allLetters = [...shuffledJawaban, ...selectedExtraLetters];
    console.log('All letters before pool:', allLetters);
    
    // Buat pool dengan index unik (hanya huruf jawaban yang punya originalIndex)
    const letterPool = allLetters.map((char, index) => ({
        char: char,
        originalIndex: index < jawabanArray.length ? index : -1, // -1 untuk huruf pengecoh
        isUsed: false,
        isExtra: index >= jawabanArray.length // flag untuk huruf pengecoh
    }));
    
    // Shuffle pool lagi untuk mengacak posisi huruf jawaban dan pengecoh
    for (let i = letterPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letterPool[i], letterPool[j]] = [letterPool[j], letterPool[i]];
    }
    console.log('Final letterPool:', letterPool.map(t => t.char));
    
    // State untuk slot jawaban (menyimpan index tile dari pool, atau null kalau kosong)
    const answerSlots = Array(jawabanArray.length).fill(null);
    
    // Buat elemen babak2
    const babak2Div = document.createElement('div');
    babak2Div.className = 'babak-container';
    
    // Konten utama
    const content = document.createElement('div');
    content.className = 'babak-content babak2-content';
    content.innerHTML = `
        <div class="babak-header">
            <span class="babak-number">BABAK 2</span>
            <h2 class="babak-title">SUSUN KATA 🔤</h2>
        </div>
        
        <!-- Card clue - DARK MODE -->
        <div class="question-card-compact question-card-dark">
            <p class="clue-text">${CLUE_BABAK2}</p>
        </div>
        
        <!-- Game area untuk susun kata -->
        <div class="word-game-area">
            <!-- Slot jawaban -->
            <div class="answer-slots" id="answerSlots"></div>
            
            <!-- Pool huruf -->
            <div class="letter-pool" id="letterPool"></div>
            
            <!-- Error message -->
            <div class="word-error" id="wordError" style="display: none;">
                BELUM TEPAT, COBA LAGI! 🤔
            </div>
        </div>
    `;
    
    babak2Div.appendChild(content);
    container.appendChild(babak2Div);
    
    // Animasi fade in
    babak2Div.classList.add('fade-in');
    
    // Render slots
    const slotsContainer = document.getElementById('answerSlots');
    for (let i = 0; i < jawabanArray.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'answer-slot';
        slot.setAttribute('data-slot-index', i);
        slotsContainer.appendChild(slot);
    }
    
    // Render letter pool
    const poolContainer = document.getElementById('letterPool');
    letterPool.forEach((tile, poolIndex) => {
        const letterTile = document.createElement('button');
        letterTile.className = 'letter-tile';
        letterTile.textContent = tile.char;
        letterTile.setAttribute('data-pool-index', poolIndex);
        poolContainer.appendChild(letterTile);
    });
    
    const errorDiv = document.getElementById('wordError');
    
    // === EVENT HANDLERS ===
    
    // Click pada letter tile di pool
    poolContainer.addEventListener('click', (e) => {
        if (isAnswered) return;
        
        const tile = e.target.closest('.letter-tile');
        if (!tile) return;
        
        const poolIndex = parseInt(tile.getAttribute('data-pool-index'));
        const tileData = letterPool[poolIndex];
        
        // Kalau tile ini sudah dipakai, return
        if (tileData.isUsed) return;
        
        // Cari slot kosong pertama
        const emptySlotIndex = answerSlots.findIndex(slot => slot === null);
        if (emptySlotIndex === -1) return; // Semua slot penuh
        
        // Isi slot dengan tile ini
        answerSlots[emptySlotIndex] = poolIndex;
        tileData.isUsed = true;
        
        // Update UI
        tile.classList.add('used');
        updateSlots();
        
        // Cek apakah semua slot terisi
        if (answerSlots.every(slot => slot !== null)) {
            setTimeout(() => {
                checkAnswer();
            }, 300);
        }
    });
    
    // Click pada slot yang terisi (undo)
    slotsContainer.addEventListener('click', (e) => {
        if (isAnswered) return;
        
        const slot = e.target.closest('.answer-slot');
        if (!slot) return;
        
        const slotIndex = parseInt(slot.getAttribute('data-slot-index'));
        const poolIndex = answerSlots[slotIndex];
        
        // Kalau slot kosong, return
        if (poolIndex === null) return;
        
        // Kembalikan tile ke pool
        answerSlots[slotIndex] = null;
        letterPool[poolIndex].isUsed = false;
        
        // Update UI
        const tile = poolContainer.querySelector(`[data-pool-index="${poolIndex}"]`);
        tile.classList.remove('used');
        updateSlots();
    });
    
    // === HELPER FUNCTIONS ===
    
    function updateSlots() {
        const slots = slotsContainer.querySelectorAll('.answer-slot');
        slots.forEach((slot, index) => {
            const poolIndex = answerSlots[index];
            if (poolIndex !== null) {
                const char = letterPool[poolIndex].char;
                slot.textContent = char;
                slot.classList.add('filled');
            } else {
                slot.textContent = '';
                slot.classList.remove('filled');
            }
        });
    }
    
    function checkAnswer() {
        // Susun jawaban user dari slots
        const userAnswer = answerSlots.map(poolIndex => {
            return letterPool[poolIndex].char;
        }).join('');
        
        if (userAnswer === JAWABAN_BABAK2) {
            // BENAR!
            isAnswered = true;
            
            // Animasi success (hijau pop)
            const slots = slotsContainer.querySelectorAll('.answer-slot');
            slots.forEach((slot, index) => {
                setTimeout(() => {
                    slot.classList.add('correct');
                }, index * 100);
            });
            
            // Tunggu animasi selesai, lalu tampilkan reward
            setTimeout(() => {
                // Pilih fun fact random
                const randomFact = FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
                
                const mainRewardHtml = `
                    <div class="fun-fact-card">
                        <div class="fun-fact-icon">💡</div>
                        <h3 class="fun-fact-title">Fun Fact!</h3>
                        <p class="fun-fact-text">${randomFact}</p>
                    </div>
                `;
                
                showReward(container, {
                    points: POIN_BABAK2,
                    mainRewardHtml: mainRewardHtml,
                    onDone: () => {
                        onNext(POIN_BABAK2);
                    }
                });
            }, 800);
            
        } else {
            // SALAH!
            // Shake animation
            slotsContainer.classList.add('shake');
            
            // Show error
            errorDiv.style.display = 'block';
            errorDiv.classList.add('fade-in');
            
            setTimeout(() => {
                slotsContainer.classList.remove('shake');
                
                // Reset semua
                resetGame();
                
                // Hide error
                setTimeout(() => {
                    errorDiv.style.display = 'none';
                }, 2000);
            }, 400);
        }
    }
    
    function resetGame() {
        // Reset semua slot
        answerSlots.fill(null);
        
        // Reset semua tile
        letterPool.forEach(tile => {
            tile.isUsed = false;
        });
        
        // Shuffle ulang pool
        shuffleArray(letterPool);
        
        // Update UI
        updateSlots();
        
        // Re-render pool dengan urutan baru
        poolContainer.innerHTML = '';
        letterPool.forEach((tile, poolIndex) => {
            const letterTile = document.createElement('button');
            letterTile.className = 'letter-tile';
            letterTile.textContent = tile.char;
            letterTile.setAttribute('data-pool-index', poolIndex);
            poolContainer.appendChild(letterTile);
        });
    }
}

/**
 * Shuffle array in place (Fisher-Yates algorithm)
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
