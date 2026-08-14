/**
 * GAME WHACK - Tangkap yang Bener
 * Game menangkap ikon target yang muncul di posisi random
 * 
 * GAME RULES:
 * - Tap HANYA ikon target (❤️) sebanyak TARGET_HITS_NEEDED kali
 * - Hindari ikon pengecoh (⭐🍀🎈🔥) - tidak ada penalti tapi tidak dapat poin
 * - Selesaikan sebelum waktu habis (GAME_DURATION_MS)
 */

// ===================================
// KONSTANTA GAME (Mudah diedit)
// ===================================

const TARGET_EMOJI = "❤️";                    // Ikon yang harus ditangkap
const DECOY_EMOJIS = ["⭐", "🍀", "🎈", "🔥"]; // Ikon pengecoh (jangan ditap)
const TARGET_HITS_NEEDED = 8;                 // Jumlah tangkapan benar untuk menang
const GAME_DURATION_MS = 20000;               // Batas waktu total (20 detik)
const SPAWN_INTERVAL_MS = 650;                // Jarak waktu antar kemunculan ikon baru
const ICON_VISIBLE_MS = 900;                  // Berapa lama tiap ikon tampil sebelum otomatis hilang

// ===================================
// SIGNATURE FUNCTION - WAJIB
// ===================================

