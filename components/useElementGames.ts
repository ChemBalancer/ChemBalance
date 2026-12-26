import {useEffect,useRef,useState} from "react";
import {Game,GameProgress,GAME_KEY,addAttempt,emptyGames,readGames} from "../lib/element-games";
export function useElementGames(){
 const [data,setData]=useState<GameProgress>(emptyGames);
 const [ready,setReady]=useState(false);
 const current=useRef(data);
 useEffect(()=>{
   const sync=()=>{const next=readGames();current.current=next;setData(next);};
   const onStorage=(e:StorageEvent)=>{if(e.key===GAME_KEY||e.key===null)sync();};
   sync();setReady(true);
   window.addEventListener("storage",onStorage);window.addEventListener("chemometry-element-games",sync);
   return()=>{window.removeEventListener("storage",onStorage);window.removeEventListener("chemometry-element-games",sync);};
 },[]);
 function submit(game:Game,date:string,number:number){
   // Use the most recent local state, avoiding lost attempts if several tabs are open.
   let latest=current.current;try{if(localStorage.getItem(GAME_KEY))latest=readGames();}catch{}
   const next=addAttempt(latest,game,date,number);
   if(next===latest)return null;
   current.current=next;setData(next);
   try{localStorage.setItem(GAME_KEY,JSON.stringify(next));window.dispatchEvent(new Event("chemometry-element-games"));}catch{}
   return next[game][date];
 }
 return {data,ready,submit};
}
