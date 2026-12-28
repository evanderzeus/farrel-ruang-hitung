# Proyek Farrel : Ruang Hitung Aljabar Linear

Proyek akhir mata kuliah Aljabar Linear, S1 Teknik Informatika.

## Teknologi
HTML5, CSS3, JavaScript Vanilla, GitHub Pages. Tanpa library.

## Fitur
- MEBT (Gauss-Jordan) hingga 8×8
- Determinan (eliminasi Gauss) hingga 8×8
- Invers ([A | I]) hingga 8×8, dengan verifikasi A × A⁻¹
- SPL hingga 4 persamaan dan 5 variabel: tunggal, tanpa solusi, atau parametrik

## Akurasi
Semua angka disimpan sebagai pecahan eksak buatan sendiri.
Desimal hanya untuk tampilan (10 angka penting).

## Struktur
- `js/matrix.js`: pecahan, operasi baris, perkalian matriks
- `js/mebt.js`, `determinant.js`, `inverse.js`, `linear-system.js`: algoritma
- `js/app.js`: antarmuka
- `tests/test.js`: pengujian
