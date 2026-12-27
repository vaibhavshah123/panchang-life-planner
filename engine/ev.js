const src=require('fs').readFileSync('s.js','utf8').split("const b=chart(")[0];
eval(src.replace("require('astronomy-engine')","require('./node_modules/astronomy-engine')")+`
const obs=new A.Observer(19.076,72.877,0),H=36e5,D=864e5,IST=5.5*H;
const rise=ms=>A.SearchRiseSet('Sun',obs,+1,new Date(ms),1).date.getTime();
const nk=ms=>Math.floor(lon('Moon',A.MakeTime(new Date(ms)))/(40/3));
const sg=ms=>Math.floor(lon('Sun',A.MakeTime(new Date(ms)))/30);
const edge=(a,b,f)=>{const v=f(a);while(b-a>3e4){const m=(a+b)/2;f(m)===v?a=m:b=m}return b};
const fmt=ms=>new Date(ms+IST).toISOString().slice(0,16).replace('T',' ');
function windows(y0,y1){const out=[];for(let d=Date.parse(y0);d<Date.parse(y1);d+=D){const r=rise(d-IST),r2=rise(r+12*H),wd=new Date(d).getUTCDay();
 const segs=[];let a=r;while(a<r2){const v=nk(a);let b=a;while(b<r2&&nk(Math.min(b+H,r2))===v&&b+H<r2)b+=H;let e=nk(Math.min(b+H,r2))!==v?edge(b,Math.min(b+H,r2),nk):r2;segs.push([v,a,e]);a=e+6e4;if(e>=r2)break}
 for(const [v,s,e] of segs){if(e-s<15*6e4)continue;const add=k=>out.push({k,date:new Date(d).toISOString().slice(0,10),from:fmt(s),to:fmt(e)});
  if(v===7&&wd===4)add('guru');if(v===7&&wd===0)add('ravi');if(v===2&&wd===2)add('tuekri');if(v===12&&wd===0)add('sunhasta');}
 if(sg(r)!==sg(r2)){const t=edge(r,r2,sg);out.push({k:'sankranti',date:fmt(t).slice(0,10),from:fmt(t-6*H),to:fmt(t+6*H),sign:R[sg(r2)]})}}return out}
const ev=windows('2026-12-28','2028-01-01');
// past days for journal
const T='Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi'.split(',');
const past=[];for(let d=Date.parse('2026-10-01');d<Date.parse('2026-12-28');d+=D){const r=rise(d-IST),t=A.MakeTime(new Date(r));const m=lon('Moon',t),s=lon('Sun',t),el=n(m-s),ti=Math.floor(el/12);
 past.push({date:new Date(d).toISOString().slice(0,10),wd:new Date(d).getUTCDay(),n:Math.floor(m/(40/3)),sign:Math.floor(m/30),tithi:(ti<15?'Shukla ':'Krishna ')+(ti===14?'Purnima':ti===29?'Amavasya':T[ti%15]),tn:ti%15+1,yoga:Math.floor(n(m+s)/(40/3)),kar:Math.floor(el/6)})}
require('fs').writeFileSync('ev.json',JSON.stringify({ev,past}))`);
