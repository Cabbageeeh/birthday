/**
 * surat.js
 * Halaman "Surat & Pesan Cinta" - balasan dari pengirim setelah Laili menulis harapannya
 * Muncul setelah halaman wish sebagai momen balasan personal dan bermakna
 * 
 * Pattern konsisten: renderSurat(container, onNext)
 */

// ===================================
// KONSTANTA (WAJIB DIEDIT SEBELUM DIPAKAI!)
// ===================================

/**
 * SALAM_PEMBUKA: Pembuka surat
 * WAJIB DIGANTI dengan nama asli penerima
 */
const SALAM_PEMBUKA = "Selamat ulang tahun Laili,";

/**
 * SURAT_PARAGRAFS: Isi surat dalam bentuk array paragraf
 * SETIAP ELEMEN ARRAY = SATU PARAGRAF
 * 
 * WAJIB DITULIS ULANG DENGAN ISI SURAT ASLI SEBELUM DIPAKAI!
 * 
 * Placeholder ini hanya untuk gambaran struktur.
 * Tulis dari hati, ekspresikan perasaan dengan cara kamu sendiri.
 */
const SURAT_PARAGRAFS = [
    "Terimakasih udah mau nerima dan ngikutin sesuatu sederhana yang aku buat untuk laili ini, dan semoga bisa menghibur laili.",
    
    "Semoga diberkahi umurnya, diberkahi semua niat baiknya, selalu ditemukan dengan hal-hal baik kedepannya. untuk kedua orang tua dan kakak laili juga.",
    
    "Diumur yang baru ini, semoga laili semakin kuat menghadapi semua tantangan yang akan datang, makin bijak dalam mengambil keputusan, dan makin banyak alasan untuk tersenyum.",
    
    "Last but not least. insecure itu normal kok, aku biasanya juga gitu, pun temen-temen aku juga. tapi tolong ingat yak, konsep nya kan me vs me, not me vs world. jadi, asal ada improvement dari diri kita sebelumnya itu sudah menjadi seporsi kemenangan kok. Semoga dengan hal kecil yang aku utarakan ini bisa menjadi semangat laili nantinya.",
    
];

/**
 * SALAM_PENUTUP: Penutup surat
 * Boleh diedit sesuai keinginan
 */
const SALAM_PENUTUP = "Semoga selalu dikelilingi kebaikan, Laili";

/**
 * NAMA_PENGIRIM: Nama pengirim surat (tanda tangan)
 * WAJIB DIGANTI dengan nama asli pengirim sebelum dipakai!
 * Jangan biarkan tetap "kamu" - gunakan nama asli!
 */
const NAMA_PENGIRIM = "Dani"; // ⚠️ WAJIB DIGANTI!

/**
 * JEDA_ANTAR_PARAGRAF_MS: Jarak waktu (dalam milidetik) antara munculnya satu paragraf dengan paragraf berikutnya
 * Default: 1400ms (1.4 detik) - cukup untuk membaca paragraf sambil paragraf berikutnya cascade muncul
 */
const JEDA_ANTAR_PARAGRAF_MS = 1400;

/**
 * renderSurat(container, onNext)
 * Render halaman surat cinta dengan animasi membuka amplop dan reveal paragraf cascade
 * 
 * @param {HTMLElement} container - Container utama untuk render
 * @param {Function} onNext - Callback dipanggil saat tombol "Lanjut" diklik setelah surat selesai dibaca
 */
function renderSurat(container, onNext) {
    // Bersihkan container
    container.innerHTML = '';
    
    // Main container - scrollable natural (bukan 100dvh locked karena panjang surat bervariasi)
    const suratDiv = document.createElement('div');
    suratDiv.className = 'surat-container';
    
    // State: apakah amplop sudah dibuka?
    let isEnvelopeOpen = false;
    
    // === KONDISI AWAL: AMPLOP TERTUTUP ===
    const envelopeDiv = document.createElement('div');
    envelopeDiv.className = 'surat-envelope-closed';
    
    // Amplop card dengan motif pita (gift box theme)
    const envelopeCard = document.createElement('div');
    envelopeCard.className = 'envelope-card';
    
    // Icon amplop
    const envelopeIcon = document.createElement('div');
    envelopeIcon.className = 'envelope-icon';
    envelopeIcon.textContent = '💌';
    envelopeCard.appendChild(envelopeIcon);
    
    // Pita mengikat amplop (horizontal + vertical cross ribbon motif)
    const ribbonH = document.createElement('div');
    ribbonH.className = 'envelope-ribbon envelope-ribbon-horizontal';
    envelopeCard.appendChild(ribbonH);
    
    const ribbonV = document.createElement('div');
    ribbonV.className = 'envelope-ribbon envelope-ribbon-vertical';
    envelopeCard.appendChild(ribbonV);
    
    // Text "Ketuk untuk membuka"
    const tapHint = document.createElement('div');
    tapHint.className = 'envelope-tap-hint';
    tapHint.textContent = 'Ketuk untuk membuka';
    envelopeCard.appendChild(tapHint);
    
    envelopeDiv.appendChild(envelopeCard);
    suratDiv.appendChild(envelopeDiv);
    
    // === EVENT: Buka amplop saat diklik ===
    envelopeCard.addEventListener('click', () => {
        if (isEnvelopeOpen) return; // Cegah double-click
        isEnvelopeOpen = true;
        
        // Jalankan animasi membuka amplop (kebalikan dari sealing di wish.js)
        openEnvelopeAnimation(envelopeDiv, suratDiv, onNext);
    });
    
    container.appendChild(suratDiv);
}

