// Mengubah [A | I] menjadi [I | invers A].
function calculateInverse(A) {
  let n = A.length;

  if (n !== A[0].length) {
    throw new Error('Invers hanya untuk matriks persegi.');
  }

  let augmented = augmentMatrix(A, identityMatrix(n));
  let hasil = calculateRREF(augmented, n);
  let rank = hasil.pivots.length;

  // Pivot kurang dari n berarti matriks singular.
  if (rank < n) {
    return { inverse: null, augmented: augmented, steps: hasil.steps, rank: rank };
  }

  // Ambil bagian kanan sebagai invers.
  let inverse = createMatrix(n, n);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      inverse[i][j] = hasil.matrix[i][n + j];
    }
  }

  // Verifikasi: A x invers harus menghasilkan matriks identitas.
  let check = matrixMultiplication(A, inverse);

  return { inverse: inverse, augmented: augmented, steps: hasil.steps, rank: rank, check: check };
}
