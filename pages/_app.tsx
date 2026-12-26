import type { AppProps } from "next/app";
import { ThemeProvider } from "next-themes";
import Script from "next/script";
import Link from "next/link";
import { useEffect,useState } from "react";
import { GA_ID,analyticsAllowed } from "../lib/analytics";
import "../styles/globals.css";
export default function MyApp({Component,pageProps}:AppProps){
  const [analytics,setAnalytics]=useState(false),[ask,setAsk]=useState(false);
  useEffect(()=>{
    if(!analyticsAllowed())return;
    try{const choice=localStorage.getItem("chemometry-analytics");setAnalytics(choice==="allow");setAsk(!choice);}catch{}
  },[]);
  function choose(allow:boolean){
    try{localStorage.setItem("chemometry-analytics",allow?"allow":"deny");}catch{}
    setAnalytics(allow);setAsk(false);
  }
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    {analytics&&<>
      <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}/>
      <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}</Script>
    </>}
    <Component {...pageProps}/>
    {ask&&<aside className="analytics-banner" aria-label="Analytics preference"><div><strong>Help improve Chemometry?</strong><p>Allow optional usage analytics. Your equation text is not sent. <Link href="/privacy">Learn more.</Link></p></div><div className="actions"><button className="button secondary" onClick={()=>choose(false)}>Decline</button><button className="button primary" onClick={()=>choose(true)}>Allow</button></div></aside>}
  </ThemeProvider>;
}
