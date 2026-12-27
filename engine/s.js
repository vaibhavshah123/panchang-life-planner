const A=require('astronomy-engine');
const n=x=>((x%360)+360)%360;
const aya=t=>23.853+ (t.tt/36525)*1.39697;
const lon=(b,t)=>{let l;if(b==='Moon'){l=A.Ecliptic(A.GeoMoon(t)).elon}else{l=A.Ecliptic(A.GeoVector(b,t,true)).elon}return n(l-aya(t))};
const node=t=>{const T=t.tt/36525;return n(125.04452-1934.136261*T-aya(t))};
const R=['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
const N='Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,P.Phalguni,U.Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,P.Ashadha,U.Ashadha,Shravana,Dhanishta,Shatabhisha,P.Bhadra,U.Bhadra,Revati'.split(',');
function asc(t,lat,lo){const g=A.SiderealTime(t)*15+lo,r=Math.PI/180,T=t.tt/36525,e=(23.4393-0.013*T)*r,th=n(g)*r;
return n(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(lat*r)*Math.sin(e)))/r-aya(t));}
const d9=l=>Math.floor(l/(10/3))%12;
function chart(iso,show){const t=A.MakeTime(new Date(iso));const p={Asc:asc(t,19.076,72.877)};
for(const b of ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'])p[b]=lon(b,t);p.Rahu=node(t);p.Ketu=n(p.Rahu+180);
for(const k in p){const l=p[k],s=Math.floor(l/30),nk=Math.floor(l/(40/3));const d=l%30;
console.log(k,R[s],Math.floor(d)+'°'+String(Math.floor(d%1*60)).padStart(2,'0'),N[nk],'p'+(Math.floor(l/(10/3))%4+1),'H'+((s-Math.floor(p.Asc/30)+12)%12+1),'D9='+R[d9(l)]);}return p}
const b=chart('1992-08-15T10:30:00+05:30');
const L=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],Y=[7,20,6,10,7,18,16,19,17];
const m=b.Moon/(40/3),i=Math.floor(m)%9;let start=Date.parse('1992-08-15T05:00Z')-(m%1)*Y[i]*365.25*864e5;
const now=Date.parse('2026-12-28T00:00Z');
for(let k=0;k<9;k++){const j=(i+k)%9,end=start+Y[j]*365.25*864e5;if(now>=start&&now<end){console.log('MD',L[j],new Date(start).toISOString().slice(0,10),new Date(end).toISOString().slice(0,10));let a=start;for(let q=0;q<9;q++){const h=(j+q)%9,ae=a+Y[j]*Y[h]/120*365.25*864e5;if(now>=a&&now<ae)console.log('AD',L[h],new Date(a).toISOString().slice(0,10),new Date(ae).toISOString().slice(0,10));a=ae}}start=end}
console.log('--transit 28 Dec 07:12');chart('2026-12-28T07:12:00+05:30');
