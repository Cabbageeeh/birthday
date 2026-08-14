/**
 * pin.js
 * Halaman PIN dengan ilustrasi kado terkunci dan keypad custom
 * 
 * Pattern: renderPin(container, onSuccess)
 * - container: elemen DOM tempat konten akan dirender
 * - onSuccess: callback function yang dipanggil saat PIN benar
 * 
 * WAVE 1: Updated visual styling only, logic preserved
 * Visual motif: Ribbon diagonal accents on gift corners
 */

// ===================================
// KONFIGURASI PIN - GANTI DI SINI!
// ===================================
const CORRECT_PIN = "27072003"; // Format: DDMMYYYY (tanggal lahir lengkap, misal 27 Juli 2001 = 27072001)

function renderPin(container, onSuccess) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // State untuk PIN yang dimasukkan
    let currentPin = '';
    
    // Buat elemen pin
    const pinDiv = document.createElement('div');
    pinDiv.className = 'pin-container';
    pinDiv.innerHTML = `
        <h2 class="pin-title">Masukkan kode rahasia untuk membuka kado <br> (maybe your birthday date?)</h2>
        
        <!-- Ilustrasi Kado dengan Kunci -->
        <div class="gift-locked" id="giftLocked">
            <div class="gift-box">
                <div class="gift-ribbon-horizontal"></div>
                <div class="gift-ribbon-vertical"></div>
            </div>
            
            <!-- Kunci di tengah kado -->
            <div class="gift-lock-container">
                <div class="lock-icon">
                    <div class="lock-shackle"></div>
                    <div class="lock-body"></div>
                </div>
            </div>
        </div>
        
        <!-- PIN Dots (8 digit) -->
        <div class="pin-dots" id="pinDots">
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
            <div class="pin-dot"></div>
        </div>
        
        <!-- Keypad Custom -->
        <div class="pin-keypad" id="pinKeypad">
            <button class="key-btn" data-key="1">1</button>
            <button class="key-btn" data-key="2">2</button>
            <button class="key-btn" data-key="3">3</button>
            <button class="key-btn" data-key="4">4</button>
            <button class="key-btn" data-key="5">5</button>
            <button class="key-btn" data-key="6">6</button>
            <button class="key-btn" data-key="7">7</button>
            <button class="key-btn" data-key="8">8</button>
            <button class="key-btn" data-key="9">9</button>
            <button class="key-btn key-empty"></button>
            <button class="key-btn" data-key="0">0</button>
            <button class="key-btn key-delete" data-key="delete">⌫</button>
        </div>
        
        <!-- Error message (hidden by default) -->
        <div id="pinError" style="display: none;"></div>
    `;
    
    container.appendChild(pinDiv);
    
    // Ambil elemen yang dibutuhkan
    const dots = pinDiv.querySelectorAll('.pin-dot');
    const keypad = pinDiv.querySelector('#pinKeypad');
    const giftLocked = pinDiv.querySelector('#giftLocked');
    const errorDiv = pinDiv.querySelector('#pinError');
    
    // Function untuk update tampilan dots
    function updateDots() {
        dots.forEach((dot, index) => {
            if (index < currentPin.length) {
                dot.classList.add('filled');
            } else {
                dot.classList.remove('filled');
            }
        });
    }
    
    // Function untuk cek PIN
    function checkPin() {
        if (currentPin === CORRECT_PIN) {
            // PIN BENAR! Animasi unlock
            errorDiv.style.display = 'none';
            giftLocked.classList.add('unlocking');
            
            // Tunggu animasi unlock selesai, baru panggil onSuccess
            setTimeout(() => {
                onSuccess();
            }, 800);
        } else {
            // PIN SALAH! Shake animation & reset
            giftLocked.classList.add('shake');
            errorDiv.textContent = 'Hmm, coba lagi deh... 🤔';
            errorDiv.className = 'pin-error';
            errorDiv.style.display = 'block';
            
            // Reset setelah shake
            setTimeout(() => {
                giftLocked.classList.remove('shake');
                currentPin = '';
                updateDots();
                
                // Sembunyikan error setelah 2 detik
                setTimeout(() => {
                    errorDiv.style.display = 'none';
                }, 2000);
            }, 400);
        }
    }
    
    // Event listener untuk semua tombol keypad
    keypad.addEventListener('click', (e) => {
        const btn = e.target.closest('.key-btn');
        if (!btn) return;
        
        const key = btn.getAttribute('data-key');
        
        if (key === 'delete') {
            // Hapus digit terakhir
            currentPin = currentPin.slice(0, -1);
            updateDots();
        } else if (currentPin.length < 8) {
            // Tambah digit (maksimal 8)
            currentPin += key;
            updateDots();
            
            // Kalau sudah 8 digit, cek otomatis
            if (currentPin.length === 8) {
                setTimeout(() => {
                    checkPin();
                }, 300); // Delay sedikit supaya animasi dot kelihatan
            }
        }
    });
}
