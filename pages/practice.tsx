import {useEffect,useState} from "react";
import AppLayout from "../components/AppLayout";
import Meta from "../components/Meta";
import EquationBalancerPlayground from "../components/EquationBalancerPlayground";
import {Level,PUZZLES} from "../lib/puzzles";
import {track} from "../lib/analytics";
export default function Practice(){
  const [level,setLevel]=useState<Level>("Easy"),[index,setIndex]=useState(0),[round,setRound]=useState(0);
  const pool=PUZZLES.filter(p=>p.level===level),puzzle=pool[index%pool.length];
  useEffect(()=>{track("practice_started",{difficulty:level});},[level,round]);
  function next(){setIndex(i=>(i+1)%pool.length);setRound(r=>r+1);}
  return <AppLayout><Meta title="Practice Balancing Chemical Equations | Chemometry" description="Practice balancing chemical equations by difficulty with interactive feedback and hints. Learn stoichiometry from easy to advanced reactions." path="/practice"/>
    <div className="page-heading"><div><h1>Practice</h1><p>Build your balancing skills at your own pace.</p></div><button className="button primary" onClick={next}>Next reaction →</button></div>
    <div className="practice-toolbar"><div className="segmented" aria-label="Difficulty">{(["Easy","Medium","Hard"] as Level[]).map(l=><button key={l} aria-pressed={level===l} className={l===level?"selected":""} onClick={()=>{if(l!==level){setLevel(l);setIndex(0);setRound(r=>r+1);}}}>{l}</button>)}</div><span className="muted small">{puzzle.name}</span></div>
    <EquationBalancerPlayground key={level+round} mode="practice" initialEquation={puzzle.equation} puzzleId={puzzle.id}/>
    <p className="muted small practice-note">Exercises cycle through the curated reaction set. Switch difficulty at any time.</p>
  </AppLayout>;
}
