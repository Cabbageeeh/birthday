/**
 * babak1.js
 * Babak 1: Pertanyaan jebakan dengan tombol kabur
 * 
 * Pattern: renderBabak1(container, onNext)
 * - container: elemen DOM tempat konten akan dirender
 * - onNext: callback function yang dipanggil dengan parameter points (angka)
 *           onNext(points) akan dipanggil saat reward selesai ditampilkan
 */

// ===================================
// KONFIGURASI BABAK 1 - GAMPANG DIUBAH!
// ===================================
const POIN_BABAK1 = 10; // Poin yang didapat kalau jawab benar
const NAMA_KAMU = "Laili"; // Nama dia (tombol yang kabur)
const NAMA_AKU = "Dani"; // Nama kamu (jawaban benar)

function renderBabak1(container, onNext) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State untuk tracking
    let isAnswered = false;
    
    // Buat elemen babak1
    const babak1Div = document.createElement('div');
    babak1Div.className = 'babak-container';
    
    // Konten utama
    const content = document.createElement('div');
    content.className = 'babak-content';
    content.innerHTML = `
        <div class="babak-header">
            <span class="babak-number">BABAK 1</span>
            <h2 class="babak-title">PERTANYAAN FAKTA</h2>
        </div>
        
        <!-- Card pertanyaan HANYA berisi teks, tidak bungkus tombol - DARK MODE -->
        <div class="question-card-compact question-card-dark">
            <p class="question-text">SIAPA YANG PALING KEREN?</p>
        </div>
        
        <!-- Area bermain luas untuk tombol-tombol bisa gerak bebas - DARK MODE -->
        <div class="game-area game-area-dark" id="gameArea">
            <button class="btn-floating btn-static btn-answer" id="btnA" data-answer="correct">
                ${NAMA_AKU}
            </button>
            <button class="btn-floating btn-dodge btn-answer" id="btnB" data-answer="dodge">
                ${NAMA_KAMU}
            </button>
            <button class="btn-floating btn-static btn-answer" id="btnC" data-answer="wrong">
                Keduanya
            </button>
        </div>
        
        <!-- Toast untuk jawaban salah -->
        <div class="toast" id="toastWrong" style="display: none;">
            YAKIN? COBA PIKIR LAGI DEH! 🤔
        </div>
    `;
    
    babak1Div.appendChild(content);
    container.appendChild(babak1Div);
    
    // Animasi fade in
    babak1Div.classList.add('fade-in');
    
    // FIX: Paksa background transparent pada game-area (override CSS inline)
    const gameArea = document.getElementById('gameArea');
    gameArea.style.background = 'transparent';
    
    // Ambil elemen yang dibutuhkan
    const btnA = document.getElementById('btnA');
    const btnB = document.getElementById('btnB');
    const btnC = document.getElementById('btnC');
    const toastWrong = document.getElementById('toastWrong');
    
    // Posisikan tombol A dan C secara random (TETAP DIAM)
    // Posisikan tombol B secara random (AKAN KABUR TERUS)
    const staticButtons = [btnA, btnC];
    const positions = [];
    
    // Posisikan tombol static (Dani dan Keduanya) - tidak bergerak
    staticButtons.forEach((btn) => {
        let validPosition = false;
        let attempts = 0;
        let x, y;
        
        while (!validPosition && attempts < 50) {
            x = Math.random() * 60 + 20; // 20% - 80% (lebih centered)
            y = Math.random() * 60 + 20; // 20% - 80%
            
            validPosition = true;
            for (const pos of positions) {
                const distance = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
                if (distance < 25) {
                    validPosition = false;
                    break;
                }
            }
            
            attempts++;
        }
        
        btn.style.left = x + '%';
        btn.style.top = y + '%';
        positions.push({ x, y });
    });
    
    // Posisikan tombol B (Laili) - akan bergerak terus
    let btnBX = Math.random() * 60 + 20;
    let btnBY = Math.random() * 60 + 20;
    btnB.style.left = btnBX + '%';
    btnB.style.top = btnBY + '%';
    
    // === TOMBOL A: JAWABAN BENAR ===
    btnA.addEventListener('click', () => {
        if (isAnswered) return;
        isAnswered = true;
        
        // Stop mouse move listener
        document.removeEventListener('mousemove', mouseMoveHandler);
        
        // Fade out seluruh content
        content.classList.add('fade-out');
        
        setTimeout(() => {
            // Tampilkan reward dengan badge achievement
            const mainRewardHtml = `
                <div class="achievement-badge">
                    <div class="badge-circle">
                        <div class="badge-shine"></div>
                        <span class="badge-icon">🏅</span>
                    </div>
                    <h3 class="achievement-title achievement-title-bright">ACHIEVEMENT UNLOCKED!</h3>
                    <p class="achievement-desc achievement-desc-bright">Level 1 Cleared</p>
                </div>
            `;
            
            showReward(container, {
                points: POIN_BABAK1,
                mainRewardHtml: mainRewardHtml,
                onDone: () => {
                    onNext(POIN_BABAK1);
                }
            });
        }, 500);
    });
    
    // === TOMBOL B: TOMBOL KABUR TERUS-MENERUS ===
    
    // Desktop: deteksi mouse movement
    const mouseMoveHandler = (e) => {
        if (isAnswered) return;
        
        const rect = btnB.getBoundingClientRect();
        const btnCenterX = rect.left + rect.width / 2;
        const btnCenterY = rect.top + rect.height / 2;
        
        const distance = Math.sqrt(
            Math.pow(e.clientX - btnCenterX, 2) + 
            Math.pow(e.clientY - btnCenterY, 2)
        );
        
        // Kalau cursor dalam radius 100px, pindah tombol
        if (distance < 100) {
            moveDodgeButton();
        }
    };
    
    document.addEventListener('mousemove', mouseMoveHandler);
    
    // Mobile: deteksi touch start di area tombol
    btnB.addEventListener('touchstart', (e) => {
        if (isAnswered) return;
        e.preventDefault();
        moveDodgeButton();
    }, { passive: false });
    
    // Prevent click pada tombol B - karena tidak bisa diklik
    btnB.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    function moveDodgeButton() {
        if (isAnswered) return;
        
        // Pindah ke posisi random dalam GAME AREA (seluruh area luas)
        // Gunakan range yang luas: 5% - 95% untuk pergerakan dramatis
        const randomX = Math.random() * 90 + 5; // 5% - 95% horizontal
        const randomY = Math.random() * 90 + 5; // 5% - 95% vertical
        
        btnB.style.left = randomX + '%';
        btnB.style.top = randomY + '%';
        btnB.classList.add('dodging');
        
        // Reset animasi
        setTimeout(() => {
            btnB.classList.remove('dodging');
        }, 200);
    }
    
    // === TOMBOL C: JAWABAN SALAH ===
    btnC.addEventListener('click', () => {
        if (isAnswered) return;
        
        // Tampilkan toast
        showToast(toastWrong);
    });
    
    function showToast(toastElement) {
        toastElement.style.display = 'block';
        toastElement.classList.add('toast-show');
        
        setTimeout(() => {
            toastElement.classList.remove('toast-show');
            setTimeout(() => {
                toastElement.style.display = 'none';
            }, 300);
        }, 2000);
    }
}
