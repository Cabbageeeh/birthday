/**
 * game-simon.js
 * Ikutin Pola (Simon Says) - Ingat dan ulangi urutan pad yang menyala
 * 
 * POLA PERMAINAN:
 * - Round dimulai dari panjang 1, bertambah progresif sampai mencapai target
 * - Pola baru = pola lama + 1 index random baru di akhir (progressive like real Simon Says)
 * - Salah = tunjukkan pola yang sama lagi (panjang round tidak reset)
 * - Benar semua = lanjut ke round berikutnya atau menang jika sudah mencapai target
 */

// ============================================================
// KONSTANTA - Mudah diedit untuk ganti difficulty
// ============================================================

// Panjang urutan yang harus dicapai untuk menang (jumlah round)
const POLA_TARGET_LENGTH = 5;

// Durasi setiap pad menyala saat menunjukkan pola (ms)
// Termasuk jeda antar pad. Total waktu per pad = JEDA_TAMPIL_MS
const JEDA_TAMPIL_MS = 600;

// ============================================================
// DEFINISI 4 PAD - Identitas visual per pad
// Menggunakan variasi dari design system yang sudah ada
// untuk tetap elegant & konsisten (bukan warna kontras rainbow)
// ============================================================
const PADS = [
  {
    index: 0,
    name: 'Sky Blue',
    icon: '🎁', // Gift box
    color: 'var(--color-burgundy)', // Sky blue dari design system
    colorLight: 'var(--color-burgundy-light)', // Light blue
  },
  {
    index: 1,
    name: 'Teal Accent',
    icon: '⭐', // Star
    color: 'var(--color-gold)', // Teal accent dari design system
    colorLight: 'var(--color-gold-light)', // Light teal
  },
  {
    index: 2,
    name: 'Navy',
    icon: '💎', // Diamond
    color: '#1A2332', // var(--color-navy)
    colorLight: '#4A5568', // var(--color-gray-dark)
  },
  {
    index: 3,
    name: 'Cream',
    icon: '🎀', // Ribbon
    color: '#F5EDE3', // var(--color-cream-secondary)
    colorLight: '#FAF6F1', // var(--color-cream)
  }
];

