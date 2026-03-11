// ================================================================
// Divide & Conquer Visualizer - script.js
// Core UI/state logic + algorithm module dispatch
// ================================================================

window.AlgorithmModules = window.AlgorithmModules || {};

const ALGORITHMS = [
  {
    id: 'mergesort',
    name: 'Merge Sort',
    type: 'array',
    complexity: 'O(n log n)',
    best: 'Omega(n log n)',
    avg: 'Theta(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    tagline: 'Stable, comparison-based divide and conquer sort',
    recurrence: 'T(n) = 2T(n/2) + O(n)',
    solution: 'O(n log n)',
    recNote: 'Each level does O(n) merge work across log2(n) levels.',
    divide: 'Split the array into two halves around the midpoint.',
    conquer: 'Recursively sort each half.',
    combine: 'Merge two sorted halves into one sorted segment.'
  },
  {
    id: 'quicksort',
    name: 'Quick Sort',
    type: 'array',
    complexity: 'O(n log n)',
    best: 'Omega(n log n)',
    avg: 'Theta(n log n)',
    worst: 'O(n^2)',
    space: 'O(log n)',
    tagline: 'In-place partitioning sort',
    recurrence: 'T(n) = T(k) + T(n-k-1) + O(n)',
    solution: 'O(n log n) average, O(n^2) worst',
    recNote: 'Expected depth is near log2(n) with balanced pivots.',
    divide: 'Choose a pivot and partition smaller/larger elements around it.',
    conquer: 'Recursively sort left and right partitions.',
    combine: 'No explicit merge; sorted order emerges in place.'
  },
  {
    id: 'matmul',
    name: 'Matrix Multiplication',
    type: 'matrix',
    complexity: 'O(n^3)',
    best: 'Omega(n^3)',
    avg: 'Theta(n^3)',
    worst: 'O(n^3)',
    space: 'O(n^2)',
    tagline: 'Block-recursive matrix multiplication',
    recurrence: 'T(n) = 8T(n/2) + O(n^2)',
    solution: 'O(n^3)',
    recNote: 'Same asymptotic class as the triple-loop method.',
    divide: 'Split each matrix into four quadrants.',
    conquer: 'Compute sub-products between quadrant pairs.',
    combine: 'Add partial products to form result quadrants.'
  },
  {
    id: 'strassen',
    name: "Strassen's Algorithm",
    type: 'strassen',
    complexity: 'O(n^2.807)',
    best: 'Omega(n^2.807)',
    avg: 'Theta(n^2.807)',
    worst: 'O(n^2.807)',
    space: 'O(n^2.807)',
    tagline: 'Reduces 8 quadrant multiplications to 7',
    recurrence: 'T(n) = 7T(n/2) + O(n^2)',
    solution: 'O(n^log2(7))',
    recNote: 'Saving one multiplication per level compounds.',
    divide: 'Split each matrix into four quadrants.',
    conquer: 'Compute seven Strassen products M1..M7.',
    combine: 'Reconstruct C11, C12, C21, C22 from M1..M7.'
  },
  {
    id: 'minmax',
    name: 'Min & Max Finding',
    type: 'minmax',
    complexity: 'O(n)',
    best: 'Omega(n)',
    avg: 'Theta(n)',
    worst: 'O(n)',
    space: 'O(log n)',
    tagline: 'Simultaneous min/max in fewer comparisons',
    recurrence: 'T(n) = 2T(n/2) + 2',
    solution: 'Floor(3n/2) - 2 comparisons',
    recNote: 'Improves over two separate scans.',
    divide: 'Split the array in two halves.',
    conquer: 'Find (min, max) in each half recursively.',
    combine: 'Compare mins and maxes pairwise.'
  },
  {
    id: 'maxsubarray',
    name: 'Largest Subarray Sum',
    type: 'maxsubarray',
    complexity: 'O(n log n)',
    best: 'Omega(n log n)',
    avg: 'Theta(n log n)',
    worst: 'O(n log n)',
    space: 'O(log n)',
    tagline: 'Maximum subarray via divide and conquer',
    recurrence: 'T(n) = 2T(n/2) + O(n)',
    solution: 'O(n log n)',
    recNote: 'Checks left, right, and crossing cases.',
    divide: 'Split around midpoint.',
    conquer: 'Solve left and right subarrays recursively.',
    combine: 'Compute best crossing subarray and take max.'
  },
  {
    id: 'closestpair',
    name: 'Closest Pair of Points',
    type: 'closestpair',
    complexity: 'O(n log n)',
    best: 'Omega(n log n)',
    avg: 'Theta(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    tagline: 'Classic computational geometry',
    recurrence: 'T(n) = 2T(n/2) + O(n log n)',
    solution: 'O(n log^2 n) basic, O(n log n) optimized',
    recNote: 'Strip check is bounded by geometric packing.',
    divide: 'Sort by x and split at median x.',
    conquer: 'Compute closest pair in each half.',
    combine: 'Check candidate pairs near the median strip.'
  },
  {
    id: 'convexhull',
    name: 'Convex Hull',
    type: 'convexhull',
    complexity: 'O(n log n)',
    best: 'Omega(n log n)',
    avg: 'Theta(n log n)',
    worst: 'O(n^2)',
    space: 'O(n)',
    tagline: 'Quickhull divide and conquer intuition',
    recurrence: 'T(n) = 2T(n/2) + O(n)',
    solution: 'O(n log n) average, O(n^2) worst',
    recNote: 'Input distribution drives split quality.',
    divide: 'Use an extreme line to partition points.',
    conquer: 'Recurse on outer subsets.',
    combine: 'Concatenate upper and lower hull chains.'
  }
];

