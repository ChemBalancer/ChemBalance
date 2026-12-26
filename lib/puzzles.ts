export type Level="Easy"|"Medium"|"Hard";
export type Puzzle={id:string;equation:string;level:Level;name:string};
export const PUZZLES:Puzzle[]=[
 {id:"water",equation:"H2 + O2 -> H2O",level:"Easy",name:"Water formation"},
 {id:"iron",equation:"Fe + O2 -> Fe2O3",level:"Easy",name:"Iron oxidation"},
 {id:"ammonia",equation:"N2 + H2 -> NH3",level:"Easy",name:"Ammonia synthesis"},
 {id:"magnesium",equation:"Mg + O2 -> MgO",level:"Easy",name:"Magnesium oxide"},
 {id:"propane",equation:"C3H8 + O2 -> CO2 + H2O",level:"Medium",name:"Propane combustion"},
 {id:"hematite",equation:"Fe2O3 + CO -> Fe + CO2",level:"Medium",name:"Iron extraction"},
 {id:"phosphate",equation:"Na3PO4 + CaCl2 -> Ca3(PO4)2 + NaCl",level:"Medium",name:"Precipitation"},
 {id:"hydrate",equation:"CuSO4·5H2O -> CuSO4 + H2O",level:"Medium",name:"Hydrate decomposition"},
 {id:"permanganate",equation:"KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2",level:"Hard",name:"Permanganate redox"},
 {id:"pyrite",equation:"FeS2 + O2 -> Fe2O3 + SO2",level:"Hard",name:"Pyrite oxidation"},
 {id:"dichromate",equation:"K2Cr2O7 + HCl -> KCl + CrCl3 + H2O + Cl2",level:"Hard",name:"Dichromate redox"},
 {id:"copper",equation:"Cu + HNO3 -> Cu(NO3)2 + NO + H2O",level:"Hard",name:"Copper oxidation"},
 {id:"aluminum",equation:"Al + HCl -> AlCl3 + H2",level:"Easy",name:"Metal and acid"},
 {id:"ethanol",equation:"C2H5OH + O2 -> CO2 + H2O",level:"Medium",name:"Ethanol combustion"},
 {id:"phosphorus",equation:"P4 + O2 -> P2O5",level:"Easy",name:"Phosphorus oxidation"},
 {id:"chlorate",equation:"KClO3 -> KCl + O2",level:"Easy",name:"Chlorate decomposition"},
 {id:"butane",equation:"C4H10 + O2 -> CO2 + H2O",level:"Hard",name:"Butane combustion"},
 {id:"alumina",equation:"Al2O3 + HCl -> AlCl3 + H2O",level:"Medium",name:"Alumina neutralisation"},
];
export const DAY=86400000;
export function utcDate(date=new Date()){return date.toISOString().slice(0,10);}
export function offsetDate(date:string,offset:number){return utcDate(new Date(Date.parse(date+"T00:00:00Z")+offset*DAY));}
export function dailyPuzzle(date:string):Puzzle{
  const d=new Date(date+"T00:00:00Z"),day=d.getUTCDay();
  const level:Level=day===1||day===2?"Easy":day===3||day===4||day===5?"Medium":"Hard";
  const pool=PUZZLES.filter(p=>p.level===level);
  const epoch=Math.floor(d.getTime()/DAY),week=Math.floor((epoch+3)/7);
  return pool[((week*3+day)%pool.length+pool.length)%pool.length];
}
