# Portofolio aplikasi

Landing page statis yang menautkan ke aplikasi yang sedang berjalan. Daftar aplikasi ada di array `APPS` di `index.html`.

`plms/` adalah demo statis PLMS berisi data karangan, dibuat dengan `alat/ekspor_plms.py`. Repo ini publik, jadi halaman yang mengutip pedoman internal tidak ikut diekspor.

`georensis/` adalah ekspor statis Georensis Solar. Jangan diedit langsung; perbarui dari repo `solar_farm_planner` dengan `cd web && npm ci && node scripts/pages.cjs <folder repo ini>/georensis`.

## Penanda karya

`kredit.js` menampilkan kredit "Konsep & pengembangan: Fiz" yang sama di semua aplikasi. Untuk aplikasi baru:

1. Salin `kredit.js`, lalu tambahkan `<script src="kredit.js"></script>` dan `<div data-kredit="Nama aplikasi"></div>` di footer.
2. Tambahkan `<meta name="author" content="Fiz">` di `<head>`.
3. Untuk laporan yang diunduh, sisipkan `KREDIT.html('Nama aplikasi')` di bagian akhir.
4. Sertakan berkas `LICENSE` dengan baris `Copyright (c) <tahun> hafizna`.
