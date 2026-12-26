/* Comparing what was heard with the text. Pure functions, no browser access: see core.test.ts. */
export type Mark={s:'ok'|'bad'|'skip';h?:string;fixed?:boolean};
export type Marks=(Mark|undefined)[];
type Op={k:number;t:number;s:Mark['s'];h?:string;n?:number};
export type Fit={ops:Op[];end:number;cost:number};
/* weak: too little was caught after the microphone reopened to tell a mistake from a reader who went on. */
type Judged={r:Fit;m:number;weak?:boolean};
export type Fault={k:number;ks:number[];s:'bad'|'skip';h?:string;last:boolean};

const ONES=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];
const TENS=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
function num(n:number):string{
  if(n<20)return ONES[n];
  const o=(x:number)=>x===1?'ein':ONES[x];
  if(n<100)return (n%10?o(n%10)+'und':'')+TENS[Math.floor(n/10)];
  if(n<1000)return o(Math.floor(n/100))+'hundert'+(n%100?num(n%100):'');
  if(n>=1100&&n<2000)return num(Math.floor(n/100))+'hundert'+(n%100?num(n%100):'');
  if(n<1e6){const k=Math.floor(n/1000);return (k===1?'ein':num(k))+'tausend'+(n%1000?num(n%1000):'')}
  return String(n);
}
export function norm(s:string):string{
  s=s.normalize('NFC').toLowerCase().replace(/(\d)\.(?=\d{3}\b)/g,'$1').replace(/[^\p{L}\p{N}]/gu,'');
  if(/^\d+$/.test(s))s=num(+s);
  return s.replace(/ß/g,'ss');
}
export function toks(s:string):string[]{
  return s.replace(/(\d{1,2})[:.](\d\d)\s*Uhr/gi,(_,h:string,m:string)=>+h+' Uhr'+(+m?' '+ +m:'')).replace(/%/g,' Prozent').replace(/€/g,' Euro').split(/\s+/).map(norm).filter(Boolean);
}
/* Pairs that sound the same: the ear cannot tell them apart, so neither counts as a mistake. */
const SAME=new Map<string,number[]>();
[['das','dass'],['seid','seit'],['ist','isst'],['wieder','wider'],['man','mann'],['viel','fiel'],['mehr','meer'],['war','wahr'],['eins','ein','eine','einen','einem','einer'],['fast','fasst'],['statt','stadt'],['lehre','leere'],['mal','mahl'],['ok','okay']].forEach((g,i)=>g.forEach(w=>SAME.set(w,(SAME.get(w)||[]).concat(i))));
/* lenient: forgive what the recogniser itself mixes up. pairs: "heard|text" pairs the reader said were right. */
export const rules={lenient:true,pairs:new Set<string>()};
/* Rough German sound code: spellings that sound alike get the same code. */
export function phon(w:string):string{
  return w.replace(/äu/g,'eu').replace(/ai|ay|ey/g,'ei').replace(/[äéèê]/g,'e').replace(/c(?![hk])/g,'k').replace(/ph|v/g,'f').replace(/th|dt/g,'t').replace(/tz/g,'z').replace(/ck/g,'k').replace(/ie/g,'i').replace(/y/g,'ü')
    .replace(/([aeiouöü])h(?![aeiouöü])/g,'$1').replace(/d$/,'t').replace(/b$/,'p').replace(/g$/,'k').replace(/(.)\1+/g,'$1');
}
const STEM=/^(ein|kein|mein|dein|sein|ihr|unser|dies|jed)(e|en|em|er|es)?$/;
/* A first consonant made in the same place of the mouth (wache/mache, bellt/fällt, Teilen/Zeilen): the recogniser
   mixes these up in clear speech. Vowels are left out: ü/u and ö/o are what learners really get wrong. */
