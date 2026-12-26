import AppLayout,{useProgress} from "../components/AppLayout";
import Meta from "../components/Meta";
import EquationBalancerPlayground from "../components/EquationBalancerPlayground";
import {useState} from "react";
export default function PlaygroundPage(){
  const data=useProgress();
  const [selected,setSelected]=useState({equation:"C3H8 + O2 -> CO2 + H2O",key:0});
  return <AppLayout><Meta title="Chemical Equation Balancer | Chemometry Playground" description="Balance chemical equations interactively. Adjust coefficients, count atoms live, get hints and reveal a whole-number solution." path="/playground"/>
    <div className="page-heading"><div><h1>Playground</h1><p>Enter a reaction and balance it your way.</p></div></div>
    <EquationBalancerPlayground key={selected.key} initialEquation={selected.equation}/>
    {data.recent.length>0&&<section className="recent-section"><h2>Recent equations</h2><div className="recent-list">{data.recent.map(e=><button className="recent-button" key={e} onClick={()=>setSelected(s=>({equation:e,key:s.key+1}))}>{e.replace("->","→")}</button>)}</div></section>}
  </AppLayout>;
}
