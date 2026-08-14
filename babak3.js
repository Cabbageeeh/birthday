/**
 * babak3.js
 * Babak 3: Tebak Angka - tebak angka spesifik dengan feedback hot/cold
 * 
 * Pattern: renderBabak3(container, onNext)
 * - container: elemen DOM tempat konten akan dirender
 * - onNext: callback function yang dipanggil dengan parameter points (angka)
 *           onNext(points) akan dipanggil saat reward selesai ditampilkan
 */

// ===================================
// KONFIGURASI BABAK 3 - GAMPANG DIUBAH!
// ===================================
const CLUE_BABAK3 = "Rate seberapa amazing kamu hari ini! (1-100, dan aku serius loh!) ✨"; // Petunjuk/clue untuk angka yang dicari
const TARGET_ANGKA = 100; // Angka jawaban yang benar (GANTI SESUAI KEBUTUHAN!)
const RANGE_MIN = 1; // Batas bawah tebakan
const RANGE_MAX = 500; // Batas atas tebakan
const POIN_BABAK3 = 10; // Poin yang didapat kalau benar

// ===================================
// TEKA-TEKI RECEH
// ===================================
const TEKA_TEKI_RECEH = {
    pertanyaan: "Kenapa matcha diaduk pake sapu lidi?",
    jawaban: "Karna kalo pake cangkul namanya matchul 😂"
};

// ===================================
// KUIS SEPAK BOLA - FORMAT REUSABLE
// ===================================
// Format tiap kuis:
// - pertanyaan: string teks pertanyaan
// - pilihan: array of { teks, benar (boolean), notif (string, optional) }
//   notif hanya perlu untuk jawaban yang benar:false
const KUIS_DUNIA = {
    pertanyaan: "Siapa klub sepak bola terbaik di dunia?",
    pilihan: [
        { teks: "Real Madrid (King Madrid)", benar: true },
        { teks: "Manchester United (Emyu)", benar: false, notif: "Emang ini klub sepak bola? kirain udah jadi ormas di Inggris" },
        { teks: "Barcelona", benar: false, notif: "Klub apa ya ini..." },
    ]
};

const KUIS_INDONESIA = {
    pertanyaan: "Klub Liga 1 mana yang paling top?",
    pilihan: [
        { teks: "Bali United", benar: true },
        { teks: "Arema Malang", benar: false, notif: "Sebenernya ini yang keren, tapi gapapalah kasih tim favorit laili dulu aja yang nomer 1" }
        
    ]
};

// ===================================
// RENDER KUIS CARD (REUSABLE)
// ===================================
/**
 * Render card kuis dengan pertanyaan dan pilihan jawaban
 * @param {HTMLElement} container - Container untuk render kuis
 * @param {Object} kuisConfig - Config kuis { pertanyaan, pilihan }
 * @param {Function} onCorrect - Callback saat jawaban benar
 */
function renderKuisCard(container, kuisConfig, onCorrect) {
    // Scroll ke atas saat pindah ke kuis baru
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Clear container dengan fade out
    container.classList.add('fade-out');
    
    setTimeout(() => {
        container.innerHTML = '';
        container.classList.remove('fade-out');
        
        // Buat card kuis
        const kuisDiv = document.createElement('div');
        kuisDiv.className = 'babak-container fade-in';
        
        const content = document.createElement('div');
        content.className = 'babak-content';
        
        // Header
        const header = document.createElement('div');
        header.className = 'babak-header';
        header.innerHTML = `
            <span class="babak-number">BONUS ⚽</span>
            <h2 class="babak-title">KUIS SEPAK BOLA</h2>
        `;
        content.appendChild(header);
        
        // Card pertanyaan - DARK MODE dengan teks terang
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card-compact question-card-dark';
        questionCard.innerHTML = `<p class="question-text question-text-bright">${kuisConfig.pertanyaan}</p>`;
        content.appendChild(questionCard);
        
        // Game area untuk tombol jawaban
        const gameArea = document.createElement('div');
        gameArea.className = 'kuis-game-area';
        
        // Acak urutan pilihan agar tidak selalu di posisi sama
        const shuffledPilihan = [...kuisConfig.pilihan].sort(() => Math.random() - 0.5);
        
        // Buat tombol untuk tiap pilihan - 3D PIXEL STYLE
        shuffledPilihan.forEach((pilihan, index) => {
            const btn = document.createElement('button');
            btn.className = 'btn-kuis btn-kuis-dark';
            btn.textContent = pilihan.teks;
            
            // Click handler
            btn.onclick = () => {
                if (pilihan.benar) {
                    // BENAR! Lanjut ke callback
                    btn.classList.add('correct');
                    
                    // Animasi confetti kecil
                    createMiniConfetti(gameArea);
                    
                    setTimeout(() => {
                        onCorrect();
                    }, 800);
                } else {
                    // SALAH! Tampilkan toast notifikasi
                    showToast(container, pilihan.notif);
                    
                    // Animasi shake
                    btn.classList.add('shake');
                    setTimeout(() => {
                        btn.classList.remove('shake');
                    }, 400);
                }
            };
            
            gameArea.appendChild(btn);
        });
        
        content.appendChild(gameArea);
        kuisDiv.appendChild(content);
        container.appendChild(kuisDiv);
        
    }, 300);
}

