(function () {
  function generateSteps(context) {
    var arr = context.inputArray.slice();
    var stps = [];

    function crossing(a, l, mid, r) {
      var leftSum = -Infinity;
      var sum = 0;
      var bestL = mid;

      for (var i = mid; i >= l; i -= 1) {
        sum += a[i];
        if (sum > leftSum) {
          leftSum = sum;
          bestL = i;
        }
      }

      var rightSum = -Infinity;
      sum = 0;
      var bestR = mid + 1;

      for (var j = mid + 1; j <= r; j += 1) {
        sum += a[j];
        if (sum > rightSum) {
          rightSum = sum;
          bestR = j;
        }
      }

      var colors = Array(a.length).fill('default');
      for (var x = bestL; x <= bestR; x += 1) colors[x] = 'combine';

      stps.push({
        array: a.slice(),
        colors: colors,
        phase: 'Combine',
        headline: 'Crossing sum from ' + bestL + ' to ' + bestR + ' = ' + (leftSum + rightSum),
        detail: 'Best left suffix + best right prefix across midpoint ' + mid + '.'
      });

      return { sum: leftSum + rightSum, l: bestL, r: bestR };
    }

    function solve(a, l, r, depth) {
      if (l === r) return { sum: a[l], l: l, r: r };

      var mid = Math.floor((l + r) / 2);
      var divideColors = Array(a.length).fill('default');
      for (var k = l; k <= r; k += 1) divideColors[k] = 'divide';

      stps.push({
        array: a.slice(),
        colors: divideColors,
        phase: 'Divide',
        headline: 'Split [' + l + '-' + r + '] at ' + mid,
        detail: 'Evaluate left, right, and crossing candidates. Depth: ' + depth + '.'
      });

      var left = solve(a, l, mid, depth + 1);
      var right = solve(a, mid + 1, r, depth + 1);
      var cross = crossing(a, l, mid, r);

      var best = left;
      if (right.sum > best.sum) best = right;
      if (cross.sum > best.sum) best = cross;

      var chooseColors = Array(a.length).fill('default');
      for (var p = best.l; p <= best.r; p += 1) chooseColors[p] = 'conquer';

      stps.push({
        array: a.slice(),
        colors: chooseColors,
        phase: 'Conquer',
        headline: 'Best of left(' + left.sum + '), right(' + right.sum + '), cross(' + cross.sum + ') = ' + best.sum,
        detail: 'Carry best segment [' + best.l + '-' + best.r + '] upward.'
      });

      return best;
    }

    var result = solve(arr, 0, arr.length - 1, 0);
    var finalColors = Array(arr.length).fill('default');
    for (var i2 = result.l; i2 <= result.r; i2 += 1) finalColors[i2] = 'sorted';

    stps.push({
      array: arr.slice(),
      colors: finalColors,
      phase: 'Combine',
      headline: 'Maximum subarray sum = ' + result.sum,
      detail: 'Subarray [' + arr.slice(result.l, result.r + 1).join(', ') + '] at indices ' + result.l + '-' + result.r + '.'
    });

    return stps;
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.maxsubarray = {
    generateSteps: generateSteps
  };
})();
