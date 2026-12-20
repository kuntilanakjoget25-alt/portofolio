PORTOFOLIO REVALDI DAVA SAPUTRA
Tema: 3D kartun, hitam-biru, pemandangan malam/siang

CARA PAKAI
  Buka index.html di browser. Internet hanya dibutuhkan untuk Google Fonts;
  tanpa internet, font cadangan sistem dipakai dan semua fitur tetap jalan.

STRUKTUR
  index.html        isi halaman (teks, proyek, sertifikat, kontak)
  css/style.css     seluruh gaya. Warna ada di blok :root paling atas
                    (tema gelap) dan :root[data-theme="light"] (tema terang)
  js/i18n.js        terjemahan Indonesia -> Inggris (tinggal tambah baris)
  js/ui.js          bahasa, tema, animasi muncul, angka, kartu balik, lightbox
  js/drone.js       drone 3D WebGL (tanpa library); bentuk, warna, ukuran
  js/scenery.js     latar: bintang, pegunungan, menara, paralaks
  js/lanyard.js     kartu ID yang bisa ditarik (fisika bandul)
  js/network.js     mainan "Bangun jaringanmu"
  js/music.js       pemutar musik
  assets/           foto, sertifikat (NISN sudah dikaburkan), foto drone
  audio/            taruh lagumu di sini

YANG PERLU DIISI / DICEK
  - LinkedIn: ganti href tombol LinkedIn di bagian kontak (index.html)
    dengan link profilmu, mis. https://www.linkedin.com/in/namamu
  - Angka "1000+ titik FTTH" masih perkiraan: ubah data-count di index.html.
  - Tahun SMK belum dicantumkan (tidak ada di sertifikat).
  - Teks baru di index.html: tambahkan juga padanan Inggrisnya di js/i18n.js
    (kunci = teks Indonesia persis sama).

MUSIK
  Lagu bawaan sekarang: audio/lagu.mp3 (Bleachers - Merry Christmas, Please Don't Call).
  Untuk menggantinya: timpa file audio/lagu.mp3 dan ubah data-title pada
    <div id="player" data-src="audio/lagu.mp3" data-title="Judul Lagu">
  Pengunjung tetap bisa memilih lagu sendiri lewat tombol "Pilih lagu".

PENYESUAIAN CEPAT
  Ukuran drone ........ js/drone.js, variabel sizePx
  Kartu ID ............ js/lanyard.js: gravitasi 1800, redaman .5, batas tarik 1.6
  Jumlah bintang ...... js/scenery.js: pembagi 6500 (makin kecil = makin banyak)
  Gerakan dikurangi ... otomatis mengikuti pengaturan "reduce motion" perangkat
