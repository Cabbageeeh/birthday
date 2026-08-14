/**
 * app.js
 * Entry point aplikasi - mengatur alur dari landing → pin → misi → babak-babak
 * 
 * Pattern untuk tahap-tahap selanjutnya:
 * 1. Setiap file babak (babak1.js, babak2.js, dst) harus mendefinisikan function dengan pattern:
 *    function renderNamaFungsi(container, onComplete)
 * 2. Function harus membersihkan container di awal: container.innerHTML = ''
 * 3. Panggil onComplete() saat babak selesai untuk lanjut ke babak berikutnya
 * 4. Import script di index.html sesuai urutan (sebelum app.js)
 */

// ===================================
// STATE GLOBAL - Progress tracking
// ===================================
// babakSelesai akan di-increment tiap babak berhasil diselesaikan
let babakSelesai = 0;
// totalBabak merepresentasikan jumlah mini-games yang akan ada
const totalBabak = 3;
// skor untuk tracking total poin yang dikumpulkan
let skor = 0;

// ===================================
// GENERIC PAGE TRANSITION WRAPPER
// ===================================
/**
 * gantiHalaman(renderFn, container, ...args)
 * 
 * Wrapper generik untuk SEMUA transisi halaman.
 * Menambahkan cross-fade smooth: fade-out konten lama → render konten baru dengan fade-in.
 * 
 * Kenapa ini diperlukan:
 * - Tanpa wrapper ini, setiap transisi terasa "hilang lalu muncul" karena container.innerHTML=''
 *   di awal setiap renderFn langsung menghapus konten tanpa animasi keluar
 * - Wrapper ini menambahkan opacity transition singkat (220ms) sebelum memanggil renderFn,
 *   sehingga konten lama fade-out dulu, baru konten baru muncul dengan fade-in-nya sendiri
 * 
 * PENTING untuk developer masa depan:
 * - Jika menambah halaman baru, WAJIB panggil lewat gantiHalaman(), JANGAN langsung renderFn()
 * - Angka timeout (220ms) harus SAMA PERSIS dengan durasi transisi .page-exit di style.css
 * 
 * @param {Function} renderFn - Function render yang akan dipanggil (renderLanding, renderPin, dll)
 * @param {HTMLElement} container - Container DOM (#app)
 * @param {...any} args - Argumen tambahan yang akan diteruskan ke renderFn (callback, data, dll)
 */
