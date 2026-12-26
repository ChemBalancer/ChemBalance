import {useEffect,useState} from "react";
import AppLayout,{useProgress,useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import EquationBalancerPlayground from "../components/EquationBalancerPlayground";
import {dailyPuzzle,offsetDate} from "../lib/puzzles";
import {streaks} from "../lib/progress";
import {track} from "../lib/analytics";
export default function Daily(){
  const today=useToday(),data=useProgress(),[selected,setSelected]=useState("");
  const date=selected||today,puzzle=date?dailyPuzzle(date):null;
  const completed=data.completions.find(c=>c.mode==="daily"&&c.date===date);
  useEffect(()=>{if(date)track("daily_started",{difficulty:puzzle?.level||"unknown",archive:date!==today});},[date]);
  return <AppLayout><Meta title="Daily Chemistry Reaction Puzzle | Chemometry" description="Balance a new chemical equation every day. Practice conservation of atoms, build a streak and challenge yourself with daily chemistry puzzles." path="/daily"/>
    <div className="page-heading"><div><div className="feature-label"><span className="live-dot"/> Daily reaction</div><h1>{date===today?"Today's reaction":"Reaction archive"}</h1><p>A fresh challenge each day. Balance it without live atom counts or revealing the solution to grow your streak.</p></div><div className="mini-stat"><strong>{today?streaks(data,today).current:0}</strong><span>day streak</span></div></div>
    {puzzle&&<><div className="puzzle-banner"><div><span className="muted small">{date} · UTC</span><h2>{puzzle.name}</h2></div><span className="pill">{puzzle.level}</span>{completed&&<span className="status success">✓ {completed.assisted?"Solution viewed":"Completed"}</span>}</div><EquationBalancerPlayground key={date} mode="daily" initialEquation={puzzle.equation} date={date} puzzleId={puzzle.id}/></>}
    {today&&<section className="archive-section"><h2>Past reactions</h2><p className="muted small">Replay the previous seven days, or catch up on a missed challenge.</p><div className="archive-grid">{Array.from({length:8},(_,i)=>offsetDate(today,-i)).map((d,i)=>{
      const done=data.completions.find(c=>c.mode==="daily"&&c.date===d);
      return <button key={d} className={"archive-day "+(date===d?"selected":"")} onClick={()=>setSelected(d===today?"":d)}><span>{i===0?"Today":new Date(d+"T12:00:00Z").toLocaleDateString("en",{weekday:"short",timeZone:"UTC"})}</span><strong>{d.slice(8)}</strong><small>{done?(done.assisted?"Revealed":"✓ Done"):dailyPuzzle(d).level}</small></button>;
    })}</div></section>}
  </AppLayout>;
}
