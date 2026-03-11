(function () {
  var POINTS = [
    { x: 60, y: 120 }, { x: 150, y: 80 }, { x: 210, y: 200 }, { x: 300, y: 140 }, { x: 380, y: 60 },
    { x: 430, y: 180 }, { x: 490, y: 110 }, { x: 160, y: 250 }, { x: 320, y: 280 }, { x: 540, y: 240 },
    { x: 100, y: 310 }, { x: 250, y: 350 }, { x: 440, y: 330 }
  ];

  function cpSVG(points, highlighted, pair, medianX) {
    var W = 630;
    var H = 400;

    var dots = points.map(function (p, i) {
      var hi = highlighted.indexOf(i) >= 0;
      return (
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (hi ? 7 : 5) + '" fill="' + (hi ? '#e8a020' : '#2563a8') + '" stroke="white" stroke-width="1.5" />' +
        '<text x="' + (p.x + 7) + '" y="' + (p.y - 5) + '" font-size="9" fill="#8a8680" font-family="IBM Plex Mono">' + i + '</text>'
      );
    }).join('');

    var medianLine = '';
    if (typeof medianX === 'number') {
      medianLine =
        '<line x1="' + medianX + '" y1="0" x2="' + medianX + '" y2="' + H + '" stroke="#2563a8" stroke-width="1.5" stroke-dasharray="5,4" opacity="0.6" />' +
        '<text x="' + (medianX + 4) + '" y="18" font-size="9" fill="#2563a8" font-family="IBM Plex Mono">x=' + medianX + '</text>';
    }

    var pairLine = '';
    if (pair) {
      var a = pair[0];
      var b = pair[1];
      pairLine =
        '<line x1="' + points[a].x + '" y1="' + points[a].y + '" x2="' + points[b].x + '" y2="' + points[b].y + '" stroke="#1a7a4a" stroke-width="2" />' +
        '<circle cx="' + points[a].x + '" cy="' + points[a].y + '" r="10" fill="none" stroke="#1a7a4a" stroke-width="2" />' +
        '<circle cx="' + points[b].x + '" cy="' + points[b].y + '" r="10" fill="none" stroke="#1a7a4a" stroke-width="2" />';
    }

    return '<div class="svg-canvas-wrap"><svg width="' + W + '" height="' + H + '" style="display:block">' + medianLine + pairLine + dots + '</svg></div>';
  }

  function renderInitial(wrapper, context) {
    wrapper.innerHTML = '<div class="fade-up">' + cpSVG(POINTS, [], null, null) + '</div>';
    context.appendRecurrenceBlock(wrapper, context.currentAlgo);
  }

  function generateSteps() {
    var points = POINTS;
    var stps = [];

    var sorted = points.map(function (p, i) {
      return { x: p.x, y: p.y, i: i };
    }).sort(function (a, b) {
      return a.x - b.x;
    });

    var mid = Math.floor(sorted.length / 2);
    var medianX = sorted[mid].x;

    stps.push({
      phase: 'Divide',
      hi: [],
      med: null,
      headline: 'Sort points by x-coordinate',
      detail: 'Sorted order: ' + sorted.map(function (p) { return p.i; }).join(' -> ') + '.'
    });

    stps.push({
      phase: 'Divide',
      hi: sorted.slice(0, mid).map(function (p) { return p.i; }),
      med: medianX,
      headline: 'Split at median x = ' + medianX,
      detail: 'Closest pair is either in left half, right half, or across the strip.'
    });

    stps.push({
      phase: 'Conquer',
      hi: sorted.slice(0, mid).map(function (p) { return p.i; }),
      med: null,
      headline: 'Recurse on left half',
      detail: 'Find dL in the left subset.'
    });

    stps.push({
      phase: 'Conquer',
      hi: sorted.slice(mid).map(function (p) { return p.i; }),
      med: null,
      headline: 'Recurse on right half',
      detail: 'Find dR in the right subset.'
    });

    stps.push({
      phase: 'Combine',
      hi: [],
      med: medianX,
      headline: 'Check strip around median',
      detail: 'Only points within delta of the median can improve the answer.'
    });

    var minD = Infinity;
    var bestPair = null;

    for (var i = 0; i < points.length; i += 1) {
      for (var j = i + 1; j < points.length; j += 1) {
        var d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
        if (d < minD) {
          minD = d;
          bestPair = [i, j];
        }
      }
    }

    stps.push({
      phase: 'Combine',
      hi: bestPair,
      med: null,
      cp: bestPair,
      headline: 'Closest pair: ' + bestPair[0] + ' and ' + bestPair[1] + ' (d=' + minD.toFixed(2) + ')',
      detail: 'Final closest distance is ' + minD.toFixed(3) + '.'
    });

    return stps;
  }

  function applyStep(step, context) {
    context.wrapper.innerHTML =
      '<div class="fade-up">' +
      cpSVG(POINTS, step.hi || [], step.cp || null, step.med || null) +
      context.recurrenceHTML(context.currentAlgo) +
      '</div>';
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.closestpair = {
    generateSteps: generateSteps,
    renderInitial: renderInitial,
    applyStep: applyStep
  };
})();
