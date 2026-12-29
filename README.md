# Portofolio M. Syihabuddin Yazid + game *Siaran 03:00*

Repo ini berisi dua hal:

1. **Website portofolio** (`index.html`) dengan tata surya 3D interaktif.
2. **Siaran 03:00** (`game.html`), game horor bergaya PS1, 3 level, bisa dimainkan sendiri atau sampai 4 orang.

Dibuat dengan HTML, CSS, dan JavaScript biasa, [Three.js](https://threejs.org/) 0.160, dan [PeerJS](https://peerjs.com/) 1.5.4. Tanpa build step.

## Menjalankan di komputer

```bash
git clone https://github.com/melemew/newPortofolio.git
cd newPortofolio
python -m http.server 8000
```

Lalu buka:

- Portofolio: `http://localhost:8000/`
- Game: `http://localhost:8000/game.html`

Catatan:

- Jangan membuka file HTML langsung (`file://`), karena modul dan model tidak akan termuat.
- Perlu internet: Three.js dan PeerJS diambil dari `esm.sh`, font dari Google Fonts.
- Mikrofon hanya berfungsi di `localhost` atau HTTPS.
- `npm install` tidak diperlukan untuk menjalankan situs.

## Website portofolio

Bagian halaman: About, Skills, Experience, Projects, dan Contact.

Di bagian Experience, planet bisa diklik dan diputar:

| Planet | Isi |
|---|---|
| Matahari | Pendidikan |
| Jupiter | Software & Embedded System |
| Mars | Elektro & Elektronika |
| Bumi | Prestasi & sertifikat |

Proyek yang ditampilkan: Feast 25, SumoBot, Kanzul Mufrodat & Nahwu Academy, dan SIAPEL Polinela. Form kontak dikirim lewat Formspree. Daftar skill diatur di `data/skills.json`.

## Game: Siaran 03:00

Temukan semua kaset, putar di TV, lalu buka pintu keluar. Pakai headphone. **Ada jumpscare dan layar berkedip.**

### Alur permainan

1. Kumpulkan kaset (3 di level 1, 5 di level 2 dan 3).
2. Pasang semua kaset di TV.
3. Tonton rekamannya. Tiap rekaman punya jam dan satu angka. Susun angkanya sesuai urutan waktu.
4. Masukkan kode di panel.
5. Injak dua plat biru. Sendirian, injakan bertahan 14 detik. Berdua atau lebih, hanya 2 detik.
6. Lari ke pintu keluar.

| Level | Tempat | Tugas tambahan |
|---|---|---|
| 1 | Labirin *backrooms* | Tidak ada |
| 2 | *Poolrooms* | Putar 3 tuas air (sebagian kaset terkunci sebelum itu) |
| 3 | Desa di perbukitan, siang dan malam, dengan makhluk raksasa | Perbaiki TV dan siram tanaman. Saat malam, berlindung di rumah |

Pemain yang tertangkap menjadi penonton. Kalau semua tertangkap, tim kembali ke checkpoint dengan sisa kesempatan berkurang (2 kesempatan). Progres disimpan di browser.

### Kontrol

| Aksi | Komputer | HP |
|---|---|---|
| Jalan | W A S D | Joystick kiri |
| Melihat | Mouse | Geser layar kanan |
| Ambil / pakai | Klik atau E | Tombol Ambil |
| Lari, jongkok, lompat | Shift, C, Spasi | Tombol di layar |
| Chat | Enter atau T | Tombol Chat |
| Mikrofon / lepas mouse | V / Esc | Tombol Mic |

### Multiplayer

1. Host memilih **Buat room**, lalu membagikan kode 6 karakter.
2. Teman memasukkan kode itu dan memilih **Gabung**.

Koneksi memakai PeerJS (WebRTC), mendukung chat teks dan suara, maksimal 4 pemain. Di sebagian jaringan seluler atau kantor, koneksi bisa gagal. Semua pemain sebaiknya memakai versi game yang sama.

> **Privasi:** admin situs dapat memantau room multiplayer, mendengar voice chat, dan ikut chat.

### Pengaturan grafis

- **Kualitas:** Rendah, Sedang, Tinggi, atau Otomatis (resolusi turun saat FPS turun).
- **Gaya:** PS1 (bawaan) atau Realistis. Realistis masih percobaan, berat, dan baru tersedia untuk level 1.
- **Batas FPS:** 60 di komputer, 30 di HP.
- **Penghitung performa:** buka `game.html?fps` untuk melihat FPS, draw call, segitiga, dan resolusi.

## Struktur file

| File | Fungsi |
|---|---|
| `index.html`, `style.css`, `animation.css` | Halaman portofolio |
| `script.js`, `script2.js` | Animasi teks, skill, dan navigasi |
| `three.js`, `space.js`, `scenery.js`, `focus.js` | Tata surya 3D |
| `game.html`, `game.js` | Halaman dan logika utama game |
| `dunia.js` | Aturan dan isi level 2 dan 3 |
| `kolam.js` | Pembuat peta *poolrooms* |
| `desa.js` | Pembuat peta desa |
| `raksasa.js` | Makhluk raksasa |
| `rig.js`, `cutscene.js` | Animasi karakter dan cutscene |
| `validasi.js` | Penyaring data dari jaringan |
| `realistis.js` | Gaya grafis Realistis |
| `admin.js` | Panel admin |
| `models/`, `audio/`, `img/`, `tekstur/`, `data/` | Aset |

## Panduan pengembangan

- **Peta harus sama di semua perangkat.** Peta dibuat dari *seed*. Pengaturan kualitas, gaya, atau jenis perangkat tidak boleh mengubah urutan pemanggilan angka acak, posisi benda, atau tabrakan.
- **Data jaringan tidak boleh dipercaya.** Data baru dari pemain lain harus lewat `validasi.js`.
- **Cache:** setelah mengubah file JavaScript game, naikkan nomor `?v=` di file yang mengimpornya.
- **Admin:** panel dibuka lewat `game.html#admin` dan butuh kunci privat. Jangan pernah meng-commit file kunci.
- **Model Destare** berlisensi CC BY-ND: jangan diubah, dikompres ulang, atau diganti teksturnya.

## Keterbatasan yang diketahui

- Pembuatan peta level 3 membekukan layar beberapa detik.
- Mode Realistis belum diuji di perangkat asli.
- Belum ada dukungan gamepad.

## Kredit dan lisensi aset

### Model game

| Model | Pembuat | Lisensi |
|---|---|---|
| [PSX Horror Entity](https://sketchfab.com/3d-models/psx-horror-entity-937d3332d2fe4ce9941db77904d8ec4a) | puck_psx | CC BY 4.0 |
| [PSX Horror Creature](https://sketchfab.com/3d-models/psx-horror-creature-f2cb965d13df49f2a9c78c3358386076) | RunBun Studios | CC BY 4.0 |
| [Smily horror monster](https://sketchfab.com/3d-models/smily-horror-monster-3d3fc31eddaa409a8f2df564823154e1) | Bento | CC BY 4.0 |
| [Destare PSX Analog Horror](https://sketchfab.com/3d-models/destare-psx-analog-horror-73d524a404de4059b321b282ed8f4491) | Stare | CC BY-ND 4.0 |
| [Wiz - Konosuba](https://sketchfab.com/3d-models/wiz-konosuba-b02f0fe5868347c6a7efe21d463b3734) | Glayer3d | CC BY-NC 4.0 (non-komersial) |
| [Character_Male_GreenJacket](https://sketchfab.com/3d-models/character-male-greenjacket-rigged-a6fa6763af6d4b90bc885e956c90d8ae) | Wardster | CC BY 4.0 |
| [Asian Girl PS1/PS2 Character](https://sketchfab.com/3d-models/asian-girl-ps1ps2-character-mcpato-dae6f2d7e60e4a37be25a36ed082e16c) | McPato | CC BY 4.0 |

Peta dan tekstur *Poolrooms*: That one larry (Sketchfab), CC BY 4.0.

### Model tata surya (semua CC BY 4.0)

| Model | Pembuat |
|---|---|
| [Sun](https://sketchfab.com/3d-models/sun-9ef1c68fbb944147bcfcc891d3912645), [Earth](https://sketchfab.com/3d-models/earth-4de1bcbd22a444abb4f089b9b78ec96a) | SebastianSosnowski |
| [Realistic Jupiter](https://sketchfab.com/3d-models/realistic-jupiter-993ba62a539e4c308e9e3137df454ed6) | Shady Tex |
| [Mars](https://sketchfab.com/3d-models/mars-6f9ebc64e6c74068a8412a7dd74dfb96) | JanesBT |
| [Blackhole](https://sketchfab.com/3d-models/blackhole-74cbeaeae2174a218fe9455d77902b5c) | rubykamen |
| [Galaxy](https://sketchfab.com/3d-models/galaxy-dbb2f075329747a09cc8add2ad05acad) | 991519166 |
| [Need some space?](https://sketchfab.com/3d-models/need-some-space-d6521362b37b48e3a82bce4911409303) | Loïc Norgeot |
| [Particles_galaxy](https://sketchfab.com/3d-models/particles-galaxy-856c182a2d344b8590b6c172856c2eb0) | Riyan |
| [Rocket](https://sketchfab.com/3d-models/rocket-b17a0f9f805c4fa7b978829006bbb57f) | AyoubBani |
| [UFO Doodle](https://sketchfab.com/3d-models/ufo-doodle-d78d1fff4fdd450791726b3c93a02fdb) | re1monsen |

Karena ada aset berlisensi non-komersial (BY-NC), game ini tidak boleh dipakai untuk tujuan komersial selama aset tersebut masih ada.

## Kontak

[GitHub](https://github.com/melemew) · [LinkedIn](https://www.linkedin.com/in/muhammad-syihabuddin-yazid-287b04350/) · [YouTube](https://www.youtube.com/@melemew_men.01) · [Instagram](https://www.instagram.com/melemew_men.01/)
