import {abandonLocator,beginLocator,cleanLocator,emptyLocator,formatLocatorTime,LOCATOR_TOTAL,locatorElapsed,locatorSequence,locatorShare,locatorStats,placeLocator,withActiveLocator} from "../lib/locator";
import {offsetDate} from "../lib/puzzles";

const date="2026-12-26",start=Date.parse(date+"T10:00:00Z");
function finish(date:string,t:number,stepMs=1000,data=emptyLocator(),replay=false){
 let d=beginLocator(data,date,t,replay);
 const run=d.days[date].run;
 for(const [index,n] of locatorSequence(date).entries()){
  const move=placeLocator(d,date,run.startedAt,index,n,t+(index+1)*stepMs)!;
  expect(move.correct).toBe(true);
  expect(move.finished).toBe(index===LOCATOR_TOTAL-1);
  d=move.data;
 }
 return d;
}
test("118 unique prompts, stable per date, different on the next day",()=>{
 const order=locatorSequence(date);
 expect(order.length).toBe(118);
 expect([...order].sort((a,b)=>a-b)).toEqual(Array.from({length:118},(_,i)=>i+1));
 expect(order).toEqual(locatorSequence(date));
 expect(order).not.toEqual(locatorSequence(offsetDate(date,1)));
});
test("timer starts explicitly, one correct click fills the cell, wrong retries don't advance",()=>{
 const base=emptyLocator();
 expect(base.days[date]).toBeUndefined();
 let d=beginLocator(base,date,start);
 expect(d.days[date].run).toEqual({startedAt:start,placed:0,mistakes:0,currentMisses:0,finishedAt:null});
 const order=locatorSequence(date);
 const wrong=placeLocator(d,date,start,0,order[1],start+2000)!;
 expect(wrong.correct).toBe(false);
 expect(wrong.data.days[date].run).toMatchObject({placed:0,mistakes:1,finishedAt:null});
 d=placeLocator(wrong.data,date,start,0,order[0],start+3000)!.data;
 expect(d.days[date].run).toMatchObject({placed:1,mistakes:1});
 expect(locatorElapsed(d.days[date].run,start+6000)).toBe(6000);
 expect(placeLocator(d,date,start,1,order[0],start+4000)).toBeNull(); // filled
 expect(placeLocator(d,date,start,0,order[1],start+4000)).toBeNull(); // stale step
 expect(placeLocator(d,date,start+1,1,order[1],start+4000)).toBeNull(); // stale run
 expect(placeLocator(d,date,start,1,999,start+4000)).toBeNull();
 expect(beginLocator(d,date,start+4000)).toBe(d);
});
test("all 118 elements complete the run and freeze time",()=>{
 const d=finish(date,start);
 const day=d.days[date];
 expect(day.run).toMatchObject({placed:118,mistakes:0,finishedAt:start+118000});
 expect(day.best).toEqual({elapsedMs:118000,mistakes:0});
 expect(day.completedRuns).toBe(1);
 expect(locatorElapsed(day.run,start+1200000)).toBe(118000);
 expect(placeLocator(d,date,start,118,1,start+120000)).toBeNull();
 expect(locatorShare(date,day.run)).toContain("118/118 elements placed · 01:58");
});
test("replay clears table, preserves best and completion record; faster replay updates best",()=>{
 const original=finish(date,start);
 const restarted=beginLocator(original,date,start+120000,true);
 expect(restarted.days[date]).toMatchObject({run:{placed:0,mistakes:0,currentMisses:0,finishedAt:null},best:{elapsedMs:118000},completedRuns:1});
 expect(locatorStats(restarted,date)).toMatchObject({current:1,runs:1,best:{elapsedMs:118000}});
 const slower=finish(date,start+130000,2000,restarted,true);
 expect(slower.days[date].best?.elapsedMs).toBe(118000);
 const faster=finish(date,start+400000,500,slower,true);
 expect(faster.days[date]).toMatchObject({best:{elapsedMs:59000},completedRuns:3});
});
test("unfinished attempts are not restored after reload",()=>{
 const d=beginLocator(emptyLocator(),date,start);
 const order=locatorSequence(date);
 let g=placeLocator(d,date,start,0,order[1],start+1000)!.data;
 g=placeLocator(g,date,start,0,order[0],start+3000)!.data;
 const restored=cleanLocator(JSON.parse(JSON.stringify(g)));
 expect(restored).toEqual(emptyLocator());
 expect(cleanLocator(null)).toEqual(emptyLocator());
 expect(cleanLocator({days:{invalid:{run:g.days[date].run}}})).toEqual(emptyLocator());
 expect(cleanLocator({days:{[date]:{run:{...g.days[date].run,placed:119}}}})).toEqual(emptyLocator());
 expect(cleanLocator({days:{[date]:{run:{...g.days[date].run,placed:118,finishedAt:null}}}})).toEqual(emptyLocator());
 expect(cleanLocator(finish(date,start))).toEqual(finish(date,start));
});
test("leaving a first attempt clears the timer, guesses, hints and placed cells",()=>{
 const order=locatorSequence(date);
 let d=beginLocator(emptyLocator(),date,start);
 d=placeLocator(d,date,start,0,order[1],start+1000)!.data;
 d=placeLocator(d,date,start,0,order[0],start+2000)!.data;
 expect(abandonLocator(d,date,start+1)).toBe(d); // stale event
 const abandoned=abandonLocator(d,date,start);
 expect(abandoned).toEqual(emptyLocator());
 expect(placeLocator(abandoned,date,start,1,order[1],start+3000)).toBeNull();
 expect(beginLocator(abandoned,date,start+4000).days[date].run).toMatchObject({placed:0,mistakes:0,currentMisses:0,startedAt:start+4000});
});
test("abandoning a replay keeps the completed count and best but requires a fresh start",()=>{
 const done=finish(date,start);
 expect(abandonLocator(done,date,start)).toBe(done);
 const replay=beginLocator(done,date,start+200000,true);
 const abandoned=abandonLocator(replay,date,start+200000);
 expect(abandoned.days[date]).toEqual({run:null,best:done.days[date].best,completedRuns:1});
 expect(cleanLocator(replay)).toEqual(abandoned);
 expect(cleanLocator(abandoned)).toEqual(abandoned);
 expect(locatorStats(abandoned,date)).toEqual(locatorStats(done,date));
 const newRun=beginLocator(abandoned,date,start+210000);
 expect(newRun.days[date].run).toMatchObject({placed:0,mistakes:0,currentMisses:0});
});
test("only the current page's unfinished run is merged with stored results",()=>{
 const done=finish(date,start);
 const saved=cleanLocator(done);
 const replay=beginLocator(saved,date,start+200000,true);
 const live=withActiveLocator(saved,replay);
 expect(live.days[date]).toEqual(replay.days[date]);
 expect(cleanLocator(live).days[date].run).toBeNull();
 const faster=finish(date,start+400000,500,done,true);
 const updated=withActiveLocator(faster,replay);
 expect(updated.days[date]).toEqual({run:replay.days[date].run,best:faster.days[date].best,completedRuns:2});
 expect(withActiveLocator(saved,emptyLocator())).toEqual(saved);
});
test("daily streak and personal best use only completed days, including an unfinished replay",()=>{
 const prev=offsetDate(date,-1),prev2=offsetDate(date,-2);
 let d=finish(prev2,start-172800000,2000);
 d=finish(prev,start-86400000,1000,d);
 d=beginLocator(d,date,start);
 expect(locatorStats(d,date)).toEqual({current:2,bestStreak:2,best:{elapsedMs:118000,mistakes:0},completed:2,runs:2});
 expect(locatorStats(d,offsetDate(date,1)).current).toBe(0);
});
test("format readable times and no negative elapsed on clock rollback",()=>{
 expect(formatLocatorTime(0)).toBe("00:00");
 expect(formatLocatorTime(61001)).toBe("01:01");
 expect(formatLocatorTime(3600000)).toBe("60:00");
 expect(locatorElapsed({startedAt:start,placed:0,mistakes:0,currentMisses:0,finishedAt:null},start-1000)).toBe(0);
});
