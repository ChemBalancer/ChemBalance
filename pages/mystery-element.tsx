import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import AppLayout,{useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import {useElementGames} from "../components/useElementGames";
import {AttemptDots,GameHeader,ShareGame} from "../components/DailyGameUI";
import ElementGrid from "../components/ElementGrid";
import ElementDetails from "../components/ElementDetails";
import {ElementData,findElements,getElement,familyClass} from "../lib/elements";
import {mysteryFor,mysteryHints,mysteryResult,gameStats,compareElements,MYSTERY_LIMIT} from "../lib/element-games";
import {track} from "../lib/analytics";
export default function MysteryElement(){
 const today=useToday(),{data,ready,submit}=useElementGames();
 const [query,setQuery]=useState(""),[selected,setSelected]=useState<number|null>(null),[message,setMessage]=useState("");
 const target=today?mysteryFor(today):null,attempts=today?data.mystery[today]||[]:[];
 const result=today?mysteryResult(today,attempts):{won:false,finished:false};
 const hints=target?mysteryHints(target):[];
 const guesses=new Set(attempts);
 const suggestions=useMemo(()=>query.trim()?findElements(query).slice(0,7):[],[query]);
 const stats=today?gameStats(data,"mystery",today):null;
 useEffect(()=>{setQuery("");setSelected(null);setMessage("");if(today)track("mystery_started");},[today]);
 function choose(e:ElementData){setSelected(e.number);setQuery(e.name);setMessage(guesses.has(e.number)?"You've already guessed this element.":"");}
 function guess(){
   if(!today||!target||!ready||result.finished)return;
   const q=query.trim().toLowerCase();
   const exact=selected?getElement(selected):findElements(q).find(e=>e.name.toLowerCase()===q||e.symbol.toLowerCase()===q||String(e.number)===q);
   const element=exact||(q&&suggestions.length===1?suggestions[0]:undefined);
   if(!element){setMessage("Select a valid element from the suggestions or table.");return;}
   if(guesses.has(element.number)){setMessage("You've already guessed "+element.name+". Try another.");return;}
   const next=submit("mystery",today,element.number);
   if(!next)return;
   const outcome=mysteryResult(today,next);
   track("mystery_guess",{guess_number:next.length,correct:outcome.won});
   if(outcome.finished)track("mystery_completed",{guesses:next.length,success:outcome.won});
   setMessage("");setSelected(null);setQuery("");
 }
 return <AppLayout><Meta title="Mystery Element — Daily Chemistry Guessing Game | Chemometry" description="Guess the mystery chemical element in six attempts. Use periodic-table comparisons and real-world chemistry clues in a new daily challenge." path="/mystery-element"/>
  <GameHeader title="Mystery Element" description="Identify today's hidden element in six guesses. Each guess unlocks more clues." date={today} streak={stats?.current||0} streakLabel="win streak"/>
  {!ready||!target?<section className="panel game-loading">Loading today's element…</section>:<>
   <section className="panel mystery-workspace">
    <div className="mystery-top"><div className="mystery-question" aria-hidden><span>?</span><strong>{result.finished?target.symbol:"?"}</strong><span>{result.finished?target.name:"Mystery element"}</span></div>
     <div className="mystery-clues" aria-live="polite"><div className="game-overline">Clue {Math.min(attempts.length+1,MYSTERY_LIMIT)} of {MYSTERY_LIMIT}</div><h2>{result.finished?(result.won?"You found it!":"That's today's element"):"Your clue"}</h2><p className="mystery-current-clue">{result.finished?target.name+" ("+target.symbol+") · atomic number "+target.number:hints[Math.min(attempts.length,hints.length-1)]}</p>
      {attempts.length>0&&!result.finished&&<details className="previous-clues"><summary>Previous clues ({attempts.length})</summary><ol>{hints.slice(0,attempts.length).map((clue,i)=><li key={i}>{clue}</li>)}</ol></details>}
     </div><div className="attempt-meter"><AttemptDots length={attempts.length} total={MYSTERY_LIMIT} results={attempts.map(n=>n===target.number)}/><p className="small muted">{result.finished?(result.won?`Solved in ${attempts.length} guesses`:"All guesses used"):`${MYSTERY_LIMIT-attempts.length} guesses remaining`}</p></div></div>
    {!result.finished&&<form className="guess-form" onSubmit={e=>{e.preventDefault();guess();}}>
     <label htmlFor="mystery-guess">Your guess</label>
     <div className="search-control"><span aria-hidden>⌕</span><input id="mystery-guess" autoComplete="off" placeholder="e.g. Gold, Au or 79" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);setMessage("");}}/><button type="submit" className="button primary" disabled={!query.trim()}>Submit guess</button></div>
     {query.trim()&&!selected&&<div className="guess-suggestions">{suggestions.map(e=><button type="button" className="suggestion" disabled={guesses.has(e.number)} key={e.number} onClick={()=>choose(e)}><strong>{e.symbol}</strong><span>{e.name}</span><small>#{e.number}</small></button>)}{suggestions.length===0&&<p className="small muted">No matching element.</p>}</div>}
     {message&&<p className="validation" role="status">{message}</p>}
    </form>}
    {!result.finished&&<details className="guess-table-details"><summary>Choose from the periodic table</summary><ElementGrid onSelect={choose} selected={selected??undefined} used={guesses}/>{selected&&<div className="actions guess-confirm"><span className="muted small">Selected: {getElement(selected)?.name}</span><button className="button primary" onClick={guess}>Confirm guess</button></div>}</details>}
   </section>
   {attempts.length>0&&<section className="panel guess-history"><div className="count-heading"><div><h2>Your guesses</h2><p className="muted small">Higher and lower describe the mystery element relative to your guess. Same means a matching property.</p></div></div>
    <div className="guess-history-scroll" tabIndex={0} aria-label="Guess comparisons"><div className="comparison-table">
     <div className="comparison-header"><span>Guess</span><span>Atomic no.</span><span>Type</span><span>State</span><span>Period</span><span>Family</span></div>
     {attempts.map((n,i)=>{const e=getElement(n)!;return <div className={"comparison-row "+(n===target.number?"guess-won":"")} key={n}><div className="guess-name"><span className={"mini-element "+familyClass(e.family)}>{e.symbol}</span><span><strong>{e.name}</strong><small>Guess {i+1}</small></span></div>{compareElements(e,target).map(c=><div className={"comparison-cell comparison-"+c.kind} key={c.label}><span>{c.value}</span><strong>{c.text}</strong></div>)}</div>;})}
    </div></div>
   </section>}
   {result.finished&&<><section className="panel game-finish"><div><h2>{result.won?"Mystery solved!":"Mystery revealed"}</h2><p>{result.won?"Great deduction. Come back tomorrow for a new element.":"Every clue is a chance to learn. Tomorrow brings another challenge."}</p></div><ShareGame game="mystery" date={today} attempts={attempts}/></section><ElementDetails element={target}/><Link className="card-link" href={"/periodic-table?element="+target.symbol}>Explore {target.name} in the periodic table →</Link></>}
  </>}
  <section className="panel game-how"><h2>How to play</h2><p>Guess an element using its symbol, name or atomic number. The comparison tells you whether the hidden element shares a property, and whether its atomic number or period is higher or lower. New clues unlock after unsuccessful guesses. Today's challenge is shared by all players and resets at midnight UTC.</p></section>
 </AppLayout>
}
