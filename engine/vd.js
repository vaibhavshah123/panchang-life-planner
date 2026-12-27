var A=require("./node_modules/astronomy-engine");
eval(require('fs').readFileSync('s.js','utf8').split("function chart(")[0].replace("const A=require('astronomy-engine');","").replace(/^const /gm,"var "));
const o=new A.Observer(19.076,72.877,0),out={};
for(let d=Date.UTC(2026,11,1);d<Date.UTC(2027,2,1);d+=864e5){const r=A.SearchRiseSet('Sun',o,+1,new Date(d-198e5),1).date,s=A.SearchRiseSet('Sun',o,-1,r,1).date;
const m=lon('Moon',A.MakeTime(new Date((+r + +s)/2)));out[new Date(d).toISOString().slice(0,10)]=[Math.floor(m/(40/3)),Math.floor(m/30)]}
require('fs').writeFileSync('vd.json',JSON.stringify(out));
