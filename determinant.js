// Eliminasi Gauss menjadi matriks segitiga atas.
function calculateDeterminant(A) {
  if (A.length !== A[0].length) {
    throw new Error('Determinan hanya untuk matriks persegi.');
  }

  let M = cloneMatrix(A);
  let n = M.length;
  let steps = [];
  let tanda = 1;

  for (let c = 0; c < n; c++) {
    let p = findPivotRow(M, c, c);

    if (p === -1) {
      let alasan = 'Kolom ' + (c + 1) + ' tidak memiliki pivot, sehingga matriks singular dan det = 0.';
      return { value: frac(0), steps: steps, reason: alasan };
    }

    // Setiap tukar baris membalik tanda determinan.
    if (p !== c) {
      swapRows(M, c, p);
      tanda = -tanda;
      saveStep(steps, 'B' + (c + 1) + ' ↔ B' + (p + 1) + ' (tanda determinan berubah)', M, c, c);
    }

    // Nolkan elemen di bawah diagonal.
    for (let i = c + 1; i < n; i++) {
      if (isZero(M[i][c])) {
        continue;
      }

      let k = neg(div(M[i][c], M[c][c]));
      addMultipleRow(M, i, c, k);
      saveStep(steps, 'B' + (i + 1) + ' ← B' + (i + 1) + ' + (' + toFraction(k) + ') × B' + (c + 1), M, i, c);
    }
  }

  // Determinan = tanda x hasil kali diagonal.
  let value = frac(tanda);
  let faktor = '';

  for (let i = 0; i < n; i++) {
    value = mul(value, M[i][i]);
    faktor = faktor + ' × (' + toFraction(M[i][i]) + ')';
  }

  let alasan = 'det(A) = (' + tanda + ')' + faktor + ' (tanda tukar baris × hasil kali diagonal).';
  return { value: value, steps: steps, reason: alasan };
}
