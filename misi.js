/**
 * misi.js
 * Halaman briefing misi yang menjelaskan aturan main
 * 
 * Pattern: renderMisi(container, onNext)
 * - container: elemen DOM tempat konten akan dirender
 * - onNext: callback function yang dipanggil saat tombol "Mulai Misi!" diklik
 * 
 * WAVE 1: Updated visual styling only, logic preserved
 * Visual motifs: Gift box badge + dashed border "ticket tear" on rules
 */

function renderMisi(container, onNext) {
    // Bersihkan container dari konten sebelumnya
    container.innerHTML = '';
    
    // Buat elemen misi
    const misiDiv = document.createElement('div');
    misiDiv.className = 'misi-container';
    
    // Konten utama
    const content = document.createElement('div');
    content.className = 'misi-content';
    content.innerHTML = `
        <!-- Icon badge / lencana -->
        <div class="misi-badge">
            <div class="badge-star">
                <div class="star-point"></div>
                <div class="star-point"></div>
                <div class="star-point"></div>
                <div class="star-point"></div>
                <div class="star-point"></div>
                <div class="badge-center">
                    <span class="badge-emoji">🎯</span>
                </div>
            </div>
        </div>
        
        <h1 class="misi-title">Selamat, Kamu Berhasil Buka Kadonya! 🎉</h1>
        
        <div class="misi-description">
            <p class="misi-text">
                Tapi tunggu dulu... kado yang sebenarnya masih terkunci di dalam! 😏
            </p>
            <p class="misi-text">
                Untuk membukanya, kamu harus melewati <strong>3 babak tantangan</strong> 
                yang berisi pertanyaan seputar laili. 
            </p>
            <p class="misi-text highlight">
                Jawab dengan benar untuk lanjut ke babak berikutnya
            </p>
        </div>
        
        <div class="misi-rules">
            <h3 class="rules-title">Aturan Main:</h3>
            <ul class="rules-list">
                <li>Ada 3 babak yang harus kamu selesaikan</li>
                <li>Tiap babak punya tantangan berbeda</li>
                <li>Jawab dengan jujur (dan semoga ingatanmu bagus! 😄)</li>
                <li>Setelah semua babak selesai, akan lanjut ke daftar mini games</li>
                <li>Setelah menyelesaikan 3 mini games, kado spesialmu baru kebuka!</li>
            </ul>
        </div>
        
        <button class="btn-primary btn-start" id="btnMulaiMisi">
            Mulai Misi! 🚀
        </button>
    `;
    
    misiDiv.appendChild(content);
    container.appendChild(misiDiv);
    
    // Animasi fade in
    misiDiv.classList.add('fade-in');
    
    // Event listener untuk tombol
    const btnMulai = document.getElementById('btnMulaiMisi');
    btnMulai.addEventListener('click', () => {
        // Animasi fade out sebelum pindah
        misiDiv.classList.add('fade-out');
        
        // Tunggu animasi selesai, baru panggil onNext
        setTimeout(() => {
            onNext();
        }, 500);
    });
}
