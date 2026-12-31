import type { FiveElement } from "../model/saju-result";

const ELEMENT_TONES: Record<FiveElement, string> = {
  목: "bg-emerald-50 text-emerald-800",
  화: "bg-rose-50 text-rose-800",
  토: "bg-amber-50 text-amber-800",
  금: "bg-slate-200 text-slate-700",
  수: "bg-sky-50 text-sky-800",
};

export function getElementTone(element: FiveElement) {
  return ELEMENT_TONES[element];
}
