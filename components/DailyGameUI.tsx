import Link from "next/link";
import {useState} from "react";
import {Game,gameShare} from "../lib/element-games";
import {track} from "../lib/analytics";
export function GameHeader({title,description,date,streak,streakLabel="day streak"}:{title:string;description:string;date:string;streak:number;streakLabel?:string}){
 return <div className="page-heading game-page-heading"><div><Link href="/challenges" className="game-back">← Daily challenges</Link><h1>{title}</h1><p>{description}</p><span className="game-date muted small">{date||"Loading today's challenge"} · UTC</span></div><div className="mini-stat"><strong>{streak}</strong><span>{streakLabel}</span></div></div>
}
export function AttemptDots({length,total,results}:{length:number;total:number;results?:boolean[]}){
 return <div className="attempt-dots" aria-label={`${length} of ${total} attempts used`}>{Array.from({length:total},(_,i)=><span className={i<length?(results?.[i]?"attempt-correct":"attempt-used"):""} key={i}>{i<length?(results?.[i]?"✓":"·"):i+1}</span>)}</div>
}
export function ShareGame({game,date,attempts}:{game:Game;date:string;attempts:number[]}){
 return <ShareText text={gameShare(game,date,attempts)} mode={game}/>;
}
export function ShareText({text,mode}:{text:string;mode:Game}){
 const [copied,setCopied]=useState(false),[fallback,setFallback]=useState("");
 async function share(){
  try{await navigator.clipboard.writeText(text);setCopied(true);track("share_result",{mode});}catch{setFallback(text);}
 }
 return <div className="share-game"><button className="button primary" onClick={share}>{copied?"✓ Copied":"Share result"}</button>{fallback&&<textarea readOnly value={fallback} aria-label="Copy your result" onFocus={e=>e.target.select()}/>}</div>
}
