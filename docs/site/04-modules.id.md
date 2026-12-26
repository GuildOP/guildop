# Modul

Modul adalah satu fitur bot. Kamu menyalakan atau mematikan modul di **Dasbor, Modul**, dan masing-masing punya formulir pengaturannya sendiri.

## Bawaan

- **Log.** Log server lengkap di tujuh channel, dibuat dengan satu klik. Setiap entri log audit Discord dikirim ke channel yang tepat, dan yang tidak dicatat log audit juga dikirim. Lihat "Log" di bawah.
- **Selamat datang dan perpisahan.** Pesan di channel saat seseorang bergabung atau keluar, berupa teks biasa atau kartu, ditambah pesan pribadi opsional untuk anggota baru. Penanda seperti nama anggota dan nama server dijelaskan di formulir.
- **Role otomatis.** Beri role ke anggota baru dan role berbeda ke bot baru.
- **Level.** Anggota mendapat XP dengan mengobrol, dengan XP minimum dan maksimum per pesan, jeda, pengumuman naik level, hadiah role, dan channel tanpa XP. Level tampil di profil dan papan peringkat.
- **Moderasi.** Peringatkan, timeout, keluarkan, blokir sementara atau selamanya, bersihkan, kunci, dan perlambat channel. Riwayat kasus, channel log, dan sanksi otomatis setelah sejumlah peringatan.
- **Perintah sehari-hari.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report`, dan `/say`. Masing-masing bisa dimatikan. Pilih channel yang menerima laporan.
- **Privasi.** Menambahkan `/privacy`: anggota membaca kebijakan, mengunduh data mereka, dan menghapusnya. Menyala secara bawaan. Lihat [Privasi dan Undang-Undang 25](/docs/privacy).
- **Editor embed.** Menambahkan `/embed` dan tindakan klik kanan. Lihat [dasbor](/docs/admin).

## Log

Buka **Dasbor, Modul, Log** dan tekan **Buat kategori dan channel**. GuildOP membuat kategori privat `📋┆LOGS` dengan tujuh channel, hanya terlihat oleh staf (role dengan Kelola Server, Moderasi Anggota, atau Administrator) dan hanya bisa dibaca, lalu menyalakan modulnya. Menjalankannya lagi memakai yang sudah ada.

| Channel | Apa yang masuk ke sana |
| --- | --- |
| `💬┆message-logs` | Pesan yang dihapus dan disunting beserta teksnya, penghapusan massal, pesan yang disematkan, pesan yang dihapus moderator |
| `👥┆member-logs` | Yang bergabung dan keluar, nama panggilan, role yang diberikan atau dicabut, bot yang ditambahkan |
| `🔨┆mod-logs` | Blokir, buka blokir, pengeluaran, timeout, pembersihan anggota tidak aktif, aturan dan pemblokiran AutoMod |
| `🎙┆voice-logs` | Masuk, keluar, dan pindah, bisu, tuli, siaran, dan kamera |
| `📁┆channel-logs` | Channel, utas, izin channel, panggung |
| `🎭┆role-logs` | Role yang dibuat, disunting, dan dihapus, beserta perubahannya |
| `⚙┆server-logs` | Pengaturan server, undangan, webhook, emoji, stiker, acara, integrasi, dan entri log audit lainnya |

Setiap entri log audit dikirim, jadi tidak ada yang hilang: tindakan tanpa channel khusus masuk ke `server-logs`. Setiap entri menunjukkan siapa pelakunya, sasarannya, alasannya, dan apa yang berubah. Kamu bisa mengarahkan jenis log apa pun ke channel yang sudah ada, mengabaikan beberapa channel, dan mengabaikan bot.

Bot butuh izin **Lihat Log Audit**, dan **Kelola Channel** untuk penyiapan satu klik. Teks pesan hanya tersedia untuk pesan yang dikirim saat bot berjalan, dan dengan `MESSAGE_CONTENT=1` (lihat [Pengaturan](/docs/config)).

## Toko modul

Buka **Dasbor, Toko modul**. Katalognya berasal dari repositori publik [guildop-modules](https://github.com/GuildOP/guildop-modules) dan berisi 45 modul:

### Keamanan

| Modul | Fungsinya |
| --- | --- |
| Anti-nuke | Menghentikan akun admin yang tiba-tiba menghapus channel atau peran, atau memblokir orang beruntun. |
| Anti-raid | Mendeteksi gelombang anggota baru, akun mencurigakan, dan sebutan massal. Menjeda undangan, memblokir satu gelombang penuh dengan satu klik, dan bisa mengunci server. |
| Banding blokir | Orang yang diblokir mengajukan banding lewat pesan pribadi atau panel, staf memilih, dan blokir dicabut saat cukup banyak yang setuju atau waktunya habis. |
| AutoMod | Menghapus pesan dengan kata terlarang, undangan, tautan, terlalu banyak sebutan, huruf besar, atau emoji, pengulangan, atau spam, dan bisa memberi timeout. |
| AutoMod Discord | Mengatur AutoMod milik Discord: pesan buruk dihentikan sebelum dilihat siapa pun, bahkan saat bot mati. |
| Honeypot | Channel jebakan: bot spam dan akun curian yang menulis di dalamnya langsung dikeluarkan. |
| Log | Mencatat pesan, anggota, peran, channel, blokir, suara, dan thread ke satu channel. |
| Cadangan peran | Menyimpan setiap peran dan pemiliknya setiap hari, lalu mengembalikannya setelah kecelakaan atau serangan. |
| Aksi peran | Membiarkan staf pilihan memberi atau mencabut peran tertentu, tanpa izin Kelola Peran. |
| Verifikasi | Pendatang baru melihat satu channel sampai terverifikasi, dengan satu klik, hitungan kecil, atau kode. Pengaturan penuh dengan satu klik, umur akun minimal, log, dan opsi mengeluarkan orang yang tidak pernah verifikasi. |
| Filter kata | Menghapus pesan dengan kata terlarang. Mengenali aksen, l33t, dan karakter tak terlihat. |

### Komunitas

| Modul | Fungsinya |
| --- | --- |
| Laporan aktivitas | Menghitung pesan dan waktu suara, lalu mengirim papan peringkat setiap hari. Isi pesan tidak disimpan. |
| Ulang tahun | Ulang tahun dengan panel anggota, kartu pengumuman, peran ulang tahun di harinya, dan daftar berikutnya. |
| Pengakuan | Pesan anonim dengan tombol balas anonim. Kamu yang memilih apakah staf bisa melihat siapa penulisnya. |
| Acara | Membuat acara Discord sungguhan, sekali atau setiap minggu, mengumumkannya, dan mengingatkan orang sebelum mulai. |
| Giveaway | Giveaway yang dimulai dari panel: kartu langsung, entri tambahan, syarat peran, undian otomatis, dan undi ulang. |
| Pelacak undangan | Memberi tahu siapa mengundang siapa, memberi peringkat perekrut, memberi peran untuk sejumlah undangan, dan membuat undangan yang memberi peran. |
| Peringatan Kick | Mengumumkan saat streamer Kick mulai siaran, menjaga kartunya tetap terbaru, lalu menutupnya. |
| Polling | Polling dengan /poll atau dari panel: hasil langsung di kartu, atau polling milik Discord. Banyak pilihan, hasil tersembunyi, tutup otomatis. |
| Starboard | Pesan dengan cukup banyak reaksi ⭐ dikirim ke channel starboard. |
| Saran | Saran dengan tombol formulir, suara langsung, tombol tinjau untuk staf, thread, dan channel hasil. |
| Suara sementara | Masuk ke satu channel dan dapatkan channelmu sendiri. Tombol untuk ganti nama, batasi, kunci. Hilang saat kosong. |
| Peringatan Twitch | Mengumumkan saat streamer Twitch mulai siaran, menjaga kartunya tetap terbaru, lalu menutupnya. |

### Bantuan

| Modul | Fungsinya |
| --- | --- |
| Formulir | Lamaran dan formulir: teks, pilihan, menu, kotak centang, anggota, dan berkas. Staf menerima atau menolak dengan tombol, perannya menyusul. |
| Tiket | Tiket di channel privat atau thread: jenis dengan pertanyaannya sendiri, penanganan, prioritas, jawaban dan transkrip di situs, pemulihan, dan tutup otomatis. |
| Bantuan suara | Ruang tunggu memanggil staf, yang membawa orang itu ke ruang bantuan kosong dengan satu tombol. |

### Alat

| Modul | Fungsinya |
| --- | --- |
| Kata pemicu | Bot menjawab, atau memberi peran, saat pesan berisi kata yang kamu pilih, seperti $rules. |
| Pembangun server | Membuat satu set channel lengkap dari templat atau daftarmu sendiri, mengekspor tata letakmu, mengunci channel. |
| Channel penghitung | Channel suara yang namanya menampilkan angka langsung: anggota, online, boost, orang dengan suatu peran. |
| Peran lintas server | Peran di satu server memberi peran di server lain. Untuk komunitas dengan lebih dari satu server. |
| Perintah kustom | Buat perintah garis miring sendiri: teks atau kartu, gambar, peran yang diberikan atau dicabut, siapa yang bisa memakainya. |
| Berita GitHub | Mengirim commit dan rilis baru dari repositori publik mana pun. Tidak perlu kunci. |
| Pengingat | Anggota membuat pengingat dengan /remind, klik kanan pada pesan, atau tombol panel. Sekali, setiap hari, atau setiap minggu. |
| Tombol peran | Panel peran dengan tombol atau menu, banyak panel, mode eksklusif, dan deskripsi. Semua dibuat di panel. |
| Tag (FAQ) | Panel FAQ: pertanyaan dan jawaban dengan gambar, sebagai menu, tombol, atau bagian yang bisa dibuka. |

### Game

| Modul | Fungsinya |
| --- | --- |
| Server AMP | Status langsung server game AMP CubeCoders milikmu, dengan tombol mulai, hentikan, dan mulai ulang untuk peran pilihan. |
| Bastion | Game kastel: kumpulkan emas, bangun, latih pasukan, dan serang anggota lain. |
| Tim esports | Kartu tim dengan susunan pemain, staf, dan tautan, ditambah pengumuman pertandingan dan hasil. |
| Kebun | Game berkebun: tanam, panen, jual, beli petak, dan naiki papan peringkat. |
| Server FiveM | Papan langsung server FiveM milikmu: online atau tidak, pemain, tombol gabung, peringatan saat mati. |
| Game gratis | Mengumumkan game yang gratis untuk dimiliki di Epic, Steam, GOG, Ubisoft, dan itch.io. |
| Mini game | Lempar koin, dadu, bola ajaib, batu gunting kertas, tic-tac-toe, kuis, dan papan peringkat. |
| Mekanik | Game bengkel: perbaiki mobil saat kamu pergi, dapat bayaran, beli tempat servis dan alat. |
| Catatan patch | Mengirim catatan patch game Steam pilihanmu begitu dirilis. |
| Server RedM | Papan langsung server RedM milikmu: online atau tidak, pemain, tombol gabung, peringatan saat mati. |

Untuk memasang: tekan **Pasang**, mulai ulang saat diminta, lalu nyalakan modul di **Modul** dan isi formulirnya. Beberapa modul butuh izin tambahan atau intent. Misalnya AutoMod butuh `MESSAGE_CONTENT=1`. Halaman toko menyebutkannya sebelum kamu memasang.

## Menulis modulmu sendiri

Modul adalah folder berisi `module.json` dan `index.js`. Modul bisa menambah perintah, bereaksi pada peristiwa, menangani tombol dan menu, menjalankan pekerjaan di latar belakang, serta menyimpan pengaturan dan tabelnya sendiri. Salin yang kecil seperti `tags` dari katalog dan ubah. Referensi lengkapnya ada di [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Taruh foldermu di `data/modules/` untuk mencobanya, dan buka pull request di katalog untuk membagikannya.
