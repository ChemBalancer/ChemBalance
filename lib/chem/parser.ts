export type Counts = Record<string, number>;
export type Species = { coeff: number; formula: string };
export const MAX_SPECIES = 16;
export const MAX_COEFFICIENT = 1000000;
const symbols = new Set("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" "));
export function normalizeArrow(s: string) {
  return s.replace(/⇌|<=>|⟷|⇒|→|<-+>|=+>|-+>/g, "->");
}
export function normalizeSubscripts(s: string) {
  return s.replace(/[₀-₉]/g, c => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c)));
}
export function splitEquation(eqn: string) {
  const parts = normalizeArrow(eqn).split("->");
  if (parts.length !== 2) return null;
  return { left: parts[0].split("+").map(s=>s.trim()).filter(Boolean), right: parts[1].split("+").map(s=>s.trim()).filter(Boolean) };
}
export function parseSpecies(raw: string): Species {
  const m = normalizeSubscripts(raw).trim().match(/^(\d+)\s*(.*)$/);
  return m ? {coeff: Number(m[1]), formula:m[2].trim()} : {coeff:1,formula:normalizeSubscripts(raw).trim()};
}
function add(target: Counts, source: Counts, factor = 1) {
  for (const [el,n] of Object.entries(source)) {
    const v = (target[el] || 0) + n * factor;
    if (!Number.isSafeInteger(v) || v > 1000000) throw new Error("Atom count exceeds the supported range.");
    target[el] = v;
  }
}
// Strict recursive parser for neutral species, nested groups and each independent hydrate segment.
export function countElementsInFormula(formula: string): Counts {
  const s = normalizeSubscripts(formula).replace(/\s+/g,"").replace(/\((aq|s|l|g)\)$/,"");
  if (!s || s.length > 180) throw new Error("Enter a complete chemical formula (up to 180 characters).");
  let i = 0;
  const number = () => {
    const start=i;
    while (/\d/.test(s[i] || "")) i++;
    const n = i===start ? 1 : Number(s.slice(start,i));
    if (!Number.isSafeInteger(n) || n<1 || n>1000000) throw new Error("Subscripts and multipliers must be positive integers.");
    return n;
  };
  const close: Record<string,string> = {"(":")","[":"]","{":"}"};
  function group(end = "", depth = 0): Counts {
    if (depth>25) throw new Error("Too many nested groups.");
    const result: Counts = {};
    while(i<s.length && s[i]!==end && s[i]!=="·" && s[i]!==".") {
      if (close[s[i]]) {
        const closer=close[s[i++]];
        const inner=group(closer,depth+1);
        if (s[i]!==closer) throw new Error("Check the matching brackets.");
        i++;
        add(result,inner,number());
      } else {
        const m=s.slice(i).match(/^[A-Z][a-z]?/);
        if(!m) throw new Error("Use valid element symbols, subscripts and brackets. Ionic charges are not supported yet.");
        const el=m[0]; i+=el.length;
        if(!symbols.has(el)) throw new Error("Unknown element: "+el);
        add(result,{[el]:number()});
      }
    }
    if(!Object.keys(result).length) throw new Error("A formula or group cannot be empty.");
    return result;
  }
  const result:Counts={};
  while(i<s.length) {
    const factor=number();
    add(result,group(),factor);
    if(i===s.length) break;
    if(s[i]!=="·" && s[i]!==".") throw new Error("Check the formula.");
    i++;
    if(i===s.length) throw new Error("Complete the hydrate formula.");
  }
  return result;
}
export function multiplyCounts(counts: Counts, k: number): Counts {
  return Object.fromEntries(Object.entries(counts).map(([el,n])=>[el,n*k]));
}
export function sumCounts(list: Counts[]): Counts {
  const out: Counts={};
  for(const obj of list) for(const [el,n] of Object.entries(obj)) out[el]=(out[el]||0)+n;
  return out;
}
export function mergeElements(lhs: Counts,rhs: Counts) {
  return Array.from(new Set([...Object.keys(lhs),...Object.keys(rhs)])).sort();
}
export type ParsedDraft = {left:Species[];right:Species[];hasArrow:boolean;complete:boolean;error:string|null};
export function parseDraft(input:string):ParsedDraft {
  const parts=normalizeArrow(input).split("->");
  const result:ParsedDraft={left:[],right:[],hasArrow:parts.length>1,complete:false,error:null};
  if(parts.length>2) return {...result,error:"Use only one reaction arrow."};
  if(input.length>700) return {...result,error:"Keep the equation under 700 characters."};
  if(/\^|[⁺⁻]|\+\s*\+|(?:^|->)\s*\+|(?:\(aq\)|\(s\)|\(l\)|\(g\))\s*[-−]/.test(normalizeArrow(input)))
    return {...result,error:"Check the separators. Ionic charge notation is not supported yet."};
  for(let side=0;side<parts.length;side++) {
    const chunks=parts[side].split("+");
    for(let j=0;j<chunks.length;j++) {
      const raw=chunks[j].trim();
      if(!raw) continue;
      const species=parseSpecies(raw);
      try {
        if(!Number.isSafeInteger(species.coeff)||species.coeff<1||species.coeff>MAX_COEFFICIENT) throw new Error("Use positive whole-number coefficients.");
        countElementsInFormula(species.formula);
        (side===0?result.left:result.right).push(species);
      } catch(e) { result.error=(e as Error).message; }
    }
  }
  if(result.left.length+result.right.length>MAX_SPECIES) result.error="Use at most "+MAX_SPECIES+" species.";
  // Missing/incomplete trailing terms never count as balanced.
  result.complete=!result.error && parts.length===2 && result.left.length>0 && result.right.length>0 && parts.every(p=>!p.trim().endsWith("+"));
  return result;
}
