# Cleanox Customer

Web responsif untuk pelanggan Cleanox (ponsel dan desktop): melacak layanan (home service dan take home). Web biasa, bukan PWA, dan tidak mengunci orientasi.

**Tahap 2 (sekarang): uji lokal dengan data nyata.** Hanya dua nota yang bisa dibuka (allowlist `TEST_NOTAS`), data dibaca dari `cleanox_pos_prod` **hanya-baca** (sesi MySQL `READ ONLY` dan penolak non-`SELECT`). Tidak ada domain, login, atau penulisan ke database.

## Menjalankan

```bash
npm install
cp .env.example .env     # isi kredensial database dan TEST_NOTAS (tepat dua nota)
npm run dev              # UI http://localhost:8200, API http://localhost:8201
npm test                 # tes server (perlu .env dan, untuk foto, cleanox-app-main di port 7000)
npm run build
```

Foto diambil lewat `cleanox-app-main` yang dijalankan lokal di port 7000 (`TAKEHOME_PHOTO_SOURCE_URL`): Take Home lewat `GET /api/cleanox-takehome/evidence/<berkas>`, foto before/after home service lewat `GET /api/cleanox-takehome/task-evidence/<berkas>`. Kedua route itu publik dan hanya untuk uji lokal; jangan dideploy. Ke browser, foto hanya sampai lewat URL bertanda tangan berumur 10 menit (nama berkas tidak pernah dikirim).

## Kartu teknisi (home service)

Tiap petugas aktif di nota tampil sebagai kartu: foto, nama, "Teknisi Cleanox", `ID: <kode karyawan>`, dan badge "Terverifikasi" (label tetap seperti di PDF form order `cleanox-app`, bukan hasil pengecekan). Kode dan foto dibaca dari `mst_employee` di database Alora lewat koneksi hanya-baca kedua (`ALORA_DB_*` di `.env`; untuk produksi sebaiknya akun baca-saja khusus). Foto diambil server dari `TECHNICIAN_PHOTO_BASE_URL` (default `https://api.waschenalora.com`) hanya untuk path `/assets/avatars/<berkas>` dan hanya untuk petugas yang bertugas di nota itu; path tidak dikirim ke browser. Tanpa foto, tampil ikon orang.

## Cara uji

1. Jalankan `npm run dev`. Konsol server mencetak `Kode uji <nota> = <4 digit>` untuk kedua nota (hanya bila `NODE_ENV` bukan `production`).
2. Buka `http://localhost:8200/?trackingNo=<nota>` (nota terisi otomatis), masukkan kode 4 digit.
3. Kode dihitung dari nomor nota: HMAC-SHA256 dengan `TRACKING_CODE_SECRET`, empat digit. Bukan kolom database. Nota di luar allowlist dan kode salah dijawab sama (HTTP 403 "Nota atau kode salah."). Pembatasan percobaan: lihat bagian berikut.

## Pembatas percobaan

- Maksimal 10 permintaan per menit per klien ke `GET /api/tracking/:nota` (semua permintaan dihitung, termasuk nota yang tidak ada); kelebihannya HTTP 429. Rute foto tidak dihitung.
- Salah 5 kali dalam 15 menit memblokir (HTTP 429) per klien dan nota; berlaku juga untuk nota yang tidak ada.
- Klien IPv4 dihitung per alamat; klien IPv6 per blok `/64`.
- `TRUST_PROXY_HOPS` di `.env` = jumlah proxy tepercaya di depan server (bawaan 0). Bila server di belakang proxy, isi sesuai jumlahnya; bila salah, semua pengunjung bisa dianggap satu IP (saling memblokir) atau IP bisa dipalsukan lewat `X-Forwarded-For`.
- Penghitung disimpan di memori proses: hilang saat server restart dan tidak dibagi antar proses.

## API

| Rute | Fungsi |
|---|---|
| `GET /api/tracking/:nota?code=XXXX` | Data pelacakan (403 bila nota di luar allowlist atau kode salah, 429 diblokir) |
| `GET /api/photos/takehome/:nota/diambil?exp&sig` | Satu-satunya foto Take Home (saat diambil/diterima), URL bertanda tangan berumur 10 menit; tahap lain ditolak (404) |
| `GET /api/photos/homeservice/:nota/:idFoto?exp&sig` | Foto before/after home service, URL bertanda tangan berumur 10 menit |
| `GET /api/photos/technician/:nota/:idPetugas?exp&sig` | Foto profil teknisi yang bertugas di nota itu, URL bertanda tangan berumur 10 menit |

## Arti data

- Home service: Dikonfirmasi = penugasan paling awal; Berangkat = jadwal dikurangi `waktu_jalan_menit` (hitungan jadwal, bukan peristiwa nyata); Tiba, Dikerjakan, Selesai dari penugasan petugas.
- Take Home: lima tahap `diambil, dicuci, packing, diantar, pengantaran`; "selesai" bila kelimanya terisi (status transaksi Take Home tidak pernah menjadi Completed). Hanya nama tahap, waktu, dan satu foto saat diambil yang ditampilkan; nama petugas Take Home tidak dibaca dari database dan tidak dikirim ke browser.

## Tampilan responsif

Breakpoint Tailwind bawaan: `md` = 768 px, `lg` = 1024 px. Di bawah 768 px tampilan satu kolom ala ponsel. Mulai 768 px halaman melebar: Lacak Nota dua kolom (panel biru dan form), hero detail penuh lebar dengan isi dibatasi 1024 px, kartu layanan dan tim berdampingan, kartu "Item cucian" Take Home dibatasi lebar `md:max-w-xl`.

## Belum dikerjakan

Domain dan tautan WhatsApp (ikon situs memakai `public/favicon.png`), kolom kode pelacakan di database, nota selain dua nota uji, login, pemesanan, notifikasi.