function renderGameWhack(container, callbacks) {
  // State management untuk cleanup
  let spawnIntervalId = null;
  let countdownIntervalId = null;
  let activeIconTimers = []; // Track semua setTimeout untuk auto-hilang ikon
  let isGameActive = false;
  let currentHits = 0;
  let timeLeft = GAME_DURATION_MS / 1000;
  
  // Store original container styles untuk cleanup
  const originalContainerStyles = {
    height: container.style.height,
    overflow: container.style.overflow,
    position: container.style.position
  };
  
  // Cleanup function - PENTING: hentikan semua timer DAN reset container styles
  function cleanupAllTimers() {
    if (spawnIntervalId) {
      clearInterval(spawnIntervalId);
      spawnIntervalId = null;
    }
    if (countdownIntervalId) {
      clearInterval(countdownIntervalId);
      countdownIntervalId = null;
    }
    // Clear semua setTimeout ikon yang masih pending
    activeIconTimers.forEach(timerId => clearTimeout(timerId));
    activeIconTimers = [];
    
    // Reset container styles ke original
    container.style.height = originalContainerStyles.height;
    container.style.overflow = originalContainerStyles.overflow;
    container.style.position = originalContainerStyles.position;
  }
  
  // Reset container
  container.innerHTML = '';
  container.style.height = '100dvh';
  container.style.overflow = 'hidden';
  container.style.position = 'relative';
  
  // ===================================
  // LAYAR INSTRUKSI
  // ===================================
  
  function showInstructions() {
    cleanupAllTimers();
    isGameActive = false;
    currentHits = 0;
    timeLeft = GAME_DURATION_MS / 1000;
    
    container.innerHTML = `
      <div style="
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: var(--space-xl);
        text-align: center;
        background: linear-gradient(180deg, #0A0E27 0%, #1A2332 100%);
        animation: fadeIn var(--duration-slow) var(--easing-smooth);
      ">
        <div style="
          background: var(--color-panel);
          border: var(--border-thick) solid var(--color-secondary);
          border-radius: var(--radius);
          padding: var(--space-2xl);
          max-width: 500px;
          box-shadow: var(--shadow-pixel-lg);
        ">
          <h2 style="
            font-family: var(--font-heading);
            font-size: var(--text-2xl);
            color: var(--color-primary);
            margin-bottom: var(--space-xl);
            text-transform: uppercase;
            letter-spacing: 0.05em;
          ">
            🎯 TANGKAP YANG BENER
          </h2>
          
          <div style="
            background: var(--color-bg-dark);
            border: var(--border-default) solid var(--color-button-neutral);
            border-radius: var(--radius);
            padding: var(--space-lg);
            margin-bottom: var(--space-xl);
            text-align: left;
          ">
            <p style="
              font-family: var(--font-heading);
              font-size: var(--text-base);
              color: var(--color-primary);
              margin-bottom: var(--space-md);
              line-height: var(--leading-relaxed);
            ">
              CARA MAIN:
            </p>
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-lg);
              color: var(--color-text);
              margin-bottom: var(--space-sm);
              line-height: var(--leading-relaxed);
            ">
              • TAP <span style="font-size: var(--text-2xl);">${TARGET_EMOJI}</span> SEBANYAK <strong style="color: var(--color-secondary);">${TARGET_HITS_NEEDED}X</strong>
            </p>
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-lg);
              color: var(--color-text);
              margin-bottom: var(--space-sm);
              line-height: var(--leading-relaxed);
            ">
              • HINDARI ${DECOY_EMOJIS.join(" ")} (BUKAN TARGET!)
            </p>
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-lg);
              color: var(--color-text);
              line-height: var(--leading-relaxed);
            ">
              • SELESAIKAN DALAM <strong style="color: var(--color-secondary);">${GAME_DURATION_MS / 1000} DETIK</strong>
            </p>
          </div>
          
          <button id="btn-start-game" class="btn-primary" style="
            width: 100%;
            font-size: var(--text-xl);
          ">
            MULAI!
          </button>
        </div>
      </div>
    `;
    
    document.getElementById('btn-start-game').addEventListener('click', startCountdown);
  }
  
  // ===================================
  // COUNTDOWN 3-2-1
  // ===================================
  
  function startCountdown() {
    container.innerHTML = `
      <div style="
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(180deg, #0A0E27 0%, #1A2332 100%);
      ">
        <div id="countdown-number" style="
          font-family: var(--font-heading);
          font-size: 8rem;
          color: var(--color-primary);
          animation: bounceIn 0.6s var(--easing-bounce);
          text-shadow: 0 0 40px rgba(255, 215, 0, 0.6);
        ">
          3
        </div>
      </div>
    `;
    
    const countdownEl = document.getElementById('countdown-number');
    let count = 3;
    
    const countdownTimer = setInterval(() => {
      count--;
      if (count > 0) {
        countdownEl.textContent = count;
        countdownEl.style.animation = 'none';
        setTimeout(() => {
          countdownEl.style.animation = 'bounceIn 0.6s var(--easing-bounce)';
        }, 10);
      } else {
        clearInterval(countdownTimer);
        startGameSession();
      }
    }, 600);
  }
  
  // ===================================
  // GAME SESSION
  // ===================================
  
  function startGameSession() {
    isGameActive = true;
    currentHits = 0;
    timeLeft = GAME_DURATION_MS / 1000;
    
    container.innerHTML = `
      <div style="
        height: 100%;
        display: flex;
        flex-direction: column;
        background: #0A0E27;
      ">
        <!-- HUD Header - Fixed compact -->
        <div id="game-header" style="
          background: rgba(26, 35, 50, 0.95);
          padding: 12px 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          flex-shrink: 0;
          border-bottom: 3px solid #FFD700;
          position: relative;
          z-index: 50;
        ">
          <button id="btn-back" style="
            font-family: 'Press Start 2P', monospace;
            font-size: 10px;
            font-weight: 400;
            color: #FFD700;
            background: #1A2332;
            border: 3px solid #FFD700;
            border-radius: 0;
            padding: 8px 12px;
            cursor: pointer;
            transition: all 0.1s ease;
            box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.5);
          " onmouseover="this.style.background='#FFD700'; this.style.color='#1A2332';" onmouseout="this.style.background='#1A2332'; this.style.color='#FFD700';">
            ← BACK
          </button>
          
          <div id="counter-display" style="
            font-family: 'Press Start 2P', monospace;
            font-size: 11px;
            font-weight: 400;
            color: #00FF00;
            background: #1A2332;
            padding: 8px 16px;
            border: 3px solid #00FF00;
            border-radius: 0;
            box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.5);
            white-space: nowrap;
          ">
            <span style="color: #FFD700;">0</span>/${TARGET_HITS_NEEDED}
          </div>
          
          <div id="timer-display" style="
            font-family: 'Press Start 2P', monospace;
            font-size: 11px;
            font-weight: 400;
            color: #00E5FF;
            background: #1A2332;
            padding: 8px 16px;
            border: 3px solid #00E5FF;
            border-radius: 0;
            box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.5);
            white-space: nowrap;
          ">
            <span id="time-value">${timeLeft}</span>s
          </div>
        </div>
        
        <!-- Play Area - ABSOLUTE POSITIONING dengan height yang dipaksa -->
        <div id="play-area" style="
          position: absolute;
          top: 60px;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: calc(100% - 60px);
          overflow: hidden;
          background: linear-gradient(180deg, #0A0E27 0%, #1A2332 100%);
        "></div>
      </div>
    `;
    
    // Event listeners
    document.getElementById('btn-back').addEventListener('click', () => {
      cleanupAllTimers();
      callbacks.onBack();
    });
    
    // DEBUG: Log play area dimensions
    const playArea = document.getElementById('play-area');
    console.log('[WHACK DEBUG] Play area dimensions:', {
      width: playArea.offsetWidth,
      height: playArea.offsetHeight,
      clientWidth: playArea.clientWidth,
      clientHeight: playArea.clientHeight,
      display: window.getComputedStyle(playArea).display,
      position: window.getComputedStyle(playArea).position
    });
    
    // IMPORTANT: Delay first spawn untuk ensure layout sudah fully rendered
    setTimeout(() => {
      console.log('[WHACK DEBUG] Starting spawn system...');
      spawnIcon(); // Spawn immediately after delay
      spawnIntervalId = setInterval(spawnIcon, SPAWN_INTERVAL_MS);
    }, 100);
    
    // Start countdown timer (update setiap detik)
    countdownIntervalId = setInterval(() => {
      timeLeft--;
      document.getElementById('time-value').textContent = Math.max(0, timeLeft);
      
      if (timeLeft <= 0) {
        endGame(false); // Waktu habis
      }
    }, 1000);
  }
  
  // ===================================
  // SPAWN IKON
  // ===================================
  
  function spawnIcon() {
    if (!isGameActive) {
      console.log('[WHACK DEBUG] Spawn cancelled - game not active');
      return;
    }
    
    const playArea = document.getElementById('play-area');
    if (!playArea) {
      console.log('[WHACK DEBUG] Spawn cancelled - play area not found');
      return;
    }
    
    // Random icon: 40% target, 60% decoy
    const isTarget = Math.random() < 0.4;
    const emoji = isTarget 
      ? TARGET_EMOJI 
      : DECOY_EMOJIS[Math.floor(Math.random() * DECOY_EMOJIS.length)];
    
    // PAKSA get dimensions dengan delay untuk ensure layout sudah rendered
    // Get play area dimensions - FORCE REFLOW
    const areaWidth = playArea.offsetWidth;
    const areaHeight = playArea.offsetHeight;
    
    console.log('[WHACK DEBUG] Spawning icon:', {
      emoji,
      isTarget,
      areaWidth,
      areaHeight,
      playAreaExists: !!playArea,
      computedStyle: window.getComputedStyle(playArea).display
    });
    
    // SAFETY CHECK - kalau area terlalu kecil, jangan spawn
    if (areaWidth < 100 || areaHeight < 100) {
      console.error('[WHACK DEBUG] Play area too small!', {areaWidth, areaHeight});
      return;
    }
    
    // Random position dalam play area (hindari terlalu mepet tepi)
    const iconSize = 80; // DIPERBESAR untuk lebih visible
    const margin = 20; // Margin lebih kecil untuk area lebih besar
    
    const maxX = Math.max(0, areaWidth - iconSize - margin * 2);
    const maxY = Math.max(0, areaHeight - iconSize - margin * 2);
    
    const randomX = margin + Math.random() * maxX;
    const randomY = margin + Math.random() * maxY;
    
    console.log('[WHACK DEBUG] Icon position:', {
      randomX,
      randomY,
      maxX,
      maxY,
      iconSize
    });
    
    // Create icon element dengan styling SUPER VISIBLE
    const iconEl = document.createElement('div');
    iconEl.className = 'game-icon-spawned';
    iconEl.textContent = emoji;
    iconEl.dataset.isTarget = isTarget;
    iconEl.style.cssText = `
      position: absolute;
      left: ${randomX}px;
      top: ${randomY}px;
      font-size: ${iconSize}px;
      cursor: pointer;
      user-select: none;
      animation: popIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      transition: all 0.15s ease-out;
      z-index: 100;
      filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.5));
      line-height: 1;
      display: block;
      width: ${iconSize}px;
      height: ${iconSize}px;
      pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
      text-align: center;
      opacity: 1;
      visibility: visible;
    `;
    
    // Tambahkan hover effect untuk desktop
    iconEl.addEventListener('mouseenter', () => {
      if (isGameActive && iconEl.parentElement) {
        iconEl.style.transform = 'scale(1.15)';
      }
    });
    
    iconEl.addEventListener('mouseleave', () => {
      if (isGameActive && iconEl.parentElement) {
        iconEl.style.transform = 'scale(1)';
      }
    });
    
    playArea.appendChild(iconEl);
    
    console.log('[WHACK DEBUG] Icon appended to DOM:', {
      childCount: playArea.children.length,
      iconStyle: iconEl.style.cssText,
      iconVisible: iconEl.offsetWidth > 0
    });
    
    // Handle tap
    iconEl.addEventListener('click', () => handleIconTap(iconEl, isTarget));
    
    // Auto-remove setelah ICON_VISIBLE_MS (kalau tidak ditap)
    const autoRemoveTimer = setTimeout(() => {
      if (iconEl.parentElement) {
        iconEl.style.animation = 'fadeOut 0.2s ease-out';
        iconEl.style.opacity = '0';
        iconEl.style.transform = 'scale(0.8)';
        setTimeout(() => {
          if (iconEl.parentElement) {
            iconEl.remove();
            console.log('[WHACK DEBUG] Icon auto-removed');
          }
        }, 200);
      }
    }, ICON_VISIBLE_MS);
    
    activeIconTimers.push(autoRemoveTimer);
  }
  
  // ===================================
  // HANDLE TAP IKON
  // ===================================
  
  function handleIconTap(iconEl, isTarget) {
    if (!isGameActive) return;
    if (!iconEl.parentElement) return; // Sudah dihapus
    
    // Prevent multiple taps
    if (iconEl.dataset.tapped === 'true') return;
    iconEl.dataset.tapped = 'true';
    
    if (isTarget) {
      // TAP BENAR - Target emoji dengan animasi KEREN
      // 1. Scale up + glow effect
      iconEl.style.animation = 'successCatch 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
      iconEl.style.transform = 'scale(1.8)';
      iconEl.style.filter = 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8)) brightness(1.3)';
      
      // 2. Create particle burst effect
      createParticleBurst(iconEl);
      
      currentHits++;
      
      // Update counter dengan animasi - simplified retro style
      const counterDisplay = document.getElementById('counter-display');
      if (counterDisplay) {
        counterDisplay.innerHTML = `
          <span style="color: #FFD700;">${currentHits}</span>/${TARGET_HITS_NEEDED}
        `;
        // Bounce animation pada counter
        counterDisplay.style.animation = 'none';
        setTimeout(() => {
          counterDisplay.style.animation = 'bounceIn 0.4s ease-out';
        }, 10);
      }
      
      // Remove icon setelah animasi
      setTimeout(() => {
        if (iconEl.parentElement) {
          iconEl.remove();
        }
      }, 500);
      
      // Cek menang
      if (currentHits >= TARGET_HITS_NEEDED) {
        endGame(true);
      }
      
    } else {
      // TAP SALAH - Decoy emoji dengan shake + error effect
      iconEl.style.animation = 'shake 0.4s ease-in-out';
      iconEl.style.filter = 'drop-shadow(0 0 15px rgba(220, 38, 38, 0.6)) hue-rotate(180deg)';
      iconEl.style.transform = 'scale(0.9)';
      
      setTimeout(() => {
        if (iconEl.parentElement) {
          iconEl.style.animation = 'fadeOut 0.2s ease-out';
          iconEl.style.opacity = '0';
          iconEl.style.transform = 'scale(0.6)';
          setTimeout(() => {
            if (iconEl.parentElement) {
              iconEl.remove();
            }
          }, 200);
        }
      }, 400);
    }
  }
  
  // ===================================
  // PARTICLE BURST (Efek partikel saat tangkap)
  // ===================================
  
  function createParticleBurst(iconEl) {
    const playArea = document.getElementById('play-area');
    if (!playArea) return;
    
    const rect = iconEl.getBoundingClientRect();
    const playRect = playArea.getBoundingClientRect();
    
    // Posisi center dari icon relatif terhadap play area
    const centerX = rect.left + rect.width / 2 - playRect.left;
    const centerY = rect.top + rect.height / 2 - playRect.top;
    
    // Create 8 particles meledak ke segala arah
    const particleCount = 8;
    const colors = ['#FFD700', '#FFA500', '#FF6B6B', '#FF69B4'];
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const angle = (Math.PI * 2 * i) / particleCount;
      const distance = 50 + Math.random() * 30;
      const endX = Math.cos(angle) * distance;
      const endY = Math.sin(angle) * distance;
      
      particle.textContent = '✨';
      particle.style.cssText = `
        position: absolute;
        left: ${centerX}px;
        top: ${centerY}px;
        font-size: 20px;
        pointer-events: none;
        z-index: 15;
        animation: particleBurst 0.6s ease-out forwards;
        --end-x: ${endX}px;
        --end-y: ${endY}px;
      `;
      
      playArea.appendChild(particle);
      
      setTimeout(() => {
        if (particle.parentElement) {
          particle.remove();
        }
      }, 600);
    }
  }
  
  // ===================================
  // END GAME
  // ===================================
  
  function endGame(isWin) {
    cleanupAllTimers();
    isGameActive = false;
    
    if (isWin) {
      // MENANG - Tampilkan celebrasi ringan
      container.innerHTML = `
        <div style="
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--space-xl);
          text-align: center;
          background: linear-gradient(180deg, #0A0E27 0%, #1A2332 100%);
          position: relative;
          overflow: hidden;
        ">
          <div id="confetti-container" style="
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
          "></div>
          
          <div style="
            background: var(--color-panel);
            border: var(--border-thick) solid var(--color-primary);
            border-radius: var(--radius);
            padding: var(--space-2xl);
            max-width: 500px;
            box-shadow: var(--shadow-pixel-lg);
            animation: bounceIn 0.6s var(--easing-bounce);
            position: relative;
            z-index: 2;
          ">
            <div style="
              font-size: 5rem;
              margin-bottom: var(--space-lg);
              animation: float 2s ease-in-out infinite;
            ">
              🎉
            </div>
            
            <h2 style="
              font-family: var(--font-heading);
              font-size: var(--text-2xl);
              color: var(--color-primary);
              margin-bottom: var(--space-lg);
              text-transform: uppercase;
              letter-spacing: 0.05em;
            ">
              BERHASIL!
            </h2>
            
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-xl);
              color: var(--color-text);
              margin-bottom: var(--space-md);
            ">
              KAMU BERHASIL MENANGKAP <strong style="color: var(--color-secondary);">${TARGET_HITS_NEEDED} ${TARGET_EMOJI}</strong>!
            </p>
            
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-lg);
              color: var(--color-text-dim);
            ">
              MANTAP REFLEKSNYA! 🔥
            </p>
          </div>
        </div>
      `;
      
      // Confetti ringan
      createConfetti();
      
      // Panggil onWin setelah delay singkat
      setTimeout(() => {
        cleanupAllTimers(); // Cleanup sebelum panggil onWin
        callbacks.onWin();
      }, 1500);
      
    } else {
      // WAKTU HABIS - Tampilkan retry screen
      container.innerHTML = `
        <div style="
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--space-xl);
          text-align: center;
          background: linear-gradient(180deg, #0A0E27 0%, #1A2332 100%);
        ">
          <div style="
            background: var(--color-panel);
            border: var(--border-thick) solid var(--color-secondary);
            border-radius: var(--radius);
            padding: var(--space-2xl);
            max-width: 500px;
            box-shadow: var(--shadow-pixel-lg);
            animation: fadeIn var(--duration-slow) var(--easing-smooth);
          ">
            <div style="
              font-size: 5rem;
              margin-bottom: var(--space-lg);
            ">
              ⏰
            </div>
            
            <h2 style="
              font-family: var(--font-heading);
              font-size: var(--text-2xl);
              color: var(--color-primary);
              margin-bottom: var(--space-lg);
              text-transform: uppercase;
              letter-spacing: 0.05em;
            ">
              WAKTU HABIS!
            </h2>
            
            <p style="
              font-family: var(--font-body);
              font-size: var(--text-lg);
              color: var(--color-text);
              margin-bottom: var(--space-xl);
            ">
              KAMU DAPAT <strong style="color: var(--color-secondary);">${currentHits}/${TARGET_HITS_NEEDED}</strong> TANGKAPAN.
              <br>COBA LAGI YUK!
            </p>
            
            <div style="
              display: flex;
              gap: var(--space-md);
              flex-wrap: wrap;
              justify-content: center;
            ">
              <button id="btn-retry" class="btn-primary" style="
                flex: 1;
                min-width: 140px;
              ">
                COBA LAGI
              </button>
              
              <button id="btn-back-hub" style="
                flex: 1;
                min-width: 140px;
                font-family: var(--font-heading);
                font-size: var(--text-base);
                color: var(--color-bg-dark);
                background: var(--color-button-neutral);
                border: var(--border-default) solid var(--color-button-neutral-pressed);
                border-radius: var(--radius);
                padding: var(--space-md) var(--space-xl);
                cursor: pointer;
                box-shadow: var(--shadow-button-raised-neutral);
                transition: transform var(--duration-fast), box-shadow var(--duration-fast);
              ">
                ← KEMBALI
              </button>
            </div>
          </div>
        </div>
      `;
      
      document.getElementById('btn-retry').addEventListener('click', showInstructions);
      document.getElementById('btn-back-hub').addEventListener('click', () => {
        cleanupAllTimers();
        callbacks.onBack();
      });
    }
  }
  
  // ===================================
  // CONFETTI (Celebrasi ringan CSS/JS)
  // ===================================
  
  function createConfetti() {
    const confettiContainer = document.getElementById('confetti-container');
    if (!confettiContainer) return;
    
    const colors = [
      'var(--color-primary)',
      'var(--color-secondary)',
      'var(--color-success)',
      'var(--color-gold-light)'
    ];
    
    // Create 30 confetti particles
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('div');
      particle.className = 'confetti-particle';
      particle.style.cssText = `
        position: absolute;
        width: 10px;
        height: 10px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: -20px;
        animation: confettiFall ${2 + Math.random()}s ease-out forwards;
        animation-delay: ${Math.random() * 0.5}s;
        pointer-events: none;
      `;
      confettiContainer.appendChild(particle);
    }
  }
  
  // ===================================
  // DYNAMIC STYLES (Pop/Shake animations)
  // ===================================
  
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes popIn {
      0% { 
        transform: scale(0) rotate(-180deg); 
        opacity: 0;
        visibility: visible;
      }
      70% { 
        transform: scale(1.15) rotate(10deg); 
        opacity: 1;
        visibility: visible;
      }
      100% { 
        transform: scale(1) rotate(0deg); 
        opacity: 1;
        visibility: visible;
      }
    }
    
    @keyframes popOut {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(1.5); opacity: 0; }
    }
    
    @keyframes successCatch {
      0% {
        transform: scale(1) rotate(0deg);
        opacity: 1;
      }
      50% {
        transform: scale(1.8) rotate(15deg);
        opacity: 1;
      }
      100% {
        transform: scale(2.2) rotate(25deg);
        opacity: 0;
      }
    }
    
    @keyframes shake {
      0%, 100% { transform: translateX(0) rotate(0deg); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-8px) rotate(-10deg); }
      20%, 40%, 60%, 80% { transform: translateX(8px) rotate(10deg); }
    }
    
    @keyframes particleBurst {
      0% {
        transform: translate(0, 0) scale(1);
        opacity: 1;
      }
      100% {
        transform: translate(var(--end-x), var(--end-y)) scale(0.3);
        opacity: 0;
      }
    }
    
    @keyframes confettiFall {
      0% {
        transform: translateY(0) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(720deg);
        opacity: 0;
      }
    }
    
    @keyframes bounceIn {
      0% {
        transform: scale(0.8);
      }
      50% {
        transform: scale(1.05);
      }
      100% {
        transform: scale(1);
      }
    }
    
    @keyframes fadeOut {
      0% {
        opacity: 1;
      }
      100% {
        opacity: 0;
      }
    }
    
    /* Styling tambahan untuk game icons */
    .game-icon-spawned:active {
      transform: scale(0.95) !important;
    }
  `;
  document.head.appendChild(styleSheet);
  
  // ===================================
  // START GAME
  // ===================================
  
  showInstructions();
}