const MODULE_BY_ALGO_ID = {
  mergesort: 'mergesort',
  quicksort: 'quicksort',
  minmax: 'minmax',
  maxsubarray: 'maxsubarray',
  matmul: 'matmul',
  strassen: 'strassen',
  closestpair: 'closestpair',
  convexhull: 'convexhull'
};

let currentAlgo = ALGORITHMS[0];
let steps = [];
let stepIdx = 0;
let playing = false;
let playTimer = null;
let speed = 650;
let inputArray = [38, 27, 43, 3, 9, 82, 10, 17];

let matrixA = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16]
];

let matrixB = [
  [1, 0, 2, 1],
  [3, 1, 1, 2],
  [0, 2, 3, 1],
  [2, 1, 0, 3]
];

function cloneMatrix(matrix) {
  return matrix.map(function (row) {
    return row.slice();
  });
}

function getCurrentModule() {
  const key = MODULE_BY_ALGO_ID[currentAlgo.id];
  return window.AlgorithmModules ? window.AlgorithmModules[key] : null;
}

function renderSidebar() {
  document.getElementById('algoList').innerHTML = ALGORITHMS.map(function (algo, i) {
    return [
      '<div class="algo-item ' + (algo.id === currentAlgo.id ? 'active' : '') + '" onclick="selectAlgo(\'' + algo.id + '\')">',
      '<span class="algo-num">' + (i + 1) + '.</span>',
      '<div class="algo-info">',
      '<div class="algo-name">' + algo.name + '</div>',
      '<div class="algo-o">' + algo.complexity + '</div>',
      '</div>',
      '</div>'
    ].join('');
  }).join('');
}

function selectAlgo(id) {
  stopPlay();
  currentAlgo = ALGORITHMS.find(function (a) {
    return a.id === id;
  }) || ALGORITHMS[0];

  steps = [];
  stepIdx = 0;
  renderSidebar();
  renderAlgoHeader();
  renderControls();
  renderInitialViz();
  setStepPanel({
    headline: 'Press Play or Step to begin the visualization.',
    phase: null
  });
}

