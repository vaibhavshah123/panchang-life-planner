const L=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17];
const src=require('fs').readFileSync('s.js','utf8').split("const b=chart(")[0];eval(src.replace("require('astronomy-engine')","require('./node_modules/astronomy-engine')")+`;
const t=A.MakeTime(new Date('1992-08-15T10:30:00+05:30'));const m=lon('Moon',t)/(40/3),i=Math.floor(m)%9,Yr=365.25*864e5;
let st=Date.parse('1992-08-15T05:00Z')-(m%1)*Y[i]*Yr;const f=x=>new Date(x).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}),now=Date.parse('2026-12-28T00:00Z'),out=[];
for(let k=0;k<9;k++){const j=(i+k)%9,end=st+Y[j]*Yr;let a=st;const ad=[];for(let q=0;q<9;q++){const h=(j+q)%9,e=a+Y[j]*Y[h]/120*Yr;let pd=[];if(now>=a&&now<e){let c=a;for(let r=0;r<9;r++){const g=(h+r)%9,ce=c+(e-a)*Y[g]/120;pd.push({l:L[g],a:f(c),b:f(ce),now:now>=c&&now<ce});c=ce}}ad.push({l:L[h],a:f(a),b:f(e),now:now>=a&&now<e,past:e<=Date.parse('1992-08-15'),pd});a=e}out.push({l:L[j],a:f(st),b:f(end),now:now>=st&&now<end,ad});st=end}
console.log(JSON.stringify(out))`);
