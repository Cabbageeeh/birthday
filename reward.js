/**
 * reward.js
 * Sistem reward reusable untuk semua babak
 * 
 * Pattern: showReward(container, options)
 * - container: elemen DOM tempat konten akan dirender
 * - options: { points, mainRewardHtml, onDone }
 *   - points: angka poin yang didapat (misal 10)
 *   - mainRewardHtml: konten reward utama (HTML string) yang berbeda tiap babak
 *   - onDone: callback function yang dipanggil saat tombol "Lanjut" diklik
 */

// ===================================
// ROASTING LINES - GAMPANG DITAMBAH/DIEDIT!
// ===================================
// Komentar jenaka yang muncul random tiap dapat reward
const ROASTING_LINES = [
    "Mantapp, jawaban Laili benarr 👏",
];

/**
 * showReward(container, options)
 * Tampilkan halaman reward dengan animasi confetti, poin, roasting, dan reward utama
 */
function showReward(container, options) {
    // Scroll ke atas saat pindah ke halaman reward
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // Ambil roasting line random
    const randomRoast = ROASTING_LINES[Math.floor(Math.random() * ROASTING_LINES.length)];
    
    // Buat elemen reward - main container
    const rewardDiv = document.createElement('div');
    rewardDiv.className = 'reward-container';
    
    // Content card - 8-bit blocky screen panel - DARK MODE
    const content = document.createElement('div');
    content.className = 'reward-content reward-content-dark';
    content.innerHTML = `
        <div class="reward-header">
            <div class="reward-points-badge">
                <span class="points-text">+${options.points}</span>
                <span class="points-label">POIN!</span>
            </div>
        </div>
        
        <div class="reward-roasting reward-roasting-dark">
            ${randomRoast}
        </div>
        
        <div class="reward-main">
            ${options.mainRewardHtml}
        </div>
        
        <button class="btn-primary btn-continue" id="btnRewardContinue">
            Lanjut 🚀
        </button>
    `;
    
    rewardDiv.appendChild(content);
    container.appendChild(rewardDiv);
    
    // FIX: Paksa background transparent pada reward-container (override CSS inline)
    rewardDiv.style.background = 'transparent';
    
    // Trigger confetti
    triggerConfetti(rewardDiv);
    
    // Event listener untuk tombol
    const btnContinue = document.getElementById('btnRewardContinue');
    btnContinue.addEventListener('click', () => {
        // Animasi fade out sebelum lanjut
        content.classList.add('fade-out');
        
        // Tunggu animasi selesai, baru panggil onDone
        setTimeout(() => {
            options.onDone();
        }, 500);
    });
}

/**
 * triggerConfetti(containerElement)
 * Helper function untuk membuat animasi confetti/sparkle sederhana
 * Bisa dipanggil dari mana saja untuk efek confetti
 * Wave 2: Updated to pixel-style blocky confetti
 */
function triggerConfetti(containerElement) {
    // Buat 30 confetti particles - blocky pixel style
    const confettiCount = 30;
    const colors = ['#FFD700', '#00E5FF', '#00FF00', '#FF3333', '#FFAA00'];
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-particle';
        
        // Warna random dari palette 8-bit
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        // Posisi start random (di atas, tersebar horizontal)
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-20px';
        
        // Animasi delay random
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        
        // Durasi random
        confetti.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
        
        containerElement.appendChild(confetti);
        
        // Hapus confetti setelah animasi selesai
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}