function renderAlgoHeader() {
  document.getElementById('algoHeader').innerHTML = [
    '<div class="algo-header-row">',
    '<div class="algo-title-block">',
    '<h2>' + currentAlgo.name + '</h2>',
    '<div class="tagline">' + currentAlgo.tagline + '</div>',
    '</div>',
    '<div class="complexity-row">',
    '<span class="cx-pill cx-best"><span class="cx-label">Best </span>' + currentAlgo.best + '</span>',
    '<span class="cx-pill cx-avg"><span class="cx-label">Avg </span>' + currentAlgo.avg + '</span>',
    '<span class="cx-pill cx-worst"><span class="cx-label">Worst </span>' + currentAlgo.worst + '</span>',
    '<span class="cx-pill cx-space"><span class="cx-label">Space </span>' + currentAlgo.space + '</span>',
    '</div>',
    '</div>',
    '<div class="phase-legend">',
    '<div class="ph-badge"><div class="ph-dot" style="background:var(--divide)"></div>Divide</div>',
    '<div class="ph-badge"><div class="ph-dot" style="background:var(--conquer)"></div>Conquer</div>',
    '<div class="ph-badge"><div class="ph-dot" style="background:var(--combine)"></div>Combine</div>',
    '</div>'
  ].join('');
}

function formatMatrixInput(matrix) {
  return matrix.map(function (row) {
    return row.join(', ');
  }).join('\n');
}

function parseMatrixInput(raw) {
  const rows = raw
    .trim()
    .split(/\n|;/)
    .map(function (line) {
      return line.trim();
    })
    .filter(Boolean);

  if (rows.length !== 4) return null;

  const matrix = rows.map(function (row) {
    const values = row
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(function (token) {
        return Number(token);
      });

    if (values.length !== 4 || values.some(function (n) { return Number.isNaN(n); })) {
      return null;
    }

    return values;
  });

  if (matrix.some(function (row) { return row === null; })) return null;
  return matrix;
}

function renderControls() {
  const isArrayInputAlgo = ['mergesort', 'quicksort', 'minmax', 'maxsubarray'].includes(currentAlgo.id);
  const isMatrixInputAlgo = ['matmul', 'strassen'].includes(currentAlgo.id);

  document.getElementById('controlBar').innerHTML = [
    isArrayInputAlgo ?
      '<div class="array-input-wrap">' +
        '<input type="text" class="array-input" id="arrayInput" value="' + inputArray.join(', ') + '" placeholder="comma-separated integers" />' +
        '<button class="btn" onclick="applyInput()">Apply</button>' +
        '<button class="btn" onclick="randomArray()">Random</button>' +
      '</div><div class="ctrl-sep"></div>' : '',

    isMatrixInputAlgo ?
      '<div class="matrix-input-wrap">' +
        '<div class="matrix-input-block">' +
          '<div class="matrix-input-label">A (4x4)</div>' +
          '<textarea class="matrix-input" id="matrixAInput" rows="4" spellcheck="false">' + formatMatrixInput(matrixA) + '</textarea>' +
        '</div>' +
        '<div class="matrix-input-block">' +
          '<div class="matrix-input-label">B (4x4)</div>' +
          '<textarea class="matrix-input" id="matrixBInput" rows="4" spellcheck="false">' + formatMatrixInput(matrixB) + '</textarea>' +
        '</div>' +
        '<div class="matrix-input-actions">' +
          '<button class="btn" onclick="applyMatrixInput()">Apply Matrices</button>' +
          '<button class="btn" onclick="randomMatrices()">Random</button>' +
        '</div>' +
      '</div><div class="ctrl-sep"></div>' : '',

    '<button class="btn btn-play" id="playBtn" onclick="togglePlay()">Play</button>',
    '<button class="btn" id="prevBtn" onclick="prevStep()" disabled>Prev</button>',
    '<button class="btn" id="nextBtn" onclick="nextStep()">Next</button>',
    '<button class="btn" onclick="resetViz()">Reset</button>',
    '<div class="speed-wrap">',
    '<label>Speed</label>',
    '<input type="range" min="100" max="1200" value="' + (1300 - speed) + '" oninput="setSpeed(this.value)">',
    '</div>'
  ].join('');
}

function applyInput() {
  const inputElement = document.getElementById('arrayInput');
  const raw = inputElement ? inputElement.value : '';
  const arr = raw
    .split(',')
    .map(function (s) { return parseInt(s.trim(), 10); })
    .filter(function (n) { return !Number.isNaN(n); })
    .slice(0, 14);

  if (arr.length >= 2) {
    inputArray = arr;
    resetViz();
  }
}

function randomArray() {
  inputArray = Array.from({ length: 8 }, function () {
    return Math.floor(Math.random() * 90) + 5;
  });

  const inputElement = document.getElementById('arrayInput');
  if (inputElement) inputElement.value = inputArray.join(', ');
  resetViz();
}

