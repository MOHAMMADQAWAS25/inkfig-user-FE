export function isMovSource(file: Pick<File, "name" | "type">): boolean {
  return file.type === "video/quicktime" || /\.mov$/i.test(file.name);
}

export function isMkvSource(file: Pick<File, "name" | "type">): boolean {
  return file.type === "video/x-matroska" || file.type === "video/matroska" || /\.mkv$/i.test(file.name);
}
