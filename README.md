# Kiraan Jualan Gerai

Aplikasi web ringkas dan mesra telefon untuk membantu peniaga gerai mengira serta menutup jualan harian mengikut tarikh dan syif dengan cepat dan tepat.

---

## Link URL

Akses dan gunakan aplikasi secara terus di pelayar telefon atau komputer melalui pautan ini:

- **URL Aplikasi**: https://ais-pre-2oldrfi5tzeghz2wr4liu6-409711950562.asia-southeast1.run.app
- **[Buka Kiraan Jualan Gerai](https://ais-pre-2oldrfi5tzeghz2wr4liu6-409711950562.asia-southeast1.run.app)**

---

## Purpose

Tujuan aplikasi **Kiraan Jualan Gerai** adalah untuk memudahkan peniaga kecil, juruwang, dan pemilik gerai melakukan penutupan kiraan akhir syif dan memantau hasil jualan mengikut setiap hari tarikh tanpa perlu mengira secara manual:

- **Kiraan Ikut Setiap Hari & Tarikh**: Pilih mana-mana tarikh (*Hari Ini*, *Semalam*, atau kalendar) untuk merekod dan melihat jumlah jualan harian (QR, Tunai, dan status baki) bagi setiap hari.
- **Asingkan Modal Awal secara automatik**: Menolak jumlah *Modal Awal* daripada wang tunai fizikal di dalam laci untuk mendapatkan jualan tunai bersih sebenar.
- **Gabungkan Jualan QR & Tunai**: Mengira jumlah jualan keseluruhan daripada bayaran digital (DuitNow QR / e-Wallet) dan tunai fizikal dalam satu paparan ringkas.
- **Kesan Beza Tunai (Short / Lebih / Seimbang)**: Membandingkan tunai jualan sebenar dengan jangkaan sistem/POS supaya sebarang kekurangan (*Short*) atau lebihan (*Lebih*) dapat dikesan serta dicatat sebelum syif ditutup.
- **Simpanan Peranti & Sandaran Awan Firebase**: Rekod disimpan di pelayar dan boleh disegerakkan terus ke Cloud Firestore apabila anda log masuk dengan akaun Google.

---

## How to Use

Ikuti 4 langkah mudah ini setiap kali mahu menutup kiraan syif:

1. **Pilih Tarikh & Syif**
   - Pilih tarikh kiraan (**Hari Ini**, **Semalam**, atau pilih tarikh pada kalendar) serta syif (**Pagi**, **Petang**, atau **Malam**).
   - Masukkan jumlah wang masuk pada aplikasi DuitNow QR / e-Wallet ke dalam ruangan **Jualan QR**.

2. **Masukkan Tunai Fizikal & Modal Awal**
   - Kira wang tunai di dalam laci dan masukkan jumlahnya ke dalam ruangan **Tunai Fizikal** (atau tekan **Kira Pecahan Wang** untuk mengira mengikut kepingan wang kertas RM100–RM1 dan syiling).
   - Tekan **Ubah** pada bahagian *Modal Awal* jika mahu melaraskan nilai modal awal atau *Jangkaan Tunai POS*.
   - Tekan butang **Teruskan ke Ringkasan**.

3. **Semak & Tutup Kiraan**
   - Semak **Jumlah QR**, **Jumlah Tunai Jualan**, dan **Jumlah Jualan** keseluruhan bagi tarikh tersebut.
   - Lihat kotak **Status Tunai** untuk memastikan baki seimbang atau semak jumlah *Short / Lebih*, dan masukkan **Catatan Syif** jika ada penjelasan.
   - Tekan **Sahkan & Tutup Kiraan** untuk merekodkan kiraan tersebut.

4. **Semak Kiraan Mengikut Tarikh & Sejarah**
   - Gunakan panel **Kiraan Ikut Setiap Tarikh** dan penapis tarikh (**Semua Tarikh**, **Hari Ini**, atau pemilih tarikh) untuk menyemak jumlah jualan setiap hari dan semua rekod syif pada tarikh tersebut.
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

> **Nota Firebase**: Aplikasi ini menyokong Google Sign-In dan Cloud Firestore (`firebase-applet-config.json` & `firestore.rules`) di rantau `asia-southeast1` untuk menyimpan rekod kiraan syif dan tetapan gerai anda.
