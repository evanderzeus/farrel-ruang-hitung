// Aritmetika pecahan buatan sendiri dan operasi dasar matriks.
// Pecahan disimpan sebagai { n: pembilang, d: penyebut } berupa bilangan bulat, jadi hasilnya eksak.
const LIMIT = 9007199254740991; // batas bilangan bulat yang masih akurat di JavaScript

// Menolak angka yang terlalu besar agar hasil tidak salah diam-diam.
function checkLimit(x) {
  if (x > LIMIT || x < -LIMIT) {
    throw new Error('Angka terlalu besar untuk dihitung secara akurat. Gunakan angka lebih kecil atau matriks lebih kecil.');
  }

  return x;
}
// Algoritma Euclid untuk mencari FPB.
function gcd(a, b) {
  while (b !== 0) {
    let sisa = a % b;
    a = b;
    b = sisa;
  }

  if (a < 0) {
    return -a;
  }

  return a;
}

// Membuat pecahan n/d yang sudah disederhanakan.
function frac(n, d = 1) {
  if (d === 0) {
    throw new Error('Pembagian dengan nol.');
  }

  if (d < 0) {
    n = -n;
    d = -d;
  }

  let fpb = gcd(n, d);
  let pembilang = n / fpb + 0;
  let penyebut = d / fpb;

  return { n: pembilang, d: penyebut };
}

// Menjumlahkan dua pecahan.
function add(a, b) {
  let fpb = gcd(a.d, b.d);
  let kiri = checkLimit(a.n * (b.d / fpb));
  let kanan = checkLimit(b.n * (a.d / fpb));
  let pembilang = checkLimit(kiri + kanan);
  let penyebut = checkLimit(a.d * (b.d / fpb));

  return frac(pembilang, penyebut);
}

// Mengalikan dua pecahan.
function mul(a, b) {
  // Sederhanakan silang dulu agar angkanya tetap kecil.
  let x = frac(a.n, b.d);
  let y = frac(b.n, a.d);
  let pembilang = checkLimit(x.n * y.n);
  let penyebut = checkLimit(x.d * y.d);

  return frac(pembilang, penyebut);
}

// Membagi pecahan a dengan b (dikali kebalikannya).
function div(a, b) {
  if (b.n === 0) {
    throw new Error('Pembagian dengan nol.');
  }

  let kebalikan = frac(b.d, b.n);
  return mul(a, kebalikan);
}

// Membalik tanda pecahan.
function neg(a) {
  return { n: -a.n, d: a.d };
}

// Nilai mutlak pecahan.
function absolute(a) {
  if (a.n < 0) {
    return neg(a);
  }

  return a;
}

// Mengecek apakah pecahan bernilai 0.
function isZero(a) {
  return a.n === 0;
}

// Mengecek apakah pecahan bernilai 1.
function isOne(a) {
  return a.n === 1 && a.d === 1;
}

// Apakah |a| lebih besar dari |b|?
function absGreater(a, b) {
  let x = absolute(a);
  let y = absolute(b);
  return x.n * y.d > y.n * x.d;
}

// Mengubah teks angka tanpa garis miring, misalnya "-2.5", menjadi pecahan.
function readNumber(teks) {
  let tanda = 1;

  if (teks[0] === '-') {
    tanda = -1;
  }

  let tanpaTanda = teks.replace(/^[+-]/, '');
  let bagian = tanpaTanda.split('.');
  let bulat = bagian[0];
  let desimal = '';

  if (bagian.length === 2) {
    desimal = bagian[1];
  }

  let skala = 1;

  for (let i = 0; i < desimal.length; i++) {
    skala = skala * 10;
  }

  let pembilang = tanda * checkLimit(Number(bulat + desimal));
  return frac(pembilang, checkLimit(skala));
}

