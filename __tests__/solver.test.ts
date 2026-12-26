import {countElementsInFormula as count,parseDraft} from "../lib/chem/parser";
import {solveEquation,analyzeBalanceability} from "../lib/chem/solver";
import {reactionCounts} from "../lib/chem/reaction";
import {PUZZLES,dailyPuzzle,offsetDate} from "../lib/puzzles";
import {streaks} from "../lib/progress";

test.each([
 ["H2 + O2 -> H2O",[2,1],[2]],
 ["Fe + O2 -> Fe2O3",[4,3],[2]],
 ["C3H8 + O2 -> CO2 + H2O",[1,5],[3,4]],
 ["Na3PO4 + CaCl2 -> Ca3(PO4)2 + NaCl",[2,3],[1,6]],
 ["KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2",[2,16],[2,2,8,5]],
 ["CuSO4·5H2O -> CuSO4 + H2O",[1],[1,5]],
 ["FeS2 + O2 -> Fe2O3 + SO2",[4,11],[2,8]],
 ["C2H6 + O2 -> CO2 + H2O",[2,7],[4,6]],
])("exact solver: %s",(eq,left,right)=>{
 const d=parseDraft(eq as string);
 expect(solveEquation(d.left.map(s=>s.formula),d.right.map(s=>s.formula),count)).toEqual({left,right});
});
test.each(["H2 + O2 -> CO2","H2 + O2 -> H2","H2 -> H2O","H2 + H2O -> H2O"])("impossible with all species: %s",eq=>{
 const d=parseDraft(eq);expect(analyzeBalanceability(d.left.map(s=>s.formula),d.right.map(s=>s.formula),count).status).toBe("impossible");
});
test("underdetermined positive solution preserves every species",()=>{
 const d=parseDraft("C + O2 -> CO + CO2");
 const sol=solveEquation(d.left.map(s=>s.formula),d.right.map(s=>s.formula),count)!;
 expect(sol).not.toBeNull();expect([...sol.left,...sol.right].every(x=>x>0&&Number.isInteger(x))).toBe(true);expect(reactionCounts(d,sol).balanced).toBe(true);
});
test("multiple hydrate segments get independent multipliers",()=>expect(count("CuSO4·5H2O·2NH3")).toEqual({Cu:1,S:1,O:9,H:16,N:2}));
test("unicode subscripts and phase labels",()=>expect(count("Ca(OH)₂(aq)")).toEqual({Ca:1,O:2,H:2}));
test.each(["Xx2","H0","H2)","Ca(OH","Ca[OH)2","H2O·","H^+","2","()","NaCl@"])("rejects malformed formula %s",f=>expect(()=>count(f)).toThrow());
test.each(["H2 + O2 ->","H2 + -> H2","H2 + + O2 -> H2O","H2 -> H2O +","H2 -> H2 -> H2","0H2 -> H2","H2 -> Xx"])("incomplete equation never balanced: %s",e=>{
 const d=parseDraft(e);expect(d.complete).toBe(false);expect(reactionCounts(d,{left:d.left.map(s=>s.coeff),right:d.right.map(s=>s.coeff)}).balanced).toBe(false);
});
test("all-zero coefficients never balanced",()=>expect(reactionCounts(parseDraft("H2 -> H2"),{left:[0],right:[0]}).balanced).toBe(false));
test.each(PUZZLES)("practice puzzle $id is solvable",p=>{
 const d=parseDraft(p.equation);const sol=solveEquation(d.left.map(s=>s.formula),d.right.map(s=>s.formula),count);
 expect(sol).not.toBeNull();expect(reactionCounts(d,sol!).balanced).toBe(true);
});
test("daily schedule is deterministic and follows difficulty",()=>{
 expect(dailyPuzzle("2026-12-21").level).toBe("Easy");
 expect(dailyPuzzle("2026-12-25").level).toBe("Medium");
 expect(dailyPuzzle("2026-12-26").level).toBe("Hard");
 expect(dailyPuzzle("2026-12-25")).toEqual(dailyPuzzle("2026-12-25"));
 expect(offsetDate("2026-01-01",-1)).toBe("2025-12-31");
});
test("streak excludes assisted daily reactions",()=>{
 const c=(date:string,assisted=false)=>({id:date,date,assisted,mode:"daily" as const,moves:3});
 expect(streaks({recent:[],completions:[c("2026-12-21"),c("2026-12-22"),c("2026-12-23",true),c("2026-12-24")]}, "2026-12-25")).toEqual({current:1,best:2});
});
