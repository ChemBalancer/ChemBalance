import Head from "next/head";
export default function Meta({title,description,path="/",noindex=false}:{title:string;description:string;path?:string;noindex?:boolean}){
  const canonical="https://chemometry.io"+path;
  return <Head>
    <title>{title}</title><meta name="description" content={description}/>
    <meta name="robots" content={noindex?"noindex, follow":"index, follow"}/>
    <link rel="canonical" href={canonical}/><link rel="icon" href="/Logo.png"/>
    <meta property="og:title" content={title}/><meta property="og:description" content={description}/>
    <meta property="og:url" content={canonical}/><meta property="og:type" content="website"/>
    <meta property="og:image" content="https://chemometry.io/Logo.png"/><meta name="twitter:card" content="summary"/>
    <meta name="twitter:title" content={title}/><meta name="twitter:description" content={description}/>
    <meta name="twitter:image" content="https://chemometry.io/Logo.png"/>
  </Head>;
}