function applyMatrixInput() {
  const inputA = document.getElementById('matrixAInput');
  const inputB = document.getElementById('matrixBInput');

  const parsedA = parseMatrixInput(inputA ? inputA.value : '');
  const parsedB = parseMatrixInput(inputB ? inputB.value : '');

  if (!parsedA || !parsedB) {
    alert('Enter each matrix as exactly 4 rows with 4 numbers per row. Use commas or spaces.');
    return;
  }

  matrixA = parsedA;
  matrixB = parsedB;
  resetViz();
}

function randomMatrices() {
  function randomMatrix() {
    return Array.from({ length: 4 }, function () {
      return Array.from({ length: 4 }, function () {
        return Math.floor(Math.random() * 10);
      });
    });
  }

  matrixA = randomMatrix();
  matrixB = randomMatrix();

  const inputA = document.getElementById('matrixAInput');
  const inputB = document.getElementById('matrixBInput');

  if (inputA) inputA.value = formatMatrixInput(matrixA);
  if (inputB) inputB.value = formatMatrixInput(matrixB);

  resetViz();
}

function setSpeed(value) {
  speed = 1300 - parseInt(value, 10);
}

function togglePlay() {
  if (playing) stopPlay();
  else startPlay();
}

function startPlay() {
  if (!steps.length) generateSteps();
  if (stepIdx >= steps.length) stepIdx = 0;

  playing = true;
  const playBtn = document.getElementById('playBtn');
  if (playBtn) playBtn.textContent = 'Pause';

  playTimer = setInterval(function () {
    if (stepIdx < steps.length) {
      stepIdx += 1;
      applyStep(steps[stepIdx - 1]);
    } else {
      stopPlay();
    }
  }, speed);
}

function stopPlay() {
  playing = false;
  clearInterval(playTimer);

  const playBtn = document.getElementById('playBtn');
  if (playBtn) playBtn.textContent = 'Play';
}

function nextStep() {
  if (!steps.length) generateSteps();
  if (stepIdx < steps.length) {
    stepIdx += 1;
    applyStep(steps[stepIdx - 1]);
  }
  updateNavBtns();
}

function prevStep() {
  if (stepIdx > 1) {
    stepIdx -= 1;
    applyStep(steps[stepIdx - 1]);
  }
  updateNavBtns();
}

function updateNavBtns() {
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');

  if (prev) prev.disabled = stepIdx <= 0;
  if (next) next.disabled = steps.length > 0 && stepIdx >= steps.length;
}

function resetViz() {
  stopPlay();
  steps = [];
  stepIdx = 0;
  renderInitialViz();
  setStepPanel({
    headline: 'Press Play or Step to begin the visualization.',
    phase: null
  });

  const prev = document.getElementById('prevBtn');
  if (prev) prev.disabled = true;
}

function setStepPanel(data) {
  const headline = data.headline || '';
  const detail = data.detail || '';
  const phase = data.phase;
  const stepNum = data.stepNum;
  const total = data.total;
  const tagClass = phase ? 'phase-tag-' + phase.toLowerCase() : '';

  document.getElementById('stepPanel').innerHTML = [
    '<div class="step-panel-top">',
    total ? ('<span class="step-num">Step ' + stepNum + ' / ' + total + '</span>') : '<span class="step-num"></span>',
    phase ? ('<span class="step-phase-tag ' + tagClass + '">' + phase + '</span>') : '',
    '<span class="step-headline">' + headline + '</span>',
    '</div>',
    detail ? ('<div class="step-detail">' + detail + '</div>') : ''
  ].join('');
}

function renderInitialViz() {
  const wrapper = document.getElementById('canvasWrapper');

  if (['array', 'minmax', 'maxsubarray'].includes(currentAlgo.type)) {
    renderBars(wrapper, inputArray, Array(inputArray.length).fill('default'));
    appendRecurrenceBlock(wrapper, currentAlgo);
    return;
  }

  const module = getCurrentModule();
  if (module && typeof module.renderInitial === 'function') {
    module.renderInitial(wrapper, {
      currentAlgo: currentAlgo,
      inputArray: inputArray.slice(),
      matrixA: cloneMatrix(matrixA),
      matrixB: cloneMatrix(matrixB),
      recurrenceHTML: recurrenceHTML,
      appendRecurrenceBlock: appendRecurrenceBlock
    });
  } else {
    wrapper.innerHTML = '<div class="fade-up">No renderer found for this algorithm.</div>';
  }
}

