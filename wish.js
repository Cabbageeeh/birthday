/**
 * wish.js
 * Halaman "Make a Wish" - tempat Laili menulis harapan/doanya sendiri
 * Muncul setelah halaman sertifikat sebagai momen personal dan reflektif
 * 
 * Pattern konsisten: renderWish(container, onNext)
 */

// ===================================
// KONSTANTA (gampang diedit)
// ===================================

/**
 * WISH_STORAGE_KEY: Key untuk menyimpan harapan di localStorage
 * Harapan tersimpan aman dan hanya bisa diakses di browser Laili sendiri
 */
const WISH_STORAGE_KEY = "laili_wish_2026";

/**
 * MIN_WISH_LENGTH: Minimal karakter sebelum boleh disegel
 * Set rendah (3) supaya Laili bebas menulis pendek atau panjang
 */
const MIN_WISH_LENGTH = 3;

/**
 * JUDUL_HALAMAN: Judul utama halaman
 * Boleh diedit untuk tone yang berbeda
 */
const JUDUL_HALAMAN = "Buat Satu Harapan";

/**
 * INTRO_TEXT: Teks pembuka yang menjelaskan momen ini
 * Ini yang paling penting nadanya - harus terasa personal dan meaningful
 * Boleh diedit sesuai hubungan/konteks
 */
const INTRO_TEXT = "Sebelum lanjut, luangkan waktu sebentar. Tulis satu harapan atau doa buat dirimu sendiri — buat setahun ke depan, atau apapun yang kamu mau.";

/**
 * renderWish(container, onNext)
 * Render halaman Make a Wish dengan textarea untuk menulis harapan
 * 
 * @param {HTMLElement} container - Container utama untuk render
 * @param {Function} onNext - Callback dipanggil saat harapan sudah tersegel dan tombol "Lanjut" diklik
 */
function renderWish(container, onNext) {
    // Bersihkan container
    container.innerHTML = '';
    
    // Main container - scrollable natural (bukan 100dvh locked) supaya keyboard HP tidak menutupi textarea
    const wishDiv = document.createElement('div');
    wishDiv.className = 'wish-container';
    
    // Content wrapper - max width untuk readability
    const contentDiv = document.createElement('div');
    contentDiv.className = 'wish-content';
    
    // Header section
    const headerDiv = document.createElement('div');
    headerDiv.className = 'wish-header';
    
    // Title
    const titleDiv = document.createElement('h1');
    titleDiv.className = 'wish-title';
    titleDiv.textContent = JUDUL_HALAMAN;
    headerDiv.appendChild(titleDiv);
    
    // Intro text
    const introDiv = document.createElement('p');
    introDiv.className = 'wish-intro';
    introDiv.textContent = INTRO_TEXT;
    headerDiv.appendChild(introDiv);
    
    contentDiv.appendChild(headerDiv);
    
    // Card container untuk textarea (seperti kertas tulis elegan)
    const cardDiv = document.createElement('div');
    cardDiv.className = 'wish-card';
    
    // Textarea - styled seperti kertas tulis, bukan input form biasa
    const textarea = document.createElement('textarea');
    textarea.className = 'wish-textarea';
    textarea.placeholder = 'Tulis di sini...';
    textarea.rows = 8;
    
    // Load existing wish dari localStorage jika ada (jaga-jaga kalau sempat keluar/reload)
    const savedWish = localStorage.getItem(WISH_STORAGE_KEY);
    if (savedWish) {
        textarea.value = savedWish;
    }
    
    cardDiv.appendChild(textarea);
    
    // Error/hint message container (hidden by default)
    const hintDiv = document.createElement('div');
    hintDiv.className = 'wish-hint';
    hintDiv.style.display = 'none';
    cardDiv.appendChild(hintDiv);
    
    contentDiv.appendChild(cardDiv);
    
    // Tombol "Segel Harapanku"
    const btnSegel = document.createElement('button');
    btnSegel.className = 'btn-primary btn-segel-wish';
    btnSegel.textContent = '🎀 Segel Harapanku';
    contentDiv.appendChild(btnSegel);
    
    // Event listener untuk tombol segel
    btnSegel.addEventListener('click', () => {
        const wishText = textarea.value.trim();
        
        // Validasi: cek apakah harapan sudah ditulis cukup
        if (wishText.length < MIN_WISH_LENGTH) {
            // Tampilkan hint playful
            hintDiv.textContent = 'Tulis dulu ya, sekecil apapun juga boleh kok 💛';
            hintDiv.style.display = 'block';
            hintDiv.classList.add('wish-hint-visible');
            
            // Auto-hide hint setelah 3 detik
            setTimeout(() => {
                hintDiv.style.display = 'none';
                hintDiv.classList.remove('wish-hint-visible');
            }, 3000);
            
            return;
        }
        
        // Valid: simpan ke localStorage
        localStorage.setItem(WISH_STORAGE_KEY, wishText);
        
        // Jalankan animasi "menyegel" dengan motif pita
        sealTheWish(cardDiv, textarea, contentDiv, onNext);
    });
    
    wishDiv.appendChild(contentDiv);
    container.appendChild(wishDiv);
}

/**
 * sealTheWish(cardDiv, textarea, contentDiv, onNext)
 * Animasi menyegel harapan dengan motif pita dari design system
 * 
 * LOGIC ANIMASI MENYEGEL:
 * 1. Textarea di-fade out dan di-disable (tidak bisa diedit lagi)
 * 2. Pita animasi muncul dari kiri dan kanan, bertemu di tengah card (motif pita dari design system)
 * 3. Confetti/sparkle ringan muncul (CSS/JS murni, tanpa library)
 * 4. Setelah animasi selesai, tampilkan pesan "tersimpan aman" dan tombol "Lanjut"
 * 
 * @param {HTMLElement} cardDiv - Card container yang berisi textarea
 * @param {HTMLElement} textarea - Textarea element
 * @param {HTMLElement} contentDiv - Content wrapper untuk menambah elemen baru setelah seal
 * @param {Function} onNext - Callback untuk lanjut ke tahap berikutnya
 */