// ===================================
// HELPER: TOAST NOTIFICATION
// ===================================
function showToast(container, message) {
    // Cek apakah sudah ada toast di body (bukan di container!)
    let toast = document.body.querySelector('.toast-kuis');
    
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-kuis';
        // Append ke body agar position: fixed bekerja benar (relatif ke viewport, bukan container)
        document.body.appendChild(toast);
    }
    
    // Update teks dan tampilkan
    toast.textContent = message;
    toast.style.display = 'block';
    toast.classList.add('fade-in');
    
    // Hilangkan setelah 3 detik (lebih lama agar sempat dibaca)
    setTimeout(() => {
        toast.classList.remove('fade-in');
        toast.style.display = 'none';
    }, 3000);
}

// ===================================
// HELPER: MINI CONFETTI
// ===================================
function createMiniConfetti(containerElement) {
    const confettiCount = 20;
    const colors = ['#FFD93D', '#FF6B9D', '#87CEEB', '#10b981'];
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-particle';
        
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-20px';
        confetti.style.animationDelay = Math.random() * 0.2 + 's';
        confetti.style.animationDuration = (Math.random() * 0.5 + 1) + 's';
        
        containerElement.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 1500);
    }
}

// ===================================
// RENDER TEKA-TEKI RECEH
// ===================================
/**
 * Render card teka-teki receh lucu
 * @param {HTMLElement} container - Container untuk render teka-teki
 * @param {Function} onLanjut - Callback saat tombol lanjut diklik
 */
function renderTekaTekiReceh(container, onLanjut) {
    // Scroll ke atas saat pindah ke teka-teki
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Clear container dengan fade out
    container.innerHTML = '';
    
    // Buat card teka-teki
    const tekaDiv = document.createElement('div');
    tekaDiv.className = 'babak-container fade-in';
    
    const content = document.createElement('div');
    content.className = 'babak-content';
    
    // Header
    const header = document.createElement('div');
    header.className = 'babak-header';
    header.innerHTML = `
        <span class="babak-number">BONUS 🤣</span>
        <h2 class="babak-title">TEKA-TEKI RECEH</h2>
    `;
    content.appendChild(header);
    
    // Card pertanyaan - DARK MODE dengan teks terang (konsisten dengan kuis lain)
    const questionCard = document.createElement('div');
    questionCard.className = 'question-card-compact question-card-dark';
    questionCard.innerHTML = `<p class="question-text question-text-bright">${TEKA_TEKI_RECEH.pertanyaan}</p>`;
    content.appendChild(questionCard);
    
    // Game area untuk input dan tombol
    const gameArea = document.createElement('div');
    gameArea.className = 'kuis-game-area';
    gameArea.style.background = 'transparent';
    
    // Input teks dan tombol jawab
    const inputWrapper = document.createElement('div');
    inputWrapper.className = 'teka-input-wrapper';
    inputWrapper.innerHTML = `
        <input type="text" id="tekaInput" class="teka-input" placeholder="Ketik jawabanmu..." />
        <button id="btnJawabTeka" class="btn-primary">Jawab!</button>
    `;
    gameArea.appendChild(inputWrapper);
    
    // Area jawaban (semula hidden)
    const answerArea = document.createElement('div');
    answerArea.className = 'teka-answer-area';
    answerArea.style.display = 'none';
    answerArea.innerHTML = `
        <p class="teka-jawaban-text">${TEKA_TEKI_RECEH.jawaban}</p>
        <button id="btnLanjutTeka" class="btn-primary" style="display: none;">Lanjut</button>
    `;
    gameArea.appendChild(answerArea);
    
    content.appendChild(gameArea);
    tekaDiv.appendChild(content);
    container.appendChild(tekaDiv);
    
    // Ambil elemen
    const tekaInput = document.getElementById('tekaInput');
    const btnJawabTeka = document.getElementById('btnJawabTeka');
    const btnLanjutTeka = document.getElementById('btnLanjutTeka');
    
    // Handler untuk reveal jawaban
    const revealJawaban = () => {
        // Fade out input dan tombol jawab
        inputWrapper.style.transition = 'opacity 0.3s ease';
        inputWrapper.style.opacity = '0';
        
        setTimeout(() => {
            inputWrapper.style.display = 'none';
            
            // Tampilkan area jawaban dengan animasi pop-in + shake
            answerArea.style.display = 'block';
            answerArea.classList.add('teka-reveal-animation');
            
            // Setelah reveal muncul, tampilkan tombol lanjut dengan delay
            setTimeout(() => {
                btnLanjutTeka.style.display = 'inline-block';
                btnLanjutTeka.classList.add('fade-in');
            }, 600);
        }, 300);
    };
    
    // Click handler tombol "Jawab!"
    btnJawabTeka.addEventListener('click', revealJawaban);
    
    // Enter key handler pada input
    tekaInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            revealJawaban();
        }
    });
    
    // Click handler tombol "Lanjut"
    btnLanjutTeka.addEventListener('click', () => {
        onLanjut();
    });
}

