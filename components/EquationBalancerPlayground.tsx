import React,{useEffect,useMemo,useRef,useState} from "react";
import {motion, AnimatePresence, useReducedMotion} from "framer-motion";
import {flushSync} from "react-dom";
import {parseDraft,countElementsInFormula,normalizeArrow,MAX_COEFFICIENT} from "../lib/chem/parser";
import {analyzeBalanceability,Coefficients,Side} from "../lib/chem/solver";
import {reactionCounts} from "../lib/chem/reaction";
import {PUZZLES,utcDate} from "../lib/puzzles";
import {recordCompletion,recordRecent} from "../lib/progress";
import {track} from "../lib/analytics";
import Formula from "./Formula";

const DEFAULT="C3H8 + O2 -> CO2 + H2O";
type Mode="playground"|"daily"|"practice"|"preview";
type Props={initialEquation?:string;mode?:Mode;puzzleId?:string;date?:string;compact?:boolean;onComplete?:(assisted:boolean,moves:number)=>void};
function Chip({formula,value,onChange}:{formula:string;value:number;onChange:(n:number)=>void}){
  const reduce=useReducedMotion();
  return <motion.div layout={!reduce} initial={reduce?false:{opacity:0,scale:.86,y:10}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.88}}
    whileHover={reduce?undefined:{y:-3,rotate:-.8}} transition={{type:"spring",stiffness:390,damping:27}} className="molecule-chip">
    <div className="coefficient-control">
      <button className="adjust" aria-label={"Increase coefficient of "+formula} disabled={value>=MAX_COEFFICIENT} onClick={()=>onChange(value+1)}>+</button>
      <input aria-label={"Coefficient of "+formula} type="text" inputMode="numeric" pattern="[0-9]*" className="coefficient" value={value} style={{width:Math.max(1.6,String(value).length*.7)+"em"}} onFocus={e=>e.target.select()}
        onChange={e=>{const v=e.target.value;if(/^\d+$/.test(v)&&Number(v)>=1&&Number(v)<=MAX_COEFFICIENT)onChange(Number(v));}}
        onKeyDown={e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();onChange(value+(e.key==="ArrowUp"?1:-1));}}}/>
      <button className="adjust" aria-label={"Decrease coefficient of "+formula} disabled={value<=1} onClick={()=>onChange(value-1)}>−</button>
    </div>
    <Formula formula={formula}/>
  </motion.div>;
}
export default function EquationBalancerPlayground({initialEquation=DEFAULT,mode="playground",puzzleId="custom",date,compact=false,onComplete}:Props){
  const editable=mode==="playground";
  const showAtomCounts=mode!=="daily";
  const [equation,setEquation]=useState(initialEquation);
  const [coeffs,setCoeffs]=useState<Coefficients>(()=>{const d=parseDraft(initialEquation);return {left:d.left.map(s=>s.coeff),right:d.right.map(s=>s.coeff)};});
  const [hint,setHint]=useState(false),[autoUsed,setAutoUsed]=useState(false),[moves,setMoves]=useState(0),[shared,setShared]=useState("");
  const [hasEdited,setHasEdited]=useState(false);
  const [dailyHintElement,setDailyHintElement]=useState<string>();
  const inputRef=useRef<HTMLInputElement>(null);
  const completed=useRef(false),logged=useRef(false);
  const draft=useMemo(()=>parseDraft(equation),[equation]);
  const counts=useMemo(()=>reactionCounts(draft,coeffs),[draft,coeffs]);
  const analysis=useMemo(()=>draft.complete?analyzeBalanceability(draft.left.map(s=>s.formula),draft.right.map(s=>s.formula),countElementsInFormula):null,[draft]);
  const progress=counts.elements.length?Math.round(counts.matched/counts.elements.length*100):0;
  const meaningful=mode!=="preview";
  const status=counts.balanced?"Balanced!":!draft.complete?"Building equation":analysis?.status==="impossible"?"Not balanceable":analysis?.status==="unknown"?"Check manually":"Unbalanced";
  const statusClass=counts.balanced?"success":draft.complete&&analysis?.status==="impossible"?"danger":"neutral";
  const params={mode,species_count:draft.left.length+draft.right.length,element_count:counts.elements.length};
  const updateEquation=(next:string)=>{
    const d=parseDraft(next);setEquation(next);setCoeffs({left:d.left.map(s=>s.coeff),right:d.right.map(s=>s.coeff)});
    setHint(false);setAutoUsed(false);setMoves(0);setShared("");setHasEdited(true);completed.current=false;logged.current=false;
  };
  useEffect(()=>{
    if(!editable||!draft.complete)return;
    const timer=setTimeout(()=>{
      if(hasEdited&&!logged.current){recordRecent(equation);track("equation_entered",params);logged.current=true;}
    },500);
    return()=>clearTimeout(timer);
  },[equation,draft.complete,hasEdited]);
  useEffect(()=>{
    if(!counts.balanced||completed.current||!meaningful||(!moves&&!autoUsed&&!hasEdited))return;
    completed.current=true;
    const assisted=autoUsed;
    recordCompletion({id:puzzleId,mode:mode as "daily"|"practice"|"playground",date:date||utcDate(),assisted,moves});
    if(editable)recordRecent(equation);
    track("equation_balanced",{...params,move_count:moves,used_hint:hint,assisted});
    if(mode==="daily")track("daily_completed",{assisted,move_count:moves,used_hint:hint});
    if(mode==="practice")track("practice_completed",{assisted,move_count:moves,used_hint:hint});
    onComplete?.(assisted,moves);
  },[counts.balanced,autoUsed,moves,hasEdited]);
  function change(side:Side,i:number,n:number){
    if(!Number.isInteger(n)||n<1||n>MAX_COEFFICIENT||coeffs[side][i]===n)return;
    setCoeffs(c=>({...c,[side]:c[side].map((v,j)=>i===j?n:v)}));setMoves(m=>m+1);
    if(meaningful)track("coefficient_changed",{...params,side,direction:n>coeffs[side][i]?"increase":"decrease"});
  }
  function reset(){
    setCoeffs({left:draft.left.map(s=>s.coeff),right:draft.right.map(s=>s.coeff)});
    // A reset does not create a second completion for the same exercise.
    setHint(false);setAutoUsed(false);setShared("");setMoves(0);
    if(meaningful)track("equation_reset",{mode});
  }
  function insert(text:string){
    const el=inputRef.current;const start=el?.selectionStart??equation.length,end=el?.selectionEnd??start;
    // Don't insert duplicate delimiters on repeated space presses.
    if(text===" + "&&(!equation.slice(0,start).trim()||/[+>]\s*$/.test(equation.slice(0,start))||/^\s*\+/.test(equation.slice(end))))return;
    const next=equation.slice(0,start)+text+equation.slice(end);
    // Commit the controlled value before placing the caret. A delayed frame can race rapid typing.
    flushSync(()=>updateEquation(next));
    el?.focus();el?.setSelectionRange(start+text.length,start+text.length);
  }
  function arrow(){
    const normalized=normalizeArrow(equation);
    if(normalized.includes("->")){
      const idx=equation.search(/⇌|<=>|⟷|⇒|→|<-+>|=+>|-+>/);
      const match=equation.slice(idx).match(/^(⇌|<=>|⟷|⇒|→|<-+>|=+>|-+>)/);
      const pos=idx+(match?.[0].length||2);
      inputRef.current?.focus();inputRef.current?.setSelectionRange(pos,pos);return;
    }
    insert(" -> ");
  }
  function random(){
    const pool=PUZZLES.filter(p=>p.equation!==equation);
    updateEquation(pool[Math.floor(Math.random()*pool.length)].equation);
    track("random_example",{mode});
  }
  const hintElement=counts.elements.filter(el=>counts.left[el]!==counts.right[el]).sort((a,b)=>{
    const occurrences=(el:string)=>[...draft.left,...draft.right].filter(sp=>countElementsInFormula(sp.formula)[el]).length;
    return occurrences(a)-occurrences(b)||Number(a==="H"||a==="O")-Number(b==="H"||b==="O");
  })[0];
  function solve(){
    if(!analysis?.suggestion)return;
    setAutoUsed(true);setCoeffs(analysis.suggestion);track("auto_solve_used",params);
  }
  async function share(){
    const message=mode==="daily"?
      "Chemometry Daily Reaction · "+date+"\n"+(autoUsed?"Completed with solution":"Balanced in "+moves+" adjustments")+"\n"+counts.elements.map(()=> "🟩").join("")+"\nhttps://chemometry.io/daily":
      "I balanced a chemical equation on Chemometry! https://chemometry.io/playground";
    try{await navigator.clipboard.writeText(message);setShared("Result copied!");track("share_result",{mode});}catch{setShared("Copy this result: "+message);}
  }
  const side=(side:Side)=>draft[side].map((sp,i)=><React.Fragment key={side+"-"+i+"-"+sp.formula}>
    {i>0&&<span className="equation-plus" aria-hidden>+</span>}
    <Chip formula={sp.formula} value={coeffs[side][i]??sp.coeff} onChange={n=>change(side,i,n)}/>
  </React.Fragment>);
  return <div className={"balancer"+(compact?" compact":"")}>
    <section className="workbench panel" aria-label="Equation workspace">
      {editable&&<div className="composer">
        <div className="composer-top"><label htmlFor="equation-input">Your equation</label><div className="toolbar"><button className="text-button" onClick={random}>↻ Random example</button><button className="text-button" onClick={()=>{updateEquation("");inputRef.current?.focus();}}>Clear</button></div></div>
        <div className="input-line"><input id="equation-input" ref={inputRef} aria-describedby="input-help" autoCapitalize="off" autoComplete="off" spellCheck={false} maxLength={700}
          value={equation} placeholder="Type CH4 + O2 → CO2 + H2O" onChange={e=>updateEquation(e.target.value)} onKeyDown={e=>{if(e.key===" "&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();insert(" + ");}}}/>
          <button className="arrow-button" onClick={arrow} title="Insert reaction arrow" aria-label="Insert reaction arrow">→</button></div>
        <p id="input-help" className="muted input-help"><kbd>Space</kbd> adds + <span>·</span> Use the arrow button to enter products.</p>
      </div>}
      {!compact&&<div className="equation-labels"><span>REACTANTS</span><span>PRODUCTS</span></div>}
      <div className="equation-canvas">
        <div className="equation-side"><AnimatePresence initial={false}>{side("left")}</AnimatePresence>{!draft.left.length&&<span className="empty-formula">Reactants</span>}</div>
        <span className="reaction-arrow" aria-label="yields">→</span>
        <div className="equation-side"><AnimatePresence initial={false}>{side("right")}</AnimatePresence>{!draft.right.length&&<span className="empty-formula">Products</span>}</div>
      </div>
      {draft.error&&<p className="validation" role="status">{draft.error}</p>}
      {!draft.error&&!draft.complete&&editable&&<p className="muted centered small">Complete both sides to check balance.</p>}
      <div className="workspace-bottom">
        <div className="status-group"><span role="status" className={"status "+statusClass}><span className="status-dot"/>{status}</span>
          {counts.balanced&&autoUsed&&<span className="muted small">Solution revealed</span>}
          {!compact&&draft.complete&&!counts.balanced&&analysis?.status!=="impossible"&&<button className="text-button hint-button" onClick={()=>{setHint(true);if(mode==="daily")setDailyHintElement(hintElement);track("hint_requested",params);}}>✧ Get hint</button>}
          {hint&&!counts.balanced&&analysis?.suggestion&&<button className="text-button" onClick={solve}>Reveal solution</button>}
        </div>
        <button className="text-button" onClick={reset} aria-label="Reset coefficients">↺ Reset</button>
      </div>
      {hint&&!counts.balanced&&<div className="hint-callout" role="status"><strong>Try balancing {mode==="daily"?dailyHintElement:hintElement} next.</strong> {mode==="daily"?<span>Count this element on each side yourself, then adjust a coefficient.</span>:hintElement&&<span>There {Math.abs((counts.left[hintElement]||0)-(counts.right[hintElement]||0))===1?"is":"are"} {Math.abs((counts.left[hintElement]||0)-(counts.right[hintElement]||0))} more {hintElement} {Math.abs((counts.left[hintElement]||0)-(counts.right[hintElement]||0))===1?"atom":"atoms"} on the {(counts.left[hintElement]||0)>(counts.right[hintElement]||0)?"reactant":"product"} side. Adjust one coefficient and watch the counts.</span>}</div>}
      {draft.complete&&analysis?.status==="impossible"&&<p className="validation">No positive whole-number balance exists with every species present. Check the formulas and reaction.</p>}
      {analysis?.status==="unknown"&&<p className="validation">The solver could not verify this reaction within its limits. You can still balance it manually.</p>}
    </section>
    {showAtomCounts&&<section className="conservation panel" aria-label="Live atom counts">
      <div className="count-heading"><div><h2>{compact?"Atom counts":"Atom conservation"}</h2>{!compact&&<p className="muted small">Match each element on both sides.</p>}</div><span className="count-badge">{counts.matched}/{counts.elements.length} matched</span></div>
      <div className="progress-track" role="progressbar" aria-label="Matched elements" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><motion.div initial={false} animate={{width:progress+"%"}} transition={{duration:.25}}/></div>
      <div className="atom-table" role="table" aria-label="Reactant and product atom totals">
        <div className="atom-row atom-header" role="row"><span role="columnheader">Element</span><span role="columnheader">Reactants</span><span role="columnheader">Products</span><span role="columnheader">Difference</span></div>
        {counts.elements.map(el=>{
          const l=counts.left[el]||0,r=counts.right[el]||0,max=Math.max(l,r,1),ok=l===r;
          return <div className={"atom-row "+(ok?"matched":"")} key={el} role="row"><span className="element-symbol" role="cell">{el}</span>
            <span className="atom-value" role="cell"><strong>{l}</strong><span className="atom-bar reactant"><motion.i initial={false} animate={{width:l/max*100+"%"}}/></span></span>
            <span className="atom-value" role="cell"><strong>{r}</strong><span className="atom-bar product"><motion.i initial={false} animate={{width:r/max*100+"%"}}/></span></span>
            <span className={"atom-delta "+(ok?"matched-text":"")} role="cell">{ok?"✓":(l-r>0?"+":"")+(l-r)}</span>
          </div>;
        })}
        {!counts.elements.length&&<p className="muted centered small">Enter a chemical formula to see its atoms.</p>}
      </div>
      {!compact&&<div className="count-total"><span>Total atoms</span><span>{Object.values(counts.left).reduce((a,b)=>a+b,0)}</span><span>{Object.values(counts.right).reduce((a,b)=>a+b,0)}</span><span> </span></div>}
    </section>}
    {counts.balanced&&meaningful&&<div className="completion panel" role="status"><div><strong>{autoUsed?"Solution revealed":"Nicely balanced!"}</strong><p>{autoUsed?"Every atom is conserved. Try another reaction on your own.":"Every element has the same number of atoms on both sides."}</p></div><button className="button primary" onClick={share}>Share result</button>{shared&&<p className="small">{shared}</p>}</div>}
    {!compact&&<details className="rules"><summary>Balancing tips &amp; notation</summary><ul><li>Change coefficients only; never change subscripts to balance a reaction.</li><li>Press Space to insert +, or use the arrow button to switch sides.</li><li>Click the blue coefficient or use +/− and keyboard arrows to change it.</li><li>Use brackets, hydrates (CuSO4·5H2O), and optional state labels (aq), (s), (l), (g).</li><li>Balance elements appearing in few species first; often leave H and O until last.</li><li>Atom conservation alone does not prove a reaction is chemically possible. Ionic charge balancing is not supported.</li></ul></details>}
  </div>;
}
