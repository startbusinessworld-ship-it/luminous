// Opens a zip in the browser, without any library: only the documents inside are sent.
// LuminosZip.open(blob) → [{name, size, bytes()}], in name order. Throws Error('zip_password' | 'zip_big' | 'zip_bad').
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.LuminosZip = make();
})(typeof self === 'object' ? self : this, function () {
  'use strict';
  const MAX_ZIP = 50 * 1024 * 1024, MAX_FILE = 10 * 1024 * 1024;
  const CP437 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº'; // accents in names written by older Windows tools
  const fail = code => new Error(code);
  const view = async (blob, from, to) => new DataView(await blob.slice(from, to).arrayBuffer());

  function text(bytes) {
    try { return new TextDecoder('utf-8', {fatal: true}).decode(bytes); }
    catch { return Array.from(bytes, b => b < 128 ? String.fromCharCode(b) : CP437[b - 128] || '_').join(''); }
  }

  async function open(blob) {
    if (blob.size > MAX_ZIP) throw fail('zip_big');
    // The list of files is at the end, just before an optional comment of 65,535 bytes at most.
    const start = Math.max(0, blob.size - 65557), tail = await view(blob, start, blob.size);
    let at = tail.byteLength - 22;
    while (at >= 0 && tail.getUint32(at, true) !== 0x06054b50) at--;
    if (at < 0) throw fail('zip_bad');
    const count = tail.getUint16(at + 10, true), size = tail.getUint32(at + 12, true), offset = tail.getUint32(at + 16, true);
    if (offset + size > start + at) throw fail('zip_bad');
    const dir = await view(blob, offset, offset + size), files = [];
    for (let i = 0, p = 0; i < count; i++) {
      if (p + 46 > size || dir.getUint32(p, true) !== 0x02014b50) throw fail('zip_bad');
      const n = dir.getUint16(p + 28, true), next = p + 46 + n + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
      if (next > size) throw fail('zip_bad');
      const path = text(new Uint8Array(dir.buffer, p + 46, n)).replace(/\\/g, '/'), name = path.split('/').pop();
      const entry = {locked: dir.getUint16(p + 8, true) & 1, method: dir.getUint16(p + 10, true), packed: dir.getUint32(p + 20, true), size: dir.getUint32(p + 24, true), local: dir.getUint32(p + 42, true)};
      p = next;
      // Folders, and what macOS and Windows add on their own.
      if (!name || name[0] === '.' || /(^|\/)__MACOSX\//.test(path) || /^(thumbs\.db|desktop\.ini)$/i.test(name)) continue;
      if (entry.locked) throw fail('zip_password');
      files.push({name, path, size: entry.size, bytes: () => extract(blob, entry)});
    }
    return files.sort((a, b) => a.path.localeCompare(b.path, 'en', {numeric: true})).map(({name, size, bytes}) => ({name, size, bytes}));
  }

  async function extract(blob, e) {
    if (e.size > MAX_FILE) throw fail('size');
    if (e.local + 30 > blob.size) throw fail('zip_bad');
    const head = await view(blob, e.local, e.local + 30);
    if (head.getUint32(0, true) !== 0x04034b50) throw fail('zip_bad');
    const from = e.local + 30 + head.getUint16(26, true) + head.getUint16(28, true), packed = blob.slice(from, from + e.packed);
    if (e.method !== 0 && e.method !== 8) throw fail('zip_bad');
    const out = new Uint8Array(e.size);
    let got = 0;
    try {
      const reader = (e.method ? packed.stream().pipeThrough(new DecompressionStream('deflate-raw')) : packed.stream()).getReader();
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        // Never unpack more than what is announced, whatever the file really holds.
        if (got + value.length > e.size) { reader.cancel().catch(() => {}); throw fail('zip_bad'); }
        out.set(value, got); got += value.length;
      }
    } catch { throw fail('zip_bad'); }
    if (got !== e.size) throw fail('zip_bad');
    return out;
  }

  return {open};
});
