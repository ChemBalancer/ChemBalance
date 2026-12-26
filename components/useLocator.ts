import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/router";
import {abandonLocator,beginLocator,cleanLocator,emptyLocator,LOCATOR_KEY,LocatorData,placeLocator,readLocator,withActiveLocator} from "../lib/locator";
const EVENT="chemometry-locator-speed";
export function useLocator(){
 const [data,setData]=useState<LocatorData>(emptyLocator),[ready,setReady]=useState(false);
 const [abandoned,setAbandoned]=useState(false);
 const current=useRef(data),lastStart=useRef(0);
 const router=useRouter();

 function update(next:LocatorData){current.current=next;setData(next);}
 function latest(){
  try{if(localStorage.getItem(LOCATOR_KEY))return withActiveLocator(readLocator(),current.current);}catch{}
  return current.current;
 }
 // Unfinished attempts live only in this mounted page. Storage contains
 // completed results, including a best recorded before an abandoned replay.
 function saveResults(next:LocatorData){
  update(next);
  try{localStorage.setItem(LOCATOR_KEY,JSON.stringify(cleanLocator(next)));window.dispatchEvent(new Event(EVENT));}catch{}
 }
 useEffect(()=>{
  const sync=()=>update(withActiveLocator(readLocator(),current.current));
  const onStorage=(e:StorageEvent)=>{if(e.key===LOCATOR_KEY||e.key===null)sync();};
  const abandon=()=>{
   let next=current.current;
   for(const [date,day] of Object.entries(next.days)){
    if(day.run&&day.run.finishedAt===null)next=abandonLocator(next,date,day.run.startedAt);
   }
   if(next!==current.current){update(next);setAbandoned(true);}
  };
  const onVisibility=()=>{if(document.visibilityState==="hidden")abandon();};
  const onRoute=(url:string)=>{if(url.split(/[?#]/)[0]!=="/element-locator")abandon();};
  sync();setReady(true);
  window.addEventListener("storage",onStorage);window.addEventListener(EVENT,sync);
  window.addEventListener("blur",abandon);window.addEventListener("pagehide",abandon);
  document.addEventListener("visibilitychange",onVisibility);
  router.events.on("routeChangeStart",onRoute);
  return()=>{
   window.removeEventListener("storage",onStorage);window.removeEventListener(EVENT,sync);
   window.removeEventListener("blur",abandon);window.removeEventListener("pagehide",abandon);
   document.removeEventListener("visibilitychange",onVisibility);
   router.events.off("routeChangeStart",onRoute);
  };
 },[router.events]);
 function start(date:string,replace=false){
  const prev=latest(),next=beginLocator(prev,date,Math.max(Date.now(),lastStart.current+1),replace);
  if(next===prev)return false;
  lastStart.current=next.days[date].run!.startedAt;
  setAbandoned(false);
  // Clear any previous displayed result, but retain its saved best.
  saveResults(next);return true;
 }
 function place(date:string,startedAt:number,step:number,slot:number){
  const prev=latest(),move=placeLocator(prev,date,startedAt,step,slot,Date.now());
  if(move){if(move.finished)saveResults(move.data);else update(move.data);}
  else if(prev!==current.current)update(prev);
  return move;
 }
 return {data,ready,start,place,abandoned};
}
