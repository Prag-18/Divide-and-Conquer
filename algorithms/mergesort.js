(function () {
  function buildColors(n, l, r, type) {
    return Array.from({ length: n }, function (_, i) {
      return i >= l && i <= r ? type : 'default';
    });
  }

  function generateSteps(context) {
    var arr = context.inputArray.slice();
    var stps = [];

    function merge(a, l, mid, r) {
      var left = a.slice(l, mid + 1);
      var right = a.slice(mid + 1, r + 1);
      var i = 0;
      var j = 0;
      var k = l;

      stps.push({
        array: a.slice(),
        colors: buildColors(arr.length, l, r, 'combine'),
        phase: 'Combine',
        headline: 'Begin merging [' + left.join(', ') + '] and [' + right.join(', ') + ']',
        detail: 'Two sorted halves are ready. Compare the front of each half, copy the smaller one, and advance that pointer until one half is exhausted.'
      });

      while (i < left.length && j < right.length) {
        var colors = buildColors(arr.length, l, r, 'combine');
        colors[l + i] = 'compare';
        colors[mid + 1 + j] = 'compare';
        var pick = left[i] <= right[j] ? left[i] : right[j];

        stps.push({
          array: a.slice(),
          colors: colors,
          phase: 'Combine',
          headline: 'Compare ' + left[i] + ' and ' + right[j] + ' -> pick ' + pick,
          detail: 'Write the chosen value to output index ' + k + ' and continue merging.'
        });

        if (left[i] <= right[j]) {
          a[k] = left[i];
          i += 1;
        } else {
          a[k] = right[j];
          j += 1;
        }
        k += 1;
      }

      while (i < left.length) {
        a[k] = left[i];
        i += 1;
        k += 1;
      }
      while (j < right.length) {
        a[k] = right[j];
        j += 1;
        k += 1;
      }

      var doneColors = Array(arr.length).fill('default');
      for (var x = l; x <= r; x += 1) doneColors[x] = 'combine';

      stps.push({
        array: a.slice(),
        colors: doneColors,
        phase: 'Combine',
        headline: 'Merged segment [' + a.slice(l, r + 1).join(', ') + '] (' + l + '-' + r + ')',
        detail: 'The segment is now sorted and returned to the parent recursive call.'
      });
    }

    function sort(a, l, r, depth) {
      if (l >= r) {
        stps.push({
          array: arr.slice(),
          colors: buildColors(arr.length, l, r, 'conquer'),
          phase: 'Conquer',
          headline: 'Base case at index ' + l,
          detail: 'A single element is already sorted. Depth: ' + depth + '.'
        });
        return;
      }

      var mid = Math.floor((l + r) / 2);
      stps.push({
        array: arr.slice(),
        colors: buildColors(arr.length, l, r, 'divide'),
        phase: 'Divide',
        headline: 'Split [' + a.slice(l, r + 1).join(', ') + '] at index ' + mid,
        detail: 'Recurse on left [' + l + '-' + mid + '] and right [' + (mid + 1) + '-' + r + '].'
      });

      sort(a, l, mid, depth + 1);
      sort(a, mid + 1, r, depth + 1);
      merge(a, l, mid, r);
    }

    sort(arr, 0, arr.length - 1, 0);

    stps.push({
      array: arr.slice(),
      colors: Array(arr.length).fill('sorted'),
      phase: 'Combine',
      headline: 'Array fully sorted',
      detail: 'Final sorted array: [' + arr.join(', ') + '].'
    });

    return stps;
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.mergesort = {
    generateSteps: generateSteps
  };
})();
