// Full-table timed Locator. The old five-round data intentionally remains separate.
import {ELEMENTS,getElement} from "./elements";
import {DAY,offsetDate} from "./puzzles";

export const LOCATOR_TOTAL=ELEMENTS.length;
export const LOCATOR_KEY="chemometry-locator-speed-v1";
export const LOCATOR_HINT_STAGES=3;
export type LocatorRun={startedAt:number;placed:number;mistakes:number;currentMisses:number;finishedAt:number|null};
export type LocatorBest={elapsedMs:number;mistakes:number};
export type LocatorDay={run:LocatorRun|null;best:LocatorBest|null;completedRuns:number};
export type LocatorData={days:Record<string,LocatorDay>};
export const emptyLocator=():LocatorData=>({days:{}});
const natural=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
function validDate(date:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 const ms=Date.parse(date+"T00:00:00Z");
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===date;
}
// Stable, seeded Fisher-Yates shuffle. Every day uses each element exactly once.
export function locatorSequence(date:string):number[]{
 const order=ELEMENTS.map(e=>e.number);
 let seed=((Math.floor(Date.parse(date+"T00:00:00Z")/DAY)^0x9364ac7b)>>>0)||1;
 for(let i=order.length-1;i>0;i--){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;
  const j=seed%(i+1);[order[i],order[j]]=[order[j],order[i]];
 }
 return order;
}
// Neighbourhoods use the displayed periodic-table grid, including the separated f-block.
export type LocatorHint={stage:number;slots:Set<number>;exact:boolean};
export function locatorHint(target:number|undefined,misses:number,filled:ReadonlySet<number>):LocatorHint|null{
 const element=target===undefined?undefined:getElement(target);
 if(!element||!natural(misses)||misses===0||filled.has(element.number))return null;
 const stage=Math.min(misses,LOCATOR_HINT_STAGES);
 const neighbourhood=(radius:number)=>ELEMENTS.filter(e=>!filled.has(e.number)&&Math.max(Math.abs(e.row-element.row),Math.abs(e.column-element.column))<=radius).map(e=>e.number);
 const broad=neighbourhood(3),close=neighbourhood(1);
 // In a sparse table, skip a redundant second region and highlight the answer.
 const numbers=stage===1?broad:stage===2&&close.length<broad.length?close:[element.number];
 const slots=new Set(numbers);
 return {stage,slots,exact:slots.size===1};
}
export function locatorElapsed(run:LocatorRun,now=Date.now()){
 return Math.max(0,(run.finishedAt??now)-run.startedAt);
}
export function formatLocatorTime(ms:number){
 const seconds=Math.max(0,Math.floor(ms/1000));
 return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
}
export function beginLocator(data:LocatorData,date:string,now:number,replace=false):LocatorData{
 if(!validDate(date)||!natural(now))return data;
 const previous=data.days[date];
 if(previous?.run&&!replace)return data;
 // A restarted run must have a different identity even for same-millisecond clicks.
 const startedAt=previous?.run?Math.max(now,previous.run.startedAt+1):now;
 return {days:{...data.days,[date]:{run:{startedAt,placed:0,mistakes:0,currentMisses:0,finishedAt:null},best:previous?.best??null,completedRuns:previous?.completedRuns??0}}};
}
// An abandoned run never counts towards completion or changes the personal best.
export function abandonLocator(data:LocatorData,date:string,expectedStart:number):LocatorData{
 const day=data.days[date],run=day?.run;
 if(!run||run.finishedAt!==null||run.startedAt!==expectedStart)return data;
 const days={...data.days};
 if(day.best)days[date]={...day,run:null};else delete days[date];
 return {days};
}
// Combine saved results with only this page instance's in-memory run.
// A different tab may have completed a run in the meantime.
export function withActiveLocator(saved:LocatorData,current:LocatorData):LocatorData{
 const days={...saved.days};
 for(const [date,day] of Object.entries(current.days)){
  if(day.run&&day.run.finishedAt===null){
   const record=saved.days[date];
   days[date]={run:day.run,best:record?.best??null,completedRuns:record?.completedRuns??0};
  }
 }
 return {days};
}
export type LocatorMove={data:LocatorData;correct:boolean;finished:boolean};
export function placeLocator(data:LocatorData,date:string,expectedStart:number,expectedPlaced:number,slot:number,now:number):LocatorMove|null{
 const day=data.days[date],run=day?.run;
 if(!run||run.finishedAt!==null||run.startedAt!==expectedStart||run.placed!==expectedPlaced||!getElement(slot)||!natural(now))return null;
 const order=locatorSequence(date);
 if(order.slice(0,run.placed).includes(slot))return null; // already placed cells are locked.
 const correct=slot===order[run.placed],placed=run.placed+(correct?1:0),mistakes=run.mistakes+(correct?0:1);
 const finished=placed===LOCATOR_TOTAL;
 const nextRun:LocatorRun={...run,placed,mistakes,currentMisses:correct?0:run.currentMisses+1,finishedAt:finished?Math.max(now,run.startedAt):null};
 let best=day.best;
 if(finished){
  const result={elapsedMs:locatorElapsed(nextRun),mistakes};
  if(!best||result.elapsedMs<best.elapsedMs||(result.elapsedMs===best.elapsedMs&&result.mistakes<best.mistakes))best=result;
 }
 return {data:{days:{...data.days,[date]:{run:nextRun,best,completedRuns:day.completedRuns+Number(finished)}}},correct,finished};
}
export function cleanLocator(raw:unknown):LocatorData{
 const result=emptyLocator();
 if(!raw||typeof raw!=="object")return result;
 const days=(raw as {days?:unknown}).days;
 if(!days||typeof days!=="object"||Array.isArray(days))return result;
 for(const [date,value] of Object.entries(days).sort(([a],[b])=>b.localeCompare(a)).slice(0,730)){
  if(!validDate(date)||!value||typeof value!=="object")continue;
  const r=value.run;
  let best:LocatorBest|null=value.best&&natural(value.best.elapsedMs)&&natural(value.best.mistakes)?{elapsedMs:value.best.elapsedMs,mistakes:value.best.mistakes}:null;
  // Only completed runs survive a new page load. Migrate legacy unfinished saves
  // without losing any previous best or completion count.
  const finished=Boolean(r&&natural(r.startedAt)&&r.placed===LOCATOR_TOTAL&&natural(r.mistakes)&&natural(r.finishedAt)&&r.finishedAt>=r.startedAt);
  if(finished){
   const actual={elapsedMs:r.finishedAt-r.startedAt,mistakes:r.mistakes};
   if(!best||actual.elapsedMs<best.elapsedMs||(actual.elapsedMs===best.elapsedMs&&actual.mistakes<best.mistakes))best=actual;
  }
  if(!best)continue;
  const run:LocatorRun|null=finished?{startedAt:r.startedAt,placed:LOCATOR_TOTAL,mistakes:r.mistakes,currentMisses:0,finishedAt:r.finishedAt}:null;
  result.days[date]={run,best,completedRuns:Math.max(1,natural(value.completedRuns)?value.completedRuns:0)};
 }
 return result;
}
export function readLocator():LocatorData{
 try{return cleanLocator(JSON.parse(localStorage.getItem(LOCATOR_KEY)||"null"));}catch{return emptyLocator();}
}
export function locatorStats(data:LocatorData,today:string){
 const completed=Object.entries(data.days).filter(([date,day])=>date<=today&&day.best!==null).sort(([a],[b])=>a.localeCompare(b));
 const dates=new Set(completed.map(([date])=>date));
 let current=0,bestStreak=0,streak=0,previous="",last=dates.has(today)?today:offsetDate(today,-1);
 while(dates.has(last)){current++;last=offsetDate(last,-1);}
 let best:LocatorBest|null=null;
 for(const [date,day] of completed){
  streak=previous&&offsetDate(previous,1)===date?streak+1:1;bestStreak=Math.max(bestStreak,streak);previous=date;
  const score=day.best!;
  if(!best||score.elapsedMs<best.elapsedMs||(score.elapsedMs===best.elapsedMs&&score.mistakes<best.mistakes))best=score;
 }
 return {current,bestStreak,best,completed:completed.length,runs:completed.reduce((sum,[,day])=>sum+day.completedRuns,0)};
}
export function locatorShare(date:string,run:LocatorRun){
 return `Chemometry Element Locator · ${date}\n118/118 elements placed · ${formatLocatorTime(locatorElapsed(run))}\n${run.mistakes} incorrect ${run.mistakes===1?"placement":"placements"}\nhttps://chemometry.io/element-locator`;
}
