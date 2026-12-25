"""Ekspor demo statis PLMS ke folder plms/. Isinya hanya data karangan dari `python -m plms coba`.

Jalankan server contoh dulu dari folder aplikasi PLMS: PLMS_HTTP=1 python -m plms coba --port 8123
Lalu dari repo ini: python alat/ekspor_plms.py /jalur/ke/aplikasi/plms/static
Butuh httpx dan beautifulsoup4.

Repo ini publik. Halaman yang mengutip pedoman internal (pustaka, pedoman, ketentuan, standar, draf BA,
trafo, dan batas OCR/GFR) sengaja tidak ada di HALAMAN. Jangan ditambahkan tanpa izin pemilik pedomannya.
"""
import re
import shutil
import sys
from pathlib import Path

import httpx
from bs4 import BeautifulSoup

U = "http://127.0.0.1:8123"
TUJUAN = Path(__file__).resolve().parent.parent / "plms"
HALAMAN = {
    "harprot.utara": ["/", "/screening", "/register", "/permohonan", "/rele/21", "/rele/26"],
    "engineer.upt": ["/", "/screening", "/register", "/permohonan", "/rele/24", "/arsip", "/arsip/r22", "/rele-baru"],
    "manager.ren": ["/", "/screening", "/register", "/permohonan", "/permohonan/3"],
    "asman.uit": ["/", "/screening", "/register", "/permohonan", "/permohonan/4"],
    "engineer.uit": ["/", "/screening", "/register", "/permohonan", "/permohonan/5"],
    "mupt": ["/", "/screening", "/register", "/permohonan", "/permohonan/1"],
    "admin": ["/", "/wilayah", "/jejak"],
}
KASUS = [
    ("Setting sesuai di kedua ujung", "harprot.utara", "/rele/21", "Tampilan bay yang sehat: cocok dengan setting resmi dan ujung lawan."),
    ("Setting terpasang beda", "engineer.upt", "/rele/24", "k2 dan Is2 beda dari setting resmi. PLMS menunjukkan bedanya dan langkah berikutnya."),
    ("Alamat LCD tidak berpasangan", "harprot.utara", "/rele/26", "Nilai arusnya benar, tetapi alamat di kedua ujung tidak berpasangan."),
    ("Permohonan 500 kV", "manager.ren", "/permohonan/3", "Tiga pengesah UPT dulu, lalu Asman dan Manager UIT berurutan."),
    ("GI dekat pembangkit, giliran UIT", "asman.uit", "/permohonan/4", "UPT sudah setuju semua. Sekarang menunggu Asman."),
    ("Jumper trafo, hampir jatuh tempo", "engineer.uit", "/permohonan/5", "Setting temporer sudah dipasang dan harus dikembalikan."),
    ("Temporer lewat batas", "mupt", "/permohonan/1", "Batas kembalinya sudah lewat."),
    ("Arsip bay", "engineer.upt", "/arsip", "Bay mana yang dokumennya lengkap, dan apa yang kurang."),
    ("Mengatur GI dan wilayah", "admin", "/wilayah", "Tampilan admin untuk GI, ULTG, dan UPT."),
]
SKRIP = """// Demo statis: tidak ada server, jadi formulir dan halaman yang tidak diekspor hanya memberi tahu.
const kabar = document.getElementById('kabar');
let jeda;
const beri = teks => { kabar.textContent = teks; kabar.hidden = false; clearTimeout(jeda); jeda = setTimeout(() => { kabar.hidden = true; }, 4000); };
document.addEventListener('submit', e => { e.preventDefault(); beri('Ini demo statis. Isian tidak dikirim atau disimpan.'); });
document.addEventListener('click', e => { if (e.target.closest('[data-tiada]')) { e.preventDefault(); beri('Halaman ini tidak ada di demo statis.'); } });
"""
GAYA = """.demo-statis{margin:0;max-width:none;padding:8px 20px;background:#fff3cd;color:#4d3800;font-size:14px;grid-column:1/-1}
.demo-statis a{color:inherit;font-weight:600}
#kabar{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:20;margin:0;padding:12px 18px;border-radius:8px;background:#14213d;color:#fff;max-width:90vw}
#kabar[hidden]{display:none}
"""


