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
  assets/           foto, sertifikat (NISN sudah dikaburkan), foto drone,
                    screenshot Wokwi, Moduloka, BisAI, dan desain Figma
  audio/            taruh lagumu di sini

YANG PERLU DIISI / DICEK
  - LinkedIn: ganti href tombol LinkedIn di bagian kontak (index.html)
    dengan link profilmu, mis. https://www.linkedin.com/in/namamu
  - Angka "1000+ titik FTTH" masih perkiraan: ubah data-count di index.html.
  - Tahun SMK belum dicantumkan (tidak ada di sertifikat).
  - Proyek Wokwi (Ekspresi Wajah, Jam Digital): cek papan yang dipakai dan deskripsinya
    di index.html (cari "Ekspresi Wajah" dan "Jam Digital"). Jam Digital di gambar memakai
    papan ESP32, sedangkan di catatan awal tertulis ESP8266: sesuaikan yang benar.
  - Bagian "Web & Desain UI/UX": Moduloka dan BisAI (link website, prototype Figma, tim).
    Prototype Figma harus berstatus "Anyone with the link" agar tombol
    "Coba prototype di sini" dan link-nya bisa dibuka pengunjung.
  - Teks baru di index.html: tambahkan juga padanan Inggrisnya di js/i18n.js
    (kunci = teks Indonesia persis sama).

MUSIK
  Lagu bawaan: melodi synth dari js/music.js. Pengunjung bisa memilih lagu sendiri.

PENYESUAIAN CEPAT
  Ukuran drone ........ js/drone.js, variabel sizePx
  Kartu ID ............ js/lanyard.js: gravitasi 1800, redaman .5, batas tarik 1.6
  Jumlah bintang ...... js/scenery.js: pembagi 6500 (makin kecil = makin banyak)
  Gerakan dikurangi ... otomatis mengikuti pengaturan "reduce motion" perangkat