function gantiHalaman(renderFn, container, ...args) {
    const sudahAdaKonten = container.children.length > 0;
    
    if (!sudahAdaKonten) {
        // Halaman pertama kali (landing), tidak perlu fade-out apapun
        // DEFENSIVE FIX: Reset className sebelum render untuk mencegah class "nyangkut" dari halaman sebelumnya
        container.className = '';
        renderFn(container, ...args);
        // Scroll ke atas untuk halaman pertama juga (jaga-jaga jika user reload di tengah scroll)
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
    }
    
    // Scroll ke atas SEBELUM fade-out dimulai untuk transisi yang lebih smooth
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Trigger fade-out animation
    container.classList.add('page-exit');
    
    // Tunggu sampai fade-out selesai, baru render konten baru
    setTimeout(() => {
        container.classList.remove('page-exit');
        // DEFENSIVE FIX: Reset className sebelum render untuk mencegah class "nyangkut" dari halaman sebelumnya
        container.className = '';
        renderFn(container, ...args);
        // Double-check scroll position setelah render (fallback jika behavior instant tidak bekerja sempurna)
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, 220); // WAJIB samakan dengan durasi .page-exit di style.css (220ms)
}

// Tunggu sampai DOM ready
document.addEventListener('DOMContentLoaded', () => {
    // Ambil container utama
    const container = document.getElementById('app');
    
    // ===================================
    // DEV/TESTING FEATURE - Direct Jump
    // ===================================
    const devParams = new URLSearchParams(window.location.search);
    const devJumpTarget = devParams.get('dev');
    
    // Mapping untuk dev jump: string key → {renderFn, callbackFn}
    const devJumpMap = {
        'landing': { renderFn: renderLanding, callbackFn: showPinPage },
        'pin': { renderFn: renderPin, callbackFn: showMisiPage },
        'misi': { renderFn: renderMisi, callbackFn: showBabak1 },
        'babak1': { renderFn: renderBabak1, callbackFn: (points) => {
            skor += points;
            babakSelesai++;
            renderProgressBar(babakSelesai, totalBabak);
            showBabak2();
        }},
        'babak2': { renderFn: renderBabak2, callbackFn: (points) => {
            skor += points;
            babakSelesai++;
            renderProgressBar(babakSelesai, totalBabak);
            showPlaceholderBabak();
        }},
        'babak3': { renderFn: renderBabak3, callbackFn: callbackBabak3 },
        'hub': { renderFn: renderHub, callbackFn: callbackHub },
        'sertifikat': { renderFn: renderSertifikat, callbackFn: callbackSertifikat },
        'wish': { renderFn: renderWish, callbackFn: callbackWish },
        'surat': { renderFn: renderSurat, callbackFn: callbackSurat },
        'penutup': { renderFn: renderPenutup, callbackFn: null } // halaman terakhir, tidak ada callback
    };
    
    // Cek apakah ada dev jump target dan valid
    if (devJumpTarget && devJumpMap[devJumpTarget]) {
        console.log('[DEV] Langsung loncat ke:', devJumpTarget);
        const { renderFn, callbackFn } = devJumpMap[devJumpTarget];
        
        // Untuk halaman yang butuh progress bar (misi, babak1/2/3, hub, sertifikat)
        // render progress bar dengan state default/kosong
        if (['misi', 'babak1', 'babak2', 'babak3', 'hub', 'sertifikat'].includes(devJumpTarget)) {
            renderProgressBar(babakSelesai, totalBabak);
        }
        
        // Panggil render function dengan callback-nya
        if (callbackFn) {
            gantiHalaman(renderFn, container, callbackFn);
        } else {
            // Untuk penutup yang tidak ada callback
            gantiHalaman(renderFn, container);
        }
        
        // Skip alur normal
        return;
    }
    
    // Alur aplikasi dimulai dari garden scene (normal flow)
    startApp();
    
    function startApp() {
        // Step 0: Tampilkan garden scene (halaman pembuka)
        gantiHalaman(renderGarden, container, () => {
            // Setelah garden scene selesai (user tap), lanjut ke landing
            showLandingPage();
        });
    }
    
    function showLandingPage() {
        // Step 1: Tampilkan landing page
        gantiHalaman(renderLanding, container, () => {
            // Setelah tombol "Buka Kadonya" diklik, lanjut ke PIN
            showPinPage();
        });
    }
    
    function showPinPage() {
        // Step 2: Tampilkan halaman PIN
        gantiHalaman(renderPin, container, () => {
            // Setelah PIN benar, tampilkan briefing misi
            showMisiPage();
        });
    }
    
    function showMisiPage() {
        // Step 3: Tampilkan progress bar dan halaman briefing misi
        // Progress bar baru muncul mulai dari sini (0 babak selesai dari 3 total)
        renderProgressBar(babakSelesai, totalBabak);
        
        gantiHalaman(renderMisi, container, () => {
            // Setelah tombol "Mulai Misi!" diklik, lanjut ke babak pertama
            showBabak1();
        });
    }
    
    function showBabak1() {
        // Step 4: Tampilkan babak 1
        gantiHalaman(renderBabak1, container, (points) => {
            // Callback dipanggil dengan points dari babak 1
            skor += points;
            babakSelesai++;
            renderProgressBar(babakSelesai, totalBabak);
            
            // Lanjut ke babak 2
            showBabak2();
        });
    }
    
    function showBabak2() {
        // Step 5: Tampilkan babak 2
        gantiHalaman(renderBabak2, container, (points) => {
            // Callback dipanggil dengan points dari babak 2
            skor += points;
            babakSelesai++;
            renderProgressBar(babakSelesai, totalBabak);
            
            // Lanjut ke placeholder babak 3
            showPlaceholderBabak();
        });
    }
    
    function showPlaceholderBabak() {
        // Step 6: Tampilkan babak 3 - Tebak Angka
        gantiHalaman(renderBabak3, container, callbackBabak3);
    }
    
    function callbackBabak3(points) {
        // Callback dipanggil dengan points dari babak 3
        skor += points;
        babakSelesai++;
        renderProgressBar(babakSelesai, totalBabak);
        
        // Lanjut ke placeholder hub mini-game
        showPlaceholderHub();
    }
    
    function showPlaceholderHub() {
        // Step 7: Tampilkan Hub Mini-Games (7 pilihan game, harus selesaikan 3)
        // Hub menggunakan pattern berbeda: tidak menerima/memberikan points
        gantiHalaman(renderHub, container, callbackHub);
    }
    
    /**
     * callbackHub()
     * Dipanggil setelah user menyelesaikan minimal 3 dari 7 mini-game di hub
     * CATATAN: callbackHub TIDAK menerima argumen points (berbeda dari callbackBabak1/2/3)
     * karena game-game di hub tidak menyumbang ke skor utama, hanya status selesai/belum
     */
    function callbackHub() {
        // Lanjut ke halaman sertifikat
        gantiHalaman(renderSertifikat, container, callbackSertifikat);
    }
    
    /**
     * callbackSertifikat()
     * Dipanggil setelah user klik tombol "Lanjut" di halaman sertifikat
     * Lanjut ke halaman Make a Wish
     */
    function callbackSertifikat() {
        // Lanjut ke halaman Make a Wish
        gantiHalaman(renderWish, container, callbackWish);
    }
    
    /**
     * callbackWish()
     * Dipanggil setelah user menyegel harapan dan klik tombol "Lanjut" di halaman wish
     * Lanjut ke halaman Surat & Pesan Cinta
     */
    function callbackWish() {
        // Lanjut ke halaman Surat & Pesan Cinta
        gantiHalaman(renderSurat, container, callbackSurat);
    }
    
    /**
     * callbackSurat()
     * Dipanggil setelah user membaca surat dan klik tombol "Lanjut" di halaman surat
     * Lanjut ke halaman PENUTUP (halaman terakhir)
     */
    function callbackSurat() {
        // PENTING: renderPenutup TANPA parameter onNext (ini halaman terakhir)
        // Tetap lewat gantiHalaman() untuk konsistensi cross-fade
        gantiHalaman(renderPenutup, container);
    }
});

/**
 * renderProgressBar(current, total)
 * Render/update progress bar di #progress-bar-wrapper
 * Function ini bisa dipanggil berkali-kali untuk update tampilan progress
 * 
 * @param {number} current - Jumlah babak yang sudah selesai (0 sampai total)
 * @param {number} total - Total babak yang ada
 * 
 * WAVE 1 UPDATE: Visual styling updated to match new design system
 * Logic preserved - only HTML structure and class names adjusted
 */
function renderProgressBar(current, total) {
    const wrapper = document.getElementById('progress-bar-wrapper');
    
    // Bersihkan wrapper sebelumnya
    wrapper.innerHTML = '';
    
    // Buat progress bar container
    const progressDiv = document.createElement('div');
    progressDiv.className = 'progress-bar-container';
    
    // Header progress
    const progressHeader = document.createElement('div');
    progressHeader.className = 'progress-header';
    progressHeader.innerHTML = `
        <span class="progress-label">Progress Misi</span>
        <span class="progress-text">${current}/${total}</span>
    `;
    progressDiv.appendChild(progressHeader);
    
    // Progress track (container untuk dots dan lines)
    const progressTrack = document.createElement('div');
    progressTrack.className = 'progress-track';
    
    // Buat dot untuk setiap babak
    for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.className = 'progress-dot';
        
        // Tampilkan nomor babak di dalam dot
        dot.textContent = i + 1;
        
        // Dot yang sudah selesai di-highlight
        if (i < current) {
            dot.classList.add('completed');
        }
        
        // Dot yang sedang aktif
        if (i === current && current < total) {
            dot.classList.add('active');
        }
        
        progressTrack.appendChild(dot);
        
        // Tambahkan garis penghubung antar dot (kecuali dot terakhir)
        if (i < total - 1) {
            const line = document.createElement('div');
            line.className = 'progress-line';
            if (i < current) {
                line.classList.add('completed');
            }
            progressTrack.appendChild(line);
        }
    }
    
    progressDiv.appendChild(progressTrack);
    wrapper.appendChild(progressDiv);
    
    // Show wrapper dengan class untuk animasi
    wrapper.classList.add('show');
    wrapper.style.display = 'block';
}
