(function () {
  function cloneMatrix(matrix) {
    return matrix.map(function (row) { return row.slice(); });
  }

  function zeroMatrix(n, value) {
    var fillValue = typeof value === 'undefined' ? 0 : value;
    return Array.from({ length: n }, function () {
      return Array(n).fill(fillValue);
    });
  }

  function addMat(A, B) {
    var n = A.length;
    var out = zeroMatrix(n, 0);
    for (var i = 0; i < n; i += 1) {
      for (var j = 0; j < n; j += 1) out[i][j] = A[i][j] + B[i][j];
    }
    return out;
  }

  function subMat(A, B) {
    var n = A.length;
    var out = zeroMatrix(n, 0);
    for (var i = 0; i < n; i += 1) {
      for (var j = 0; j < n; j += 1) out[i][j] = A[i][j] - B[i][j];
    }
    return out;
  }

  function mulMat(A, B) {
    var n = A.length;
    var out = zeroMatrix(n, 0);
    for (var i = 0; i < n; i += 1) {
      for (var j = 0; j < n; j += 1) {
        var total = 0;
        for (var k = 0; k < n; k += 1) total += A[i][k] * B[k][j];
        out[i][j] = total;
      }
    }
    return out;
  }

  function getQuadrant(M, rowOffset, colOffset, size) {
    var q = [];
    for (var i = 0; i < size; i += 1) {
      q.push(M[rowOffset + i].slice(colOffset, colOffset + size));
    }
    return q;
  }

  function setQuadrant(target, q, rowOffset, colOffset) {
    for (var i = 0; i < q.length; i += 1) {
      for (var j = 0; j < q.length; j += 1) {
        target[rowOffset + i][colOffset + j] = q[i][j];
      }
    }
  }

  function matToText(M) {
    return '[' + M.map(function (row) {
      return '[' + row.join(', ') + ']';
    }).join(', ') + ']';
  }

  function matHTML(M, forceClass) {
    return '<table class="mat-table">' + M.map(function (row) {
      return '<tr>' + row.map(function (value) {
        var cls = forceClass || '';
        return '<td class="' + cls + '">' + value + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</table>';
  }

  function getProductBaseLabels() {
    return [
      'M1 = (A11 + A22) * (B11 + B22)',
      'M2 = (A21 + A22) * B11',
      'M3 = A11 * (B12 - B22)',
      'M4 = A22 * (B21 - B11)',
      'M5 = (A11 + A12) * B22',
      'M6 = (A21 - A11) * (B11 + B12)',
      'M7 = (A12 - A22) * (B21 + B22)'
    ];
  }

  function renderInitial(wrapper, context) {
    var A = context.matrixA;
    var B = context.matrixB;
    var C = mulMat(A, B);

    wrapper.innerHTML =
      '<div class="strassen-scene fade-up">' +
        '<div class="strassen-row">' +
          '<div class="strassen-card"><h4>Matrix A (4x4)</h4>' + matHTML(A, '') + '</div>' +
          '<div class="strassen-card"><h4>Matrix B (4x4)</h4>' + matHTML(B, '') + '</div>' +
          '<div class="strassen-card"><h4>Expected C</h4>' + matHTML(C, 'm-result') + '</div>' +
        '</div>' +
        '<div class="strassen-row">' +
          '<div class="strassen-card"><h4>Seven Products</h4>' +
            getProductBaseLabels().map(function (line) {
              return '<div class="formula-line dim">' + line + '</div>';
            }).join('') +
          '</div>' +
          '<div class="strassen-card">' +
            '<h4>Reconstruction</h4>' +
            '<div class="formula-line">C11 = M1 + M4 - M5 + M7</div>' +
            '<div class="formula-line">C12 = M3 + M5</div>' +
            '<div class="formula-line">C21 = M2 + M4</div>' +
            '<div class="formula-line">C22 = M1 - M2 + M3 + M6</div>' +
          '</div>' +
        '</div>' +
        context.recurrenceHTML(context.currentAlgo) +
      '</div>';
  }

  function generateSteps(context) {
    var A = context.matrixA;
    var B = context.matrixB;
    var baseLabels = getProductBaseLabels();
    var stps = [];

    var A11 = getQuadrant(A, 0, 0, 2);
    var A12 = getQuadrant(A, 0, 2, 2);
    var A21 = getQuadrant(A, 2, 0, 2);
    var A22 = getQuadrant(A, 2, 2, 2);

    var B11 = getQuadrant(B, 0, 0, 2);
    var B12 = getQuadrant(B, 0, 2, 2);
    var B21 = getQuadrant(B, 2, 0, 2);
    var B22 = getQuadrant(B, 2, 2, 2);

    var M1 = mulMat(addMat(A11, A22), addMat(B11, B22));
    var M2 = mulMat(addMat(A21, A22), B11);
    var M3 = mulMat(A11, subMat(B12, B22));
    var M4 = mulMat(A22, subMat(B21, B11));
    var M5 = mulMat(addMat(A11, A12), B22);
    var M6 = mulMat(subMat(A21, A11), addMat(B11, B12));
    var M7 = mulMat(subMat(A12, A22), addMat(B21, B22));

    var products = [M1, M2, M3, M4, M5, M6, M7];
    var productComputedLabels = products.map(function (matrix, idx) {
      return 'M' + (idx + 1) + ' = ' + matToText(matrix);
    });

    stps.push({
      phase: 'Divide',
      headline: 'Split A and B into four 2x2 quadrants',
      detail: 'Strassen replaces 8 quadrant multiplications with 7 matrix products M1..M7.',
      active: [],
      done: [],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: zeroMatrix(4, '')
    });

    for (var i = 0; i < products.length; i += 1) {
      stps.push({
        phase: 'Conquer',
        headline: 'Compute M' + (i + 1),
        detail: 'M' + (i + 1) + ' = ' + matToText(products[i]) + '.',
        active: [i],
        done: Array.from({ length: i }, function (_, k) { return k; }),
        baseLabels: baseLabels,
        computedLabels: productComputedLabels,
        C: zeroMatrix(4, '')
      });
    }

    var C11 = addMat(subMat(addMat(M1, M4), M5), M7);
    var C12 = addMat(M3, M5);
    var C21 = addMat(M2, M4);
    var C22 = addMat(subMat(addMat(M1, M3), M2), M6);

    var partial = zeroMatrix(4, '');
    setQuadrant(partial, C11, 0, 0);
    stps.push({
      phase: 'Combine',
      headline: 'Build C11 = M1 + M4 - M5 + M7',
      detail: 'Top-left quadrant C11 = ' + matToText(C11) + '.',
      active: [],
      done: [0, 1, 2, 3, 4, 5, 6],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: cloneMatrix(partial)
    });

    setQuadrant(partial, C12, 0, 2);
    stps.push({
      phase: 'Combine',
      headline: 'Build C12 = M3 + M5',
      detail: 'Top-right quadrant C12 = ' + matToText(C12) + '.',
      active: [],
      done: [0, 1, 2, 3, 4, 5, 6],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: cloneMatrix(partial)
    });

    setQuadrant(partial, C21, 2, 0);
    stps.push({
      phase: 'Combine',
      headline: 'Build C21 = M2 + M4',
      detail: 'Bottom-left quadrant C21 = ' + matToText(C21) + '.',
      active: [],
      done: [0, 1, 2, 3, 4, 5, 6],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: cloneMatrix(partial)
    });

    setQuadrant(partial, C22, 2, 2);
    stps.push({
      phase: 'Combine',
      headline: 'Build C22 = M1 - M2 + M3 + M6',
      detail: 'Bottom-right quadrant C22 = ' + matToText(C22) + '.',
      active: [],
      done: [0, 1, 2, 3, 4, 5, 6],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: cloneMatrix(partial)
    });

    stps.push({
      phase: 'Combine',
      headline: 'Strassen complete for 4x4 matrices',
      detail: 'Final result C = ' + matToText(partial) + '.',
      active: [],
      done: [0, 1, 2, 3, 4, 5, 6],
      baseLabels: baseLabels,
      computedLabels: productComputedLabels,
      C: cloneMatrix(partial),
      final: true
    });

    return stps;
  }

  function applyStep(step, context) {
    var wrapper = context.wrapper;
    var A = context.matrixA;
    var B = context.matrixB;
    var C = step.C || zeroMatrix(4, '');

    var formulaLines = (step.baseLabels || getProductBaseLabels()).map(function (line, idx) {
      var cssClass = 'dim';
      if ((step.done || []).indexOf(idx) >= 0) cssClass = 'done';
      if ((step.active || []).indexOf(idx) >= 0) cssClass = 'active';

      var display = line;
      if ((step.done || []).indexOf(idx) >= 0 || (step.active || []).indexOf(idx) >= 0) {
        if (step.computedLabels && step.computedLabels[idx]) display = step.computedLabels[idx];
      }

      return '<div class="formula-line ' + cssClass + '">' + display + '</div>';
    }).join('');

    wrapper.innerHTML =
      '<div class="strassen-scene fade-up">' +
        '<div class="strassen-row">' +
          '<div class="strassen-card">' +
            '<h4>Seven Strassen Products</h4>' +
            formulaLines +
          '</div>' +
          '<div class="strassen-card">' +
            '<h4>Reconstruction</h4>' +
            '<div class="formula-line">C11 = M1 + M4 - M5 + M7</div>' +
            '<div class="formula-line">C12 = M3 + M5</div>' +
            '<div class="formula-line">C21 = M2 + M4</div>' +
            '<div class="formula-line">C22 = M1 - M2 + M3 + M6</div>' +
          '</div>' +
        '</div>' +
        '<div class="strassen-row">' +
          '<div class="strassen-card"><h4>Matrix A</h4>' + matHTML(A, '') + '</div>' +
          '<div class="strassen-card"><h4>Matrix B</h4>' + matHTML(B, '') + '</div>' +
          '<div class="strassen-card"><h4>Matrix C</h4>' + matHTML(C, step.final ? 'm-result' : '') + '</div>' +
        '</div>' +
        context.recurrenceHTML(context.currentAlgo) +
      '</div>';
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.strassen = {
    generateSteps: generateSteps,
    renderInitial: renderInitial,
    applyStep: applyStep
  };
})();
