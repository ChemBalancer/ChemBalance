import {useEffect,useState} from "react";
import {ELEMENTS,FAMILIES,ElementData,familyClass,positionLabel} from "../lib/elements";
export type PropertyView="family"|"state"|"electronegativity";
type Props={onSelect:(e:ElementData)=>void;selected?:number;matches?:Set<number>;used?:Set<number>;blank?:boolean;filled?:Set<number>;wrong?:number;hintSlots?:ReadonlySet<number>;hintExact?:boolean;latest?:number;locked?:boolean;fitOnMobile?:boolean;view?:PropertyView;label?:string};
export default function ElementGrid({onSelect,selected,matches,used,blank=false,filled,wrong,hintSlots,hintExact=false,latest,locked=false,fitOnMobile=false,view="family",label}:Props){
 const [fit,setFit]=useState(false);
 useEffect(()=>{if(fitOnMobile&&window.matchMedia("(max-width: 700px), (max-height: 850px)").matches)setFit(true);},[fitOnMobile]);
 return <div className="element-grid-wrap">
  <div className="table-options"><span className="muted small">{blank?(filled?.size===ELEMENTS.length?"All elements placed.":locked?"Table ready.":"Pick an empty position."):"Select an element to explore."}</span><button className="text-button table-fit" onClick={()=>setFit(!fit)} aria-pressed={fit}>{fit?"Larger cells":"Fit table"}</button></div>
  <p className="small muted table-swipe">{fit?"Tap a cell or use the keyboard.":"Swipe horizontally to explore all groups."}</p>
  <div className={"element-scroll "+(fit?"fit-table":"")} tabIndex={0} aria-label={label||"Periodic table, scrollable"}>
   <div className={"element-grid "+(blank?"blank-grid":"")}>
    {Array.from({length:18},(_,i)=><span className="table-axis" key={"g"+i} style={{gridRow:1,gridColumn:i+2}} aria-hidden>{i+1}</span>)}
    {Array.from({length:9},(_,i)=><span className={"table-axis "+(i>=7?"series-axis":"")} key={"p"+i} style={{gridRow:i+2,gridColumn:1}} aria-hidden>{i<7?i+1:i===7?"Ln":"An"}</span>)}
    {[6,7].map((p,i)=><span key={p} className="series-placeholder" style={{gridRow:p+1,gridColumn:4}} aria-hidden>{i===0?"Ln":"An"} ↘</span>)}
    {ELEMENTS.map(e=>{
      const isFilled=Boolean(blank&&filled?.has(e.number));
      const reveal=!blank||isFilled;
      const cls=(blank&&!isFilled?"blank-tile":view==="family"?familyClass(e.family):view==="state"?"state-"+e.state.toLowerCase():"trend-tile");
      const fraction=e.electronegativity===null?0:Math.max(0,Math.min(1,e.electronegativity/4));
      const cellStyle:React.CSSProperties={gridColumn:e.column+1,gridRow:e.row+1,...(!blank&&view==="electronegativity"?{"--trend-fill":(e.electronegativity===null?0:10+fraction*40)+"%"} as React.CSSProperties:{})};
      const isSelected=selected===e.number, isWrong=blank&&!isFilled&&wrong===e.number;
      const isHinted=blank&&!isFilled&&!isWrong&&Boolean(hintSlots?.has(e.number));
      const cellLabel=positionLabel(e)+(isWrong?", incorrect placement":isHinted?(hintExact?", correct position hint":", highlighted area"):"");
      return <button type="button" key={e.number} className={["element-tile",cls,isSelected?"tile-selected":"",matches&&!matches.has(e.number)?"tile-dim":"",used?.has(e.number)?"tile-used":"",isFilled?"tile-filled":"",isFilled&&latest===e.number?"tile-latest":"",isWrong?"tile-wrong":"",isHinted?"tile-hint":"",isHinted&&hintExact?"tile-hint-exact":""].filter(Boolean).join(" ")}
        style={cellStyle} aria-label={blank?(reveal?`${positionLabel(e)}: ${e.name}`:cellLabel):`${e.name} (${e.symbol}), atomic number ${e.number}`}
        aria-pressed={isSelected} disabled={locked||isFilled||used?.has(e.number)} tabIndex={locked||isFilled?-1:undefined}
        onClick={()=>onSelect(e)} title={blank?(reveal?e.name:cellLabel):`${e.name} · ${e.family}`}>
        {reveal&&<><span className="tile-number">{e.number}</span><strong>{e.symbol}</strong><span className="tile-label">{view==="electronegativity"?(e.electronegativity??"—"):e.name}</span></>}
        {blank&&!reveal&&<span aria-hidden className="blank-dot">{isWrong?"×":isHinted&&hintExact?"◎":isSelected?"●":"·"}</span>}
      </button>;
    })}
   </div>
  </div>
 </div>
}
export function ElementLegend({view="family"}:{view?:PropertyView}){
 const entries=view==="family"?FAMILIES.map(f=>({label:f,cls:familyClass(f)})):view==="state"?["Solid","Liquid","Gas","Unknown"].map(label=>({label,cls:"state-"+label.toLowerCase()})):[];
 return view==="electronegativity"?<div className="element-legend trend-legend"><span>Lower</span><i/><span>Higher · Pauling scale</span><span className="muted">— not available</span></div>:<div className="element-legend">{entries.map(entry=><span key={entry.label}><i className={entry.cls}/>{entry.label}</span>)}</div>;
}
