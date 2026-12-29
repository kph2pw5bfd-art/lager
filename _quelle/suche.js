/* ===== 1.254: Artikelsuche – überall gleich (Jürgen 29.12. im Gespräch: „63 25“ soll „63A Kabel 25m“ finden) =====
   Eingabe wird in Wörter zerlegt, jedes muss vorkommen, Reihenfolge egal. Zahlen vergleichen ohne Einheit und genau (25 ≠ 125, 2,5 ≠ 25);
   beim letzten Wort reicht der Anfang, solange noch getippt wird (genaue Treffer stehen oben). Artikelnummer: Anfang reicht. */
const aqN=s=>String(s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/mm²|㎟/g,"mm2")
 .replace(/->|→|>/g," ").replace(/(\d)\s*-\s*fach/g,"$1fach").replace(/(\d)\.(?=\d{3}(?!\d))/g,"$1").replace(/(\d)[,.](?=\d)/g,"$1#").replace(/[^a-z0-9#]+/g," ")
 .replace(/(\d)\s*x\s*(?=\d)/g,"$1x").replace(/(\d)\s*(?:metern|meter|mtr|m)(?![a-z0-9])/g,"$1m").replace(/(\d)\s*(?:ampere|amp|a)(?![a-z0-9])/g,"$1a").replace(/\s+/g," ").trim();
function aqScore(q,text,nr){const Q=aqN(q);if(!Q)return 1;const W=Q.split(" "),t=aqN(text),TT=t.split(" "),runs=t.match(/\d+(?:#\d+)?/g)||[],n=String(nr||"").toLowerCase();let sum=0;
 const ok=W.every((w,i)=>{const last=i===W.length-1;let s=0;
  if(n&&n===w)s=4;else if(/^\d+(#\d+)?$/.test(w)){if(runs.includes(w))s=3;else if(n&&w.length>=(W.length===1?1:3)&&n.startsWith(w))s=1;else if(last&&runs.some(r=>r.startsWith(w)))s=1}
  else if(/^\d/.test(w)){const m=new RegExp("(?:^|[^0-9#])"+w+"([a-z0-9#]?)").exec(t);if(m)s=m[1]?1:3}
  else if(TT.some(x=>x.startsWith(w)))s=2;else if(TT.some(x=>x.includes(w)))s=1;
  sum+=s;return s>0});
 if(ok)return sum;const r=String(q||"").trim().toLowerCase();return r.length>1&&(String(text||"").toLowerCase()+" "+n).includes(r)?1:0}
/* Liste filtern; beste Treffer zuerst, sonst bleibt die Reihenfolge */
function aqFind(q,L,tx,nr){return L.map((a,i)=>({a,i,s:aqScore(q,tx?tx(a):[a.name,a.g,a.u].filter(Boolean).join(" "),nr?nr(a):a.nr)})).filter(x=>x.s>0).sort((x,y)=>y.s-x.s||x.i-y.i).map(x=>x.a)}
