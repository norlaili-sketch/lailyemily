# Kiraan Jualan Gerai

Aplikasi web ringkas dan mesra telefon untuk membantu peniaga gerai mengira serta menutup jualan harian dengan cepat dan tepat.

---

## Link URL

Akses dan gunakan aplikasi secara terus di pelayar telefon atau komputer melalui pautan ini:

- **URL Aplikasi**: https://ais-pre-2oldrfi5tzeghz2wr4liu6-409711950562.asia-southeast1.run.app
- **[Buka Kiraan Jualan Gerai](https://ais-pre-2oldrfi5tzeghz2wr4liu6-409711950562.asia-southeast1.run.app)**

---

## Purpose

Tujuan aplikasi **Kiraan Jualan Gerai** adalah untuk memudahkan peniaga kecil, juruwang, dan pemilik gerai melakukan penutupan kiraan akhir syif tanpa perlu mengira secara manual di atas kertas atau kalkulator biasa:

- **Asingkan Modal Awal secara automatik**: Menolak jumlah *Modal Awal* daripada wang tunai fizikal di dalam laci untuk mendapatkan jualan tunai bersih sebenar.
- **Gabungkan Jualan QR & Tunai**: Mengira jumlah jualan keseluruhan daripada bayaran digital (DuitNow QR / e-Wallet) dan tunai fizikal dalam satu paparan ringkas.
- **Kesan Beza Tunai (Short / Lebih / Seimbang)**: Membandingkan tunai jualan sebenar dengan jangkaan sistem/POS supaya sebarang kekurangan (*Short*) atau lebihan (*Lebih*) dapat dikesan serta dicatat sebelum syif ditutup.
- **Simpan Rekod Harian di Peranti**: Menyimpan sejarah kiraan syif dan tetapan gerai terus di pelayar (`localStorage`) supaya mudah disemak semula bila-bila masa tanpa memerlukan log masuk atau pangkalan data luar.

---

## How to Use

Ikuti 4 langkah mudah ini setiap kali mahu menutup kiraan syif:

1. **Pilih Syif & Masukkan Jualan QR**
   - Pilih syif semasa (**Pagi**, **Petang**, atau **Malam**).
   - Masukkan jumlah wang masuk pada aplikasi DuitNow QR / e-Wallet ke dalam ruangan **Jualan QR**.

2. **Masukkan Tunai Fizikal & Modal Awal**
   - Kira wang tunai di dalam laci dan masukkan jumlahnya ke dalam ruangan **Tunai Fizikal** (atau tekan **Kira Pecahan Wang** untuk mengira mengikut kepingan wang kertas RM100–RM1 dan syiling).
   - Tekan **Ubah** pada bahagian *Modal Awal* jika mahu melaraskan nilai modal awal atau *Jangkaan Tunai POS*.
   - Tekan butang **Teruskan ke Ringkasan**.

3. **Semak & Tutup Kiraan**
   - Semak **Jumlah QR**, **Jumlah Tunai Jualan**, dan **Jumlah Jualan** keseluruhan.
   - Lihat kotak **Status Tunai** untuk memastikan baki seimbang atau semak jumlah *Short / Lebih*, dan masukkan **Catatan Syif** jika ada penjelasan.
   - Tekan **Sahkan & Tutup Kiraan** untuk merekodkan kiraan tersebut.

4. **Semak Sejarah & Tetapan Gerai**
   - Di telefon, tekan ikon **Sejarah** di penjuru atas kiri untuk melihat semua rekod lepas atau memadam rekod lama. Di komputer, senarai sejarah dipaparkan terus di panel sebelah kanan.
   - Tekan **Tetapan** untuk menukar nama gerai, modal awal lalai, dan syif lalai.

---

## Cara Jalankan Secara Tempatan (Untuk Pembangun)

```bash
# 1. Pasang pakej yang diperlukan
npm install

# 2. Jalankan pelayan pembangunan (port 3000)
npm run dev

# 3. Bina versi produksi
npm run build
```

> **Nota Simpanan Data**: Semua rekod kiraan dan tetapan gerai disimpan secara tempatan di pelayar (`localStorage`) tanpa sambungan ke pangkalan data luar.