const PLACE=['bpfwm','dtsz','gk'];
function onset(t:string,w:string):boolean{
  const a=phon(t),b=phon(w);
  return b.length>3&&!STEM.test(w)&&!STEM.test(t)&&a.slice(1)===b.slice(1)&&PLACE.some(p=>p.includes(a[0])&&p.includes(b[0]));
}
/* The recogniser may write a spoken "halb acht" as "7:30 Uhr". */
function clock(s:string):string{
  return s.replace(/(\d{1,2})[:.](15|30|45)(\s*Uhr)?/gi,(_,h:string,m:string)=>m==='15'?`Viertel nach ${h}`:`${m==='30'?'halb':'Viertel vor'} ${+h%12+1}`);
}
/* Unstressed endings and one letter in a long word: the recogniser is not reliable enough to stop for these. */
function near(t:string,w:string):boolean{
  if(!rules.lenient)return false;
  const a=t.match(STEM),b=w.match(STEM);
  if(a&&b&&a[1]===b[1])return true;
  if([t,w].sort().join()==='dem,den'||[t,w].sort().join()==='ihm,ihn'||[t,w].sort().join()==='im,in')return true;
  if(onset(t,w))return true;
  return w.length>=8&&Math.abs(t.length-w.length)<2&&Math.round((1-sim(t,w))*Math.max(t.length,w.length))<=1;
}
/* A second try on one word is short and hard to recognise, so it is judged more gently,
   unless the very same wrong word is heard again. */
function again(t:string,w:string,q?:Mark):boolean{return rules.lenient&&!!q&&q.s!=='ok'&&t!==q.h&&(w.length<=3||sim(t,w)>=.6)}
/* "eins" only stands in for ein/eine/... when a digit 1 was heard; these do differ from each other. */
export function eq(a:string,b:string):boolean{
  if(a===b||(rules.lenient&&(rules.pairs.has(a+'|'+b)||phon(a)===phon(b))))return true;
  const x=SAME.get(a),y=SAME.get(b);
  if(!x||!y||!x.some(i=>y.includes(i)))return false;
  return !/^ein/.test(a)||a==='eins'||b==='eins';
}
function sim(a:string,b:string):number{
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}
  return 1-p[b.length]/Math.max(a.length,b.length,1);
}
const FILL=new Set(['äh','ähm','ehm','hm','öh','eh','mhm']);
/* Fits the heard words T to the expected words W from pos on. S holds each word's state.
   ahead: the reader may have gone on, so words left out before the first heard one cost little. */
export function align(T:string[],W:string[],S:Marks,pos:number,ahead=false):Fit{
  const m=T.length,base=Math.max(0,pos-15),L=Math.min(W.length,pos+m+25)-base,DEL=.9;
  const recentBad=new Set<string>();
  for(let i=base;i<pos;i++)if(S[i]&&S[i]!.s!=='ok')recentBad.add(W[i]);
  const D:number[][]=[],B:(string|null)[][]=[];
  for(let i=0;i<=m;i++){
    D.push(new Array(L+1).fill(Infinity));B.push(new Array(L+1).fill(null));
    for(let j=0;j<=L;j++){
      const put=(c:number,op:string)=>{if(c<D[i][j]){D[i][j]=c;B[i][j]=op}};
      if(i===0&&base+j<=pos)put(base+j===pos?0:1.2,'start');
      if(i>0&&j>0){const t=T[i-1],w=W[base+j-1];put(D[i-1][j-1]+(eq(t,w)?0:near(t,w)||again(t,w,S[base+j-1])?.3:1-.4*sim(t,w)),'sub')}
      if(i>1&&j>0&&eq(T[i-2]+T[i-1],W[base+j-1]))put(D[i-2][j-1],'join');
      if(i>2&&j>0&&eq(T[i-3]+T[i-2]+T[i-1],W[base+j-1]))put(D[i-3][j-1],'join3');
      if(i>0&&j>1&&eq(T[i-1],W[base+j-2]+W[base+j-1]))put(D[i-1][j-2],'split');
      if(i>0){
        const t=T[i-1],k=base+j,cheap=FILL.has(t)||recentBad.has(t)||t===T[i-2]||(i===1&&k>0&&t===W[k-1]);
        put(D[i-1][j]+(cheap?.2:1.1),'ins');
      }
      if(j>0){const q=S[base+j-1];put(D[i][j-1]+(q&&(q.s!=='ok'||base+j-1>=pos)?.3:ahead&&i===0?.15:DEL),'del')}
    }
  }
  let e=0;for(let j=1;j<=L;j++)if(D[m][j]<D[m][e])e=j;
  const ops:Op[]=[];let i=m,j=e;
  while(B[i][j]&&B[i][j]!=='start'){
    const op=B[i][j],k=base+j-1;
    if(op==='sub'){ops.push({k,t:i-1,s:eq(T[i-1],W[k])||near(T[i-1],W[k])||again(T[i-1],W[k],S[k])?'ok':'bad',h:T[i-1]});i--;j--}
    else if(op==='join'){ops.push({k,t:i-1,s:'ok'});i-=2;j--}
    else if(op==='join3'){ops.push({k,t:i-1,s:'ok'});i-=3;j--}
    else if(op==='split'){ops.push({k,t:i-1,s:'ok'},{k:k-1,t:i-1,s:'ok'});i--;j-=2}
    else if(op==='ins'){
      if(recentBad.has(T[i-1]))for(let q=pos-1;q>=base;q--)if(W[q]===T[i-1]&&S[q]&&S[q]!.s!=='ok'){ops.push({k:q,t:i-1,s:'ok'});break}
      i--;
    }else{ops.push({k,t:i,s:'skip',n:W[k].length});j--}
  }
  return {ops:ops.reverse(),end:Math.max(pos,base+e),cost:D[m][e]};
}
/* The first mistake worth stopping for, or null. A run of skipped words is one mistake.
   One short word missing is only underlined: the recogniser often drops those itself. */
