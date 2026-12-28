// Bagian tampilan. Semua perhitungan ada di file JS yang lain.

const MODULES = {
  rref: {
    title: 'Reduksi matriks (MEBT)',
    rows: 3, cols: 4, maxRows: 8, maxCols: 8, square: false,
    example: [[0, 2, 1, 4], [1, 1, 1, 6], [2, 1, -1, 1]]
  },
  det: {
    title: 'Determinan',
    rows: 3, cols: 3, maxRows: 8, maxCols: 8, square: true,
    example: [[0, 2, 1], [1, 3, 2], [2, 1, 4]]
  },
  inv: {
    title: 'Invers matriks',
    rows: 3, cols: 3, maxRows: 8, maxCols: 8, square: true,
    example: [[2, 1, 1], [1, 3, 2], [1, 0, 0]]
  },
  spl: {
    title: 'Sistem persamaan linear',
    rows: 3, cols: 3, maxRows: 4, maxCols: 5, square: false,
    example: [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]
  }
};

let currentModule = 'rref';
let lastResult = null;

// Jalan pintas untuk mengambil elemen HTML lewat id.
function getElement(id) {
  return document.getElementById(id);
}

// ===== INPUT =====

// Mengisi pilihan angka 1 sampai maksimal pada dropdown ukuran.
function fillSizeOptions(select, maksimal, terpilih) {
  select.innerHTML = '';

  for (let i = 1; i <= maksimal; i++) {
    let option = document.createElement('option');
    option.textContent = i;
    select.appendChild(option);
  }

  select.value = terpilih;
}

// Membuat label dan dropdown ukuran matriks.
function createSizeControl(id, label, maksimal, terpilih) {
  let pembungkus = document.createElement('label');
  let select = document.createElement('select');

  select.id = id;
  fillSizeOptions(select, maksimal, terpilih);
  pembungkus.append(label + ' ', select, ' ');
  getElement('sizes').appendChild(pembungkus);
}

// Berpindah ke modul yang dipilih pengguna.
function selectModule(nama) {
  currentModule = nama;
  let modul = MODULES[nama];
  let tombol = document.querySelectorAll('[data-module]');

  for (let i = 0; i < tombol.length; i++) {
    tombol[i].setAttribute('aria-pressed', tombol[i].dataset.module === nama);
  }

  getElement('title').textContent = modul.title;
  getElement('sizes').innerHTML = '';

  if (modul.square) {
    createSizeControl('rows', 'Ordo', modul.maxRows, modul.rows);
  } else if (nama === 'spl') {
    createSizeControl('rows', 'Persamaan', modul.maxRows, modul.rows);
    createSizeControl('cols', 'Variabel', modul.maxCols, modul.cols);
  } else {
    createSizeControl('rows', 'Baris', modul.maxRows, modul.rows);
    createSizeControl('cols', 'Kolom', modul.maxCols, modul.cols);
  }

  getElement('grid').innerHTML = '';
  buildGrid();
}

// Membaca teks semua kotak input sebagai array 2 dimensi.
function readGrid() {
  let baris = document.querySelectorAll('#grid tr[data-row]');
  let data = [];

  for (let i = 0; i < baris.length; i++) {
    let kotak = baris[i].querySelectorAll('input');
    data[i] = [];

    for (let j = 0; j < kotak.length; j++) {
      data[i][j] = kotak[j].value;
    }
  }

  return data;
}

// Membuat judul kolom x1, x2, ..., b untuk SPL.
function createHeader(table, cols) {
  let tr = table.insertRow();

  for (let j = 1; j <= cols; j++) {
    tr.insertCell().textContent = 'x' + j;
  }

  tr.insertCell().textContent = 'b';
}

// Membuat kotak input. Isi lama tetap dipertahankan saat ukuran diubah.
function buildGrid(contoh) {
  let spl = currentModule === 'spl';
  let lama = readGrid();
  let rows = Number(getElement('rows').value);
  let cols = rows;

  if (!MODULES[currentModule].square) {
    cols = Number(getElement('cols').value);
  }

  let totalKolom = cols;

  if (spl) {
    totalKolom = cols + 1;
  }

  let table = document.createElement('table');
  table.className = 'matrix';

  if (spl) {
    createHeader(table, cols);
  }

  for (let i = 0; i < rows; i++) {
    let tr = table.insertRow();
    tr.dataset.row = i;

    for (let j = 0; j < totalKolom; j++) {
      let td = tr.insertCell();
      let input = document.createElement('input');
      let kolomKonstanta = spl && j === cols;

      input.maxLength = 12;
      input.placeholder = '0';
      input.setAttribute('aria-label', 'Baris ' + (i + 1) + ' kolom ' + (j + 1));

      if (kolomKonstanta) {
        td.className = 'bar';
        input.setAttribute('aria-label', 'Konstanta persamaan ' + (i + 1));
      }

      if (contoh) {
        input.value = contoh[i][j];
      } else if (i < lama.length) {
        let kolomLama = lama[i].length;

        if (spl) {
          kolomLama = kolomLama - 1;
        }

        if (kolomKonstanta) {
          input.value = lama[i][kolomLama];
        } else if (j < kolomLama) {
          input.value = lama[i][j];
        }
      }

      td.appendChild(input);
    }
  }

  getElement('grid').innerHTML = '';
  getElement('grid').appendChild(table);
  clearResult();
}

