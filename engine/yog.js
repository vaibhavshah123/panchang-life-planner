const src=require('fs').readFileSync('s.js','utf8').split("const b=chart(")[0];
eval(src.replace("require('astronomy-engine')","require('./node_modules/astronomy-engine')")+`
const obs=new A.Observer(19.076,72.877,0),D=864e5,IST=19800000;
const rise=ms=>A.SearchRiseSet('Sun',obs,+1,new Date(ms),1).date.getTime();
const at=ms=>{const t=A.MakeTime(new Date(ms)),m=lon('Moon',t),el=n(m-lon('Sun',t));return [Math.floor(m/(40/3)),Math.floor(el/12)%15+1]};
const out=[];for(let d=Date.parse('2026-12-28');d<Date.parse('2027-02-01');d+=D){const r=rise(d-IST),r2=rise(r+432e5);const segs=[];
 for(let t=r;t<r2;t+=6e4){const [nk,ti]=at(t),l=segs[segs.length-1];if(l&&l.nk===nk&&l.ti===ti)l.b=t+6e4;else segs.push({nk,ti,a:t,b:t+6e4})}
 out.push({date:new Date(d).toISOString().slice(0,10),wd:new Date(d).getUTCDay(),segs:segs.map(s=>({nk:s.nk,ti:s.ti,a:new Date(s.a+IST).toISOString().slice(0,16),b:new Date(Math.min(s.b,r2)+IST).toISOString().slice(0,16)}))})}
require('fs').writeFileSync('yog.json',JSON.stringify(out))`);
