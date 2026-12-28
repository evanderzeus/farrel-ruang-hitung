const PARAMETER = ['r', 's', 't', 'u', 'v'];

// Mencari baris [0 0 ... 0 | c] dengan c bukan nol. Hasilnya -1 jika tidak ada.
function findContradiction(M, n) {
  for (let i = 0; i < M.length; i++) {
    let semuaNol = true;

    for (let j = 0; j < n; j++) {
      if (!isZero(M[i][j])) {
        semuaNol = false;
      }
    }

    if (semuaNol && !isZero(M[i][n])) {
      return i;
    }
  }

  return -1;
}

// A berukuran m x n, b berisi m konstanta.
function solveLinearSystem(A, b) {
  let n = A[0].length;
  let kolomB = [];

  for (let i = 0; i < b.length; i++) {
    kolomB[i] = [b[i]];
  }

  let augmented = augmentMatrix(A, kolomB);
  let rref = calculateRREF(augmented, n);
  let hasil = { augmented: augmented, steps: rref.steps, matrix: rref.matrix };

  // Kemungkinan 1: tidak ada solusi.
  let barisSalah = findContradiction(rref.matrix, n);

  if (barisSalah !== -1) {
    hasil.type = 'none';
    hasil.row = barisSalah + 1;
    hasil.constant = rref.matrix[barisSalah][n];
    return hasil;
  }

  // Kolom tanpa pivot adalah variabel bebas.
  let free = [];

  for (let j = 0; j < n; j++) {
    if (!rref.pivots.includes(j)) {
      free.push(j);
    }
  }

  // Setiap variabel = konstanta + (koefisien x parameter).
  let solution = [];

  for (let j = 0; j < n; j++) {
    let baris = rref.pivots.indexOf(j);
    let constant = frac(0);
    let terms = [];

    if (baris === -1) {
      // Variabel bebas: nilainya adalah parameter itu sendiri.
      terms.push({ coef: frac(1), param: PARAMETER[free.indexOf(j)] });
    } else {
      constant = rref.matrix[baris][n];

      for (let k = 0; k < free.length; k++) {
        // Pindah ruas, sehingga tandanya berubah.
        let coef = neg(rref.matrix[baris][free[k]]);

        if (!isZero(coef)) {
          terms.push({ coef: coef, param: PARAMETER[k] });
        }
      }
    }

    solution[j] = { constant: constant, terms: terms };
  }

  // Kemungkinan 2 dan 3: tak hingga atau tunggal.
  if (free.length > 0) {
    hasil.type = 'infinite';
  } else {
    hasil.type = 'unique';
  }

  hasil.free = free;
  hasil.names = PARAMETER;
  hasil.solution = solution;
  return hasil;
}

// Mengubah solusi menjadi teks, misalnya "2 − (3)r".
function formatExpression(solusi, format = toFraction) {
  let teks = '';

  if (!isZero(solusi.constant)) {
    teks = format(solusi.constant);
  }

  for (let i = 0; i < solusi.terms.length; i++) {
    let coef = solusi.terms[i].coef;
    let param = solusi.terms[i].param;
    let negatif = coef.n < 0;
    let nilai = absolute(coef);
    let suku = param;

    if (!isOne(nilai)) {
      suku = '(' + format(nilai) + ')' + param;
    }

    if (teks === '') {
      if (negatif) {
        teks = '−' + suku;
      } else {
        teks = suku;
      }
    } else if (negatif) {
      teks = teks + ' − ' + suku;
    } else {
      teks = teks + ' + ' + suku;
    }
  }

  if (teks === '') {
    return '0';
  }

  return teks;
}
