(function () {
  var POINTS = [
    { x: 80, y: 200 }, { x: 160, y: 80 }, { x: 260, y: 50 }, { x: 380, y: 90 }, { x: 470, y: 160 },
    { x: 500, y: 280 }, { x: 420, y: 360 }, { x: 280, y: 380 }, { x: 140, y: 340 }, { x: 60, y: 270 },
    { x: 200, y: 200 }, { x: 300, y: 240 }, { x: 360, y: 180 }, { x: 220, y: 140 }
  ];

  function hullSVG(points, hullIndices, checkingIndices) {
    var W = 590;
    var H = 430;

    var dots = points.map(function (p, i) {
      var isHull = hullIndices.indexOf(i) >= 0;
      var isChecking = checkingIndices.indexOf(i) >= 0;
      var fill = isChecking ? '#c0392b' : (isHull ? '#e8a020' : '#2563a8');
      var radius = isHull ? 8 : 5;
      return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + radius + '" fill="' + fill + '" stroke="white" stroke-width="1.5" />';
    }).join('');

    var poly = '';
    if (hullIndices.length >= 3) {
      var hullPoints = hullIndices.map(function (idx) { return points[idx]; });
      poly = '<polygon points="' + hullPoints.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '" fill="rgba(26,122,74,0.06)" stroke="#1a7a4a" stroke-width="1.5" stroke-dasharray="4,3" />';
    } else if (hullIndices.length === 2) {
      var p0 = points[hullIndices[0]];
      var p1 = points[hullIndices[1]];
      poly = '<line x1="' + p0.x + '" y1="' + p0.y + '" x2="' + p1.x + '" y2="' + p1.y + '" stroke="#1a7a4a" stroke-width="1.5" />';
    }

    return '<div class="svg-canvas-wrap"><svg width="' + W + '" height="' + H + '" style="display:block">' + poly + dots + '</svg></div>';
  }

  function cross(o, a, b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  }

  function buildHull(points) {
    var sorted = points.map(function (p, i) {
      return { x: p.x, y: p.y, i: i };
    }).sort(function (a, b) {
      if (a.x !== b.x) return a.x - b.x;
      return a.y - b.y;
    });

    var lower = [];
    sorted.forEach(function (p) {
      while (lower.length >= 2 && cross(points[lower[lower.length - 2]], points[lower[lower.length - 1]], p) <= 0) {
        lower.pop();
      }
      lower.push(p.i);
    });

    var upper = [];
    for (var i = sorted.length - 1; i >= 0; i -= 1) {
      var p2 = sorted[i];
      while (upper.length >= 2 && cross(points[upper[upper.length - 2]], points[upper[upper.length - 1]], p2) <= 0) {
        upper.pop();
      }
      upper.push(p2.i);
    }

    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  function renderInitial(wrapper, context) {
    wrapper.innerHTML = '<div class="fade-up">' + hullSVG(POINTS, [], []) + '</div>';
    context.appendRecurrenceBlock(wrapper, context.currentAlgo);
  }

  function generateSteps() {
    var points = POINTS;
    var stps = [];

    var leftMost = 0;
    var rightMost = 0;
    for (var i = 1; i < points.length; i += 1) {
      if (points[i].x < points[leftMost].x) leftMost = i;
      if (points[i].x > points[rightMost].x) rightMost = i;
    }

    stps.push({
      phase: 'Divide',
      hull: [leftMost, rightMost],
      chk: [],
      headline: 'Find extreme points P=' + leftMost + ', Q=' + rightMost,
      detail: 'Line PQ splits the set into upper and lower sub-problems.'
    });

    stps.push({
      phase: 'Divide',
      hull: [leftMost, rightMost],
      chk: [],
      headline: 'Partition points around line PQ',
      detail: 'Recurse to build upper hull and lower hull.'
    });

    var hull = buildHull(points);
    var split = Math.ceil(hull.length / 2);

    stps.push({
      phase: 'Conquer',
      hull: hull.slice(0, split),
      chk: [],
      headline: 'Build upper hull recursively',
      detail: 'Keep furthest exterior points and discard interior points.'
    });

    stps.push({
      phase: 'Conquer',
      hull: hull.slice(split),
      chk: [],
      headline: 'Build lower hull recursively',
      detail: 'Repeat the same elimination logic for the lower side.'
    });

    stps.push({
      phase: 'Combine',
      hull: hull,
      chk: [],
      headline: 'Combine upper and lower hulls',
      detail: 'Hull indices: [' + hull.join(', ') + '].'
    });

    stps.push({
      phase: 'Combine',
      hull: hull,
      chk: [],
      headline: 'Convex hull complete (' + hull.length + ' vertices)',
      detail: 'Final polygon shown in order.'
    });

    return stps;
  }

  function applyStep(step, context) {
    context.wrapper.innerHTML =
      '<div class="fade-up">' +
      hullSVG(POINTS, step.hull || [], step.chk || []) +
      context.recurrenceHTML(context.currentAlgo) +
      '</div>';
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.convexhull = {
    generateSteps: generateSteps,
    renderInitial: renderInitial,
    applyStep: applyStep
  };
})();
