/* Arabic changes the noun with the number: one, two, 3 to 10, 11 to 99, then hundreds. */
const rule = new Intl.PluralRules("ar");
type Noun = { one: string; two: string; few: string; many: string; other: string };
export const WORD: Noun = { one: "كلمة واحدة", two: "كلمتان", few: "كلمات", many: "كلمة", other: "كلمة" };
export const TEXT: Noun = { one: "نص واحد", two: "نصان", few: "نصوص", many: "نصًا", other: "نص" };
export const MISS: Noun = { one: "خطأ واحد", two: "خطآن", few: "أخطاء", many: "خطأ", other: "خطأ" };
export const RUN: Noun = { one: "قراءة واحدة", two: "قراءتان", few: "قراءات", many: "قراءة", other: "قراءة" };
export function count(n: number, noun: Noun) {
  const k = rule.select(n);
  return k === "one" || k === "two" ? noun[k] : `${n} ${k === "zero" ? noun.few : noun[k]}`;
}
// Algerian month names and 0-9 digits.
export const when = (t: number) => new Date(t).toLocaleDateString("ar-DZ-u-nu-latn", { day: "numeric", month: "long" });
