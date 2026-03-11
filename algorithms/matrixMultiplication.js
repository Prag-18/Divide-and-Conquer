(function () {
  function cloneMatrix(matrix) {
    return matrix.map(function (row) { return row.slice(); });
  }

  function zeroMatrix(n) {
    return Array.from({ length: n }, function () {
      return Array(n).fill(0);
    });
  }

  function mulMat(A, B) {
    var n = A.length;
    var C = zeroMatrix(n);

    for (var i = 0; i < n; i += 1) {
      for (var j = 0; j < n; j += 1) {
        var total = 0;
        for (var k = 0; k < n; k += 1) {
          total += A[i][k] * B[k][j];
        }
        C[i][j] = total;
      }
    }

    return C;
  }

  function matHTML(M, activeRows, activeCols, forceClass) {
    return '<table class="mat-table">' + M.map(function (row, i) {
      return '<tr>' + row.map(function (value, j) {
        var cls = forceClass || '';
        if (!forceClass) {
          if (activeRows.indexOf(i) >= 0 && activeCols.indexOf(j) >= 0) cls = 'm-active';
          else if (activeRows.indexOf(i) >= 0 || activeCols.indexOf(j) >= 0) cls = 'm-hl';
        }
        return '<td class="' + cls + '">' + value + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</table>';
  }

  function renderInitial(wrapper, context) {
    var A = context.matrixA;
    var B = context.matrixB;
    var algo = context.currentAlgo;
    var C = mulMat(A, B);

    wrapper.innerHTML =
      '<div class="matrix-scene fade-up">' +
        '<div class="mat-equation">' +
          '<div><div class="mat-label">Matrix A (4x4)</div>' + matHTML(A, [], [], '') + '</div>' +
          '<div class="mat-op">x</div>' +
          '<div><div class="mat-label">Matrix B (4x4)</div>' + matHTML(B, [], [], '') + '</div>' +
          '<div class="mat-op">=</div>' +
          '<div><div class="mat-label">Result C</div>' + matHTML(C, [], [], 'm-result') + '</div>' +
        '</div>' +
        context.recurrenceHTML(algo) +
      '</div>';

    var dcc = document.createElement('div');
    dcc.className = 'dcc-grid fade-up';
    dcc.style.marginTop = '14px';
    dcc.innerHTML =
      '<div class="dcc-cell divide"><div class="dcc-cell-title">Divide</div><p>' + algo.divide + '</p></div>' +
      '<div class="dcc-cell conquer"><div class="dcc-cell-title">Conquer</div><p>' + algo.conquer + '</p></div>' +
      '<div class="dcc-cell combine"><div class="dcc-cell-title">Combine</div><p>' + algo.combine + '</p></div>';

    var scene = wrapper.querySelector('.matrix-scene');
    if (scene) scene.appendChild(dcc);
  }

  function generateSteps(context) {
    var A = context.matrixA;
    var B = context.matrixB;
    var n = A.length;
    var C = zeroMatrix(n);
    var stps = [];

    stps.push({
      phase: 'Divide',
      aRows: [],
      aCols: [],
      headline: 'Partition A and B into four 2x2 quadrants',
      detail: 'A11,A12,A21,A22 and B11,B12,B21,B22 form the recursive sub-problems.'
    });

    var quadrants = [
      { rows: [0, 1], cols: [0, 1], title: 'Compute C11 = A11*B11 + A12*B21' },
      { rows: [0, 1], cols: [2, 3], title: 'Compute C12 = A11*B12 + A12*B22' },
      { rows: [2, 3], cols: [0, 1], title: 'Compute C21 = A21*B11 + A22*B21' },
      { rows: [2, 3], cols: [2, 3], title: 'Compute C22 = A21*B12 + A22*B22' }
    ];

    quadrants.forEach(function (q) {
      stps.push({
        phase: 'Conquer',
        aRows: q.rows,
        aCols: q.cols,
        headline: q.title,
        detail: 'Each quadrant requires two half-size matrix multiplications and one addition.'
      });
    });

    for (var i = 0; i < n; i += 1) {
      for (var j = 0; j < n; j += 1) {
        var total = 0;
        for (var k = 0; k < n; k += 1) total += A[i][k] * B[k][j];
        C[i][j] = total;
      }

      stps.push({
        phase: 'Combine',
        aRows: [i],
        aCols: [],
        C: cloneMatrix(C),
        headline: 'Assemble result row ' + i + ': [' + C[i].join(', ') + ']',
        detail: 'C[' + i + '][j] = sum_k A[' + i + '][k] * B[k][j].'
      });
    }

    stps.push({
      phase: 'Combine',
      aRows: [],
      aCols: [],
      C: cloneMatrix(C),
      done: true,
      headline: 'Matrix multiplication complete',
      detail: 'Final 4x4 product matrix has been computed.'
    });

    return stps;
  }

  function applyStep(step, context) {
    var wrapper = context.wrapper;
    var A = context.matrixA;
    var B = context.matrixB;
    var C = step.C || Array.from({ length: 4 }, function () { return Array(4).fill(''); });

    wrapper.innerHTML =
      '<div class="matrix-scene fade-up">' +
        '<div class="mat-equation">' +
          '<div><div class="mat-label">Matrix A</div>' + matHTML(A, step.aRows || [], step.aCols || [], '') + '</div>' +
          '<div class="mat-op">x</div>' +
          '<div><div class="mat-label">Matrix B</div>' + matHTML(B, step.aRows || [], step.aCols || [], '') + '</div>' +
          '<div class="mat-op">=</div>' +
          '<div><div class="mat-label">Result C</div>' + matHTML(C, step.aRows || [], step.aCols || [], step.done ? 'm-result' : '') + '</div>' +
        '</div>' +
        context.recurrenceHTML(context.currentAlgo) +
      '</div>';
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.matmul = {
    generateSteps: generateSteps,
    renderInitial: renderInitial,
    applyStep: applyStep
  };
})();
