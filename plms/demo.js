// Demo statis: tidak ada server, jadi formulir dan halaman yang tidak diekspor hanya memberi tahu.
const kabar = document.getElementById('kabar');
let jeda;
const beri = teks => { kabar.textContent = teks; kabar.hidden = false; clearTimeout(jeda); jeda = setTimeout(() => { kabar.hidden = true; }, 4000); };
document.addEventListener('submit', e => { e.preventDefault(); beri('Ini demo statis. Isian tidak dikirim atau disimpan.'); });
document.addEventListener('click', e => { if (e.target.closest('[data-tiada]')) { e.preventDefault(); beri('Halaman ini tidak ada di demo statis.'); } });
