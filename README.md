# MatriksLab: Kalkulator Aljabar Linear

Proyek akhir mata kuliah Aljabar Linear, S1 Teknik Informatika.

## Teknologi
HTML5, CSS3, JavaScript Vanilla, GitHub Pages. Tanpa library.

## Fitur
- RREF (Gauss-Jordan) hingga 8×8
- Determinan (eliminasi Gauss) hingga 8×8
- Invers ([A | I]) hingga 8×8, dengan verifikasi A × A⁻¹
- SPL hingga 4 persamaan dan 5 variabel: tunggal, tanpa solusi, atau parametrik

## Akurasi
Semua angka disimpan sebagai pecahan eksak buatan sendiri (bila melewati batas akurat, muncul pesan galat), sehingga tidak perlu toleransi floating point.
Desimal hanya untuk tampilan (10 angka penting). Partial pivoting memilih nilai mutlak terbesar.

## Struktur
- `js/matrix.js`: pecahan, operasi baris, perkalian matriks
- `js/rref.js`, `determinant.js`, `inverse.js`, `linear-system.js`: algoritma
- `js/app.js`: antarmuka
- `tests/test.js`: pengujian

## Menjalankan
Buka `index.html` di browser. Pengujian (opsional, perlu Node.js): `node tests/test.js`

## Deploy ke GitHub Pages
1. Buat repository publik, misalnya `project-aljabar-linear`.
2. Unggah isi folder ini sehingga `index.html` berada di akar repository.
3. Settings → Pages → Deploy from a branch → `main`, folder `/ (root)` → Save.
4. Akses `https://USERNAME.github.io/project-aljabar-linear/`.
