/**
 * landing.js
 * Halaman landing dengan ilustrasi kado dan tombol "Buka Kadonya"
 * 
 * Pattern: renderLanding(container, onNext)
 * - container: elemen DOM tempat konten akan dirender
 * - onNext: callback function yang dipanggil saat tombol diklik
 * 
 * WAVE 1: Updated visual styling only, logic preserved
 */

function renderLanding(container, onNext) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // Buat elemen landing
    const landingDiv = document.createElement('div');
    landingDiv.className = 'landing-container';
    
    // Tambahkan partikel sparkle di background (15 partikel random)
    for (let i = 0; i < 15; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        // Posisi random
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.top = Math.random() * 100 + '%';
        // Delay animasi random
        sparkle.style.animationDelay = Math.random() * 4 + 's';
        landingDiv.appendChild(sparkle);
    }
    
    // Konten utama
    const content = document.createElement('div');
    content.className = 'landing-content';
    content.innerHTML = `
        <h1 class="landing-title">Ada Kejutan Spesial Untukmu!</h1>
        <p class="landing-subtitle">Tapi... kamu harus buka kadonya dulu 😊</p>
        
        <!-- Ilustrasi Kado -->
        <div class="gift-illustration">
            <div class="gift-box">
                <!-- Pita horizontal -->
                <div class="gift-ribbon-horizontal"></div>
                <!-- Pita vertical -->
                <div class="gift-ribbon-vertical"></div>
                <!-- Pita bow di atas -->
                <div class="gift-bow">
                    <div class="bow-left"></div>
                    <div class="bow-right"></div>
                    <div class="bow-center"></div>
                </div>
            </div>
        </div>
        
        <button class="btn-primary" id="btnBukaKado">Buka Kadonya 🎁</button>
    `;
    
    landingDiv.appendChild(content);
    container.appendChild(landingDiv);
    
    // Event listener untuk tombol
    const btnBuka = document.getElementById('btnBukaKado');
    btnBuka.addEventListener('click', () => {
        // Animasi fade out sebelum pindah
        landingDiv.classList.add('fade-out');
        
        // Tunggu animasi selesai, baru panggil onNext
        setTimeout(() => {
            onNext();
        }, 500);
    });
}
