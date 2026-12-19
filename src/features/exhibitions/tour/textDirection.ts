/** Canvas has no dir="auto", so resolve its base direction from the first
 *  letter, skipping neutral punctuation, numbers and combining marks. */
export function textDirection(value: string): "rtl" | "ltr" {
  const firstLetter = value.match(/\p{Letter}/u)?.[0];
  return firstLetter && /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}\p{Script=Samaritan}\p{Script=Mandaic}]/u.test(firstLetter)
    ? "rtl"
    : "ltr";
}
