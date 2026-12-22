// iOS Photos can deliver an MPO as image/jpeg. Keep the encoded primary picture
// and its Exif orientation / ICC profile, without decoding a full-size canvas.
const PREFIX = 65536;
const MAX_SCAN = 32 * 1024 * 1024;

// Preserve just IFD0 Orientation. Copying the original APP1 blocks would also
// expose location data, embedded thumbnails and references to removed images.
function exifOrientation(payload: Uint8Array) {
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  if (view.byteLength < 16 || view.getUint32(0) !== 0x45786966 || view.getUint16(4) !== 0) return;
  const little = view.getUint16(6) === 0x4949;
  if ((!little && view.getUint16(6) !== 0x4d4d) || view.getUint16(8, little) !== 42) return;
  const directory = 6 + view.getUint32(10, little);
  if (directory < 14 || directory + 2 > view.byteLength) return;
  const count = view.getUint16(directory, little);
  for (let i = 0; i < count; i++) {
    const entry = directory + 2 + 12 * i;
    if (entry + 12 > view.byteLength) return;
    if (view.getUint16(entry, little) !== 0x112 || view.getUint16(entry + 2, little) !== 3 ||
        view.getUint32(entry + 4, little) !== 1) continue;
    const value = view.getUint16(entry + 8, little);
    if (value >= 1 && value <= 8) return value;
  }
}

function orientationSegment(value: number) {
  return Uint8Array.of(
    0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, // APP1 Exif
    0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, // Big endian, one IFD0 entry
    1, 18, 0, 3, 0, 0, 0, 1, 0, value, 0, 0, 0, 0, 0, 0,
  );
}

export async function primaryJpeg(file: File, signal?: AbortSignal, prefix?: DataView): Promise<File> {
  if (file.type !== "image/jpeg" || file.size < 12) return file;
  signal?.throwIfAborted();
  let bytes = prefix
    ? new Uint8Array(prefix.buffer, prefix.byteOffset, prefix.byteLength)
    : new Uint8Array(await file.slice(0, PREFIX).arrayBuffer());
  signal?.throwIfAborted();
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return file;

  // Only read beyond the prefix for long headers or actual multi-picture files.
  // Larger sources without a complete primary picture go through normal resizing.
  let offset = 2, scanning = false, multiPicture = false;
  const remove: [number, number][] = [];
  while (offset < file.size) {
    if (scanning && offset < bytes.length) {
      const marker = bytes.indexOf(0xff, offset);
      offset = marker < 0 ? bytes.length : marker;
    }
    if (offset + 8 > bytes.length && bytes.length < file.size && bytes.length < MAX_SCAN) {
      bytes = new Uint8Array(await file.slice(0, MAX_SCAN).arrayBuffer());
      signal?.throwIfAborted();
      continue;
    }
    if (bytes[offset] !== 0xff) break;
    while (bytes[offset + 1] === 0xff) offset++;
    const code = bytes[offset + 1];
    if (code === 0xd9) {
      if (!scanning || !multiPicture) break;
      const pieces: BlobPart[] = [];
      let start = 0, oriented = false;
      for (const [from, to] of remove) {
        pieces.push(file.slice(start, from));
        if (!oriented && bytes[from + 1] === 0xe1) {
          const orientation = exifOrientation(bytes.subarray(from + 4, to));
          if (orientation) {
            pieces.push(orientationSegment(orientation));
            oriented = true;
          }
        }
        start = to;
      }
      pieces.push(file.slice(start, offset + 2));
      return new File(pieces, file.name, { type: "image/jpeg", lastModified: file.lastModified });
    }
    // Byte stuffing and restart markers in entropy-coded data have no length.
    if (scanning && (code === 0 || (code >= 0xd0 && code <= 0xd7))) {
      offset += 2;
      continue;
    }
    if (offset + 4 > bytes.length || code === 0xd8 || code === 0) break;
    const length = bytes[offset + 2] * 256 + bytes[offset + 3];
    if (length < 2) break;
    const end = offset + 2 + length;
    // The APP2 signature distinguishes MPF from ICC color profiles.
    const mpf = code === 0xe2 && length >= 6 && bytes[offset + 4] === 77 && bytes[offset + 5] === 80
      && bytes[offset + 6] === 70 && bytes[offset + 7] === 0;
    if (mpf || code === 0xe1) {
      if (remove.length >= 128) break; // Bound blob fragments on malformed inputs.
      remove.push([offset, end]);
      if (mpf) multiPicture = true;
    }
    if (code === 0xda) {
      if (!multiPicture) return file;
      scanning = true;
    }
    offset = end;
  }
  return file;
}
