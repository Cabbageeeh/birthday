/**
 * game-emoji.js
 * Tebak Emoji - Rangkaian emoji ditampilkan, pemain mengetik tebakan jawabannya
 * 
 * Pattern: renderGameEmoji(container, callbacks)
 * - container: elemen DOM tempat konten akan dirender
 * - callbacks: { onWin, onBack }
 */

// ===================================
// KONSTANTA SOAL - GAMPANG DIEDIT!
// ===================================

/**
 * EMOJI_CLUES: Daftar soal emoji
 * - Isi & jumlah soal bebas ditambah/diganti sesuai kebutuhan
 * - emoji: rangkaian emoji sebagai clue
 * - jawaban: array jawaban yang dianggap benar (semua variasi yang mungkin diketik)
 * - hint: petunjuk kalau pemain sudah salah beberapa kali
 * 
 * TIPS MENAMBAH SOAL BARU:
 * 1. Emoji harus mudah dikenali dan relate dengan jawaban
 * 2. Jawaban sebaiknya ada 2-3 variasi (formal, santai, singkatan)
 * 3. Hint tidak boleh terlalu vulgar/jelas - beri petunjuk halus
 */
const EMOJI_CLUES = [
    { 
        emoji: "🎂🎉🎁", 
        jawaban: ["ulang tahun", "ultah", "birthday", "ulang tahun nya"], 
        hint: "acara yang lagi kamu ikutin sekarang ini" 
    },
    { 
        emoji: "🧕👓🤏", 
        jawaban: ["laili", "laily", "laely"], 
        hint: "pemilik ulang tahun hari ini" 
    },
    { 
        emoji: "🍵🍃💚", 
        jawaban: ["matcha", "teh hijau", "green tea", "matcha latte"], 
        hint: "minuman hijau kesukaanmu" 
    },
    { 
        emoji: "😴💤🛌", 
        jawaban: ["tidur", "bobo", "sleeping", "sleep", "tidur siang"], 
        hint: "hobi favoritmu yang paling sering dilakukan" 
    },
    { 
        emoji: "🦁♌👑", 
        jawaban: ["leo", "singa", "zodiak leo", "zodiac leo", "bintang leo"], 
        hint: "zodiak orang yang lahir bulan Agustus" 
    }
]; // MINIMAL 5 SOAL - Boleh ditambah/diganti bebas!

/**
 * MAKS_PERCOBAAN_SEBELUM_HINT: Jumlah percobaan salah sebelum hint muncul otomatis
 * Default: 4 kali salah = hint muncul
 */
const MAKS_PERCOBAAN_SEBELUM_HINT = 4;

// ===================================
// FUNGSI UTAMA
// ===================================