function sealTheWish(cardDiv, textarea, contentDiv, onNext) {
    // 1. Fade out dan disable textarea
    textarea.classList.add('wish-textarea-sealing');
    textarea.disabled = true;
    
    // 2. Buat elemen pita horizontal yang "mengikat" card dari kiri-kanan
    const ribbonLeft = document.createElement('div');
    ribbonLeft.className = 'wish-ribbon wish-ribbon-left';
    cardDiv.appendChild(ribbonLeft);
    
    const ribbonRight = document.createElement('div');
    ribbonRight.className = 'wish-ribbon wish-ribbon-right';
    cardDiv.appendChild(ribbonRight);
    
    // 3. Buat pita vertikal tengah sebagai "simpul"
    const ribbonCenter = document.createElement('div');
    ribbonCenter.className = 'wish-ribbon-center';
    cardDiv.appendChild(ribbonCenter);
    
    // 4. Trigger animasi pita setelah sedikit delay (supaya terasa lebih natural)
    setTimeout(() => {
        ribbonLeft.classList.add('wish-ribbon-animate');
        ribbonRight.classList.add('wish-ribbon-animate');
        ribbonCenter.classList.add('wish-ribbon-center-animate');
    }, 100);
    
    // 5. Generate confetti/sparkle ringan
    setTimeout(() => {
        generateWishSparkles(cardDiv);
    }, 800);
    
    // 6. Setelah animasi selesai (2 detik), tampilkan pesan "tersimpan aman" dan tombol lanjut
    setTimeout(() => {
        // Sembunyikan textarea sepenuhnya
        textarea.style.display = 'none';
        
        // Tampilkan pesan "tersimpan aman" dengan background gelap
        const sealedMessageDiv = document.createElement('div');
        sealedMessageDiv.className = 'wish-sealed-message';
        sealedMessageDiv.style.cssText = `
            background: var(--color-panel);
            color: var(--color-text);
            border: var(--border-default) solid var(--color-secondary);
            border-radius: var(--radius-lg);
            padding: var(--space-lg);
            text-align: center;
            word-wrap: break-word;
            overflow-wrap: break-word;
            max-width: 100%;
            box-sizing: border-box;
        `;
        sealedMessageDiv.innerHTML = `
            <div class="sealed-icon" style="font-size: 3rem; margin-bottom: var(--space-md);">🎀</div>
            <p class="sealed-text" style="font-family: var(--font-heading); font-size: var(--text-lg); color: var(--color-primary); margin-bottom: var(--space-sm); word-wrap: break-word; overflow-wrap: break-word;">Harapanmu sudah tersimpan aman,</p>
            <p class="sealed-text-small" style="font-family: var(--font-body); font-size: var(--text-base); color: var(--color-text); word-wrap: break-word; overflow-wrap: break-word;">cuma buat kamu 💛</p>
        `;
        
        // Insert message ke dalam card (ganti textarea)
        cardDiv.insertBefore(sealedMessageDiv, cardDiv.firstChild);
        
        // Tampilkan tombol "Lanjut"
        const btnLanjut = document.createElement('button');
        btnLanjut.className = 'btn-primary btn-lanjut-wish';
        btnLanjut.textContent = 'Lanjut';
        btnLanjut.style.opacity = '0';
        btnLanjut.addEventListener('click', () => {
            onNext();
        });
        
        // Cari dan sembunyikan tombol "Segel Harapanku"
        const btnSegel = contentDiv.querySelector('.btn-segel-wish');
        if (btnSegel) {
            btnSegel.style.display = 'none';
        }
        
        contentDiv.appendChild(btnLanjut);
        
        // Fade in tombol lanjut
        setTimeout(() => {
            btnLanjut.style.transition = 'opacity 0.5s ease';
            btnLanjut.style.opacity = '1';
        }, 100);
        
    }, 2000);
}

/**
 * generateWishSparkles(container)
 * Generate sparkle/confetti particles di sekitar card
 * Pure CSS/JS implementation - no external libraries
 */
function generateWishSparkles(container) {
    const colors = [
        'var(--color-burgundy)',      // sky blue
        'var(--color-gold)',           // teal accent
        'var(--color-burgundy-light)', // light blue
        'var(--color-gold-light)',     // light teal
    ];
    
    const particleCount = 20; // Lebih sedikit dari sertifikat (lebih hening/khidmat)
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'wish-sparkle';
        
        // Random position di sekitar card (tidak full viewport seperti sertifikat)
        const angle = (Math.PI * 2 * i) / particleCount;
        const radius = 150 + Math.random() * 50; // Radius dari pusat card
        const startX = Math.cos(angle) * radius;
        const startY = Math.sin(angle) * radius;
        
        // Random color
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        // Random size (lebih kecil dari confetti sertifikat)
        const size = Math.random() * 6 + 3; // 3-9px
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Starting position relative to card center
        particle.style.left = `calc(50% + ${startX}px)`;
        particle.style.top = `calc(50% + ${startY}px)`;
        
        // Random animation delay and duration (lebih lambat/lembut)
        const delay = Math.random() * 0.3;
        const duration = Math.random() * 1.5 + 2; // 2-3.5s (lebih lambat dari sertifikat)
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        container.appendChild(particle);
        
        // Remove particle after animation completes
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, (delay + duration) * 1000);
    }
}
