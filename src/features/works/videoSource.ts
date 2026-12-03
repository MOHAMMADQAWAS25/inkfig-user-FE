export function isMovSource(file: Pick<File, "name" | "type">): boolean {
  return file.type === "video/quicktime" || /\.mov$/i.test(file.name);
}
