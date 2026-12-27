var A=require("./node_modules/astronomy-engine");
eval(require('fs').readFileSync('s.js','utf8').split("function chart(")[0].replace("const A=require('astronomy-engine');","").replace(/^const /gm,"var "));
const o=new A.Observer(19.076,72.877,0),NK=N;
for(const d of [2,8,16,24,28,31]){const r=A.SearchRiseSet('Sun',o,+1,new Date(Date.UTC(2026,11,d)-198e5),1).date;const t=A.MakeTime(r),m=lon('Moon',t),e=n(m-lon('Sun',t));
console.log(d,NK[Math.floor(m/(40/3))],'tithi',Math.floor(e/12)+1,new Date(+r+198e5).toISOString().slice(11,16))}
