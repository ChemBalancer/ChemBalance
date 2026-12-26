import { MAX_COEFFICIENT, MAX_SPECIES, Counts } from "./parser";
export type Side = "left" | "right";
export type Coefficients = {left:number[];right:number[]};
type F = {n:bigint;d:bigint};
const abs=(n:bigint)=>n<0n?-n:n;
function gcd(a:bigint,b:bigint):bigint { a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a; }
function frac(n:bigint,d=1n):F { if(!d)throw Error("Zero denominator");if(d<0n){n=-n;d=-d;}const g=gcd(n,d)||1n;return {n:n/g,d:d/g};}
const zero=()=>frac(0n), one=()=>frac(1n);
const add=(a:F,b:F)=>frac(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a:F,b:F)=>frac(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a:F,b:F)=>frac(a.n*b.n,a.d*b.d);
const div=(a:F,b:F)=>frac(a.n*b.d,a.d*b.n);
export function buildElementMatrix(left:string[],right:string[],countFn:(f:string)=>Counts) {
  const counts=[...left,...right].map(countFn);
  const elements=Array.from(new Set(counts.flatMap(c=>Object.keys(c)))).sort();
  return { elements,A:elements.map(el=>counts.map((c,j)=>(c[el]||0)*(j<left.length?1:-1))) };
}
function rref(M:F[][],n:number) {
  const pivots:number[]=[]; let row=0;
  for(let col=0;col<n&&row<M.length;col++){
    const p=M.findIndex((r,i)=>i>=row&&r[col].n!==0n);
    if(p<0)continue;
    [M[row],M[p]]=[M[p],M[row]];
    const val=M[row][col];
    M[row]=M[row].map(x=>div(x,val));
    for(let i=0;i<M.length;i++)if(i!==row&&M[i][col].n!==0n){
      const k=M[i][col];M[i]=M[i].map((x,j)=>sub(x,mul(k,M[row][j])));
    }
    pivots.push(col);row++;
  }
  return pivots;
}
function integerize(v:F[],A:number[][],leftLen:number):Coefficients|null {
  if(v.every(x=>x.n<0n)) v=v.map(x=>frac(-x.n,x.d));
  if(v.some(x=>x.n<=0n)) return null;
  const lcm=v.reduce((a,x)=>a/gcd(a,x.d)*x.d,1n);
  let ints=v.map(x=>x.n*(lcm/x.d));
  const g=ints.reduce(gcd,0n);ints=ints.map(x=>x/g);
  if(ints.some(n=>n>BigInt(MAX_COEFFICIENT)))return null;
  if(A.some(row=>row.reduce((s,x,j)=>s+BigInt(x)*ints[j],0n)!==0n))return null;
  const out=ints.map(Number);
  return {left:out.slice(0,leftLen),right:out.slice(leftLen)};
}
export type Analysis={balanceableAllSpecies:boolean;nullity:number;suggestion?:Coefficients;status:"possible"|"impossible"|"unknown"};
export function analyzeBalanceability(left:string[],right:string[],countFn:(f:string)=>Counts):Analysis {
  const impossible=(nullity=0):Analysis=>({balanceableAllSpecies:false,nullity,status:"impossible"});
  const unknown=(nullity=0):Analysis=>({balanceableAllSpecies:false,nullity,status:"unknown"});
  if(!left.length||!right.length)return impossible();
  const n=left.length+right.length;if(n>MAX_SPECIES)return unknown();
  let A:number[][];
  try {({A}=buildElementMatrix(left,right,countFn));}catch{return unknown();}
  if(!A.length||A.some(r=>r.some(x=>!Number.isSafeInteger(x))))return unknown();
  if(Array.from({length:n},(_,j)=>A.every(r=>!r[j])).some(Boolean))return unknown();
  const M=A.map(r=>r.map(x=>frac(BigInt(x))));
  const pivots=rref(M,n),rank=pivots.length,nullity=n-rank;
  if(!nullity)return impossible();
  const possible=(suggestion:Coefficients):Analysis=>({balanceableAllSpecies:true,nullity,status:"possible",suggestion});
  if(nullity===1){
    const f=Array.from({length:n},(_,j)=>j).find(j=>!pivots.includes(j))!;
    const v=Array.from({length:n},zero);v[f]=one();
    pivots.forEach((p,i)=>v[p]=frac(-M[i][f].n,M[i][f].d));
    if(v.some(x=>x.n<=0n))return impossible(nullity);
    const solution=integerize(v,A,left.length);return solution?possible(solution):unknown(nullity);
  }
  // A strictly positive vector exists iff Ax=0, x>=1 has a feasible vertex.
  // Enumerate bases with other coordinates fixed at 1, bounded for interactive use.
  let checks=0,limited=false,oversized=false;
  const started=Date.now();
  let found:Coefficients|null=null;
  const basis:number[]=[];
  function visit(start:number){
    if(found||limited)return;
    if(basis.length===rank){
      if(++checks>1500 || Date.now()-started>150){limited=true;return;}
      const set=new Set(basis);
      const B=M.slice(0,rank).map(row=>[
        ...basis.map(j=>row[j]),
        row.reduce((s,x,j)=>set.has(j)?s:sub(s,x),zero())
      ]);
      if(rref(B,rank).length!==rank)return;
      const v=Array.from({length:n},one);
      basis.forEach((j,i)=>v[j]=B[i][rank]);
      if(v.some(x=>x.n<x.d))return;
      found=integerize(v,A,left.length);
      if(!found)oversized=true;
      return;
    }
    for(let j=start;j<=n-(rank-basis.length);j++){basis.push(j);visit(j+1);basis.pop();if(found||limited)return;}
  }
  visit(0);
  return found?possible(found):limited||oversized?unknown(nullity):impossible(nullity);
}
export function solveEquation(left:string[],right:string[],countFn:(f:string)=>Counts):Coefficients|null {
  return analyzeBalanceability(left,right,countFn).suggestion??null;
}
