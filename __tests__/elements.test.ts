import {ELEMENTS,getElement,findElements,positionLabel,FAMILIES} from "../lib/elements";
import {mysteryFor,mysteryHints,locatorFor,compareElements,cleanAttempts,emptyGames,addAttempt,mysteryResult,locatorResult,gameStats,gameShare,MYSTERY_LIMIT,LOCATOR_ROUNDS} from "../lib/element-games";
import {offsetDate} from "../lib/puzzles";
const date="2026-12-26";
test("all 118 elements have unique atomic numbers and table slots",()=>{
 expect(ELEMENTS.map(e=>e.number)).toEqual(Array.from({length:118},(_,i)=>i+1));
 expect(new Set(ELEMENTS.map(e=>e.row+":"+e.column)).size).toBe(118);
 expect(ELEMENTS.every(e=>e.column>=1&&e.column<=18&&e.row>=1&&e.row<=9&&FAMILIES.includes(e.family))).toBe(true);
});
test("representative groups, series and states",()=>{
 expect(getElement(1)).toMatchObject({symbol:"H",period:1,group:1,state:"Gas"});
 expect(getElement(2)).toMatchObject({symbol:"He",period:1,group:18});
 expect(getElement(29)).toMatchObject({symbol:"Cu",group:11});
 expect(getElement(35)?.state).toBe("Liquid");
 expect(getElement(80)?.state).toBe("Liquid");
 expect(getElement(118)?.state).toBe("Unknown");
 expect(positionLabel(getElement(57)!)).toBe("Lanthanide series, position 1");
 expect(positionLabel(getElement(103)!)).toBe("Actinide series, position 15");
});
test.each([["Au",79],["gold",79],["79",79],["aluminum",13],["aluminium",13],["caesium",55],["sulphur",16]])("search %s", (q,n)=>expect(findElements(q)[0]?.number).toBe(n));
test("mystery schedule, clues and feedback",()=>{
 const pool=new Set<number>();
 for(let i=0;i<100;i++){
  const d=offsetDate(date,i),e=mysteryFor(d);pool.add(e.number);
  expect(mysteryFor(d).number).toBe(e.number);
  expect(mysteryFor(offsetDate(d,1)).number).not.toBe(e.number);
  expect(mysteryHints(e)).toHaveLength(MYSTERY_LIMIT);
  expect(mysteryHints(e).every(c=>typeof c==="string"&&c.length>0)).toBe(true);
 }
 expect(pool.size).toBeGreaterThan(30);
 expect(compareElements(getElement(29)!,getElement(79)!).find(c=>c.label==="Atomic number")?.kind).toBe("higher");
 expect(compareElements(getElement(79)!,getElement(29)!).find(c=>c.label==="Atomic number")?.kind).toBe("lower");
 expect(compareElements(getElement(29)!,getElement(79)!).find(c=>c.label==="State")?.kind).toBe("match");
 expect(compareElements(getElement(118)!,getElement(79)!).find(c=>c.label==="State")?.kind).toBe("unknown");
});
test("locator deterministic five unique prompts and all elements can occur",()=>{
 const pool=new Set<number>();
 for(let i=0;i<600;i++){
  const d=offsetDate(date,i),a=locatorFor(d).map(e=>e.number);
  a.forEach(n=>pool.add(n));
  expect(a).toEqual(locatorFor(d).map(e=>e.number));
  expect(new Set(a).size).toBe(LOCATOR_ROUNDS);
 }
 expect(pool.size).toBe(118);
});
test("mystery duplicate guesses and guesses after success are blocked",()=>{
 const answer=mysteryFor(date).number,wrong=ELEMENTS.find(e=>e.number!==answer)!.number;
 let g=addAttempt(emptyGames(),"mystery",date,wrong);
 expect(addAttempt(g,"mystery",date,wrong)).toBe(g);
 g=addAttempt(g,"mystery",date,answer);
 expect(mysteryResult(date,g.mystery[date])).toEqual({won:true,finished:true});
 expect(addAttempt(g,"mystery",date,answer)).toBe(g);
 expect(gameShare("mystery",date,g.mystery[date])).toContain("2/6 guesses");
});
test("mystery clean and exhausted attempts",()=>{
 const answer=mysteryFor(date).number,wrong=ELEMENTS.filter(e=>e.number!==answer).map(e=>e.number);
 const a=cleanAttempts("mystery",date,[null,-1,wrong[0],wrong[0],...wrong.slice(1,12)]);
 expect(a).toHaveLength(MYSTERY_LIMIT);
 expect(mysteryResult(date,a)).toEqual({won:false,finished:true});
 expect(cleanAttempts("mystery",date,[wrong[0],answer,wrong[1]])).toEqual([wrong[0],answer]);
 expect(cleanAttempts("locator","invalid",[1,2])).toEqual([]);
});
test("locator scoring, attempt limit and share",()=>{
 const a=locatorFor(date).map(e=>e.number);
 let g=emptyGames();
 a.forEach((n,i)=>g=addAttempt(g,"locator",date,i===1?(n===1?2:1):n));
 expect(locatorResult(date,g.locator[date])).toEqual({score:4,finished:true});
 expect(addAttempt(g,"locator",date,1)).toBe(g);
 expect(gameShare("locator",date,g.locator[date])).toContain("4/5 exact placements");
 expect(gameShare("locator",date,g.locator[date])).not.toContain(locatorFor(date)[0].name);
});
test("separate game streaks survive unfinished today",()=>{
 let g=emptyGames();
 for(const d of [offsetDate(date,-2),offsetDate(date,-1)]){
  g=addAttempt(g,"mystery",d,mysteryFor(d).number);
  for(const e of locatorFor(d))g=addAttempt(g,"locator",d,e.number);
 }
 expect(gameStats(g,"mystery",date)).toMatchObject({current:2,best:2,completed:2,wins:2});
 expect(gameStats(g,"locator",date)).toMatchObject({current:2,best:2,bestScore:5,completed:2});
});
