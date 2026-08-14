/**
 * garden.js
 * Halaman pembuka dengan animasi taman malam (embedded via iframe)
 * Menampilkan animasi taman dari garden-scene/ yang sudah terbukti bekerja
 * Pattern: renderGarden(container, onNext)
 */

// Konstanta timing dan teks
const HINT_DELAY_MS = 4500; // Waktu tunggu sebelum hint muncul (4.5 detik)
const TEKS_HINT = "Ketuk untuk lanjut";

/**
 * renderGarden(container, onNext)
 * Render halaman garden dengan iframe yang embed garden-scene/
 * 
 * @param {HTMLElement} container - Container DOM (#app)
 * @param {Function} onNext - Callback yang dipanggil saat user tap untuk lanjut
 */
function renderGarden(container, onNext) {
    // Bersihkan container
    container.innerHTML = '';
    
    // Container wrapper untuk full-height
    const wrapper = document.createElement('div');
    wrapper.style.cssText = `
        width: 100%;
        height: 100dvh;
        position: relative;
        overflow: hidden;
        background: #000;
    `;
    
    // Buat iframe untuk embed garden scene
    const iframe = document.createElement('iframe');
    iframe.src = 'garden-scene/index.html';
    iframe.style.cssText = `
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        pointer-events: none;
    `;
    wrapper.appendChild(iframe);
    
    // Buat overlay hint
    const hintOverlay = document.createElement('div');
    hintOverlay.style.cssText = `
        position: absolute;
        bottom: 40px;
        left: 50%;
        transform: translateX(-50%);
        padding: 16px 32px;
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(10px);
        border-radius: 30px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: #fff;
        font-family: 'Inter', sans-serif;
        font-size: 16px;
        font-weight: 500;
        text-align: center;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
        opacity: 0;
        transition: opacity 0.5s ease;
        pointer-events: none;
        z-index: 10;
    `;
    hintOverlay.textContent = TEKS_HINT;
    wrapper.appendChild(hintOverlay);
    
    // Tambahkan wrapper ke container
    container.appendChild(wrapper);
    
    // Variable untuk menyimpan reference setTimeout (untuk cleanup)
    let hintTimeout = null;
    let clickEnabled = false;
    
    // Setelah delay, tampilkan hint dan enable click
    hintTimeout = setTimeout(() => {
        // Fade in hint dengan pulse animation
        hintOverlay.style.opacity = '1';
        hintOverlay.style.animation = 'pulse 2s ease-in-out infinite';
        
        // Enable click di seluruh wrapper
        clickEnabled = true;
        wrapper.style.cursor = 'pointer';
        
        // Event listener untuk tap/click di mana saja
        wrapper.addEventListener('click', handleClick);
    }, HINT_DELAY_MS);
    
    function handleClick() {
        if (!clickEnabled) return;
        
        // Disable multiple clicks
        clickEnabled = false;
        wrapper.style.cursor = 'default';
        
        // Fade out hint
        hintOverlay.style.opacity = '0';
        
        // Cleanup timeout jika ada
        if (hintTimeout) {
            clearTimeout(hintTimeout);
            hintTimeout = null;
        }
        
        // Panggil callback untuk lanjut ke halaman berikutnya
        // Tambahkan sedikit delay untuk smooth transition
        setTimeout(() => {
            onNext();
        }, 300);
    }
    
    // Tambahkan pulse animation ke document head jika belum ada
    if (!document.getElementById('garden-pulse-animation')) {
        const style = document.createElement('style');
        style.id = 'garden-pulse-animation';
        style.textContent = `
            @keyframes pulse {
                0%, 100% { 
                    opacity: 1;
                    transform: translateX(-50%) scale(1);
                }
                50% { 
                    opacity: 0.7;
                    transform: translateX(-50%) scale(1.05);
                }
            }
        `;
        document.head.appendChild(style);
    }
}