def nama(akun, p):
    return f"{akun.replace('.', '-')}{'-' + p.strip('/').replace('/', '-') if p != '/' else ''}.html"


def bungkus(s):
    """Pasang aset lokal, pita demo, dan tempat pemberitahuan."""
    for t in s.select("[src^='/static/'],[href^='/static/']"):
        a = "src" if t.has_attr("src") else "href"
        t[a] = t[a].removeprefix("/static/")
    s.head.append(s.new_tag("link", rel="stylesheet", href="demo.css"))
    s.head.append(s.new_tag("script", src="demo.js", defer=""))
    s.body.append(BeautifulSoup('<p id="kabar" role="status" hidden></p>', "html.parser"))
    return s


def olah(html, akun):
    s = bungkus(BeautifulSoup(html, "html.parser"))
    for t in s.select("input[name=csrf],input[name=kunci]"):
        t.decompose()
    for t in s.select("table.menu-pusat"):  # memuat isi pedoman
        t.find_parent("section").decompose()
    for t in s.select("form"):
        for a in ("action", "method", "enctype"):
            t.attrs.pop(a, None)
    for a in s.select("a[href]"):
        h = a["href"]
        if h.startswith("#"):
            continue
        p, _, jangkar = h.partition("#")
        if p == "/masuk":
            a["href"] = "index.html"
        elif p in HALAMAN[akun]:
            a["href"] = nama(akun, p) + ("#" + jangkar if jangkar else "")
        else:
            a["href"], a["data-tiada"] = "#", ""
    pita = '<p class="demo-statis">Demo statis dengan data karangan. Isian tidak disimpan. <a href="index.html">Pilih kasus lain</a></p>'
    (s.select_one(".badan") or s.body).insert(0, BeautifulSoup(pita, "html.parser"))
    return str(s)


def indeks():
    baris = "".join(f'<tr><td><b>{j}</b></td><td>{k}</td><td><a class="tombol datar" href="{nama(a, p)}" aria-label="Buka {j}">Buka</a><small>{a}</small></td></tr>'
                    for j, a, p, k in KASUS)
    akun = "".join(f'<a class="tombol datar" href="{nama(a, "/")}">{a}</a> ' for a in HALAMAN)
    return str(bungkus(BeautifulSoup(f"""<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>PLMS, demo statis</title><link rel="icon" href="/static/ikon.svg"><link rel="stylesheet" href="/static/gaya.css"><script src="/static/tema.js"></script></head>
<body class="tamu"><main id="isi"><div class="contoh"><h1>PLMS</h1><p>Manajemen setting proteksi transmisi. Demo ini hanya untuk dilihat: semua GI, orang, nomor, dan nilainya karangan, dan isian tidak disimpan.</p>
<h2>Contoh kasus</h2><section class="panel"><div class="gulir"><table><tbody>{baris}</tbody></table></div></section>
<h2>Beranda tiap peran</h2><div class="akun-contoh">{akun}</div>
<p><a href="../">Kembali ke portofolio</a></p></div></main></body></html>""", "html.parser")))


def main(statis):
    kasus = BeautifulSoup(httpx.get(U + "/masuk").text, "html.parser")
    sandi = kasus.select_one("input[name=sandi][type=hidden]")["value"]  # hanya ada di mode coba
    hasil = {"index.html": indeks(), "demo.js": SKRIP, "demo.css": GAYA}
    for akun, daftar in HALAMAN.items():
        with httpx.Client(base_url=U) as c:
            c.post("/masuk", data={"username": akun, "sandi": sandi})
            for p in daftar:
                r = c.get(p)
                assert r.status_code == 200, (akun, p, r.status_code)
                hasil[nama(akun, p)] = olah(r.text, akun)
    for n, isi in hasil.items():
        assert not re.search(r"Pedoman teknis|SPLN|menu-pusat|name=\"csrf\"", isi) and sandi not in isi, f"{n} memuat isi yang tidak boleh terbit"
    shutil.rmtree(TUJUAN, ignore_errors=True)
    TUJUAN.mkdir()
    for n in ("gaya.css", "tema.js", "ikon.svg"):
        shutil.copy(Path(statis) / n, TUJUAN / n)
    for n, isi in hasil.items():
        (TUJUAN / n).write_text(isi, encoding="utf-8")
    print(len(hasil), "berkas")


main(sys.argv[1])
