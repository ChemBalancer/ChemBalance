import {ElementData,familyClass,positionLabel} from "../lib/elements";
import {MYSTERY_CLUES} from "../lib/element-games";
const temperature=(kelvin:number|null)=>kelvin===null?"Not available":`${Number(kelvin.toFixed(2))} K`;
export function ElementTileLarge({element}:{element:ElementData}){
 return <div className={"element-hero-tile "+familyClass(element.family)}><span>{element.number}</span><strong>{element.symbol}</strong><span>{element.name}</span></div>;
}
export default function ElementDetails({element:e,compact=false}:{element:ElementData;compact?:boolean}){
 const facts=MYSTERY_CLUES[e.number]||[];
 return <section className="panel element-details" aria-label={e.name+" properties"} aria-live="polite">
  <div className="element-summary"><ElementTileLarge element={e}/><div className="element-summary-copy"><h2>{e.name}</h2><p className="muted">{e.family} · {positionLabel(e)}</p><p>{facts[1]||"Explore the physical and chemical properties listed below."}</p></div><div className="element-summary-stats"><div><span>Atomic weight</span><strong>{e.weight??"—"}</strong></div><div><span>State near 25°C</span><strong>{e.state}</strong></div><div><span>Electronegativity</span><strong>{e.electronegativity??"—"}</strong></div></div></div>
  {!compact&&<><div className="element-properties">
    <div><span>Ground-state configuration</span><strong>{e.configuration??"Not available"}</strong></div>
    <div><span>Oxidation states (listed)</span><strong>{e.oxidationStates??"Not available"}</strong></div>
    <div><span>First ionisation energy</span><strong>{e.ionizationEnergy===null?"Not available":e.ionizationEnergy+" eV"}</strong></div>
    <div><span>Melting point</span><strong>{temperature(e.meltingK)}</strong></div>
    <div><span>Boiling point</span><strong>{temperature(e.boilingK)}</strong></div>
    <div><span>Element type</span><strong>{e.kind}</strong></div>
  </div>{facts.length>0&&<div className="element-factbox"><h3>In the real world</h3><ul>{facts.map(f=><li key={f}>{f}</li>)}</ul></div>}</>}
  <div className="element-source muted small">{e.weight===null&&<span>No standard atomic weight is listed here. </span>}{e.state==="Unknown"&&<span>Bulk state is not established; some listed properties may be predicted. </span>}<a href={"https://pubchem.ncbi.nlm.nih.gov/element/"+e.number} target="_blank" rel="noreferrer">PubChem source ↗</a>{facts.length>0&&<><span> · </span><a href={"https://periodic-table.rsc.org/element/"+e.number+"/"} target="_blank" rel="noreferrer">Explore uses at RSC ↗</a></>}</div>
 </section>
}
