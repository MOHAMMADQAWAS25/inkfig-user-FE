export class TransferInterrupted extends Error {}

export function sendWithUploadProgress(url: string, request: {
  method: "PUT" | "POST";
  body: Blob | FormData | string;
  headers: Record<string, string>;
  signal?: AbortSignal;
  onProgress: (loaded: number, total: number | null) => void;
  onSent?: () => void;
}): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    if (request.signal?.aborted) {
      reject(request.signal.reason);
      return;
    }
    xhr.upload.addEventListener("progress", event => request.onProgress(event.loaded, event.lengthComputable ? event.total : null));
    xhr.upload.addEventListener("load", () => request.onSent?.());
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText);
      else if (xhr.status === 408 || xhr.status >= 500) reject(new TransferInterrupted("Upload failed."));
      else reject(new Error("Upload failed."));
    });
    xhr.addEventListener("error", () => reject(new TransferInterrupted("Could not reach storage.")));
    xhr.addEventListener("timeout", () => reject(new TransferInterrupted("The upload timed out.")));
    xhr.addEventListener("abort", () => reject(request.signal?.reason ?? new DOMException("Upload canceled", "AbortError")));
    xhr.addEventListener("loadend", () => request.signal?.removeEventListener("abort", abort));
    xhr.open(request.method, url);
    xhr.timeout = 120_000;
    for (const [name, value] of Object.entries(request.headers)) xhr.setRequestHeader(name, value);
    request.signal?.addEventListener("abort", abort, { once: true });
    xhr.send(request.body);
  });
}
