(function () {
  function generateSteps(context) {
    var arr = context.inputArray.slice();
    var stps = [];

    function solve(a, l, r) {
      if (l === r) {
        return { min: a[l], max: a[l] };
      }

      if (r - l === 1) {
        var c = Array(a.length).fill('default');
        c[l] = 'compare';
        c[r] = 'compare';
        var mn = Math.min(a[l], a[r]);
        var mx = Math.max(a[l], a[r]);

        stps.push({
          array: a.slice(),
          colors: c,
          phase: 'Conquer',
          headline: 'Base case compare ' + a[l] + ' and ' + a[r],
          detail: 'Single comparison returns min=' + mn + ', max=' + mx + '.'
        });

        return { min: mn, max: mx };
      }

      var mid = Math.floor((l + r) / 2);
      var divideColors = Array(a.length).fill('default');
      for (var k = l; k <= r; k += 1) divideColors[k] = 'divide';

      stps.push({
        array: a.slice(),
        colors: divideColors,
        phase: 'Divide',
        headline: 'Split at index ' + mid,
        detail: 'Recurse on [' + l + '-' + mid + '] and [' + (mid + 1) + '-' + r + '].'
      });

      var left = solve(a, l, mid);
      var right = solve(a, mid + 1, r);
      var overallMin = Math.min(left.min, right.min);
      var overallMax = Math.max(left.max, right.max);

      var combineColors = Array(a.length).fill('default');
      for (var x = l; x <= r; x += 1) combineColors[x] = 'combine';

      stps.push({
        array: a.slice(),
        colors: combineColors,
        phase: 'Combine',
        headline: 'Combine mins and maxes',
        detail: 'min(' + left.min + ', ' + right.min + ')=' + overallMin + ', max(' + left.max + ', ' + right.max + ')=' + overallMax + '.'
      });

      return { min: overallMin, max: overallMax };
    }

    var result = solve(arr, 0, arr.length - 1);

    stps.push({
      array: arr.slice(),
      colors: Array(arr.length).fill('sorted'),
      phase: 'Combine',
      headline: 'Min=' + result.min + ', Max=' + result.max,
      detail: 'Completed with divide-and-conquer pairing of comparisons.'
    });

    return stps;
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.minmax = {
    generateSteps: generateSteps
  };
})();
