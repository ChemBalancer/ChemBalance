import Link from "next/link";
import Head from "next/head";
import AppLayout,{useProgress,useToday} from "../components/AppLayout";
import Meta from "../components/Meta";
import {useElementGames} from "../components/useElementGames";
import {mysteryResult} from "../lib/element-games";
import {useLocator} from "../components/useLocator";
import {formatLocatorTime} from "../lib/locator";
import {dailyPuzzle} from "../lib/puzzles";
import {streaks} from "../lib/progress";
import Formula from "../components/Formula";
import {splitEquation} from "../lib/chem/parser";
export default function HomePage(){
  const today=useToday(),data=useProgress(),puzzle=today?dailyPuzzle(today):null,done=data.completions.some(c=>c.mode==="daily"&&c.date===today);
  const {data:games}=useElementGames();
  const {data:locatorData}=useLocator();
  const mystery=today?mysteryResult(today,games.mystery[today]||[]):null,locator=today?locatorData.days[today]:undefined;
  return <AppLayout>
    <Meta title="Chemometry | Interactive Chemistry Learning, Games & Equation Balancer" description="Explore the interactive periodic table, learn to balance chemical equations and play daily chemistry games. Free chemistry learning for high school and university students."/>
    <Head><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"SoftwareApplication",name:"Chemometry",url:"https://chemometry.io",applicationCategory:"EducationalApplication",operatingSystem:"Any",description:"Free interactive chemistry learning platform with an interactive periodic table, chemical equation balancing and daily chemistry games.",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}})}}/></Head>
    <section className="hero home-hero" aria-label="Explore Chemometry">
      <div className="hero-copy">
        <h1>Discover chemistry.<br/><span>Learn by doing.</span></h1>
        <p>Explore the elements, get comfortable balancing chemical equations, and challenge yourself with daily games. Interactive chemistry for every stage of your learning.</p>
        <div className="hero-note">Free to use. No account needed.</div>
      </div>
      <div className="home-pathways" id="how-it-works">
        <Link className="home-pathway" href="/periodic-table">
          <div className="pathway-icon pathway-elements" aria-hidden="true"><span>6</span><strong>C</strong></div>
          <div className="pathway-copy"><h2>Elements</h2><p>Explore all 118 elements and their properties.</p></div><span className="pathway-arrow" aria-hidden="true">→</span>
        </Link>
        <Link className="home-pathway" href="/challenges">
          <div className="pathway-icon pathway-games" aria-hidden="true"><span>?</span><strong>✓</strong></div>
          <div className="pathway-copy"><h2>Daily games</h2><p>Test your knowledge and build a streak.</p></div><span className="pathway-arrow" aria-hidden="true">→</span>
        </Link>
        <div className="home-pathway equation-pathway">
          <div className="pathway-icon pathway-equations" aria-hidden="true"><strong>2<span>H₂</span></strong></div>
          <div className="pathway-copy"><h2>Equation balancing</h2><p>Learn with instant atom-count feedback.</p><div className="pathway-links"><Link href="/playground">Playground →</Link><Link href="/practice">Practice →</Link></div></div>
        </div>
      </div>
    </section>
    <div className="home-section-heading"><h2>Daily challenges</h2><Link href="/challenges" className="card-link">View all games →</Link></div>
    <section className="home-features daily-home-features">
      <Link className="feature-card daily-feature" href="/daily">
        <div className="feature-card-top"><div className="feature-icon">◷</div><span className="pill">{done?"Completed":puzzle?.level||"Daily"}</span></div>
        <h2>Daily reaction</h2><p>A new equation every day. One small win for your chemistry skills.</p>
        {puzzle&&<div className="daily-preview">{splitEquation(puzzle.equation)?.left.map((f,i)=><span key={i}>{i>0?" + ":""}<Formula formula={f}/></span>)} → …</div>}
        <span className="card-link">Play today's puzzle →</span>
      </Link>
      <Link className="feature-card" href="/mystery-element"><div className="feature-card-top"><div className="feature-icon blue">?</div><span className="pill">{mystery?.finished?(mystery.won?"Solved":"Revealed"):"6 guesses"}</span></div><h2>Mystery Element</h2><p>Guess today’s hidden element with clues about chemistry and real-world uses.</p><span className="card-link">Find the element →</span></Link>
      <Link className="feature-card" href="/element-locator"><div className="feature-card-top"><div className="feature-icon amber">⌖</div><span className="pill">{locator?.best?formatLocatorTime(locator.best.elapsedMs):"Timed · 118 elements"}</span></div><h2>Element Locator</h2><p>Race the clock to fill the entire periodic table and beat your best time.</p><span className="card-link">{locator?.best?"Play again":"Play locator"} →</span></Link>
    </section>
    <Link className="home-progress" href="/progress"><div className="feature-icon amber" aria-hidden="true">↗</div><div><h2>Your progress</h2><p>See your chemistry streaks, results and personal bests.</p></div><span className="pill">{today?streaks(data,today).current:0} day streak</span><span className="pathway-arrow" aria-hidden="true">→</span></Link>
  </AppLayout>;
}
