import {useEffect,useMemo,useState} from "react";
import {useRouter} from "next/router";
import Link from "next/link";
import AppLayout from "../components/AppLayout";
import Meta from "../components/Meta";
import ElementGrid,{ElementLegend,PropertyView} from "../components/ElementGrid";
import ElementDetails from "../components/ElementDetails";
import {ELEMENTS,findElements,getElement,ElementData} from "../lib/elements";
import {track} from "../lib/analytics";
export default function PeriodicTable(){
 const router=useRouter();
 const [selected,setSelected]=useState(6),[query,setQuery]=useState(""),[view,setView]=useState<PropertyView>("family");
 const results=useMemo(()=>findElements(query),[query]);
 const matches=useMemo(()=>query.trim()?new Set(results.map(e=>e.number)):undefined,[results,query]);
 const element=getElement(selected)!;
 useEffect(()=>{if(!router.isReady||typeof router.query.element!=="string")return;const found=findElements(router.query.element).find(e=>e.symbol.toLowerCase()===String(router.query.element).toLowerCase()||String(e.number)===router.query.element);if(found)setSelected(found.number);},[router.isReady,router.query.element]);
 function select(e:ElementData){setSelected(e.number);track("element_explored",{atomic_number:e.number,view});}
 return <AppLayout><Meta title="Interactive Periodic Table of the Elements | Chemometry" description="Explore all 118 chemical elements. Search by name, symbol or atomic number, compare element families and states, and discover chemical properties." path="/periodic-table"/>
  <div className="page-heading"><div><div className="feature-label"><span className="live-dot"/> Explore chemistry</div><h1>Periodic table</h1><p>Discover the elements, their properties and the patterns that connect them.</p></div><Link href="/element-locator" className="button secondary">Race the clock →</Link></div>
  <section className="panel table-panel">
   <div className="table-toolbar"><form className="element-search" onSubmit={e=>{e.preventDefault();if(results[0])select(results[0]);}}><label htmlFor="element-search">Find an element</label><div className="search-control"><span aria-hidden>⌕</span><input id="element-search" placeholder="Name, symbol or atomic number" value={query} onChange={e=>setQuery(e.target.value)} autoComplete="off"/>{query&&<button type="button" className="text-button" onClick={()=>setQuery("")}>Clear</button>}<button type="submit" className="button secondary" disabled={!results.length}>Find</button></div>{query&&<p className="small muted">{results.length} result{results.length===1?"":"s"}</p>}</form>
    <div className="view-control"><span>Colour by</span><div className="segmented" role="group" aria-label="Colour periodic table by">{([["family","Family"],["state","State"],["electronegativity","Electronegativity"]] as const).map(([key,label])=><button key={key} className={view===key?"selected":""} aria-pressed={view===key} onClick={()=>setView(key)}>{label}</button>)}</div></div>
   </div>
   <div className="selection-strip"><div><strong>{element.symbol}</strong><span>{element.name} · {element.family}</span></div><a href="#element-properties" className="card-link">View properties ↓</a></div>
   <ElementGrid selected={selected} matches={matches} onSelect={select} view={view} label="Interactive periodic table of 118 elements"/>
   <ElementLegend view={view}/>
  </section>
  <div id="element-properties" className="element-detail-anchor"><ElementDetails element={element}/></div>
  <section className="panel element-data-notes"><h2>About the element data</h2><p>All 118 elements are shown in their standard periods and groups; lanthanide and actinide series are displayed separately. Element families are a useful convention, not an absolute boundary. The data is sourced from the <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/" target="_blank" rel="noreferrer">NCBI PubChem Periodic Table</a>. State refers to bulk material near room temperature and ordinary pressure; unknown states are not treated as measured. Atomic weights are shown as listed for elements with standard atomic weights. Electronegativity uses the Pauling scale. Missing data is shown as unavailable.</p><p>Learn more about element naming and standard atomic weights at <a href="https://iupac.org/what-we-do/periodic-table-of-elements/" target="_blank" rel="noreferrer">IUPAC</a>.</p></section>
 </AppLayout>
}
