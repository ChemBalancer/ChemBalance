type EventName="equation_entered"|"coefficient_changed"|"hint_requested"|"auto_solve_used"|"equation_balanced"|"equation_reset"|"random_example"|"daily_started"|"daily_completed"|"practice_started"|"practice_completed"|"share_result"|"element_explored"|"mystery_started"|"mystery_guess"|"mystery_completed"|"locator_started"|"locator_placement"|"locator_completed";
declare global {interface Window {gtag?: (...args:unknown[])=>void;}}
export const GA_ID="G-P6LGQ98G71";
export function analyticsAllowed(){return typeof window!=="undefined" && ["chemometry.io","www.chemometry.io"].includes(window.location.hostname);}
export function track(name:EventName,params:Record<string,string|number|boolean>={}){
  if(!analyticsAllowed()) return;
  try { if(window.localStorage.getItem("chemometry-analytics")==="allow") window.gtag?.("event",name,params); } catch {}
}
