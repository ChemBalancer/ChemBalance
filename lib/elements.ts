import source from "../data/elements.json";
export type ElementState="Solid"|"Liquid"|"Gas"|"Unknown";
export type ElementData={
  number:number;symbol:string;name:string;period:number;group:number|null;row:number;column:number;
  family:string;kind:"Metal"|"Metalloid"|"Nonmetal";state:ElementState;weight:string|null;
  configuration:string|null;electronegativity:number|null;ionizationEnergy:number|null;
  oxidationStates:string|null;meltingK:number|null;boilingK:number|null;
};
export const ELEMENTS=source as ElementData[];
export const BY_NUMBER=new Map(ELEMENTS.map(e=>[e.number,e]));
export const getElement=(number:number)=>BY_NUMBER.get(number);
export const FAMILIES=["Alkali metal","Alkaline earth metal","Transition metal","Post-transition metal","Metalloid","Nonmetal","Halogen","Noble gas","Lanthanide","Actinide"];
export const familyClass=(family:string)=>"family-"+family.toLowerCase().replace(/\s+/g,"-");
export function findElements(query:string){
 const q=query.trim().toLowerCase();
 if(!q)return ELEMENTS;
 const alias:Record<string,string>={aluminum:"aluminium",aluminium:"aluminum",sulphur:"sulfur",cesium:"caesium",caesium:"cesium"};
 return ELEMENTS.filter(e=>String(e.number)===q||e.symbol.toLowerCase()===q||e.name.toLowerCase().includes(q)||e.name.toLowerCase()===alias[q]).sort((a,b)=>{
   const match=(e:ElementData)=>String(e.number)===q||e.symbol.toLowerCase()===q||e.name.toLowerCase()===q?0:e.name.toLowerCase().startsWith(q)?1:2;
   return match(a)-match(b)||a.number-b.number;
 });
}
export function positionLabel(e:ElementData){
 return e.group!==null?`Period ${e.period}, group ${e.group}`:`${e.period===6?"Lanthanide":"Actinide"} series, position ${e.column-2}`;
}
