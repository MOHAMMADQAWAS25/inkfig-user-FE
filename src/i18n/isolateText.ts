/** Isolate a value interpolated into a translated plain-text message. */
export function isolateText(value: string): string {
  return `\u2068${value}\u2069`;
}
