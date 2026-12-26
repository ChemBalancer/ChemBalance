export default function Formula({formula}:{formula:string}){
  // Hydrate multipliers and state suffixes are not subscripts.
  const chunks=formula.split(/(·|\.)/);
  return <span className="formula">{chunks.map((chunk,i)=>{
    if(i%2===1)return <span key={i}>·</span>;
    return <span key={i}>{chunk.split(/(\d+)/).map((part,j)=>/^\d+$/.test(part)&&!(i>0&&j===1&&chunk.startsWith(part))?<sub key={j}>{part}</sub>:<span key={j}>{part}</span>)}</span>;
  })}</span>;
}
