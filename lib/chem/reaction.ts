import { countElementsInFormula,multiplyCounts,sumCounts,mergeElements,ParsedDraft } from "./parser";
import { Coefficients } from "./solver";
export function reactionCounts(draft:ParsedDraft,coeffs:Coefficients) {
  const side=(s:"left"|"right")=>sumCounts(draft[s].map((sp,i)=>multiplyCounts(countElementsInFormula(sp.formula),coeffs[s][i]??sp.coeff)));
  const left=side("left"),right=side("right"),elements=mergeElements(left,right);
  const matched=elements.filter(el=>left[el]===right[el]).length;
  const balanced=draft.complete && elements.length>0 && matched===elements.length &&
    [...coeffs.left,...coeffs.right].every(n=>Number.isInteger(n)&&n>0);
  return {left,right,elements,matched,balanced};
}