function renderGameEmoji(container, callbacks) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // === STATE GAME ===
    let currentIndex = 0; // Index soal saat ini (0 sampai EMOJI_CLUES.length - 1)
    let wrongAttempts = 0; // Counter percobaan salah untuk clue saat ini
    let hintShown = false; // Flag apakah hint sudah ditampilkan untuk clue ini
    let isProcessing = false; // Flag untuk prevent spam click saat animasi
    
    // === BUAT CONTAINER UTAMA ===
    const emojiDiv = document.createElement('div');
    emojiDiv.className = 'emoji-game-container';
    
    // === HEADER ===
    const header = document.createElement('div');
    header.className = 'emoji-header';
    
    // Tombol kembali kiri atas
    const btnBack = document.createElement('button');
    btnBack.className = 'btn-back-small';
    btnBack.innerHTML = '← Kembali';
    btnBack.addEventListener('click', () => {
        callbacks.onBack();
    });
    header.appendChild(btnBack);
    
    // Judul tengah
    const title = document.createElement('h2');
    title.className = 'emoji-title';
    title.textContent = 'TEBAK EMOJI';
    header.appendChild(title);
    
    // Counter soal kanan atas
    const counter = document.createElement('div');
    counter.className = 'emoji-counter';
    counter.textContent = `SOAL 1 DARI ${EMOJI_CLUES.length}`;
    header.appendChild(counter);
    
    emojiDiv.appendChild(header);
    
    // === AREA EMOJI DISPLAY (besar di tengah) ===
    const emojiDisplay = document.createElement('div');
    emojiDisplay.className = 'emoji-display';
    emojiDisplay.textContent = EMOJI_CLUES[0].emoji;
    emojiDiv.appendChild(emojiDisplay);
    
    // === AREA INPUT & FEEDBACK ===
    const inputArea = document.createElement('div');
    inputArea.className = 'emoji-input-area';
    
    // Input teks untuk tebakan
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'emoji-input';
    input.placeholder = 'ketik tebakanmu...';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    inputArea.appendChild(input);
    
    // Tombol "Cek Jawaban"
    const btnCheck = document.createElement('button');
    btnCheck.className = 'btn-primary emoji-check-btn';
    btnCheck.textContent = 'CEK JAWABAN';
    inputArea.appendChild(btnCheck);
    
    // Area feedback (pesan salah/hint)
    const feedbackArea = document.createElement('div');
    feedbackArea.className = 'emoji-feedback';
    feedbackArea.innerHTML = '&nbsp;'; // Placeholder kosong
    inputArea.appendChild(feedbackArea);
    
    emojiDiv.appendChild(inputArea);
    
    container.appendChild(emojiDiv);
    
    // Animasi fade in
    emojiDiv.classList.add('fade-in');
    
    // Auto-focus ke input
    setTimeout(() => {
        input.focus();
    }, 300);
    
    // ===================================
    // EVENT LISTENERS
    // ===================================
    
    // Enter key pada input = submit jawaban
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
    
    // Tombol Cek Jawaban
    btnCheck.addEventListener('click', checkAnswer);
    
    // ===================================
    // FUNGSI HELPER
    // ===================================
    
    /**
     * normalizeString: Normalisasi string untuk pencocokan jawaban
     * - Trim spasi di awal/akhir
     * - Lowercase semua karakter
     * - Hapus spasi berlebih di tengah jadi satu spasi
     * 
     * Contoh:
     * "  Ulang   TAHUN  " → "ulang tahun"
     * "KADO Terkunci" → "kado terkunci"
     */
    function normalizeString(str) {
        return str
            .trim()                      // Hapus spasi awal/akhir
            .toLowerCase()               // Lowercase semua
            .replace(/\s+/g, ' ');       // Spasi berlebih jadi satu spasi
    }
    
    /**
     * checkAnswer: Cek jawaban pemain terhadap clue saat ini
     */
    function checkAnswer() {
        if (isProcessing) return; // Prevent spam click
        
        const userInput = input.value;
        
        // Validasi: input tidak boleh kosong
        if (!userInput.trim()) {
            showFeedback('ISI DULU DONG JAWABANNYA! 😊', 'neutral');
            input.classList.add('emoji-shake');
            setTimeout(() => {
                input.classList.remove('emoji-shake');
            }, 400);
            return;
        }
        
        const normalizedInput = normalizeString(userInput);
        const currentClue = EMOJI_CLUES[currentIndex];
        
        // Normalisasi semua jawaban yang valid untuk clue ini
        const validAnswers = currentClue.jawaban.map(ans => normalizeString(ans));
        
        // Cek apakah input cocok dengan salah satu jawaban yang valid
        const isCorrect = validAnswers.includes(normalizedInput);
        
        if (isCorrect) {
            handleCorrectAnswer();
        } else {
            handleWrongAnswer();
        }
    }
    
    /**
     * handleCorrectAnswer: Jawaban BENAR - feedback positif + lanjut ke soal berikutnya
     */
    function handleCorrectAnswer() {
        isProcessing = true;
        
        // Feedback visual: border hijau lembut
        input.classList.add('emoji-correct');
        btnCheck.disabled = true;
        input.disabled = true;
        
        showFeedback('BENAR! 🎉', 'success');
        
        // Animasi emoji display bounce
        emojiDisplay.classList.add('emoji-bounce');
        
        // Tunggu sebentar, lalu lanjut ke soal berikutnya (atau menang)
        setTimeout(() => {
            currentIndex++;
            
            if (currentIndex < EMOJI_CLUES.length) {
                // Masih ada soal berikutnya
                nextClue();
            } else {
                // Sudah selesai semua soal - MENANG!
                winGame();
            }
        }, 1000);
    }
    
    /**
     * handleWrongAnswer: Jawaban SALAH - feedback playful + track attempts
     */
    function handleWrongAnswer() {
        wrongAttempts++;
        
        // Feedback visual: shake ringan
        input.classList.add('emoji-shake');
        setTimeout(() => {
            input.classList.remove('emoji-shake');
        }, 400);
        
        // Pesan feedback playful (variasi random)
        const wrongMessages = [
            'BELUM TEPAT, COBA LAGI! 🤔',
            'HMM, BUKAN ITU DEH... 😅',
            'HAMPIR! TAPI BELUM PAS NIH 🎯',
            'AYO MIKIR LAGI, PASTI BISA! 💪',
            'WAH, BELUM COCOK... COBA LAGI YA! 😊'
        ];
        const randomMessage = wrongMessages[Math.floor(Math.random() * wrongMessages.length)];
        showFeedback(randomMessage, 'error');
        
        // Cek apakah sudah waktunya tampilkan hint
        if (wrongAttempts >= MAKS_PERCOBAAN_SEBELUM_HINT && !hintShown) {
            showHint();
        }
        
        // Auto-focus kembali ke input (untuk pengalaman mobile yang smooth)
        input.focus();
    }
    
    /**
     * showHint: Tampilkan hint untuk clue saat ini
     */
    function showHint() {
        hintShown = true;
        const currentClue = EMOJI_CLUES[currentIndex];
        
        // Tambah hint di atas feedback area
        const hintDiv = document.createElement('div');
        hintDiv.className = 'emoji-hint';
        hintDiv.innerHTML = `💡 <strong>PETUNJUK:</strong> ${currentClue.hint}`;
        
        // Insert sebelum feedbackArea
        inputArea.insertBefore(hintDiv, feedbackArea);
        
        // Animasi fade in
        setTimeout(() => {
            hintDiv.classList.add('emoji-hint-show');
        }, 50);
    }
    
    /**
     * nextClue: Lanjut ke soal berikutnya
     */
    function nextClue() {
        // Reset state untuk clue baru
        wrongAttempts = 0;
        hintShown = false;
        isProcessing = false;
        
        // Reset input
        input.value = '';
        input.classList.remove('emoji-correct', 'emoji-shake');
        input.disabled = false;
        btnCheck.disabled = false;
        
        // Hapus hint jika ada
        const existingHint = inputArea.querySelector('.emoji-hint');
        if (existingHint) {
            existingHint.remove();
        }
        
        // Reset feedback
        feedbackArea.innerHTML = '&nbsp;';
        feedbackArea.className = 'emoji-feedback';
        
        // Update counter
        counter.textContent = `SOAL ${currentIndex + 1} DARI ${EMOJI_CLUES.length}`;
        
        // Animasi transisi emoji display
        emojiDisplay.classList.remove('emoji-bounce');
        emojiDisplay.classList.add('emoji-fade-out');
        
        setTimeout(() => {
            // Update emoji
            emojiDisplay.textContent = EMOJI_CLUES[currentIndex].emoji;
            emojiDisplay.classList.remove('emoji-fade-out');
            emojiDisplay.classList.add('emoji-fade-in');
            
            setTimeout(() => {
                emojiDisplay.classList.remove('emoji-fade-in');
            }, 300);
        }, 150);
        
        // Auto-focus ke input
        setTimeout(() => {
            input.focus();
        }, 300);
    }
    
    /**
     * showFeedback: Tampilkan pesan feedback dengan styling sesuai tipe
     */
    function showFeedback(message, type) {
        feedbackArea.textContent = message;
        feedbackArea.className = 'emoji-feedback'; // Reset classes
        
        if (type === 'success') {
            feedbackArea.classList.add('emoji-feedback-success');
        } else if (type === 'error') {
            feedbackArea.classList.add('emoji-feedback-error');
        } else {
            feedbackArea.classList.add('emoji-feedback-neutral');
        }
    }
    
    /**
     * winGame: Kondisi menang - celebrasi ringan + callback onWin
     */
    function winGame() {
        isProcessing = true;
        
        // Update display ke emoji celebrasi
        emojiDisplay.textContent = '🎊🎉✨';
        emojiDisplay.classList.add('emoji-win-pulse');
        
        // Feedback menang
        showFeedback('Selamat! Kamu berhasil menebak semua emoji! 🏆', 'success');
        
        // Spawn confetti sederhana
        createConfetti();
        
        // Tahan ±1.5 detik, lalu trigger callback onWin
        setTimeout(() => {
            callbacks.onWin();
        }, 1500);
    }
    
    /**
     * createConfetti: Animasi confetti ringan buatan sendiri (CSS/JS)
     * Sama seperti game-sudoku.js, tapi dengan emoji yang playful
     */
    function createConfetti() {
        const emojis = ['🎉', '🎊', '⭐', '✨', '💫', '🎈', '🎁'];
        
        for (let i = 0; i < 20; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'emoji-confetti';
            confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            confetti.style.setProperty('--confetti-delay', `${i * 0.05}s`);
            confetti.style.setProperty('--confetti-x', `${(Math.random() - 0.5) * 200}px`);
            confetti.style.setProperty('--confetti-rotation', `${Math.random() * 720 - 360}deg`);
            
            emojiDiv.appendChild(confetti);
            
            // Hapus setelah animasi selesai
            setTimeout(() => {
                confetti.remove();
            }, 1500);
        }
    }
}
