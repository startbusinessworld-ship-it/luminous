// Copy browser builds at install time. A scan never needs a remote CDN.
const fs = require('node:fs');
const path = require('node:path');
const dest = path.resolve(__dirname, '../accounting-vendor');

function copy(pkg, list) {
  const root = path.dirname(require.resolve(pkg + '/package.json'));
  for (const item of list) {
    const [source, target = path.basename(source)] = item.split(':');
    fs.cpSync(path.join(root, source), path.join(dest, target), {recursive: true});
  }
}

copy('pdfjs-dist', [
  'legacy/build/pdf.min.mjs', 'legacy/build/pdf.worker.min.mjs',
  'cmaps', 'standard_fonts', 'iccs', 'wasm', 'LICENSE:LICENSE-pdfjs.txt'
]);
copy('tesseract.js', [
  'dist/tesseract.esm.min.js', 'dist/worker.min.js', 'dist/worker.min.js.LICENSE.txt',
  'dist/tesseract.min.js.LICENSE.txt', 'LICENSE.md:LICENSE-tesseract.txt'
]);
copy('tesseract.js-core', [
  'tesseract-core-lstm.js', 'tesseract-core-lstm.wasm', 'LICENSE:LICENSE-tesseract-core.txt'
]);
copy('@tesseract.js-data/eng', ['4.0.0_best_int/eng.traineddata.gz']);
