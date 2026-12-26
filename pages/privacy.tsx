import AppLayout from "../components/AppLayout";
import Meta from "../components/Meta";
import {useEffect,useState} from "react";
export default function Privacy(){
 const [choice,setChoice]=useState("");useEffect(()=>{setChoice(localStorage.getItem("chemometry-analytics")||"");},[]);
 function update(v:string){localStorage.setItem("chemometry-analytics",v);setChoice(v);window.location.reload();}
 return <AppLayout><Meta title="Privacy and analytics | Chemometry" description="How Chemometry stores local practice progress and uses optional analytics." path="/privacy"/>
 <div className="page-heading"><div><h1>Privacy &amp; analytics</h1><p>Understand what is stored when you use Chemometry.</p></div></div>
 <section className="panel privacy-panel"><h2>Local progress</h2><p>Your recent equations, element-game attempts, timers, personal bests, puzzle results and streaks are stored in your browser. They are not synced to an account. Clearing browser storage removes them.</p><h2>Optional analytics</h2><p>On chemometry.io, Google Analytics may collect general usage information if you allow it. Custom events record activities such as coefficient adjustments, hints, element exploration and game completions, but do not send your equation text or element search text. Advertising personalisation is disabled in the analytics configuration.</p><h2>Analytics preference</h2><p>Current preference: {choice==="allow"?"Allowed":choice==="deny"?"Declined":"Not set"}</p><div className="actions"><button className="button primary" onClick={()=>update("allow")}>Allow analytics</button><button className="button secondary" onClick={()=>update("deny")}>Decline analytics</button></div></section>
 </AppLayout>;
}
