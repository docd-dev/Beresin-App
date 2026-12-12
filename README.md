# Beresin — Everyday Problem Solver with AI

Aplikasi asisten harian berbasis kecerdasan buatan (AI) multimodal untuk membantu mahasiswa, pekerja muda, dan keluarga mengatur tiga persoalan rutin sehari-hari: mencatat struk belanja & patungan, merencanakan masakan dari isi kulkas, serta menyusun prioritas tugas rumah tangga.

---

## Deskripsi Proyek (Submission Brief)

### Problem Statement
Dalam rutinitas sehari-hari, banyak orang mengalami tiga hambatan praktis yang menyita waktu dan uang:
1. **Struk belanja menumpuk tanpa tercatat** sehingga pengeluaran harian sulit dipantau dan pembagian patungan (*split bill*) sering merepotkan.
2. **Bahan makanan di kulkas sering terbuang** karena bingung mengolah bahan tersisa atau tidak tahu bahan tambahan apa saja yang benar-benar perlu dibeli.
3. **Daftar tugas harian berantakan** di catatan kertas atau pesan acak, sehingga pekerjaan penting sering tertunda.

**Target Pengguna:** Mahasiswa, pekerja muda, dan rumah tangga yang membutuhkan asisten praktis tanpa proses login atau konfigurasi rumit.

### Solution & Features
**Beresin** memanfaatkan kemampuan multimodal, *system instructions*, dan *structured outputs* pada model Gemini melalui Google AI Studio:

1. **Catat Struk & Patungan (`Receipt & Split Bill`)**
   - Mengunggah foto struk belanja atau mengetik catatan pengeluaran cepat.
   - AI mengekstrak nama toko, tanggal, daftar item, kategori pengeluaran, pajak, total tagihan, pembagian porsi patungan per orang, serta saran penghematan spesifik.
2. **Resep Isi Kulkas (`Fridge to Meal Plan`)**
   - Mengunggah foto bahan dapur/kulkas atau daftar bahan tersisa.
   - AI mengenali bahan yang tersedia, menyusun 3 rekomendasi masakan rumahan praktis lengkap dengan estimasi waktu masak, langkah ringkas, daftar bahan kurang beserta estimasi biayanya, serta tombol satu klik untuk menambahkan bahan belanja ke daftar tugas.
3. **Prioritas Tugas Harian (`Daily Task Priority`)**
   - Mengunggah foto catatan tulisan tangan atau menempel daftar tugas acak.
   - AI menyusunnya berdasarkan kuadran prioritas (*Penting & Mendesak*, *Terjadwal*, *Cepat <10m*, *Bisa Ditunda*), estimasi durasi, jam terbaik, dan langkah pertama agar pengguna bisa langsung bergerak.
4. **Buku Kas & Ekspor CSV (`Expense Ledger`)**
   - Seluruh catatan tersimpan otomatis di peramban (`localStorage`) lengkap dengan pencarian, filter kategori, dan ekspor CSV tanpa login/paywall.

---

## Arsitektur Teknis

- **Model & SDK:** Gemini (`gemini-4-hydrogen`) melalui `@google/genai` SDK di server Express.
- **Kemampuan AI:** Multimodal (*image + text*), *system instructions* khusus per domain, serta *structured outputs* (`responseMimeType: "application/json"` + `responseSchema`).
- **Frontend:** React, TypeScript, Tailwind CSS.
- **Backend & Hosting:** Express (`server.ts`) siap *Deploy to Cloud Run* via Google AI Studio.

---

## Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env` dan isi `GEMINI_API_KEY`.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan mode pengembangan:
   ```bash
   npm run dev
   ```
4. Untuk build produksi & menjalankan server:
   ```bash
   npm run build
   npm start
   ```
