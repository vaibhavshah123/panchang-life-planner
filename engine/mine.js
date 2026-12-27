var A=require("./node_modules/astronomy-engine");
eval(require('fs').readFileSync('s.js','utf8').split("function chart(")[0].replace("const A=require('astronomy-engine');","").replace(/^const /gm,"var "));
const C=JSON.parse(require('fs').readFileSync('cases.json'));
const out=C.map(([iso,la,lo])=>{const t=A.MakeTime(new Date(iso));const p={Asc:asc(t,la,lo)};for(const b of ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'])p[b]=lon(b,t);p.Rahu=node(t);return p});
console.log(JSON.stringify(out));
