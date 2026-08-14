// game-memory.js

// ============================================================
// KONSTANTA - Mudah diedit untuk ganti tema/jumlah kartu
// ============================================================
const ICONS_MEMORY = ['🎂', '🎈', '🎁', '🎉', '⭐', '💝'];
// Jumlah pasangan otomatis = ICONS_MEMORY.length (jangan hardcode di logic)

// ============================================================
// FUNGSI SHUFFLE - Acak array dengan algoritma Fisher-Yates
// ============================================================
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// ============================================================
// RENDER GAME MEMORY MATCH
// ============================================================
function renderGameMemory(container, callbacks) {
  // Clear container
  container.innerHTML = '';
  
  // PENTING: Buat wrapper div BARU untuk game ini
  // JANGAN ubah className container parameter langsung (akan nyangkut ke halaman berikutnya)
  const gameWrapper = document.createElement('div');
  gameWrapper.className = 'memory-game-container';

  // Setup kartu: duplikasi setiap icon, lalu shuffle
  const totalPairs = ICONS_MEMORY.length;
  // Buat array kartu dengan ID unik untuk setiap kartu fisik
  const duplicatedIcons = [...ICONS_MEMORY, ...ICONS_MEMORY];
  const shuffledIcons = shuffleArray(duplicatedIcons);
  const cardsData = shuffledIcons.map((icon, index) => ({
    id: index, // ID unik untuk kartu fisik
    icon: icon, // Icon yang akan ditampilkan
    isFlipped: false,
    isMatched: false
  }));

  // State tracking
  let flippedCards = []; // Max 2 kartu yang sedang terbuka
  let matchedCount = 0;
  let isLocked = false; // Kunci input saat proses pengecekan

  // ============================================================
  // HEADER
  // ============================================================
  const header = document.createElement('div');
  header.className = 'memory-header';

  // Tombol kembali
  const backBtn = document.createElement('button');
  backBtn.textContent = '← Kembali';
  backBtn.className = 'memory-back-btn';
  backBtn.onclick = callbacks.onBack;

  // Judul di tengah
  const title = document.createElement('div');
  title.textContent = 'MEMORY MATCH';
  title.className = 'memory-title';

  // Counter pasangan
  const counter = document.createElement('div');
  counter.textContent = `0 / ${totalPairs}`;
  counter.className = 'memory-counter';

  header.appendChild(backBtn);
  header.appendChild(title);
  header.appendChild(counter);
  gameWrapper.appendChild(header);

  // ============================================================
  // GRID KARTU
  // ============================================================
  const grid = document.createElement('div');
  grid.className = 'memory-grid';

  // Render kartu
  cardsData.forEach((cardData) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.dataset.id = cardData.id;

    // Back face (tertutup) - tanda tanya
    const backFace = document.createElement('div');
    backFace.textContent = '?';
    backFace.className = 'memory-card-back';

    // Front face (terbuka) - icon
    const frontFace = document.createElement('div');
    frontFace.textContent = cardData.icon;
    frontFace.className = 'memory-card-front';

    card.appendChild(backFace);
    card.appendChild(frontFace);

    // ============================================================
    // CLICK HANDLER
    // ============================================================
    card.onclick = () => {
      // Ignore jika: locked, kartu sudah terbuka, atau sudah matched
      if (isLocked || cardData.isFlipped || cardData.isMatched) return;

      // Flip kartu
      cardData.isFlipped = true;
      card.classList.add('memory-card-flipped');
      flippedCards.push(cardData);

      // Jika sudah 2 kartu terbuka, cek match
      if (flippedCards.length === 2) {
        isLocked = true; // Kunci input
        const [card1Data, card2Data] = flippedCards;

        // Cek apakah icon-nya sama (tapi bukan kartu yang sama)
        if (card1Data.icon === card2Data.icon && card1Data.id !== card2Data.id) {
          // MATCH! 🎉
          setTimeout(() => {
            card1Data.isMatched = true;
            card2Data.isMatched = true;
            matchedCount++;

            // Update counter
            counter.textContent = `${matchedCount} / ${totalPairs}`;

            // Visual matched: border hijau terang
            const matchedCards = grid.querySelectorAll(`[data-id="${card1Data.id}"], [data-id="${card2Data.id}"]`);
            matchedCards.forEach(c => {
              c.classList.add('memory-card-matched');
            });

            flippedCards = [];
            isLocked = false;

            // Cek menang
            if (matchedCount === totalPairs) {
              setTimeout(() => showWinOverlay(), 500);
            }
          }, 300);
        } else {
          // TIDAK MATCH - tutup lagi
          setTimeout(() => {
            card1Data.isFlipped = false;
            card2Data.isFlipped = false;

            const cardElements = [
              grid.querySelector(`[data-id="${card1Data.id}"]`),
              grid.querySelector(`[data-id="${card2Data.id}"]`)
            ];
            cardElements.forEach(c => {
              if (c) c.classList.remove('memory-card-flipped');
            });

            flippedCards = [];
            isLocked = false;
          }, 600);
        }
      }
    };

    // Hover effect handled by CSS :hover pseudo-class

    grid.appendChild(card);
  });

  gameWrapper.appendChild(grid);
  
  // Append wrapper ke container (bukan elemen-elemen langsung)
  container.appendChild(gameWrapper);

  // ============================================================
  // WIN OVERLAY
  // ============================================================
  function showWinOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'memory-win-overlay';

    const message = document.createElement('div');
    message.textContent = 'Selesai!';
    message.className = 'memory-win-message';

    overlay.appendChild(message);

    // Confetti sederhana
    for (let i = 0; i < 30; i++) {
      const confetti = document.createElement('div');
      confetti.textContent = ['🎉', '⭐', '💝', '🎈'][Math.floor(Math.random() * 4)];
      confetti.className = 'memory-confetti';
      // Dynamic positioning and timing (can't be in CSS)
      confetti.style.left = `${Math.random() * 100}%`;
      confetti.style.animationDelay = `${Math.random() * 0.5}s`;
      confetti.style.animationDuration = `${1 + Math.random()}s`;
      confetti.style.animationName = 'confettiFall';
      overlay.appendChild(confetti);
    }

    gameWrapper.appendChild(overlay);

    // Auto-proceed ke hub setelah 1.5 detik
    setTimeout(() => {
      callbacks.onWin();
    }, 1500);
  }
}
