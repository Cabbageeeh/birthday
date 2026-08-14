// sertifikat.js
const NAMA_PENERIMA = 'LAILI';
const NAMA_PEMBERI = 'DANI';
const GELAR_KOCAK = 'Master of Patience & Champion of Mini-Games';

function renderSertifikat(container, onNext) {
  // Ambil daftar game yang sudah diselesaikan dari hub.js
  const completedGames = getCompletedGameNames();
  const totalCompleted = completedGames.length;
  const totalGames = GAMES_CONFIG.length; // Dinamis berdasarkan jumlah game di config

  const today = new Date();
  const dateStr = today.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  container.innerHTML = `
    <div class="sertifikat-scene">
      <div class="sertifikat-card">
        <!-- BADGE/SEAL KIRI ATAS -->
        <div class="cert-seal">
          <span class="seal-icon">🏅</span>
        </div>

        <!-- CORNER ORNAMENTS (4 POJOK) -->
        <div class="cert-corner cert-corner-tl"></div>
        <div class="cert-corner cert-corner-tr"></div>
        <div class="cert-corner cert-corner-bl"></div>
        <div class="cert-corner cert-corner-br"></div>

        <!-- KONTEN UTAMA -->
        <div class="cert-content">
          <h1 class="cert-title">SERTIFIKAT KELULUSAN</h1>
          
          <!-- DIVIDER 1 -->
          <div class="cert-divider"></div>

          <p class="cert-label">DIBERIKAN KEPADA</p>
          <h2 class="cert-name">${NAMA_PENERIMA}</h2>
          <p class="cert-gelar">${GELAR_KOCAK}</p>

          <!-- DIVIDER 2 -->
          <div class="cert-divider"></div>

          <p class="cert-label">TELAH MENYELESAIKAN</p>
          <div class="cert-games">
            ${completedGames.map(game => `<span class="cert-game-item">✓ ${game}</span>`).join('')}
          </div>

          <div class="cert-stats">
            <span>${totalCompleted}/${totalGames} Mini-Games Completed</span>
          </div>

          <div class="cert-footer">
            <div class="cert-signature">
              <div class="signature-line"></div>
              <p class="signature-name">${NAMA_PEMBERI}</p>
              <p class="signature-title">Game Master</p>
            </div>
            <div class="cert-date">
              <p class="date-label">Tanggal</p>
              <p class="date-value">${dateStr}</p>
            </div>
          </div>
        </div>
      </div>

      <button class="btn-primary" data-next style="
        font-family: var(--font-heading);
        font-size: var(--text-base);
        color: var(--color-bg-dark);
        background: var(--color-primary);
        border: var(--border-default) solid var(--color-primary-dark);
        border-radius: var(--radius);
        padding: var(--space-lg) var(--space-2xl);
        cursor: pointer;
        box-shadow: var(--shadow-button-raised);
        transition: transform var(--duration-fast), box-shadow var(--duration-fast);
        display: inline-flex;
        align-items: center;
        gap: var(--space-sm);
      " onmouseenter="this.style.transform='translate(-1px, -1px)'; this.style.boxShadow='5px 5px 0 var(--color-primary-dark)'" onmouseleave="this.style.transform=''; this.style.boxShadow='var(--shadow-button-raised)'" onmousedown="this.style.transform='translate(4px, 4px)'; this.style.boxShadow='none'" onmouseup="this.style.transform=''; this.style.boxShadow='var(--shadow-button-raised)'">
        <span class="btn-icon">→</span> Lanjut
      </button>
    </div>
  `;

  const nextBtn = container.querySelector('[data-next]');
  if (nextBtn && onNext) {
    nextBtn.addEventListener('click', onNext);
  }
}
