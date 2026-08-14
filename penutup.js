// ========================================
// PENUTUP - Halaman terakhir setelah semua misi, game, surat selesai
// ========================================
// PENTING: Signature function ini BEDA dari file render lain
// → renderPenutup(container) SAJA, TANPA parameter onNext
// karena ini halaman TERAKHIR, tidak ada "next" lagi

// === KONSTANTA (gampang diedit) ===
const JUDUL_PENUTUP = "Misi Selesai!";
const PESAN_PENUTUP = "Makasih udah mau ngikutin semua babak, game, dan momen kecil ini sampai akhir. Semoga hari ini sespesial kamu.";

// Fitur hint tambahan (set false jika tidak ingin pakai)
const ADA_HINT_TAMBAHAN = true;
const TEKS_TOMBOL_HINT = "Ada satu lagi...";

// WAJIB DIEDIT sebelum dipakai beneran kalau ADA_HINT_TAMBAHAN true!
// Ini masih placeholder generik, ganti dengan hadiah/ajakan/kejutan asli
const ISI_HINT_TAMBAHAN = "Semoga suka dengan tumbler-nya kemarin hehe.";

function renderPenutup(container) {
  container.innerHTML = '';
  
  // Inject keyframes untuk animasi kado bounce
  if (!document.getElementById('kado-bounce-animation')) {
    const style = document.createElement('style');
    style.id = 'kado-bounce-animation';
    style.textContent = `
      @keyframes kadoBounce {
        0%, 100% { 
          transform: translateY(0) scale(1); 
        }
        50% { 
          transform: translateY(-20px) scale(1.05); 
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  const wrapper = document.createElement('div');
  wrapper.className = 'penutup-wrapper';
  
  // === HTML Structure ===
  wrapper.innerHTML = `
    <!-- Canvas untuk confetti (paling meriah di seluruh website) -->
    <canvas id="confetti-canvas"></canvas>
    
    <div class="penutup-content">
      <!-- Emoji kado dengan animasi playful -->
      <div class="kado-terbuka" style="
        font-size: 4rem;
        margin-bottom: var(--space-md);
        animation: kadoBounce 1.2s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite;
        filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.2));
      ">🎁</div>
      
      <!-- Judul utama -->
      <h1 class="penutup-judul">${JUDUL_PENUTUP}</h1>
      
      <!-- Pesan closing dengan styling 8-bit -->
      <p class="penutup-pesan" style="
        font-family: var(--font-body);
        font-size: var(--text-lg);
        color: var(--color-text);
        background: var(--color-panel);
        border: var(--border-default) solid var(--color-secondary);
        border-radius: var(--radius-lg);
        padding: var(--space-lg);
        line-height: 1.6;
        max-width: 600px;
        margin: 0 auto var(--space-md);
      ">${PESAN_PENUTUP}</p>
      
      <!-- Tombol hint tambahan (jika diaktifkan) dengan styling 8-bit -->
      ${ADA_HINT_TAMBAHAN ? `
        <button class="btn-hint-tambahan" id="btn-hint" style="
          font-family: var(--font-heading);
          font-size: var(--text-base);
          color: var(--color-bg-dark);
          background: var(--color-secondary);
          border: var(--border-default) solid var(--color-secondary-dark);
          border-radius: var(--radius);
          padding: var(--space-md) var(--space-xl);
          cursor: pointer;
          box-shadow: var(--shadow-button-raised);
          transition: transform var(--duration-fast), box-shadow var(--duration-fast);
        " onmouseenter="this.style.transform='translate(-1px, -1px)'; this.style.boxShadow='5px 5px 0 var(--color-secondary-dark)'" onmouseleave="this.style.transform=''; this.style.boxShadow='var(--shadow-button-raised)'" onmousedown="this.style.transform='translate(4px, 4px)'; this.style.boxShadow='none'" onmouseup="this.style.transform=''; this.style.boxShadow='var(--shadow-button-raised)'">${TEKS_TOMBOL_HINT}</button>
        <div class="hint-tambahan-content" id="hint-content" style="display: none; opacity: 0; transform: translateY(20px); transition: opacity 0.5s, transform 0.5s; background: var(--color-panel); border: var(--border-default) solid var(--color-primary); border-radius: var(--radius-lg); padding: var(--space-lg); margin-top: var(--space-md); color: var(--color-text);">${ISI_HINT_TAMBAHAN}</div>
      ` : ''}
    </div>
  `;
  
  container.appendChild(wrapper);
  
  // === Jalankan confetti paling meriah ===
  setTimeout(() => {
    jalankanConfettiKlimaks();
  }, 300);
  
  // === Setup tombol hint tambahan jika ada ===
  if (ADA_HINT_TAMBAHAN) {
    const btnHint = document.getElementById('btn-hint');
    const hintContent = document.getElementById('hint-content');
    
    if (btnHint && hintContent) {
      btnHint.addEventListener('click', () => {
        btnHint.style.opacity = '0';
        btnHint.style.pointerEvents = 'none';
        
        setTimeout(() => {
          hintContent.style.display = 'block';
          setTimeout(() => {
            hintContent.style.opacity = '1';
            hintContent.style.transform = 'translateY(0)';
          }, 50);
        }, 300);
      });
    }
  }
}

// === CONFETTI KLIMAKS (paling meriah) ===
function jalankanConfettiKlimaks() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const confettiParticles = [];
  const particleCount = 200; // Lebih banyak dari confetti lainnya
  const colors = ['#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3', '#00BCD4', '#009688', '#4CAF50', '#FFEB3B', '#FF9800', '#FF5722'];
  
  class ConfettiParticle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height - canvas.height;
      this.size = Math.random() * 8 + 4;
      this.speedY = Math.random() * 3 + 2;
      this.speedX = Math.random() * 2 - 1;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 10 - 5;
    }
    
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.rotation += this.rotationSpeed;
      
      if (this.y > canvas.height) {
        this.y = -10;
        this.x = Math.random() * canvas.width;
      }
    }
    
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI / 180);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
  }
  
  // Buat partikel
  for (let i = 0; i < particleCount; i++) {
    confettiParticles.push(new ConfettiParticle());
  }
  
  let frameCount = 0;
  const maxFrames = 600; // Durasi lebih lama (10 detik @ 60fps)
  
  function animate() {
    if (frameCount >= maxFrames) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    confettiParticles.forEach(particle => {
      particle.update();
      particle.draw();
    });
    
    frameCount++;
    requestAnimationFrame(animate);
  }
  
  animate();
  
  // Resize handler
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}
