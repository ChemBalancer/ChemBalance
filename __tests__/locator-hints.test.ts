import {ELEMENTS} from "../lib/elements";
import {beginLocator,cleanLocator,emptyLocator,locatorHint,locatorSequence,placeLocator} from "../lib/locator";

const date="2026-12-26",start=Date.parse(date+"T12:00:00Z");
test("no hint before a wrong attempt, or for a missing or already filled element",()=>{
 expect(locatorHint(3,0,new Set())).toBeNull();
 expect(locatorHint(undefined,1,new Set())).toBeNull();
 expect(locatorHint(999,1,new Set())).toBeNull();
 expect(locatorHint(3,1,new Set([3]))).toBeNull();
});
test("all 118 elements get narrowing regions that contain the correct position, ending with the exact cell",()=>{
 for(const element of ELEMENTS){
  const first=locatorHint(element.number,1,new Set())!;
  const second=locatorHint(element.number,2,new Set())!;
  const third=locatorHint(element.number,3,new Set())!;
  expect(first.slots.has(element.number)).toBe(true);
  expect(second.slots.has(element.number)).toBe(true);
  for(const n of second.slots)expect(first.slots.has(n)).toBe(true);
  if(first.slots.size>1)expect(second.slots.size).toBeLessThan(first.slots.size);
  expect(third.slots).toEqual(new Set([element.number]));
  expect(third.exact).toBe(true);
  expect(locatorHint(element.number,7,new Set())).toEqual(third);
  for(const n of first.slots){
   const e=ELEMENTS.find(e=>e.number===n)!;
   expect(Math.max(Math.abs(e.row-element.row),Math.abs(e.column-element.column))).toBeLessThanOrEqual(3);
  }
 }
});
test("sparse or nearly complete boards exclude already-filled positions",()=>{
 const occupied=new Set(ELEMENTS.map(e=>e.number).filter(n=>n!==3&&n!==4&&n!==11));
 const hints=[1,2,3].map(n=>locatorHint(3,n,occupied)!);
 for(const hint of hints){
  expect(hint.slots.has(3)).toBe(true);
  for(const n of hint.slots)expect(occupied.has(n)).toBe(false);
 }
 expect(hints[0].slots).toEqual(new Set([3,4,11]));
 expect(hints[1].slots.size).toBeLessThan(hints[0].slots.size);
 expect(hints[2].slots).toEqual(new Set([3]));
 const oneLeft=new Set(ELEMENTS.map(e=>e.number).filter(n=>n!==3));
 expect(locatorHint(3,1,oneLeft)).toMatchObject({exact:true,slots:new Set([3])});
});
test("hints grow with wrong guesses during a run and reset for each new element",()=>{
 let data=beginLocator(emptyLocator(),date,start);
 const order=locatorSequence(date);
 expect(data.days[date].run.currentMisses).toBe(0);
 for(let miss=1;miss<=3;miss++){
  data=placeLocator(data,date,start,0,order[1],start+miss*1000)!.data;
  expect(data.days[date].run).toMatchObject({currentMisses:miss,mistakes:miss,placed:0});
  expect(locatorHint(order[0],data.days[date].run.currentMisses,new Set())?.stage).toBe(miss);
  expect(cleanLocator(data)).toEqual(emptyLocator());
 }
 data=placeLocator(data,date,start,0,order[0],start+4000)!.data;
 expect(data.days[date].run).toMatchObject({currentMisses:0,mistakes:3,placed:1});
 expect(locatorHint(order[1],data.days[date].run.currentMisses,new Set([order[0]]))).toBeNull();
 expect(placeLocator(data,date,start,1,order[0],start+4500)).toBeNull();
 data=placeLocator(data,date,start,1,order[2],start+5000)!.data;
 expect(data.days[date].run).toMatchObject({currentMisses:1,mistakes:4,placed:1});
 expect(beginLocator(data,date,start+6000,true).days[date].run.currentMisses).toBe(0);
});
test("old v2.2 unfinished saves discard the run but preserve previous best",()=>{
 const raw={days:{[date]:{run:{startedAt:start,placed:25,mistakes:4,finishedAt:null},best:{elapsedMs:90000,mistakes:3},completedRuns:1}}};
 const restored=cleanLocator(raw);
 expect(restored.days[date]).toEqual({...raw.days[date],run:null});
 expect(cleanLocator({days:{[date]:{...raw.days[date],best:null,completedRuns:0}}})).toEqual(emptyLocator());
});
