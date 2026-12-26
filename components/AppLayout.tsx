import Link from "next/link";
import { useRouter } from "next/router";
import { useTheme } from "next-themes";
import { useEffect,useRef,useState } from "react";
import { readProgress,Progress } from "../lib/progress";
import { utcDate } from "../lib/puzzles";
export function useProgress(){
  const [data,setData]=useState<Progress>({completions:[],recent:[]});
  useEffect(()=>{const sync=()=>setData(readProgress());sync();window.addEventListener("chemometry-progress",sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener("chemometry-progress",sync);window.removeEventListener("storage",sync);};},[]);
  return data;
}
export function useToday(){
  const [today,setToday]=useState("");
  useEffect(()=>{const update=()=>setToday(utcDate());update();const timer=setInterval(update,30000);return()=>clearInterval(timer);},[]);
  return today;
}
function ThemeToggle(){
  const {resolvedTheme,setTheme}=useTheme();
  const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
  return <button className="icon-button theme-button" aria-label={ready&&resolvedTheme==="dark"?"Switch to light mode":"Switch to dark mode"} onClick={()=>setTheme(resolvedTheme==="dark"?"light":"dark")} title="Toggle theme">{ready&&resolvedTheme==="dark"?"☀":"☾"}</button>;
}
const nav=[{href:"/periodic-table",label:"Elements"},{href:"/challenges",label:"Daily games"}];
const equationNav=[{href:"/playground",label:"Playground",description:"Balance your own equations"},{href:"/practice",label:"Practice",description:"Work through guided exercises"}];
function EquationNavigation({activeRoute}:{activeRoute:string}){
  const [open,setOpen]=useState(false);
  const group=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);
  const router=useRouter();
  useEffect(()=>{setOpen(false);},[router.asPath]);
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{if(!group.current?.contains(event.target as Node))setOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);trigger.current?.focus();}};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  const active=equationNav.some(item=>item.href===activeRoute);
  return <div className="nav-group" ref={group} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setOpen(false);}}>
    <button ref={trigger} type="button" className={"nav-link nav-trigger"+(active||open?" active":"")} aria-expanded={open} aria-controls="equation-nav-options" onClick={()=>setOpen(value=>!value)}>Equation balancing <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
    <div id="equation-nav-options" className="nav-popover" hidden={!open}>{equationNav.map(item=><Link key={item.href} href={item.href} onClick={()=>setOpen(false)} aria-current={item.href===activeRoute?"page":undefined} className={"nav-option"+(item.href===activeRoute?" active":"")}><strong>{item.label}</strong><span>{item.description}</span></Link>)}</div>
  </div>;
}
export default function AppLayout({children}:{children:React.ReactNode}){
  const router=useRouter();
  const activeRoute=["/daily","/mystery-element","/element-locator"].includes(router.pathname)?"/challenges":router.pathname;
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header"><div className="header-inner">
      <Link href="/" className="brand-lockup"><img src="/Logo.svg" alt="" width="34" height="34"/><span>chemometry<span className="brand-dot">.</span></span></Link>
      <nav aria-label="Main navigation">{nav.map(item=><Link key={item.href} href={item.href} className={activeRoute===item.href?"nav-link active":"nav-link"} aria-current={activeRoute===item.href?"page":undefined}>{item.label}</Link>)}<EquationNavigation activeRoute={activeRoute}/></nav>
      <ThemeToggle/>
    </div></header>
    <main className="site-main" id="main-content">{children}</main>
    <footer className="site-footer"><span>© {new Date().getFullYear()} Chemometry</span><div><Link href="/#how-it-works">Explore Chemometry</Link><Link href="/progress">Your progress</Link><Link href="/privacy">Privacy &amp; analytics</Link><span>Made for learning.</span></div></footer>
  </div>;
}
