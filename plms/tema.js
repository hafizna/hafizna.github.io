// Pilihan mode disimpan di perangkat. Tanpa pilihan, tampilan mengikuti pengaturan perangkat.
const akar = document.documentElement, perangkat = matchMedia('(prefers-color-scheme: dark)');
try { if (localStorage.tema) akar.dataset.tema = localStorage.tema; } catch {}
const gelap = () => akar.dataset.tema ? akar.dataset.tema == 'gelap' : perangkat.matches;
addEventListener('DOMContentLoaded', () => {
  const t = document.getElementById('tema');
  if (!t) return;
  const tulis = () => { t.textContent = gelap() ? 'Mode terang' : 'Mode gelap'; };
  t.hidden = false; tulis(); perangkat.addEventListener('change', tulis);
  t.addEventListener('click', () => {
    akar.dataset.tema = gelap() ? 'terang' : 'gelap';
    try { localStorage.tema = akar.dataset.tema; } catch {}
    tulis();
  });
});
