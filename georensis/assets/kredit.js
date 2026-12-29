/*! Penanda karya: konsep & pengembangan oleh Fiz (https://github.com/hafizna).
    Satu file, tanpa dependensi. Dipakai ulang di aplikasi lain:
    <script src="kredit.js"></script> lalu <div data-kredit="Nama aplikasi"></div> */
(function(root){
  'use strict';
  const K={nama:'Fiz',url:'https://github.com/hafizna',tahun:2026};
  K.teks=app=>`© ${K.tahun} ${K.nama}${app?' · '+app:''} · Konsep & pengembangan: ${K.nama}, dibuat dengan bantuan AI`;
  const aman=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // Busbar dan PMT tertutup, motif yang sama dengan landing page portofolio.
  const TANDA='<svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true" style="flex:none"><path d="M2 0v16" stroke="#1746a2" stroke-width="4"/><path d="M4 8h22" stroke="#1746a2" stroke-width="2"/><rect x="11" y="3" width="10" height="10" fill="#157347"/></svg>';
  // Gaya inline supaya tampil sama di laporan yang diunduh dan di luar aplikasi.
  K.html=app=>`<div class="kredit" style="display:flex;align-items:center;gap:10px;font-size:12px;line-height:1.5">${TANDA}<span>© ${K.tahun} ${K.nama}${app?' · '+aman(app):''}<br><b style="font-weight:600">Konsep &amp; pengembangan: <a href="${K.url}" target="_blank" rel="noopener author" style="color:inherit">${K.nama}</a></b>, dibuat dengan bantuan AI</span></div>`;
  root.KREDIT=K;
  const pasang=()=>document.querySelectorAll('[data-kredit]').forEach(e=>{e.innerHTML=K.html(e.dataset.kredit);});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasang);else pasang();
})(window);
