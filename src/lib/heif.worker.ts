import createHeif from "libheif-js/libheif-wasm/libheif-bundle.mjs";
import { fitArtwork } from "../features/works/artworkSize";

// One worker per file. Terminating it releases the decoder and its entire WASM heap.
self.onmessage = async ({ data: file }: MessageEvent<File>) => {
  try {
    const lib = await createHeif();
    const images = new lib.HeifDecoder().decode(new Uint8Array(await file.arrayBuffer()));
    const photo = images.find(image => image.is_primary()) ?? images[0];
    if (!photo) throw new Error();
    const width = photo.get_width();
    const height = photo.get_height();
    if (width <= 0 || height <= 0) throw new Error();
    const fit = fitArtwork(width, height);
    const pixels = await new Promise<ImageData>((resolve, reject) => {
      photo.display(new ImageData(width, height), result => result ? resolve(result) : reject());
    });
    const bitmap = await createImageBitmap(pixels, fit
      ? { resizeWidth: fit.width, resizeHeight: fit.height, resizeQuality: "high" }
      : {});
    self.postMessage(bitmap, { transfer: [bitmap] });
  } catch {
    self.postMessage(null);
  }
};
