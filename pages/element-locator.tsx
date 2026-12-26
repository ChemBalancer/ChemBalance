import {useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import AppLayout,{useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import {useLocator} from "../components/useLocator";
import {GameHeader,ShareText} from "../components/DailyGameUI";
import ElementGrid from "../components/ElementGrid";
import {ElementData,getElement} from "../lib/elements";
import {LOCATOR_TOTAL,LOCATOR_HINT_STAGES,LocatorRun,formatLocatorTime,locatorElapsed,locatorHint,locatorSequence,locatorShare,locatorStats} from "../lib/locator";
import {track} from "../lib/analytics";

function Stopwatch({run}:{run?:LocatorRun}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{
  if(!run||run.finishedAt!==null)return;
  setNow(Date.now());
  const interval=window.setInterval(()=>setNow(Date.now()),200);
  return()=>window.clearInterval(interval);
 },[run?.startedAt,run?.finishedAt]);
 return <strong className="locator-time" role="timer" aria-label="Elapsed time">{formatLocatorTime(run?locatorElapsed(run,now):0)}</strong>;
}

export default function ElementLocator(){
 const today=useToday(),{data,ready,start,place,abandoned}=useLocator();
 const [feedback,setFeedback]=useState(""),[wrong,setWrong]=useState<number>(),[latest,setLatest]=useState<number>();
 const [confirmRestart,setConfirmRestart]=useState(false);
 const panelRef=useRef<HTMLElement>(null);
 const day=today?data.days[today]:undefined,run=day?.run;
 const placed=run?.placed??0,finished=run?.finishedAt!=null,active=Boolean(run&&!finished);
 const sequence=useMemo(()=>today?locatorSequence(today):[],[today]);
 const filled=useMemo(()=>new Set(sequence.slice(0,placed)),[sequence,placed]);
 const prompt=active?getElement(sequence[placed]):undefined;
 const hint=useMemo(()=>locatorHint(prompt?.number,run?.currentMisses??0,filled),[prompt?.number,run?.currentMisses,filled]);
 const stats=today?locatorStats(data,today):null;
 const isBest=finished&&stats?.best?.elapsedMs===locatorElapsed(run!)&&stats?.best?.mistakes===run?.mistakes;

 useEffect(()=>{setFeedback("");setWrong(undefined);setLatest(undefined);setConfirmRestart(false);},[today,run?.startedAt]);

 function begin(replace=false){
  if(!today||!ready)return;
  if(start(today,replace)){setConfirmRestart(false);track("locator_started",{total:LOCATOR_TOTAL,replay:replace});requestAnimationFrame(()=>panelRef.current?.scrollIntoView({block:"start",behavior:"instant"}));}
 }
 function select(element:ElementData){
  if(!today||!ready||!active||!run||confirmRestart)return;
  const move=place(today,run.startedAt,run.placed,element.number);
  if(!move)return;
  const updated=move.data.days[today].run;
  track("locator_placement",{round:run.placed+1,correct:move.correct,placed:updated.placed,mistakes:updated.mistakes,hint_level:Math.min(LOCATOR_HINT_STAGES,move.correct?run.currentMisses:updated.currentMisses)});
  if(move.correct){setLatest(element.number);setWrong(undefined);setFeedback(`✓ ${element.name} placed correctly!`);}
  else{setWrong(element.number);setLatest(undefined);setFeedback("Not quite — try another position.");}
  if(move.finished)track("locator_completed",{total:LOCATOR_TOTAL,score:LOCATOR_TOTAL,elapsed_seconds:Math.round(locatorElapsed(updated)/1000),mistakes:updated.mistakes});
 }
 return <AppLayout><Meta title="Element Locator — Timed Periodic Table Game | Chemometry" description="Race the clock and fill all 118 slots of a blank periodic table. Place elements one by one, improve your speed and beat your personal best." path="/element-locator"/>
  <GameHeader title="Element Locator" description="Fill the entire periodic table. How fast can you place all 118 elements?" date={today} streak={stats?.current||0}/>
  {!ready||!today?<section className="panel game-loading">Loading today's challenge…</section>:<>
   <section ref={panelRef} className={"panel locator-panel locator-speed-panel "+(active?"is-running":"")}>
    <div className="speed-controls">
    <div className="locator-speed-stats">
     <div className="locator-clock"><span>Time</span><Stopwatch run={run}/></div>
     <div><span>Placed</span><strong>{placed}<small> / {LOCATOR_TOTAL}</small></strong></div>
     <div><span>Mistakes</span><strong>{run?.mistakes??0}</strong></div>
     <div><span>Personal best</span><strong>{stats?.best?formatLocatorTime(stats.best.elapsedMs):"—"}</strong></div>
    </div>
    <div className="locator-progress" role="progressbar" aria-label="Elements placed" aria-valuemin={0} aria-valuemax={LOCATOR_TOTAL} aria-valuenow={placed}><div style={{width:`${placed/LOCATOR_TOTAL*100}%`}}/></div>
    <div className="locator-prompt speed-prompt">
     <div className={"locator-prompt-tile "+(finished?"locator-done-tile":"")}><strong>{prompt?.symbol??(finished?"✓":"?")}</strong><span>{prompt?.name??(finished?"Complete":"118 elements")}</span></div>
     <div className="locator-prompt-text" aria-live="polite">
      <div className="game-overline">{active?`Element ${placed+1} of ${LOCATOR_TOTAL}`:finished?"Table complete":"Timed challenge"}</div>
      <h2>{active?`Where is ${prompt?.name}?`:finished?"You filled the whole table!":"Ready to race?"}</h2>
      <p>{active?"Click the correct empty cell.":finished?isBest?"That's your personal best!":"Try again to beat your best time.":"The timer starts when you press Start. Leaving the game, switching tabs or refreshing ends your attempt."}</p>
     </div>
     <div className="speed-prompt-actions">{!run?<button className="button primary" onClick={()=>begin()}>Start challenge →</button>:finished?<button className="button primary" onClick={()=>begin(true)}>Play again →</button>:<button className="text-button" onClick={()=>setConfirmRestart(true)}>Restart</button>}</div>
    </div>
    {confirmRestart&&active&&<div className="locator-restart" role="group" aria-label="Confirm restart"><span>Restart the timer and clear the current table? Your best time stays saved.</span><div className="actions"><button className="button secondary" onClick={()=>setConfirmRestart(false)}>Keep playing</button><button className="button primary" onClick={()=>begin(true)}>Restart challenge</button></div></div>}
    <div className="speed-feedback" role="status">{hint?<span className={"locator-hint-message "+(hint.exact?"locator-hint-answer":"")}><strong>Hint {hint.stage}/{LOCATOR_HINT_STAGES}:</strong> {hint.exact?"The correct position is highlighted. Select it.":hint.stage===1?"Look in the highlighted area.":"Look in the smaller highlighted area."}</span>:<span className={wrong!==undefined?"locator-wrong":latest!==undefined?"locator-right":"muted small"}>{feedback||(abandoned&&!active&&!finished?"Run ended because you left the game. Start again when you’re ready.":active?"Choose an empty cell to place the element.":finished?"All 118 elements placed.":"The table starts blank.")}</span>}</div>
    </div>
    <ElementGrid blank filled={filled} wrong={wrong} hintSlots={hint?.slots} hintExact={hint?.exact} latest={latest} locked={!active||confirmRestart} fitOnMobile onSelect={select} label="Periodic table placement challenge"/>
   </section>
   {finished&&run&&<section className="panel game-finish"><div><h2>{isBest?"Personal best!":"Table complete!"}</h2><p>{formatLocatorTime(locatorElapsed(run))} · {LOCATOR_TOTAL}/{LOCATOR_TOTAL} placed · {run.mistakes} incorrect {run.mistakes===1?"placement":"placements"}</p></div><ShareText key={run.startedAt} text={locatorShare(today,run)} mode="locator"/></section>}
  </>}
  <section className="panel game-how"><h2>How to play</h2><p>Start the timer, then click the correct cell for each named element. A correct placement stays filled and the next element appears immediately. Incorrect placements count as mistakes and unlock hints: first a broad highlighted area, then a smaller area, and finally the exact cell. The hints reset for each new element, and you still need to click the correct cell. The timer stops after all {LOCATOR_TOTAL} elements are placed. Only completed results and best times are saved in this browser. If you leave the game, switch tabs or windows, or refresh, your current attempt ends and you must start again. A new order is available at midnight UTC. Play again whenever you like. On a small screen, use Fit table or Larger cells to change the grid size.</p><Link href="/periodic-table" className="card-link">Study the periodic table →</Link></section>
 </AppLayout>
}
