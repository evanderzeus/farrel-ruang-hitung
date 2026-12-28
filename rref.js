// Menyimpan satu langkah OBE untuk ditampilkan di layar.
function saveStep(steps, operasi, M, baris, kolom) {
  steps.push({
    op: operasi,
    matrix: cloneMatrix(M),
    pivot: [baris, kolom]
  });
}

// Metode Gauss-Jordan.
// pivotLimit = banyak kolom yang boleh menjadi pivot (dipakai untuk [A|I] dan [A|b]).
function calculateRREF(A, pivotLimit = A[0].length) {
  let M = cloneMatrix(A);
  let steps = [];
  let pivots = [];
  let r = 0;

  for (let c = 0; c < pivotLimit && r < M.length; c++) {
    let p = findPivotRow(M, c, r);

    // Kolom ini tidak punya pivot.
    if (p === -1) {
      continue;
    }

    // Langkah 1: tukar baris jika perlu.
    if (p !== r) {
      swapRows(M, r, p);
      saveStep(steps, 'B' + (r + 1) + ' ↔ B' + (p + 1), M, r, c);
    }

    // Langkah 2: jadikan pivot bernilai 1.
    if (!isOne(M[r][c])) {
      let k = div(frac(1), M[r][c]);
      multiplyRow(M, r, k);
      saveStep(steps, 'B' + (r + 1) + ' ← (' + toFraction(k) + ') × B' + (r + 1), M, r, c);
    }

    // Langkah 3: nolkan elemen lain di kolom pivot.
    for (let i = 0; i < M.length; i++) {
      if (i === r || isZero(M[i][c])) {
        continue;
      }

      let k = neg(M[i][c]);
      addMultipleRow(M, i, r, k);
      saveStep(steps, 'B' + (i + 1) + ' ← B' + (i + 1) + ' + (' + toFraction(k) + ') × B' + (r + 1), M, i, c);
    }

    pivots.push(c);
    r++;
  }

  return { matrix: M, steps: steps, pivots: pivots };
}
