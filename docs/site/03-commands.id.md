# Perintah

Perintah garis miring didaftarkan per server, hanya untuk modul yang menyala. Ketik `/` di Discord untuk melihatnya.

## Bawaan

| Perintah | Modul | Siapa | Fungsinya |
| --- | --- | --- | --- |
| `/rank [user]` | Level | Semua orang | Menampilkan level dan XP-mu, atau milik orang lain |
| `/leaderboard` | Level | Semua orang | Anggota dengan XP terbanyak |
| `/privacy` | Privasi | Semua orang | Baca kebijakan, unduh atau hapus datamu sendiri |
| `/embed` | Editor embed | Kelola Server | Membuka editor embed |
| **Edit di GuildOP** | Editor embed | Kelola Server | Klik kanan pesan bot, lalu Aplikasi, untuk menyuntingnya |
| `/warn user [reason]` | Moderasi | Moderasi Anggota | Memperingatkan anggota dan menyimpan kasus |
| `/warnings user` | Moderasi | Moderasi Anggota | Menampilkan riwayat anggota |
| `/timeout user duration [reason]` | Moderasi | Moderasi Anggota | Memberi anggota timeout: `10m`, `1h30`, `2d`, paling lama 28 hari |
| `/untimeout user` | Moderasi | Moderasi Anggota | Mengakhiri timeout |
| `/kick user [reason]` | Moderasi | Keluarkan Anggota | Mengeluarkan anggota |
| `/ban user [reason] [duration] [delete_days]` | Moderasi | Blokir Anggota | Memblokir selamanya, atau sementara (`7d`), dan bisa menghapus pesan 0 sampai 7 hari terakhir |
| `/unban user` | Moderasi | Blokir Anggota | Membuka blokir seseorang, lewat ID-nya |
| `/purge count [user] [only]` | Moderasi | Kelola Pesan | Menghapus pesan terbaru, dari satu orang atau satu jenis |
| `/slowmode duration [channel]` | Moderasi | Kelola Channel | Membuat orang menunggu di antara dua pesan |
| `/lock [channel]`, `/unlock [channel]` | Moderasi | Kelola Channel | Menutup channel, lalu mengembalikannya persis seperti semula |
| `/note user text` | Moderasi | Moderasi Anggota | Catatan staf, anggota tidak diberi tahu |
| `/nick user [name]` | Moderasi | Kelola Nama Panggilan | Mengubah atau menghapus nama panggilan |
| `/case show`, `reason`, `delete` | Moderasi | Moderasi Anggota | Membaca, memperbaiki, atau menghapus kasus. Kasus milik orang lain butuh Kelola Server |
| **Peringatkan**, **Riwayat** | Moderasi | Moderasi Anggota | Klik kanan anggota, lalu Aplikasi |
| `/xp action user amount` | Level | Kelola Server | Memberi, mengurangi, atau mengatur XP |
| `/help` | Perintah sehari-hari | Semua orang | Apa yang bisa bot lakukan untukmu |
| `/settings` | Perintah sehari-hari | Semua orang | Bahasamu dan teks sederhana |
| `/userinfo`, `/serverinfo`, `/avatar` | Perintah sehari-hari | Semua orang | Tentang anggota, server, sebuah gambar |
| `/afk [reason]` | Perintah sehari-hari | Semua orang | Mengatakan kamu sedang pergi saat seseorang menyebutmu |
| `/report user` | Perintah sehari-hari | Semua orang | Memberi tahu staf secara privat. Juga: klik kanan pesan, Aplikasi |
| `/say [channel]` | Perintah sehari-hari | Kelola Server | Menulis sebagai bot |

Perintah moderasi dibatasi oleh izin Discord, jadi hanya orang yang memang bisa memoderasi yang melihatnya. Perintah ini menulis ke channel log moderasi pilihanmu, dan bisa mengirim pesan pribadi ke anggota.

## Dari modul

Kebanyakan modul dari toko bekerja dengan panel dan tombol yang kamu kirim dari dasbor. Yang ini menambahkan perintah:

| Perintah | Modul |
| --- | --- |
| `/ticket` | Tiket |
| `/remind`, `/reminders` | Pengingat |
| `/birthday` | Ulang tahun |
| `/suggest` | Saran |
| `/poll` | Polling |
| `/giveaway` | Giveaway |
| `/event` | Acara |
| `/activity` | Laporan aktivitas |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastion |
| `/farm` | Kebun |
| `/game` | Mini game |
| `/invites` | Pelacak undangan |
| `/garage` | Mekanik |
| `/role` | Aksi peran |

**Perintah kustom** memungkinkanmu membuat perintah sendiri.

## Selamat datang dan role otomatis

Ini tidak punya perintah. Pesan selamat datang dan role otomatis bekerja saat seseorang bergabung atau keluar.

## Tidak melihat perintah?

1. Periksa bahwa modulnya menyala di **Dasbor, Modul**.
2. Beri Discord satu menit, lalu muat ulang dengan `Ctrl+R`.
3. Periksa bahwa bot diundang dengan scope `applications.commands`.