// Menerima "5", "-2.5", "2,5", atau "3/4". Kotak kosong dianggap 0.
function parseValue(input) {
  let teks = String(input).trim().replace(/,/g, '.');

  if (teks === '') {
    return frac(0);
  }

  let bagian = teks.split('/');
  let polaAngka = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;
  let valid = bagian.length <= 2;

  for (let i = 0; i < bagian.length; i++) {
    if (!polaAngka.test(bagian[i])) {
      valid = false;
    }
  }

  if (!valid) {
    throw new Error('"' + input + '" bukan angka yang valid.');
  }

  if (bagian.length === 2) {
    return div(readNumber(bagian[0]), readNumber(bagian[1]));
  }

  return readNumber(bagian[0]);
}

// Mengubah pecahan menjadi teks, misalnya "3/4".
function toFraction(a) {
  if (a.d === 1) {
    return String(a.n);
  }

  return a.n + '/' + a.d;
}

// Mengubah pecahan menjadi teks desimal.
function toDecimal(a) {
  let hasil = a.n / a.d;
  return String(Number(hasil.toPrecision(10)));
}

// Membuat matriks rows x cols berisi nol.
function createMatrix(rows, cols) {
  let M = [];

  for (let i = 0; i < rows; i++) {
    M[i] = [];

    for (let j = 0; j < cols; j++) {
      M[i][j] = frac(0);
    }
  }

  return M;
}

// Menyalin matriks, agar tiap langkah menyimpan "foto" matriksnya sendiri.
function cloneMatrix(M) {
  let salinan = createMatrix(M.length, M[0].length);

  for (let i = 0; i < M.length; i++) {
    for (let j = 0; j < M[0].length; j++) {
      salinan[i][j] = M[i][j];
    }
  }

  return salinan;
}

// Membuat matriks identitas n x n.
function identityMatrix(n) {
  let I = createMatrix(n, n);

  for (let i = 0; i < n; i++) {
    I[i][i] = frac(1);
  }

  return I;
}

// OBE 1: tukar baris a dan b.
function swapRows(M, a, b) {
  let sementara = M[a];
  M[a] = M[b];
  M[b] = sementara;
}

// OBE 2: kalikan baris r dengan k.
function multiplyRow(M, r, k) {
  for (let j = 0; j < M[r].length; j++) {
    M[r][j] = mul(M[r][j], k);
  }
}

// OBE 3: baris target = baris target + k x baris sumber.
function addMultipleRow(M, target, sumber, k) {
  for (let j = 0; j < M[target].length; j++) {
    let tambahan = mul(k, M[sumber][j]);
    M[target][j] = add(M[target][j], tambahan);
  }
}

// Perkalian matriks A x B, dipakai untuk verifikasi invers.
function matrixMultiplication(A, B) {
  if (A[0].length !== B.length) {
    throw new Error('Ukuran matriks tidak cocok.');
  }

  let C = createMatrix(A.length, B[0].length);

  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B[0].length; j++) {
      for (let k = 0; k < B.length; k++) {
        C[i][j] = add(C[i][j], mul(A[i][k], B[k][j]));
      }
    }
  }

  return C;
}

// Partial pivoting: cari nilai mutlak terbesar di kolom col.
// Hasilnya -1 jika semua elemennya nol.
function findPivotRow(M, col, mulai) {
  let terbaik = -1;

  for (let i = mulai; i < M.length; i++) {
    if (isZero(M[i][col])) {
      continue;
    }

    if (terbaik === -1 || absGreater(M[i][col], M[terbaik][col])) {
      terbaik = i;
    }
  }

  return terbaik;
}

// Menempelkan matriks B di kanan matriks A.
function augmentMatrix(A, B) {
  let kolomA = A[0].length;
  let M = createMatrix(A.length, kolomA + B[0].length);

  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < kolomA; j++) {
      M[i][j] = A[i][j];
    }

    for (let j = 0; j < B[0].length; j++) {
      M[i][kolomA + j] = B[i][j];
    }
  }

  return M;
}
