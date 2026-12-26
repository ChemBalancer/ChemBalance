import { offsetDate } from "./puzzles";
export type Completion={id:string;mode:"daily"|"practice"|"playground";date:string;assisted:boolean;moves:number};
export type Progress={completions:Completion[];recent:string[]};
const KEY="chemometry-progress-v2";
export function readProgress():Progress{
  try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");if(raw&&Array.isArray(raw.completions)&&Array.isArray(raw.recent))return raw;}catch{}
  return {completions:[],recent:[]};
}
function write(data:Progress){try{localStorage.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new Event("chemometry-progress"));}catch{}}
export function recordCompletion(c:Completion){
  const data=readProgress();
  if(c.mode==="daily"&&data.completions.some(x=>x.mode==="daily"&&x.date===c.date))return;
  data.completions=[...data.completions,c].slice(-1000);write(data);
}
export function recordRecent(equation:string){
  const data=readProgress();data.recent=[equation,...data.recent.filter(x=>x!==equation)].slice(0,8);write(data);
}
export function streaks(data:Progress,today:string){
  const dates=new Set(data.completions.filter(c=>c.mode==="daily"&&!c.assisted).map(c=>c.date));
  let current=0,d=dates.has(today)?today:offsetDate(today,-1);
  while(dates.has(d)){current++;d=offsetDate(d,-1);}
  let best=0,run=0,last="";
  for(const day of Array.from(dates).sort()){run=last&&offsetDate(last,1)===day?run+1:1;best=Math.max(best,run);last=day;}
  return {current,best};
}
