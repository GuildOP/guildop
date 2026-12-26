# Dasbor

Semua tentang bot dan situsmu dikelola dari **Dasbor** di bilah atas. Hanya admin server Discord-mu yang melihatnya.

## Modul

Setiap fitur adalah modul yang bisa kamu nyalakan atau matikan dan atur lewat formulir. Channel dan role dipilih dari daftar. Gembok di samping role berarti role itu berada di atas role milik bot: di Discord, seret role **GuildOP** ke atas role yang harus diberikannya.

Channel atau role-nya belum ada? **Buat** di samping daftar membuatnya di servermu dan langsung memilihnya. **Buat semuanya** di bagian atas modul membuat semua channel dan role yang masih kurang, dan menampilkan daftarnya dulu. Channel untuk staf bersifat privat.

**Saran teks** di bawah kolom pesan memberimu teks siap pakai dalam bahasa situsmu. Pilih satu, lalu ubah sesukamu.

## Toko modul

Pasang modul lain dari katalog resmi dengan satu klik. Setiap modul menampilkan perintahnya, izin bot yang dibutuhkan, dan langkah penyiapannya sebelum kamu memasang. Setelah itu, mulai ulang bot (toko memberi tahu kapan) dan nyalakan modul di **Modul**. Lihat [Modul](/docs/modules).

## Tampilan

Pilih mode bawaan (gelap, setengah gelap, atau terang), paduan warna atau warna aksenmu sendiri, tata letak (bilah atas atau samping), kelengkungan sudut, font, dan gaya bagian atas. Pengunjung tetap bisa mengganti mode untuk dirinya sendiri.

## Situs

Nama situs, slogan, deskripsi, catatan kaki, bahasa, tautan undangan Discord, halaman staf, dan pengaturan daftar anggota. **Teks halaman utama** ditulis di sini dengan Markdown.

## Bahasa

Situs dan bot berbicara dalam 15 bahasa, dan [menambah satu lagi](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) hanya butuh satu berkas. Teksmu sendiri (halaman utama, halaman, berita, pesan modul) tetap seperti yang kamu tulis. Untuk memilikinya dalam bahasa lain juga, pilih bahasa itu di bagian atas **Situs**, **Halaman**, atau **Berita** dan ketik terjemahannya. Yang kamu kosongkan menampilkan teks aslimu.

Setiap bahasa punya alamatnya sendiri (`/de/`, `/es/`…), jadi mesin pencari bisa menemukan situsmu dalam setiap bahasa.

## Embed

Editor visual untuk pesan Discord yang kaya, dengan pratinjau langsung, templat, kolom, tombol tautan, dan beberapa embed per pesan. Kirim ke channel, atau impor pesan yang dikirim bot dan sunting. Di Discord, `/embed` atau tindakan klik kanan **Edit di GuildOP** juga membukanya.

## Channel di situs

Tampilkan pesan terbaru dari channel Discord publik di halaman utama, halaman berita, atau halamannya sendiri. Hanya channel yang bisa dibaca semua orang yang ditawarkan, jadi channel privat tidak pernah bocor. Untuk menampilkan pesan yang ditulis orang, nyalakan `MESSAGE_CONTENT` (lihat [Pengaturan](/docs/config)).

## Berita dan halaman

Berita dan halaman khusus ditulis dengan Markdown, termasuk tabel dan blok kode. Kamu bisa mengganti nama bagian berita dan halaman staf.

## Anggota dan privasi

Anggota masuk dengan Discord dan mendapat profil. Dari sana mereka bisa mengunduh atau menghapus data mereka sendiri. Halaman privasi dibuat untukmu; sunting di **Halaman** kalau kamu mengubah data yang dikumpulkan.