// Menghapus hasil lama saat input berubah.
function clearResult() {
  lastResult = null;
  getElement('result').innerHTML = '<p class="muted">Isi matriks lalu tekan Hitung.</p>';
}

// ===== TAMPILAN HASIL =====

// Mengikuti pilihan format: pecahan atau desimal.
function showValue(nilai) {
  if (getElement('format').value === 'decimal') {
    return toDecimal(nilai);
  }

  return toFraction(nilai);
}

// Menampilkan pecahan sekaligus desimalnya.
function showBoth(nilai) {
  if (nilai.d === 1) {
    return toFraction(nilai);
  }

  return toFraction(nilai) + ' ≈ ' + toDecimal(nilai);
}

// garis = nomor kolom yang diberi garis pemisah, pivot = [baris, kolom].
function matrixHTML(M, garis = -1, pivot = [], format = showValue) {
  let html = '<div class="scroll"><table class="matrix">';

  for (let i = 0; i < M.length; i++) {
    html += '<tr>';

    for (let j = 0; j < M[i].length; j++) {
      let kelas = '';

      if (j === garis) {
        kelas = 'bar';
      }

      if (i === pivot[0] && j === pivot[1]) {
        kelas = kelas + ' pivot';
      }

      html += '<td class="' + kelas + '">' + format(M[i][j]) + '</td>';
    }

    html += '</tr>';
  }

  html += '</table></div>';
  return html;
}

// Menyusun daftar langkah OBE beserta matriksnya.
function stepsHTML(steps, garis) {
  if (steps.length === 0) {
    return '<h3>Langkah-langkah</h3><p>Tidak diperlukan operasi baris.</p>';
  }

  let html = '<h3>Langkah-langkah (' + steps.length + ' operasi)</h3><ol>';

  for (let i = 0; i < steps.length; i++) {
    html += '<li><p class="op">' + steps[i].op + '</p>';
    html += matrixHTML(steps[i].matrix, garis, steps[i].pivot);
    html += '</li>';
  }

  html += '</ol>';
  return html;
}

// Menyusun tampilan hasil MEBT.
function rrefHTML(A, hasil) {
  let html = '<h3>Matriks awal</h3>' + matrixHTML(A);
  html += '<h3>Hasil MEBT</h3>' + matrixHTML(hasil.matrix);
  html += '<p>Rank = ' + hasil.pivots.length + '</p>';
  html += stepsHTML(hasil.steps);
  return html;
}

// Menyusun tampilan hasil determinan.
function determinantHTML(A, hasil) {
  let html = '<p class="answer">det(A) = ' + showBoth(hasil.value) + '</p>';
  html += '<p>' + hasil.reason + '</p>';
  html += '<h3>Matriks awal</h3>' + matrixHTML(A);
  html += stepsHTML(hasil.steps);
  return html;
}

// Menyusun tampilan hasil invers.
function inverseHTML(A, hasil) {
  let n = A.length;
  let html = '<h3>Matriks awal A</h3>' + matrixHTML(A);

  if (hasil.inverse === null) {
    html += '<p class="answer">Invers tidak tersedia</p>';
    html += '<p>Matriks singular: rank ' + hasil.rank + ' lebih kecil dari ordo ' + n + '.</p>';
  } else {
    html += '<h3>Invers (pecahan)</h3>' + matrixHTML(hasil.inverse, -1, [], toFraction);
    html += '<h3>Invers (desimal)</h3>' + matrixHTML(hasil.inverse, -1, [], toDecimal);
    html += '<h3>Verifikasi A × A⁻¹ = I</h3>' + matrixHTML(hasil.check);
  }

  html += '<h3>Matriks augmented [A | I]</h3>' + matrixHTML(hasil.augmented, n);
  html += stepsHTML(hasil.steps, n);
  return html;
}