// ===================================
// MAIN RENDER BABAK 3
// ===================================
function renderBabak3(container, onNext) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State untuk tracking
    let isAnswered = false;
    let attemptCount = 0;
    
    // Angka tebakan saat ini (mulai dari nilai tengah)
    let currentGuess = Math.floor((RANGE_MIN + RANGE_MAX) / 2);
    
    // Buat elemen babak3
    const babak3Div = document.createElement('div');
    babak3Div.className = 'babak-container';
    
    // Konten utama
    const content = document.createElement('div');
    content.className = 'babak-content babak3-content';
    content.innerHTML = `
        <div class="babak-header">
            <span class="babak-number">BABAK 3</span>
            <h2 class="babak-title">TEBAK ANGKA 🎯</h2>
        </div>
        
        <!-- Card clue - DARK MODE -->
        <div class="question-card-compact question-card-dark">
            <p class="clue-text">${CLUE_BABAK3}</p>
        </div>
        
        <!-- Game area untuk tebak angka -->
        <div class="guess-game-area">
            <!-- Display angka besar di tengah atas - DARK MODE -->
            <div class="guess-display guess-display-dark" id="guessDisplay">
                <span class="guess-number guess-number-bright">${currentGuess}</span>
            </div>
            
            <!-- Controls untuk adjust angka - 4 tombol dalam grid 2x2 - DARK MODE -->
            <div class="guess-controls">
                <button class="btn-adjust btn-adjust-large btn-adjust-dark" id="btnMinus10" data-delta="-10">-10</button>
                <button class="btn-adjust btn-adjust-small btn-adjust-dark" id="btnMinus1" data-delta="-1">-1</button>
                <button class="btn-adjust btn-adjust-small btn-adjust-dark" id="btnPlus1" data-delta="+1">+1</button>
                <button class="btn-adjust btn-adjust-large btn-adjust-dark" id="btnPlus10" data-delta="+10">+10</button>
            </div>
            
            <!-- Feedback temperature indicator - DARK MODE -->
            <div class="temperature-indicator temp-indicator-dark" id="tempIndicator">
                <div class="temp-bar" id="tempBar"></div>
                <p class="temp-text" id="tempText">MULAI TEBAK! 🤔</p>
            </div>
            
            <!-- Hint area (muncul setelah 8x coba) -->
            <div class="hint-area" id="hintArea" style="display: none;">
                💡 HINT: ANGKANYA <span id="hintText"></span>
            </div>
            
            <!-- Tombol cek - 3D PIXEL STYLE -->
            <button class="btn-primary btn-check-guess" id="btnCheckGuess">
                CEK TEBAKAN 🎯
            </button>
        </div>
    `;
    
    babak3Div.appendChild(content);
    container.appendChild(babak3Div);
    
    // Animasi fade in
    babak3Div.classList.add('fade-in');
    
    // FIX: Paksa background transparent pada guess-game-area (override CSS inline)
    const guessGameArea = content.querySelector('.guess-game-area');
    if (guessGameArea) {
        guessGameArea.style.background = 'transparent';
    }
    
    // Ambil elemen yang dibutuhkan
    const btnMinus10 = document.getElementById('btnMinus10');
    const btnMinus1 = document.getElementById('btnMinus1');
    const btnPlus1 = document.getElementById('btnPlus1');
    const btnPlus10 = document.getElementById('btnPlus10');
    const guessDisplay = document.getElementById('guessDisplay');
    const guessNumber = guessDisplay.querySelector('.guess-number');
    const btnCheckGuess = document.getElementById('btnCheckGuess');
    const tempIndicator = document.getElementById('tempIndicator');
    const tempBar = document.getElementById('tempBar');
    const tempText = document.getElementById('tempText');
    const hintArea = document.getElementById('hintArea');
    const hintText = document.getElementById('hintText');
    
    // === EVENT HANDLERS ===
    
    // Tombol adjust angka
    [btnMinus10, btnMinus1, btnPlus1, btnPlus10].forEach(btn => {
        btn.addEventListener('click', () => {
            if (isAnswered) return;
            
            const delta = parseInt(btn.getAttribute('data-delta'));
            currentGuess += delta;
            
            // Clamp dalam range
            if (currentGuess < RANGE_MIN) currentGuess = RANGE_MIN;
            if (currentGuess > RANGE_MAX) currentGuess = RANGE_MAX;
            
            // Update display dengan animasi
            guessNumber.classList.add('number-pop');
            guessNumber.textContent = currentGuess;
            
            setTimeout(() => {
                guessNumber.classList.remove('number-pop');
            }, 300);
        });
    });
    
    // Tombol cek tebakan
    btnCheckGuess.addEventListener('click', () => {
        if (isAnswered) return;
        
        attemptCount++;
        
        // Cek apakah tebakan benar
        if (currentGuess === TARGET_ANGKA) {
            // BENAR! 🎉
            isAnswered = true;
            
            // Animasi success
            guessDisplay.classList.add('guess-correct');
            tempBar.style.width = '100%';
            tempBar.style.background = 'linear-gradient(90deg, #00FF00, #00E5FF)';
            tempText.textContent = '🎉 TEPAT SEKALI! 🎉';
            tempText.style.color = '#00FF00';
            
            // Trigger confetti
            createConfetti(content);
            
            // Tunggu sebentar, lalu lanjut ke kuis sepak bola
            setTimeout(() => {
                // Alur: Kuis Dunia → Kuis Indonesia → Reward
                lanjutKeKuisDunia();
            }, 1500);
            
        } else {
            // SALAH - beri feedback hot/cold
            const difference = Math.abs(currentGuess - TARGET_ANGKA);
            
            // Hitung persentase kedekatan (0% = jauh, 100% = dekat)
            const maxDiff = Math.max(TARGET_ANGKA - RANGE_MIN, RANGE_MAX - TARGET_ANGKA);
            const proximity = Math.max(0, 100 - (difference / maxDiff * 100));
            
            // Update temperature bar
            updateTemperature(proximity, currentGuess > TARGET_ANGKA);
            
            // Animasi shake
            guessDisplay.classList.add('guess-shake');
            setTimeout(() => {
                guessDisplay.classList.remove('guess-shake');
            }, 400);
            
            // Tampilkan hint setelah 8 kali coba
            if (attemptCount >= 8) {
                showHint();
            }
        }
    });
    
    // === ALUR KUIS SETELAH TEBAKAN BENAR ===
    
    function lanjutKeKuisDunia() {
        renderKuisCard(container, KUIS_DUNIA, lanjutKeKuisIndonesia);
    }
    
    function lanjutKeKuisIndonesia() {
        renderKuisCard(container, KUIS_INDONESIA, lanjutKeTekaTeki);
    }
    
    function lanjutKeTekaTeki() {
        renderTekaTekiReceh(container, lanjutKeReward);
    }
    
    function lanjutKeReward() {
        // Tampilkan reward sederhana (badge selesai)
        const mainRewardHtml = `
            <div class="badge-selesai">
                <div class="badge-icon">🏆</div>
                <h3 class="badge-title">Babak 3 Selesai!</h3>
                <p class="badge-desc">Kamu berhasil menebak angka dan menjawab kuis sepak bola! ⚽</p>
            </div>
        `;
        
        showReward(container, {
            points: POIN_BABAK3,
            mainRewardHtml: mainRewardHtml,
            onDone: () => {
                // Panggil onNext dengan poin
                onNext(POIN_BABAK3);
            }
        });
    }
    
    // === HELPER FUNCTIONS ===
    
    /**
     * Update temperature indicator berdasarkan kedekatan
     * @param {number} proximity - Persentase kedekatan (0-100)
     * @param {boolean} isHigher - Apakah tebakan lebih tinggi dari target
     */
    function updateTemperature(proximity, isHigher) {
        // Set width bar
        tempBar.style.width = proximity + '%';
        
        // Set color berdasarkan proximity (biru → kuning → merah)
        let color;
        let text;
        let emoji;
        
        if (proximity < 20) {
            // Sangat dingin (biru)
            color = 'linear-gradient(90deg, #2196F3, #03A9F4)';
            text = isHigher ? 'KEGEDEAN BANGET!' : 'KEKECILAN BANGET!';
            emoji = '🥶';
        } else if (proximity < 40) {
            // Dingin (cyan)
            color = 'linear-gradient(90deg, #00BCD4, #00E5FF)';
            text = isHigher ? 'MASIH KEGEDEAN!' : 'MASIH KEKECILAN!';
            emoji = '❄️';
        } else if (proximity < 60) {
            // Hangat (kuning)
            color = 'linear-gradient(90deg, #FFD700, #FFAA00)';
            text = isHigher ? 'TURUNIN DIKIT!' : 'NAIKIN DIKIT!';
            emoji = '🌡️';
        } else if (proximity < 80) {
            // Panas (orange)
            color = 'linear-gradient(90deg, #FF9800, #FFAA00)';
            text = isHigher ? 'HAMPIR! TURUNIN LAGI!' : 'HAMPIR! NAIKIN LAGI!';
            emoji = '🔥';
        } else {
            // Sangat panas (merah)
            color = 'linear-gradient(90deg, #FF3333, #FF5722)';
            text = isHigher ? 'PANAS! DIKIT LAGI!' : 'PANAS! DIKIT LAGI!';
            emoji = '🌶️';
        }
        
        tempBar.style.background = color;
        tempText.textContent = emoji + ' ' + text + ' ' + emoji;
        
        // Animasi pulse
        tempIndicator.classList.add('temp-pulse');
        setTimeout(() => {
            tempIndicator.classList.remove('temp-pulse');
        }, 400);
    }
    
    /**
     * Tampilkan hint setelah beberapa kali coba
     */
    function showHint() {
        if (hintArea.style.display !== 'none') return; // Sudah tampil
        
        // Tentukan hint berdasarkan range
        let hint;
        if (TARGET_ANGKA < 100) {
            hint = 'DI BAWAH 100';
        } else if (TARGET_ANGKA < 200) {
            hint = 'ANTARA 100-200';
        } else if (TARGET_ANGKA < 300) {
            hint = 'ANTARA 200-300';
        } else {
            hint = 'DI ATAS 300';
        }
        
        hintText.textContent = hint;
        hintArea.style.display = 'block';
        hintArea.classList.add('fade-in');
    }
    
    /**
     * Buat confetti particles untuk efek celebration
     */
    function createConfetti(containerElement) {
        const confettiCount = 40;
        const colors = ['#FFD93D', '#FF6B9D', '#87CEEB', '#FFB6D9', '#FFF4A3', '#4CAF50'];
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-particle';
            
            // Warna random
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            
            // Posisi start random (di atas, tersebar horizontal)
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-20px';
            
            // Animasi delay random
            confetti.style.animationDelay = Math.random() * 0.3 + 's';
            
            // Durasi random
            confetti.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
            
            containerElement.appendChild(confetti);
            
            // Hapus confetti setelah animasi selesai
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }
    }
}