// ============================================================
// RENDER GAME SIMON
// ============================================================
function renderGameSimon(container, callbacks) {
  // Clear container
  container.innerHTML = '';
  
  // PENTING: Buat wrapper div BARU untuk game ini
  // JANGAN ubah className container parameter langsung (akan nyangkut ke halaman berikutnya)
  const gameWrapper = document.createElement('div');
  gameWrapper.className = 'simon-game-container';

  // ============================================================
  // STATE TRACKING
  // ============================================================
  let currentPattern = []; // Array berisi index pad (0-3) yang jadi pola saat ini
  let userInput = []; // Array input user per round
  let roundLength = 1; // Panjang pola saat ini (dimulai dari 1)
  let isShowingPattern = false; // Lock input saat menampilkan pola
  let isProcessingInput = false; // Lock input saat proses feedback

  // ============================================================
  // HEADER
  // ============================================================
  const header = document.createElement('div');
  header.className = 'simon-header';

  // Tombol kembali dengan styling 8-bit (konsisten dengan game-sudoku.js dan game-maze.js)
  const backBtn = document.createElement('button');
  backBtn.textContent = '← Kembali';
  backBtn.className = 'btn-back-small';
  backBtn.onclick = callbacks.onBack;

  // Judul di tengah
  const title = document.createElement('div');
  title.textContent = 'IKUTIN POLA';
  title.className = 'simon-title';

  // Counter round
  const counter = document.createElement('div');
  counter.textContent = `POLA KE-${roundLength} DARI ${POLA_TARGET_LENGTH}`;
  counter.className = 'simon-counter';

  header.appendChild(backBtn);
  header.appendChild(title);
  header.appendChild(counter);
  gameWrapper.appendChild(header);

  // ============================================================
  // STATUS INDICATOR
  // ============================================================
  const status = document.createElement('div');
  status.textContent = 'Perhatikan...';
  status.className = 'simon-status';
  gameWrapper.appendChild(status);

  // ============================================================
  // GRID 4 PAD (2x2)
  // ============================================================
  const padsGrid = document.createElement('div');
  padsGrid.className = 'simon-pads-grid';

  const padElements = [];

  PADS.forEach((padData) => {
    const pad = document.createElement('div');
    pad.className = 'simon-pad';
    pad.dataset.index = padData.index;
    
    // Set custom CSS variables untuk warna per pad
    pad.style.setProperty('--pad-color', padData.color);
    pad.style.setProperty('--pad-color-light', padData.colorLight);

    // Icon di tengah
    const icon = document.createElement('div');
    icon.textContent = padData.icon;
    icon.className = 'simon-pad-icon';
    pad.appendChild(icon);

    // ============================================================
    // CLICK HANDLER - User tap pad
    // ============================================================
    pad.onclick = () => handlePadClick(padData.index);

    padElements.push(pad);
    padsGrid.appendChild(pad);
  });

  gameWrapper.appendChild(padsGrid);
  
  // Append wrapper ke container (bukan elemen-elemen langsung)
  container.appendChild(gameWrapper);

  // ============================================================
  // FUNGSI: GENERATE POLA BARU
  // Pola baru = pola lama + 1 random index baru di akhir
  // (Progressive pattern seperti Simon Says asli)
  // ============================================================
  function generateNewPattern() {
    const randomIndex = Math.floor(Math.random() * 4); // 0-3
    currentPattern.push(randomIndex);
  }

  // ============================================================
  // FUNGSI: TAMPILKAN POLA
  // Pad-pad menyala satu-satu sesuai urutan di currentPattern
  // ============================================================
  async function showPattern() {
    isShowingPattern = true;
    userInput = []; // Reset user input untuk round ini
    status.textContent = 'Perhatikan...';
    status.className = 'simon-status simon-status-watch';

    // Tunjukkan setiap pad dalam urutan
    for (let i = 0; i < currentPattern.length; i++) {
      const padIndex = currentPattern[i];
      await lightUpPad(padIndex);
    }

    // Setelah selesai, buka input user
    isShowingPattern = false;
    status.textContent = 'Giliranmu!';
    status.className = 'simon-status simon-status-play';
  }

  // ============================================================
  // FUNGSI: NYALAKAN PAD
  // Animasi pad menyala selama JEDA_TAMPIL_MS
  // ============================================================
  function lightUpPad(padIndex) {
    return new Promise((resolve) => {
      const pad = padElements[padIndex];
      
      // Tambah class active (CSS akan handle animasi)
      pad.classList.add('simon-pad-active');

      setTimeout(() => {
        pad.classList.remove('simon-pad-active');
        // Jeda singkat sebelum pad berikutnya
        setTimeout(resolve, 100);
      }, JEDA_TAMPIL_MS - 100);
    });
  }

  // ============================================================
  // FUNGSI: USER TAP PAD
  // Cek apakah tap benar dan lanjut atau salah dan retry
  // ============================================================
  async function handlePadClick(padIndex) {
    // Ignore jika sedang tunjukkan pola atau proses feedback
    if (isShowingPattern || isProcessingInput) return;

    isProcessingInput = true;

    // Visual feedback: flash pad
    const pad = padElements[padIndex];
    pad.classList.add('simon-pad-active');
    setTimeout(() => {
      pad.classList.remove('simon-pad-active');
    }, 200);

    // Tambah ke input user
    userInput.push(padIndex);

    // Cek apakah tap ini BENAR
    const currentIndex = userInput.length - 1;
    const expectedIndex = currentPattern[currentIndex];

    if (padIndex !== expectedIndex) {
      // ============================================================
      // TAP SALAH! ❌
      // Shake pad yang salah, tunjukkan pesan, retry pola yang sama
      // ============================================================
      pad.classList.add('simon-pad-wrong');
      setTimeout(() => pad.classList.remove('simon-pad-wrong'), 400);

      status.textContent = 'HAMPIR! COBA LAGI YA';
      status.className = 'simon-status simon-status-error';

      // Tunggu sebentar, lalu tunjukkan pola yang SAMA lagi
      setTimeout(() => {
        // Panjang round TIDAK berkurang/reset
        showPattern();
      }, 1500);

      isProcessingInput = false;
      return;
    }

    // ============================================================
    // TAP BENAR! ✅
    // Cek apakah sudah selesai semua atau masih ada yang tersisa
    // ============================================================
    if (userInput.length === currentPattern.length) {
      // SEMUA TAP BENAR dalam round ini!
      
      if (roundLength === POLA_TARGET_LENGTH) {
        // ============================================================
        // MENANG! 🎉
        // Sudah mencapai target panjang
        // ============================================================
        status.textContent = '🎉 HEBAT!';
        status.className = 'simon-status simon-status-win';

        // Tampilkan celebrasi ringan
        setTimeout(() => {
          showWinCelebration();
        }, 500);
      } else {
        // ============================================================
        // LANJUT KE ROUND BERIKUTNYA
        // Tambah panjang +1, generate pola baru, tunjukkan
        // ============================================================
        roundLength++;
        counter.textContent = `POLA KE-${roundLength} DARI ${POLA_TARGET_LENGTH}`;

        status.textContent = 'BENAR! LANJUT...';
        status.className = 'simon-status simon-status-correct';

        // Generate pola baru (pola lama + 1 random)
        setTimeout(() => {
          generateNewPattern();
          showPattern();
        }, 1000);
      }
    }

    isProcessingInput = false;
  }

  // ============================================================
  // FUNGSI: WIN CELEBRATION
  // Confetti ringan (CSS/JS only, no external library)
  // Lalu panggil callbacks.onWin() setelah 1.5 detik
  // ============================================================
  function showWinCelebration() {
    const overlay = document.createElement('div');
    overlay.className = 'simon-win-overlay';

    const message = document.createElement('div');
    message.textContent = 'SELESAI!';
    message.className = 'simon-win-message';
    overlay.appendChild(message);

    // Confetti sederhana
    for (let i = 0; i < 30; i++) {
      const confetti = document.createElement('div');
      confetti.textContent = ['🎉', '⭐', '🎁', '🎀'][Math.floor(Math.random() * 4)];
      confetti.className = 'simon-confetti';
      confetti.style.left = `${Math.random() * 100}%`;
      confetti.style.animationDelay = `${Math.random() * 0.5}s`;
      confetti.style.animationDuration = `${1 + Math.random()}s`;
      overlay.appendChild(confetti);
    }

    gameWrapper.appendChild(overlay);

    // Auto-proceed ke hub setelah 1.5 detik
    setTimeout(() => {
      callbacks.onWin();
    }, 1500);
  }

  // ============================================================
  // START GAME - Generate pola pertama dan tunjukkan
  // ============================================================
  generateNewPattern(); // Pola length 1
  setTimeout(() => {
    showPattern();
  }, 800); // Delay awal supaya user siap
}
