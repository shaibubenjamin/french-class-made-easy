/** Noun gender from the article shown with it: "le / un" masculine, "la / une" feminine. */
export function nounGender(fr: string): "m" | "f" | null {
  const w = fr.trim().toLowerCase();
  if (/^(le|un) \p{L}/u.test(w)) return "m";
  if (/^(la|une) \p{L}/u.test(w)) return "f";
  return null;
}
