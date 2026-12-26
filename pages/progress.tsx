import AppLayout,{useProgress,useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import Link from "next/link";
import {useElementGames} from "../components/useElementGames";
import {gameStats} from "../lib/element-games";
import {useLocator} from "../components/useLocator";
import {locatorStats,formatLocatorTime} from "../lib/locator";
import {streaks} from "../lib/progress";
import {offsetDate} from "../lib/puzzles";
export default function ProgressPage(){
 const today=useToday(),data=useProgress(),st=today?streaks(data,today):{current:0,best:0};
 const {data:games}=useElementGames();
 const {data:locatorData}=useLocator();
 const mystery=today?gameStats(games,"mystery",today):null,locator=today?locatorStats(locatorData,today):null;
 const manual=data.completions.filter(c=>!c.assisted),assisted=data.completions.filter(c=>c.assisted);
 return <AppLayout><Meta title="Your Chemistry Practice Progress | Chemometry" description="Review balancing practice, daily chemistry game streaks and recent equations." path="/progress" noindex/>
  <div className="page-heading"><div><h1>Your progress</h1><p>Small steps, stronger chemistry skills. Stats are saved on this browser.</p></div><Link href="/challenges" className="button primary">Play daily challenges →</Link></div>
  <div className="home-section-heading"><h2>Equation balancing</h2></div>
  <div className="stat-grid">{[{label:"Current streak",value:st.current,unit:"days"},{label:"Best streak",value:st.best,unit:"days"},{label:"Balanced yourself",value:manual.length,unit:"reactions"},{label:"Solutions viewed",value:assisted.length,unit:"reactions"}].map(s=><div className="panel stat-card" key={s.label}><span>{s.label}</span><strong>{s.value}<small> {s.unit}</small></strong></div>)}</div>
  <section className="panel calendar-panel"><h2>Last 28 days</h2><p className="muted small">Daily reactions completed on this browser. A streak requires a manually balanced daily reaction.</p><div className="calendar-grid">{today&&Array.from({length:28},(_,i)=>offsetDate(today,i-27)).map(d=>{const c=data.completions.find(x=>x.mode==="daily"&&x.date===d);return <div className={"calendar-cell "+(c?c.assisted?"assisted":"solved":"")} key={d} title={d+" · "+(c?c.assisted?"Solution viewed":"Balanced":"Not completed")}><span>{d.slice(8)}</span>{c&&!c.assisted&&<span>✓</span>}</div>;})}</div><div className="calendar-legend"><span><i className="solved"/> Balanced</span><span><i className="assisted"/> Solution viewed</span><span><i/> Not completed</span></div></section>
  <div className="home-section-heading"><h2>Element games</h2></div>
  <div className="game-stat-grid">
   <section className="panel game-stat-card"><div className="count-heading"><h2>Mystery Element</h2><Link className="card-link" href="/mystery-element">Play →</Link></div><div className="game-stat-values"><div><strong>{mystery?.current||0}</strong><span>Win streak</span></div><div><strong>{mystery?.best||0}</strong><span>Best streak</span></div><div><strong>{mystery?.wins||0}</strong><span>Solved</span></div><div><strong>{mystery?.completed||0}</strong><span>Played</span></div></div></section>
   <section className="panel game-stat-card"><div className="count-heading"><h2>Element Locator</h2><Link className="card-link" href="/element-locator">Play →</Link></div><div className="game-stat-values"><div><strong>{locator?.current||0}</strong><span>Day streak</span></div><div><strong>{locator?.bestStreak||0}</strong><span>Best streak</span></div><div><strong>{locator?.best?formatLocatorTime(locator.best.elapsedMs):"—"}</strong><span>Best time</span></div><div><strong>{locator?.runs||0}</strong><span>Full tables</span></div></div></section>
  </div>
  <section className="panel calendar-panel"><h2>Recent equations</h2>{data.recent.length?<div className="recent-list">{data.recent.map(e=><div className="recent-button" key={e}>{e.replace("->","→")}</div>)}</div>:<p className="muted">Your entered equations will appear here after you use the playground.</p>}<Link className="card-link" href="/playground">Open playground →</Link></section>
 </AppLayout>;
}
