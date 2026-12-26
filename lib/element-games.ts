import {getElement,ElementData,positionLabel} from "./elements";
import {DAY,offsetDate} from "./puzzles";

export const MYSTERY_LIMIT=6;
export const LOCATOR_ROUNDS=5;
// Original, concise educational clues. First clue is deliberately broad, later clues narrow the answer.
// Curated only for familiar elements with well-established bulk properties.
export const MYSTERY_CLUES:Record<number,[string,string,string]> = {
  1:["This element is abundant in the universe and forms compounds essential to life.","It is being explored as an energy carrier in fuel cells.","Its most common isotope has no neutron."],
  2:["This element is useful when a chemically unreactive environment is needed.","It is used in balloons and low-temperature research.","Its liquid form cools some superconducting magnets."],
  3:["Compounds of this element have important applications in portable technology.","A very light metal, it is used in rechargeable battery chemistry.","Some of its salts have medical uses."],
  5:["Compounds of this element are found in materials designed to resist heat.","Its compounds occur in borosilicate glass and detergents.","Its isotope with mass number 10 can absorb neutrons."],
  6:["This element can form an enormous variety of compounds.","It makes up the structure of diamonds and graphite.","Its chemistry forms the basis of organic chemistry."],
  7:["This element is essential to living organisms and crop growth.","Its compounds are widely used in fertilisers.","It is the most abundant element in Earth's atmosphere by volume as a diatomic gas."],
  8:["This element participates in both biological and industrial reactions.","It is supplied in hospitals for respiratory support.","It is consumed in most ordinary combustion reactions."],
  9:["Compounds of this element are used in everyday dental care.","Some polymers containing this element resist chemical attack.","It has the highest electronegativity on the Pauling scale."],
  10:["This element is valued for its chemical inertness.","Its gas produces a reddish-orange glow in electrical discharge tubes.","It is associated with illuminated advertising signs."],
  11:["Compounds of this element are important for normal nerve function.","One of its most familiar compounds is common table salt.","The free metal reacts vigorously with water."],
  12:["This element is important in both biology and lightweight engineering.","It lies at the centre of chlorophyll molecules.","The metal burns with an intense white light."],
  13:["This element is widely used in transport and packaging.","It forms a thin protective oxide layer.","It is the main metal used to make beverage cans."],
  14:["This element is important in both minerals and modern technology.","Its dioxide is a major component of many sands and glasses.","Highly purified forms are used in semiconductor wafers."],
  15:["This element is essential for energy transfer in living cells.","Its compounds are used in agricultural fertilisers.","It is a component of ATP and the phosphate backbone of DNA."],
  16:["Compounds of this element are important in biology and manufacturing.","It is used to produce one of industry's major mineral acids.","Its elemental form is commonly a yellow solid."],
  17:["Compounds of this element are widely found in salts.","It is used in water disinfection.","Its elemental gas has a yellow-green colour."],
  18:["This element's chemical inertness is useful in manufacturing.","It is used as a shielding gas in welding.","It is the most abundant noble gas in Earth's atmosphere."],
  19:["This element is important for normal cellular function.","Its compounds are major fertiliser ingredients.","Its salts can impart a lilac colour to a flame."],
  20:["Compounds of this element are essential for structural materials in nature.","It is found in limestone and cement.","Its salts are major constituents of bones and teeth."],
  22:["This element is valued where strength and relatively low density matter.","It is used in aircraft components and some medical implants.","Its dioxide is a white pigment used in paints."],
  24:["This element is important in manufacturing corrosion-resistant materials.","It is a key alloying element in stainless steel.","Its name is associated with coloured compounds and decorative metal plating."],
  25:["This element is useful in metallurgy and energy storage.","It is added to steels to modify their properties.","Its dioxide is used in many dry-cell batteries."],
  26:["This element is important to both life and infrastructure.","Most of the metal is used in steel production.","Its compounds are central to oxygen transport in haemoglobin."],
  27:["This element has roles in both technology and biology.","Some of its compounds are used in battery cathodes.","It is the central metal in vitamin B12."],
  28:["This element is important in corrosion-resistant alloys.","It is used in some rechargeable battery chemistries.","It is commonly alloyed with iron and chromium in stainless steel."],
  29:["This element is useful in energy and communications infrastructure.","It is widely used for electrical wiring and plumbing.","Its pure metal has a distinctive reddish appearance."],
  30:["This element is useful for protecting other metals.","A coating of this metal can protect steel from corrosion.","It is a component of brass, along with copper."],
  31:["This element is valuable in specialised electronics.","Its compounds are used in semiconductors and light-emitting devices.","Its pure metal melts slightly above ordinary room temperature."],
  35:["Compounds of this element have applications in chemical manufacturing.","It has been used in photographic chemistry and flame retardant compounds.","The pure element is a reddish-brown liquid near room temperature."],
  47:["This element is valued for its electrical and optical properties.","Its compounds have historically been used in photography.","It has the highest electrical conductivity of pure metals near room temperature."],
  50:["This element is widely used in joining metals and in coatings.","It is used in many solder alloys.","It is the metal added to copper to form traditional bronze."],
  53:["This element is important to human health in small quantities.","Its compounds appear in some antiseptics and dietary supplements.","The thyroid uses it to make thyroid hormones."],
  54:["This element has applications in lighting and specialised technology.","It is used in some ion thrusters for spacecraft.","Although a noble gas, it can form compounds with fluorine."],
  74:["This element is valued in applications involving high temperatures.","Its carbide is used in hard cutting tools.","It has historically been used for incandescent lamp filaments."],
  78:["This element is valued for its resistance to corrosion and catalytic activity.","It is used in catalytic converters and some fuel cells.","This precious metal is also used in jewellery."],
  79:["This element is valued for its resistance to corrosion and appearance.","Its metal is used in jewellery and electrical contacts.","It is the familiar yellow precious metal."],
  80:["This element has historical applications in measuring instruments.","It was used in certain thermometers and barometers.","It is the only commonly encountered metal that is liquid at 25°C."],
  82:["This element has historically been valued for its density and malleability.","It is used in traditional rechargeable automotive batteries.","Exposure is toxic, and its use in paints and petrol has been restricted in many places."],
  92:["This element is important in nuclear science.","Its isotopes are used in nuclear fuel.","Its naturally occurring isotope with mass number 235 can undergo fission with slow neutrons."],
};
const MYSTERY_POOL=[29,10,14,53,26,3,74,17,18,6,35,30,2,15,22,80,13,7,50,24,9,79,16,54,19,25,5,78,11,27,8,47,92,1,20,28,31,82,12];
const LOCATOR_EASY=Array.from({length:36},(_,i)=>i+1);
const LOCATOR_MEDIUM=[...Array.from({length:20},(_,i)=>i+37),...Array.from({length:17},(_,i)=>i+72)];
const LOCATOR_ADVANCED=[...Array.from({length:15},(_,i)=>i+57),...Array.from({length:30},(_,i)=>i+89)];
const mod=(n:number,k:number)=>((n%k)+k)%k;
const dayIndex=(date:string)=>Math.floor(Date.parse(date+"T00:00:00Z")/DAY);
export function mysteryFor(date:string){return getElement(MYSTERY_POOL[mod(dayIndex(date),MYSTERY_POOL.length)])!;}
function pick(pool:number[],date:string,count:number,salt:number){
 // Deterministic partial shuffle; fixed pools and UTC dates maintain historical puzzles.
 let seed=(dayIndex(date)^salt)>>>0;const result=pool.slice();
 for(let i=result.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[result[i],result[j]]=[result[j],result[i]];}
 return result.slice(0,count);
}
export function locatorFor(date:string){
 return [...pick(LOCATOR_EASY,date,2,17431),...pick(LOCATOR_MEDIUM,date,2,92821),...pick(LOCATOR_ADVANCED,date,1,41519)].map(n=>getElement(n)!);
}
export function mysteryHints(target:ElementData):string[]{
 const rangeStart=Math.floor((target.number-1)/10)*10+1;
 return [...MYSTERY_CLUES[target.number],`It is in the ${target.family.toLowerCase()} family.`,`Its atomic number is between ${rangeStart} and ${rangeStart+9}.`,`Its chemical symbol begins with ${target.symbol[0]}.`];
}
export type Comparison={text:string;kind:"match"|"different"|"higher"|"lower"|"unknown"};
const compareValue=(guess:number,target:number):Comparison=>guess===target?{text:"Same",kind:"match"}:guess<target?{text:"Higher ↑",kind:"higher"}:{text:"Lower ↓",kind:"lower"};
const compareCategory=(guess:string,target:string):Comparison=>guess==="Unknown"||target==="Unknown"?{text:"Unknown",kind:"unknown"}:guess===target?{text:"Same ✓",kind:"match"}:{text:"Different",kind:"different"};
export function compareElements(guess:ElementData,target:ElementData){
 return [
  {label:"Atomic number",value:String(guess.number),...compareValue(guess.number,target.number)},
  {label:"Type",value:guess.kind,...compareCategory(guess.kind,target.kind)},
  {label:"State",value:guess.state,...compareCategory(guess.state,target.state)},
  {label:"Period",value:String(guess.period),...compareValue(guess.period,target.period)},
  {label:"Family",value:guess.family,...compareCategory(guess.family,target.family)}
 ];
}
export type Game="mystery"|"locator";
export type GameProgress={mystery:Record<string,number[]>;locator:Record<string,number[]>};
export const GAME_KEY="chemometry-element-games-v1";
export function emptyGames():GameProgress{return {mystery:{},locator:{}};}
export function cleanAttempts(game:Game,date:string,attempts:unknown):number[]{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(dayIndex(date))||!Array.isArray(attempts))return [];
 const clean:number[]=[];
 for(const n of attempts){
  if(!Number.isInteger(n)||!getElement(n))continue;
  if(game==="mystery"){
   if(clean.includes(n))continue;
   if(clean.length>=MYSTERY_LIMIT||clean.includes(mysteryFor(date).number))break;
  }else if(clean.length>=LOCATOR_ROUNDS)break;
  clean.push(n);
 }
 return clean;
}
export function readGames():GameProgress{
 try{
  const raw=JSON.parse(localStorage.getItem(GAME_KEY)||"null"),result=emptyGames();
  for(const game of ["mystery","locator"] as Game[]){
    if(!raw?.[game]||typeof raw[game]!=="object")continue;
    for(const [date,attempts] of Object.entries(raw[game]).sort(([a],[b])=>b.localeCompare(a)).slice(0,730)){
      const clean=cleanAttempts(game,date,attempts);
      if(clean.length)result[game][date]=clean;
    }
  }
  return result;
 }catch{return emptyGames();}
}
export function mysteryResult(date:string,attempts:number[]){
 const won=attempts.includes(mysteryFor(date).number);
 return {won,finished:won||attempts.length>=MYSTERY_LIMIT};
}
export function locatorResult(date:string,attempts:number[]){
 const prompts=locatorFor(date);
 return {score:attempts.reduce((sum,n,i)=>sum+Number(n===prompts[i]?.number),0),finished:attempts.length>=LOCATOR_ROUNDS};
}
export function addAttempt(data:GameProgress,game:Game,date:string,number:number):GameProgress{
 if(!getElement(number))return data;
 const attempts=cleanAttempts(game,date,data[game][date]||[]);
 const done=game==="mystery"?mysteryResult(date,attempts).finished:locatorResult(date,attempts).finished;
 if(done||(game==="mystery"&&attempts.includes(number)))return data;
 return {...data,[game]:{...data[game],[date]:[...attempts,number]}};
}
export function gameStats(data:GameProgress,game:Game,today:string){
 const entries=Object.entries(data[game]).filter(([d])=>d<=today);
 const completed=entries.filter(([d,a])=>game==="mystery"?mysteryResult(d,a).finished:locatorResult(d,a).finished);
 const wins=completed.filter(([d,a])=>game==="mystery"?mysteryResult(d,a).won:locatorResult(d,a).score===LOCATOR_ROUNDS);
 const dates=new Set((game==="mystery"?wins:completed).map(([d])=>d));
 let current=0,last=dates.has(today)?today:offsetDate(today,-1);
 while(dates.has(last)){current++;last=offsetDate(last,-1);}
 let best=0,run=0,previous="";
 for(const d of Array.from(dates).sort()){run=previous&&offsetDate(previous,1)===d?run+1:1;best=Math.max(best,run);previous=d;}
 return {completed:completed.length,wins:wins.length,current,best,bestScore:game==="locator"?Math.max(0,...completed.map(([d,a])=>locatorResult(d,a).score)):0};
}
export function gameShare(game:Game,date:string,attempts:number[]){
 if(game==="mystery"){
  const {won}=mysteryResult(date,attempts);
  return `Chemometry Mystery Element · ${date}\n${won?attempts.length:"X"}/${MYSTERY_LIMIT} guesses\n${attempts.map(n=>n===mysteryFor(date).number?"🟩":"⬜").join("")}\nhttps://chemometry.io/mystery-element`;
 }
 const prompts=locatorFor(date);
 return `Chemometry Element Locator · ${date}\n${locatorResult(date,attempts).score}/${LOCATOR_ROUNDS} exact placements\n${attempts.map((n,i)=>n===prompts[i]?.number?"🟩":"⬜").join("")}\nhttps://chemometry.io/element-locator`;
}
export function locatorFeedback(guess:ElementData,correct:ElementData){
 if(guess.number===correct.number)return "Exactly right! "+positionLabel(correct)+".";
 return `You chose ${guess.name}. ${correct.name} belongs in ${positionLabel(correct).toLowerCase()}.`;
}
