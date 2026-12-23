// Text of a photo or scan, read on our own server with PaddleOCR (PP-OCRv6 tiny, Apache-2.0, models in lib/ocr).
// Free and private: no document leaves the site. Returns the words with their position, like the text of a PDF.
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const MAX_SIDE = 2000, MIN_CONFIDENCE = 0.5;

let service;
function load() {
  return service ||= (async () => {
    const {PaddleOcrService, parseRecognitionDictionary} = require('paddleocr');
    const ort = require('onnxruntime-web');
    ort.env.wasm.numThreads = 1;
    ort.env.logLevel = 'error';
    const [det, rec, dict] = await Promise.all(['PP-OCRv6_tiny_det.onnx', 'PP-OCRv6_tiny_rec.onnx', 'ppocrv6_tiny_dict.txt'].map(f => readFile(path.join(__dirname, 'ocr', f))));
    const model = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
    return PaddleOcrService.createInstance({ort, modelPreset: 'PP-OCRv6_tiny', detection: {modelBuffer: model(det)},
      recognition: {modelBuffer: model(rec), charactersDictionary: parseRecognitionDictionary(dict.toString('utf8'))}});
  })().catch(e => { service = null; throw Object.assign(e, {ocr: true}); }); // our fault, not the photo's
}

// input: image file (Buffer), or raw pixels {data, width, height} taken from a scanned PDF.
async function words(input) {
  const source = Buffer.isBuffer(input) ? sharp(input, {limitInputPixels: 60e6}).rotate()
    : sharp(input.data, {raw: {width: input.width, height: input.height, channels: Math.round(input.data.length / (input.width * input.height))}});
  const {data, info} = await source.flatten({background: '#fff'}).toColourspace('srgb').resize({width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true}).raw().toBuffer({resolveWithObject: true});
  const found = await (await load()).recognize({width: info.width, height: info.height, data: new Uint8Array(data)});
  return arrange(found);
}
function arrange(found) {
  return straighten(found.filter(w => w.text.trim() && w.confidence >= MIN_CONFIDENCE).map(({text, box, confidence}) => {
    const p = box.points || [{x: box.x, y: box.y}, {x: box.x + box.width, y: box.y}, {x: box.x + box.width, y: box.y + box.height}, {x: box.x, y: box.y + box.height}];
    return {str: text.trim(), confidence, x: (p[0].x + p[3].x) / 2, right: (p[1].x + p[2].x) / 2,
      y1: (p[0].y + p[3].y) / 2, y2: (p[1].y + p[2].y) / 2, size: Math.max(4, (p[3].y - p[0].y + p[2].y - p[1].y) / 2)};
  }));
}

// A page held at an angle: learn how text slopes across the photo from its long words, then level every row.
function straighten(list) {
  if (!list.length) return [];
  const long = list.filter(w => w.right - w.x > w.size * 4);
  const mid = list.reduce((s, w) => s + w.right, 0) / list.length;
  // slope = a + b·x + c·y, least squares weighted by the width of the word
  const m = [[1e-6, 0, 0, 0], [0, 1e-6, 0, 0], [0, 0, 1e-6, 0]], k = 1000;
  for (const w of long) {
    const v = [1, ((w.x + w.right) / 2 - mid) / k, (w.y1 + w.y2) / 2 / k], slope = (w.y2 - w.y1) / (w.right - w.x), weight = (w.right - w.x) / 100;
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) m[i][j] += weight * v[i] * v[j]; m[i][3] += weight * v[i] * slope; }
  }
  for (let i = 0; i < 3; i++) for (let r = 0; r < 3; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let c = i; c < 4; c++) m[r][c] -= f * m[i][c]; }
  const [a, b, c] = long.length < 4 ? [0, 0, 0] : m.map((row, i) => row[3] / row[i]);
  return list.map(w => {
    const dx = (w.x + w.right) / 2 - mid, y = (w.y1 + w.y2) / 2;
    return {str: w.str, confidence: w.confidence, x: w.x, width: w.right - w.x, y: -(y - dx * (a + b * dx / k / 2 + c * y / k)), fontSize: w.size};
  });
}
module.exports = {words, arrange};
