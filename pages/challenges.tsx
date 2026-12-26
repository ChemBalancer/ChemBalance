import Link from "next/link";
import AppLayout,{useProgress,useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import {useElementGames} from "../components/useElementGames";
import {dailyPuzzle} from "../lib/puzzles";
import {streaks} from "../lib/progress";
import {gameStats,mysteryResult,MYSTERY_LIMIT} from "../lib/element-games";
import {useLocator} from "../components/useLocator";
import {locatorStats,formatLocatorTime} from "../lib/locator";
export default function Challenges(){
 const today=useToday(),progress=useProgress(),{data}=useElementGames();
 const reaction=today?progress.completions.find(c=>c.mode==="daily"&&c.date===today):null;
 const {data:locatorData}=useLocator();
 const mystery=today?data.mystery[today]||[]:[],locator=today?locatorData.days[today]:undefined;
 const mr=today?mysteryResult(today,mystery):null,ls=today?locatorStats(locatorData,today):null;
 const cards=[
  {href:"/daily",name:"Daily Reaction",icon:"⚗︎",color:"green",desc:"Balance today's chemical equation without live atom counts. Put your stoichiometry skills to the test.",status:reaction?(reaction.assisted?"Solution viewed":"Completed"):today?dailyPuzzle(today).level:"Daily",streak:today?streaks(progress,today).current:0,streakLabel:"day streak",action:reaction?"Review reaction":"Play reaction"},
  {href:"/mystery-element",name:"Mystery Element",icon:"?",color:"blue",desc:"Identify a hidden element in six guesses. Use chemical properties and clues about real-world applications.",status:mr?.finished?(mr.won?"Solved":"Revealed"):mystery.length?`${mystery.length}/${MYSTERY_LIMIT} guesses`:"6 guesses",streak:today?gameStats(data,"mystery",today).current:0,streakLabel:"win streak",action:mr?.finished?"View result":mystery.length?"Continue":"Play mystery"},
  {href:"/element-locator",name:"Element Locator",icon:"⌖",color:"amber",desc:"Race the clock to place all 118 elements on a blank periodic table and beat your personal best.",status:locator?.best?formatLocatorTime(locator.best.elapsedMs):"Timed · 118 elements",streak:ls?.current||0,streakLabel:"day streak",action:locator?.best?"Play again":"Play locator"}
 ];
 return <AppLayout><Meta title="Daily Chemistry Games and Challenges | Chemometry" description="Play three daily chemistry challenges: balance an equation, guess a mystery element, and place elements on the periodic table. Build your chemistry knowledge and streaks." path="/challenges"/>
  <div className="page-heading"><div><div className="feature-label"><span className="live-dot"/> A new challenge every day</div><h1>Daily challenges</h1><p>Put your chemistry knowledge to the test. Three games, three ways to learn.</p><span className="muted small game-date">{today||"Daily"} · Resets at 00:00 UTC</span></div></div>
  <div className="challenge-grid">{cards.map(card=><Link className={"feature-card challenge-card "+card.color} key={card.href} href={card.href}><div className="feature-card-top"><div className={"feature-icon "+card.color}>{card.icon}</div><span className="pill">{card.status}</span></div><h2>{card.name}</h2><p>{card.desc}</p><div className="challenge-streak"><strong>{card.streak}</strong><span>{card.streakLabel}</span></div><span className="card-link">{card.action} →</span></Link>)}</div>
  <section className="panel game-how"><h2>Want to practise first?</h2><p>Explore chemical reactions and the elements at your own pace before trying a daily challenge.</p><div className="actions"><Link className="button secondary" href="/practice">Equation practice</Link><Link className="button primary" href="/periodic-table">Explore periodic table</Link></div></section>
 </AppLayout>
}