// Menyusun tampilan hasil SPL.
function linearSystemHTML(A, hasil) {
  let n = A[0].length;
  let html = '<h3>Matriks augmented [A | b]</h3>' + matrixHTML(hasil.augmented, n);

  if (hasil.type === 'none') {
    html += '<p class="answer">Tidak memiliki solusi</p>';
    html += '<p>Baris ' + hasil.row + ' menyatakan 0 = ' + showBoth(hasil.constant) + ', sebuah kontradiksi.</p>';
  } else if (hasil.type === 'unique') {
    html += '<p class="answer">Solusi tunggal</p><ul>';

    for (let j = 0; j < n; j++) {
      html += '<li>x' + (j + 1) + ' = ' + showBoth(hasil.solution[j].constant) + '</li>';
    }

    html += '</ul>';
  } else {
    html += '<p class="answer">Tak hingga banyak solusi</p>';

    for (let k = 0; k < hasil.free.length; k++) {
      html += '<p>Variabel bebas: x' + (hasil.free[k] + 1) + ' = ' + hasil.names[k] + ', ' + hasil.names[k] + ' ∈ ℝ</p>';
    }

    html += '<ul>';

    for (let j = 0; j < n; j++) {
      html += '<li>x' + (j + 1) + ' = ' + formatExpression(hasil.solution[j], showValue) + '</li>';
    }

    html += '</ul>';
  }

  html += stepsHTML(hasil.steps, n);
  return html;
}

// Memilih tampilan hasil sesuai modul.
function render() {
  let modul = lastResult.module;
  let A = lastResult.A;
  let hasil = lastResult.hasil;
  let html = '';

  if (modul === 'rref') {
    html = rrefHTML(A, hasil);
  } else if (modul === 'det') {
    html = determinantHTML(A, hasil);
  } else if (modul === 'inv') {
    html = inverseHTML(A, hasil);
  } else {
    html = linearSystemHTML(A, hasil);
  }

  getElement('result').innerHTML = html;
}

// ===== TOMBOL =====

// Mengubah isi kotak input menjadi matriks pecahan.
function readMatrix() {
  let teks = readGrid();
  let M = [];

  for (let i = 0; i < teks.length; i++) {
    M[i] = [];

    for (let j = 0; j < teks[i].length; j++) {
      M[i][j] = parseValue(teks[i][j]);
    }
  }

  return M;
}

// Tombol Hitung: baca input, jalankan algoritma, tampilkan hasil.
function calculate() {
  try {
    let A = readMatrix();
    let hasil;

    if (currentModule === 'rref') {
      hasil = calculateRREF(A);
    } else if (currentModule === 'det') {
      hasil = calculateDeterminant(A);
    } else if (currentModule === 'inv') {
      hasil = calculateInverse(A);
    } else {
      let b = [];

      for (let i = 0; i < A.length; i++) {
        // Ambil kolom terakhir sebagai konstanta.
        b[i] = A[i].pop();
      }

      hasil = solveLinearSystem(A, b);
    }

    lastResult = { module: currentModule, A: A, hasil: hasil };
    render();
  } catch (error) {
    lastResult = null;
    let pesan = document.createElement('p');
    pesan.className = 'error';
    pesan.textContent = error.message;
    getElement('result').innerHTML = '';
    getElement('result').appendChild(pesan);
  }
}

// Tombol Isi contoh.
function fillExample() {
  let modul = MODULES[currentModule];
  let contoh = modul.example;

  getElement('rows').value = contoh.length;

  if (currentModule === 'spl') {
    getElement('cols').value = contoh[0].length - 1;
  } else if (!modul.square) {
    getElement('cols').value = contoh[0].length;
  }

  buildGrid(contoh);
}

// Tombol Reset: mengosongkan semua kotak.
function resetGrid() {
  getElement('grid').innerHTML = '';
  buildGrid();
}

// Dijalankan saat kartu menu diklik.
function openModule(event) {
  selectModule(event.currentTarget.dataset.module);
  getElement('workspace').scrollIntoView();
}

// Menghubungkan tombol dengan fungsinya saat halaman dibuka.
function start() {
  let tombol = document.querySelectorAll('[data-module]');

  for (let i = 0; i < tombol.length; i++) {
    tombol[i].onclick = openModule;
  }

  getElement('calculate').onclick = calculate;
  getElement('example').onclick = fillExample;
  getElement('reset').onclick = resetGrid;
  getElement('grid').oninput = clearResult;

  getElement('sizes').onchange = function () {
    buildGrid();
  };

  getElement('format').onchange = function () {
    if (lastResult !== null) {
      render();
    }
  };

  selectModule('rref');
}

start();