function appendRecurrenceBlock(wrapper, algo) {
  const div = document.createElement('div');
  div.className = 'recurrence-block fade-up';
  div.innerHTML = [
    '<div class="rec-header">Recurrence Relation &amp; Time Complexity</div>',
    '<div class="rec-body">',
    '<div class="rec-formula">' + algo.recurrence + '</div>',
    '<div class="rec-solution">' + algo.solution + '</div>',
    '<div class="rec-note">' + algo.recNote + '</div>',
    '</div>',
    '<div class="dcc-grid">',
    '<div class="dcc-cell divide"><div class="dcc-cell-title">Divide</div><p>' + algo.divide + '</p></div>',
    '<div class="dcc-cell conquer"><div class="dcc-cell-title">Conquer</div><p>' + algo.conquer + '</p></div>',
    '<div class="dcc-cell combine"><div class="dcc-cell-title">Combine</div><p>' + algo.combine + '</p></div>',
    '</div>'
  ].join('');
  wrapper.appendChild(div);
}

function recurrenceHTML(algo) {
  return [
    '<div class="recurrence-block" style="margin-top:16px">',
    '<div class="rec-header">Recurrence Relation</div>',
    '<div class="rec-body">',
    '<div class="rec-formula">' + algo.recurrence + '</div>',
    '<div class="rec-solution">' + algo.solution + '</div>',
    '</div>',
    '</div>'
  ].join('');
}

function renderBars(wrapper, arr, colors, extra) {
  const suffix = extra || '';
  const maxV = Math.max.apply(null, arr.map(function (v) { return Math.abs(v); }).concat([1]));

  const bars = arr.map(function (v, i) {
    const h = Math.max(4, Math.round((Math.abs(v) / maxV) * 130));
    return [
      '<div class="bar-unit">',
      '<div class="bar-rect b-' + (colors[i] || 'default') + '" style="height:' + h + 'px"></div>',
      '<div class="bar-val">' + v + '</div>',
      '<div class="bar-idx">' + i + '</div>',
      '</div>'
    ].join('');
  }).join('');

  wrapper.innerHTML = [
    '<div class="fade-up">',
    '<div class="array-viz">' + bars + '</div>',
    suffix,
    '</div>'
  ].join('');
}

function applyArrayStep(step) {
  const wrapper = document.getElementById('canvasWrapper');
  renderBars(wrapper, step.array, step.colors, recurrenceHTML(currentAlgo));
}

function generateSteps() {
  const module = getCurrentModule();
  if (!module || typeof module.generateSteps !== 'function') {
    steps = [];
    return;
  }

  steps = module.generateSteps({
    currentAlgo: currentAlgo,
    inputArray: inputArray.slice(),
    matrixA: cloneMatrix(matrixA),
    matrixB: cloneMatrix(matrixB)
  }) || [];
}

function applyStep(step) {
  const algoId = currentAlgo.id;

  if (['mergesort', 'quicksort', 'minmax', 'maxsubarray'].includes(algoId)) {
    applyArrayStep(step);
  } else {
    const module = getCurrentModule();
    if (module && typeof module.applyStep === 'function') {
      module.applyStep(step, {
        wrapper: document.getElementById('canvasWrapper'),
        currentAlgo: currentAlgo,
        matrixA: cloneMatrix(matrixA),
        matrixB: cloneMatrix(matrixB),
        recurrenceHTML: recurrenceHTML,
        appendRecurrenceBlock: appendRecurrenceBlock
      });
    }
  }

  setStepPanel({
    headline: step.headline,
    detail: step.detail || '',
    phase: step.phase,
    stepNum: stepIdx,
    total: steps.length
  });

  updateNavBtns();
}

function init() {
  renderSidebar();
  renderAlgoHeader();
  renderControls();
  renderInitialViz();
}

init();
