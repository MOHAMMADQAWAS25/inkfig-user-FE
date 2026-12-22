import { mkdir, readFile, writeFile } from "node:fs/promises";

const base = "node_modules/libheif-js/";
const source = [
  "libheif-js — https://github.com/catdad-experiments/libheif-js",
  await readFile(base + "LICENSE", "utf8"),
  await readFile(base + "libheif-wasm/LICENSE", "utf8"),
].join("\n\n");
await mkdir("dist/licenses", { recursive: true });
await writeFile("dist/licenses/libheif-js.txt", source);
