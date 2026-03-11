(function () {
  function generateSteps(context) {
    var arr = context.inputArray.slice();
    var stps = [];

    function quickSort(a, l, r, depth) {
      if (l >= r) return;

      var pivotIndex = l + Math.floor((r - l) / 2);
      var pivot = a[pivotIndex];

      var startColors = Array(a.length).fill('default');
      for (var k = l; k <= r; k += 1) startColors[k] = 'conquer';
      startColors[pivotIndex] = 'pivot';

      stps.push({
        array: a.slice(),
        colors: startColors,
        phase: 'Divide',
        headline: 'Choose pivot ' + pivot + ' at index ' + pivotIndex,
        detail: 'Partition subarray [' + l + '-' + r + '] around the pivot. Depth: ' + depth + '.'
      });

      var i = l;
      var j = r;

      while (i <= j) {
        while (a[i] < pivot) i += 1;
        while (a[j] > pivot) j -= 1;

        if (i <= j) {
          if (i !== j) {
            var beforeI = a[i];
            var beforeJ = a[j];
            var compareColors = Array(a.length).fill('default');
            for (var x = l; x <= r; x += 1) compareColors[x] = 'conquer';
            compareColors[i] = 'compare';
            compareColors[j] = 'compare';

            stps.push({
              array: a.slice(),
              colors: compareColors,
              phase: 'Conquer',
              headline: 'Swap a[' + i + ']=' + beforeI + ' with a[' + j + ']=' + beforeJ,
              detail: 'Both pointers stopped on values that are on the wrong side of the pivot.'
            });
          }

          var temp = a[i];
          a[i] = a[j];
          a[j] = temp;
          i += 1;
          j -= 1;
        }
      }

      var doneColors = Array(a.length).fill('default');
      for (var y = l; y <= r; y += 1) doneColors[y] = 'combine';
      stps.push({
        array: a.slice(),
        colors: doneColors,
        phase: 'Combine',
        headline: 'Partition done: left [' + l + '-' + j + '], right [' + i + '-' + r + ']',
        detail: 'No merge step is needed. Recurse on both partitions.'
      });

      quickSort(a, l, j, depth + 1);
      quickSort(a, i, r, depth + 1);
    }

    quickSort(arr, 0, arr.length - 1, 0);

    stps.push({
      array: arr.slice(),
      colors: Array(arr.length).fill('sorted'),
      phase: 'Combine',
      headline: 'Array fully sorted in place',
      detail: 'Final sorted array: [' + arr.join(', ') + '].'
    });

    return stps;
  }

  window.AlgorithmModules = window.AlgorithmModules || {};
  window.AlgorithmModules.quicksort = {
    generateSteps: generateSteps
  };
})();