export function fault(r:Fit,S:Marks,m:number):Fault|null{
  for(let i=0;i<r.ops.length;i++){
    const o=r.ops[i],q=S[o.k];
    if(o.s==='bad'&&!(q&&q.s==='ok'))return {k:o.k,ks:[o.k],s:'bad',h:o.h,last:o.t>=m-1};
    if(o.s==='skip'&&!q){
      const ks=[o.k];
      while(r.ops[i+1]&&r.ops[i+1].s==='skip'){i++;if(!S[r.ops[i].k])ks.push(r.ops[i].k)}
      if(!rules.lenient||ks.length>1||o.n!>3)return {k:o.k,ks,s:'skip',last:false};
    }
  }
  return null;
}
/* Fits every version the recogniser offers. A word counts as right if any version has it right.
   gap: the microphone just reopened, so words may have been lost by us, not by the reader: up to two,
   or more when the reader is clearly further on (two right words in a row). A word already marked wrong stays so. */
export function judge(alts:string[],W:string[],S:Marks,pos:number,gap:boolean):Judged|null{
  let best:Judged|null=null,went=false;const good=new Set<number>();
  for(const a of new Set(alts.flatMap(x=>[x,clock(x)]))){
    const T=toks(a);if(!T.length)continue;
    let r=align(T,W,S,pos),on=false;
    if(gap&&rules.lenient&&T.length>1){
      const far=align(T,W,S,pos,true),ok=(f:Fit)=>f.ops.filter(o=>o.s==='ok'&&o.k>=pos).length;
      if(ok(far)>ok(r)&&ok(far)>1){r=far;on=true}
    }
    r.ops.forEach(o=>o.s==='ok'&&good.add(o.k));
    if(!best||(on===went?r.cost<best.r.cost:on)){best={r,m:T.length};went=on}
  }
  if(!best)return null;
  best.r.ops.forEach(o=>{if(good.has(o.k))o.s='ok'});
  if(gap){
    const ops=best.r.ops.filter(o=>o.k>=pos),lead:Op[]=[];
    let i=0,run=0;
    for(;ops[i]?.s==='skip'&&ops[i].k===pos+i;i++)if(!S[ops[i].k])lead.push(ops[i]);
    const cut=lead.length&&ops[i]?.s==='bad'?ops[i]:null; // its first syllable fell into the closed microphone
    if(cut)i++;
    while(ops[i+run]?.s==='ok')run++;
    if(lead.length<3||(rules.lenient&&run>1&&lead.length<13)){
      lead.forEach(o=>o.s='ok');
      if(cut&&run>1&&rules.lenient)cut.s='ok';
    }else if(rules.lenient&&run<2){
      const f=fault(best.r,S,best.m);
      best.weak=!!f&&(f.s==='skip'||W.slice(f.k+1,f.k+13).includes(f.h!));
    }
  }
  return best;
}
/* Returns the new states. live=true leaves the two newest words unjudged, as they may still change. */
export function apply(S:Marks,r:{ops:Op[]},m:number,live:boolean):Marks{
  const N=S.slice();
  for(const o of r.ops){
    if(o.s==='skip'){if(!N[o.k])N[o.k]={s:'skip'}}
    else if(o.s==='ok')N[o.k]={s:'ok',fixed:!!(S[o.k]&&(S[o.k]!.s!=='ok'||S[o.k]!.fixed)),h:S[o.k]?.h};
    else if(!(live&&o.t>=m-2)&&N[o.k]?.s!=='ok')N[o.k]={s:'bad',h:o.h};
  }
  return N;
}