/**
 * openEnvelopeAnimation(envelopeDiv, suratDiv, onNext)
 * Animasi membuka amplop - kebalikan dari animasi menyegel di wish.js
 * 
 * LOGIC ANIMASI MEMBUKA:
 * 1. Pita terlepas/terbuka (reverse dari pita mengikat)
 * 2. Amplop fade out
 * 3. Surat muncul dengan reveal cascade paragraf satu per satu
 * 
 * @param {HTMLElement} envelopeDiv - Div amplop tertutup yang akan di-animate
 * @param {HTMLElement} suratDiv - Container utama untuk menambah elemen surat
 * @param {Function} onNext - Callback untuk lanjut ke tahap berikutnya
 */
function openEnvelopeAnimation(envelopeDiv, suratDiv, onNext) {
    // 1. Animasi pita terlepas (mengecil dari tengah ke luar - kebalikan dari menyegel)
    const ribbonH = envelopeDiv.querySelector('.envelope-ribbon-horizontal');
    const ribbonV = envelopeDiv.querySelector('.envelope-ribbon-vertical');
    
    ribbonH.classList.add('envelope-ribbon-opening');
    ribbonV.classList.add('envelope-ribbon-opening');
    
    // 2. Fade out amplop setelah pita terlepas
    setTimeout(() => {
        envelopeDiv.classList.add('envelope-fade-out');
    }, 800);
    
    // 3. Tampilkan surat setelah amplop hilang
    setTimeout(() => {
        envelopeDiv.style.display = 'none';
        showLetterContent(suratDiv, onNext);
    }, 1500);
}

/**
 * showLetterContent(suratDiv, onNext)
 * Tampilkan isi surat dengan cascade animation paragraf
 * 
 * @param {HTMLElement} suratDiv - Container utama
 * @param {Function} onNext - Callback untuk lanjut
 */
function showLetterContent(suratDiv, onNext) {
    // Content wrapper - max width untuk readability
    const contentDiv = document.createElement('div');
    contentDiv.className = 'surat-content';
    
    // Paper container (seperti kertas surat elegan)
    const paperDiv = document.createElement('div');
    paperDiv.className = 'surat-paper';
    
    // === SALAM PEMBUKA ===
    const salamPembukaDiv = document.createElement('div');
    salamPembukaDiv.className = 'surat-salam-pembuka';
    salamPembukaDiv.textContent = SALAM_PEMBUKA;
    paperDiv.appendChild(salamPembukaDiv);
    
    // === BODY SURAT (Paragraf-paragraf dengan cascade animation) ===
    const bodyDiv = document.createElement('div');
    bodyDiv.className = 'surat-body';
    
    SURAT_PARAGRAFS.forEach((teks, index) => {
        const paragrafDiv = document.createElement('p');
        paragrafDiv.className = 'surat-paragraf';
        paragrafDiv.textContent = teks;
        
        // Set animation delay bertingkat (cascade effect)
        // Paragraf ke-N delay-nya N × JEDA_ANTAR_PARAGRAF_MS
        const delay = index * JEDA_ANTAR_PARAGRAF_MS;
        paragrafDiv.style.animationDelay = `${delay}ms`;
        
        bodyDiv.appendChild(paragrafDiv);
    });
    
    paperDiv.appendChild(bodyDiv);
    
    // === SALAM PENUTUP ===
    const salamPenutupDiv = document.createElement('div');
    salamPenutupDiv.className = 'surat-salam-penutup';
    salamPenutupDiv.textContent = SALAM_PENUTUP;
    
    // Delay setelah paragraf terakhir
    const penutupDelay = SURAT_PARAGRAFS.length * JEDA_ANTAR_PARAGRAF_MS + 400;
    salamPenutupDiv.style.animationDelay = `${penutupDelay}ms`;
    
    paperDiv.appendChild(salamPenutupDiv);
    
    // === SIGNATURE (Tanda tangan - styling mirip sertifikat.js) ===
    const signatureDiv = document.createElement('div');
    signatureDiv.className = 'surat-signature';
    
    const signatureLabelDiv = document.createElement('div');
    signatureLabelDiv.className = 'signature-label';
    signatureLabelDiv.textContent = 'Dengan bangga,';
    signatureDiv.appendChild(signatureLabelDiv);
    
    const signatureNameDiv = document.createElement('div');
    signatureNameDiv.className = 'signature-name';
    signatureNameDiv.textContent = NAMA_PENGIRIM;
    signatureDiv.appendChild(signatureNameDiv);
    
    // Delay signature setelah salam penutup
    const signatureDelay = penutupDelay + 600;
    signatureDiv.style.animationDelay = `${signatureDelay}ms`;
    
    paperDiv.appendChild(signatureDiv);
    
    contentDiv.appendChild(paperDiv);
    
    // === TOMBOL LANJUT ===
    const btnLanjut = document.createElement('button');
    btnLanjut.className = 'btn-primary btn-lanjut-surat';
    btnLanjut.textContent = 'Lanjut';
    btnLanjut.style.opacity = '0';
    btnLanjut.addEventListener('click', () => {
        onNext();
    });
    
    // Delay tombol setelah signature
    const btnDelay = signatureDelay + 800;
    setTimeout(() => {
        btnLanjut.style.transition = 'opacity 0.6s ease';
        btnLanjut.style.opacity = '1';
    }, btnDelay);
    
    contentDiv.appendChild(btnLanjut);
    
    suratDiv.appendChild(contentDiv);
}
