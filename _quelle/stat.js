/* ===== 1.210 – Statistik, nur für Admins (Jürgen 14.12., Entwurf https://claude.ai/artifact/BdrpkYpnNcaev32FRygqVg)
   Zeitraum Woche / Monat / Jahr mit ‹ › blättern, immer nur EINE Kennzahl (Auswahlliste), große Zahl + Vergleich zum Zeitraum davor,
   Balken (Woche: Mo–So, Monat: KW, Jahr: Monate), Detailzeilen, „Als PDF speichern“ (pdf-lib wie Wochenbericht).
   Aufträge/Packscheine/Projektleiter zählen nach Dispo-Beginn (p.db); Hergerichtet/Pünktlich/Abweichungen nach Abschluss (fin.t),
   Retourscheine nach Abschluss, Dispo abgelaufen nach Endretoure, Reparaturen/Ersatzteile/Ausgemustert nach Erledigt (doneT),
   Defekte nach Meldung (t), Fehlmaterial nach Austragen (aus.t). Einstieg: Karte „Berichte und Listen“ (Zeile nur für Admins), view "stat". ===== */
const ST_M=[
 ["Aufträge",[["auf","Aufträge"],["ps","Packscheine"],["pl","Aufträge pro Projektleiter"]]],
 ["Lager",[["her","Hergerichtet"],["pue","Pünktlich hergerichtet"],["abw","Abweichungen beim Herrichten"],["ret","Retourscheine"],["dis","Dispo abgelaufen"]]],
 ["Personen",[["herp","Hergerichtet nach Person (Stück)"],["wegp","Weggeräumt nach Person (Stück)"]]],
 ["Werkstatt / Material",[["rep","Reparaturen"],["def","Defekte"],["et","Ersatzteile"],["fm","Fehlmaterial ausgetragen"],["fma","Fehlmaterial verrechnet / nicht geklärt"],["aus","Ausgemustert"]]]];
const ST_N=Object.fromEntries(ST_M.flatMap(g=>g[1]));
let stS=(()=>{try{return JSON.parse(localStorage.getItem("tpc_stat")||"")||{}}catch(e){return{}}})();
stS={per:/^[twmj]$/.test(stS.per||"")?stS.per:"m",m:ST_N[stS.m]?stS.m:"auf",off:0};
/* 1.260: Rechte st_s (Statistik sehen) und st_p (mit Personen); Admins immer */
const stMay=()=>can("st_s"),stMayP=()=>can("st_p");
const stGroups=()=>ST_M.filter(([g])=>g==="Personen"?stMayP():true);
const stSave=()=>{try{localStorage.setItem("tpc_stat",JSON.stringify({per:stS.per,m:stS.m}))}catch(e){}};
const ST_MN=["Jänner","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const stNum=n=>(+n||0).toLocaleString("de-DE",{maximumFractionDigits:1});
const stIsStk=x=>/^stk|^st\.?$|^stück/i.test(String(x&&x.u||"Stk"));
/* Zeitraum: {a,b,label,bins:[{a,b,l}],prevA,prevB} */
function stRange(per,off){const now=new Date();now.setHours(0,0,0,0);let a,b,label,bins=[];
 if(per==="t"){a=pkAddD(+now,off);b=pkAddD(a,1);const d=new Date(a);label=["So","Mo","Di","Mi","Do","Fr","Sa"][d.getDay()]+"., "+d.getDate()+"."+(d.getMonth()+1)+"."+(off===0?" (heute)":off===-1?" (gestern)":"");
  for(let h=6;h<20;h+=2)bins.push({a:h===6?a:a+h*36e5,b:h===18?b:a+(h+2)*36e5,l:h+"–"+(h+2)})}
 else if(per==="w"){const d=new Date(now);d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7);a=+d;b=pkAddD(a,7);
  const e=new Date(pkAddD(a,6)),f=x=>x.getDate()+"."+(x.getMonth()+1)+".";label="KW "+pkKW(a)+" · "+f(new Date(a))+" – "+f(e);
  ["Mo","Di","Mi","Do","Fr","Sa","So"].forEach((l,i)=>{const z=new Date(pkAddD(a,i));bins.push({a:+z,b:pkAddD(a,i+1),l,d:z.getDate()+"."+(z.getMonth()+1)+"."})})}
 else if(per==="m"){const d=new Date(now.getFullYear(),now.getMonth()+off,1);a=+d;b=+new Date(d.getFullYear(),d.getMonth()+1,1);label=ST_MN[d.getMonth()]+" "+d.getFullYear();
  let w=new Date(a);w.setDate(w.getDate()-((w.getDay()+6)%7));for(let t=+w;t<b;t=pkAddD(t,7)){{const x=Math.max(t,a),y=Math.min(pkAddD(t,7),b),f=z=>{z=new Date(z);return z.getDate()+"."+(z.getMonth()+1)+"."};bins.push({a:x,b:y,l:"KW "+pkKW(t),d:f(x)+"–"+f(pkAddD(y,-1))})}}}
 else{const y=now.getFullYear()+off;a=+new Date(y,0,1);b=+new Date(y+1,0,1);label=String(y);
  "JFMAMJJASOND".split("").forEach((l,i)=>bins.push({a:+new Date(y,i,1),b:+new Date(y,i+1,1),l}))}
 const len=per==="w"?null:0;let pa,pb;if(per==="t"){pa=pkAddD(a,-1);pb=a}else if(per==="w"){pa=pkAddD(a,-7);pb=a}else if(per==="m"){const d=new Date(a);pa=+new Date(d.getFullYear(),d.getMonth()-1,1);pb=a}else{const y=new Date(a).getFullYear();pa=+new Date(y-1,0,1);pb=a}
 return{a,b,label,bins,pa,pb,cur:now>=a&&now<b}}
const stIn=(t,a,b)=>!!t&&t>=a&&t<b;
/* Quellen */
const stPacks=()=>(typeof packs!=="undefined"?packs:[]).filter(p=>!p._z);
const stDefs=()=>typeof vdefs==="function"?vdefs():[];
const stRets=()=>typeof rets!=="undefined"?rets:[];
function stRetQ(r){let n=0;try{const o=r.items||JSON.parse(r.itemsJson||"{}");Object.values(o||{}).forEach(x=>n+=+((x&&x.q)||0))}catch(e){}return n}
function stFinList(){const L=[];stPacks().forEach(p=>{if(pkNoH(p))return;const H=pkH(p);if(H.fin&&H.fin.t)L.push({p,t:H.fin.t,z:null});(p.zus||[]).forEach(z=>{if(!z.v)return;const f=typeof pkZFin==="function"?pkZFin(p,z):null;if(f&&f.t)L.push({p,t:f.t,z:String(z.ps)})})});return L}
function stItemsOf(p,z){const H=pkH(p);return pkItems(p).filter(o=>(o.z||null)===z).map(o=>{const h=H[o.k],st=pkPS(o.x,h);return{x:o.x,h,st}})}
function stDev(o){try{return typeof pkDevRow==="function"&&pkDevRow(o.x,o.h,o.st)}catch(e){return false}}
function stEndOf(p){return(typeof pkRets==="function"?pkRets(p):[]).filter(r=>r.closed&&r.art==="end").sort((a,b)=>b.closedT-a.closedT)[0]||null}
/* Kennzahlen: v(a,b) → Zahl; rows(a,b) → [[Text,Wert]]; pct = Prozent (Mittel statt Summe) */
const ST={
 auf:{u:"Aufträge",v:(a,b)=>stAuf(a,b).length,rows:(a,b)=>{const L=stAuf(a,b);let stk=0,pos=0,zus=0,verl=0;L.forEach(p=>{const I=pkItems(p);pos+=I.length;I.forEach(o=>{if(stIsStk(o.x))stk+=+o.x.n||0});if((p.zus||[]).length)zus++;if(p.art==="verl")verl++});
  return[["Artikel gesamt",stNum(stk)+" Stück"],["Positionen gesamt",stNum(pos)],["davon mit Zusatz",zus],["davon Verlängerungen",verl]]}},
 ps:{u:"Packscheine",v:(a,b)=>stPs(a,b).n,rows:(a,b)=>{const s=stPs(a,b);return[["Hauptpackscheine",s.h],["Zusätze",s.z],["geändert / ersetzt",s.c]]}},
 pl:{u:"Aufträge",rank:1,v:(a,b)=>stAuf(a,b).length,list:(a,b)=>{const C={};stAuf(a,b).forEach(p=>{const n=shortName(p.pl)||"ohne Projektleiter";C[n]=(C[n]||0)+1});return Object.entries(C).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0],"de"))},
  rows:(a,b)=>{const C=ST.pl.list(a,b);return[["Projektleiter mit Aufträgen",C.filter(c=>c[0]!=="ohne Projektleiter").length]]}},
 her:{u:"Positionen hergerichtet",v:(a,b)=>stHer(a,b).pos,rows:(a,b)=>{const s=stHer(a,b);return[["Stück gesamt",stNum(s.stk)],["Packlisten fertig",s.pk],["Zusätze fertig",s.z]]}},
 pue:{u:"% am geplanten Tag fertig",pct:1,v:(a,b)=>{const s=stPue(a,b);return s.n?Math.round(s.ok/s.n*100):null},rows:(a,b)=>{const s=stPue(a,b);return[["pünktlich",s.ok],["später fertig",s.n-s.ok],["Packschein kam erst am Plantag oder später",s.kz],["verschoben (mit Grund)",s.sh]]}},
 abw:{u:"Abweichungen",v:(a,b)=>stAbw(a,b).n,rows:(a,b)=>{const s=stAbw(a,b);return[["mit Alternative",s.alt],["weniger Stück",s.less],["sonstige (zu viel, Fremdmiete …)",s.n-s.alt-s.less]]}},
 ret:{u:"Retourscheine",v:(a,b)=>stRet(a,b).length,rows:(a,b)=>{const L=stRet(a,b);return[["Stück zurückgezählt",stNum(L.reduce((s,r)=>s+stRetQ(r),0))],["Endretouren",L.filter(r=>r.art==="end").length],["Teilretouren",L.filter(r=>r.art!=="end").length]]}},
 dis:{u:"Aufträge zu spät zurück",v:(a,b)=>stDis(a,b).length,rows:(a,b)=>{const L=stDis(a,b),mx=L.reduce((m,x)=>Math.max(m,x.d),0);return[["Tage zu spät (zusammen)",L.reduce((s,x)=>s+x.d,0)],["längster Fall",mx?mx+(mx===1?" Tag":" Tage"):"–"],["Dispo-Ende von Hand geändert",L.filter(x=>typeof dxList==="function"&&dxList(x.p).length).length]]}},
 herp:{u:"Stück hergerichtet",people:1,v:(a,b)=>stSum(stHerP(a,b)),list:(a,b)=>stRank(stHerP(a,b)),rows:(a,b)=>{const L=stHerP(a,b);return[["Positionen abgehakt",L.length]]}},
 wegp:{u:"Stück weggeräumt (zurückgezählt)",people:1,v:(a,b)=>stSum(stWegP(a,b)),list:(a,b)=>stRank(stWegP(a,b)),rows:(a,b)=>{if(!ST_RL)return[["Zählprotokoll","wird geladen …"]];if(!ST_RL.length&&!owner)return[["Zählprotokoll","noch nicht freigegeben"]];const L=stWegP(a,b);return[["Retourscheine",new Set(L.filter(x=>x.q>0).map(x=>x.r)).size]]}},
 rep:{u:"Reparaturen",v:(a,b)=>stRep(a,b).length,rows:(a,b)=>{const L=stRep(a,b),z=L.reduce((s,d)=>s+(typeof rzMin==="function"?rzMin(d):0),0);return[["Reparaturzeit gesamt",z&&typeof rzTx==="function"?rzTx(z):"–"],["ohne Zeitangabe",L.filter(d=>!(typeof rzMin==="function"&&rzMin(d))).length],["mit Fremdverschulden",L.filter(d=>d.fv).length]]}},
 def:{u:"Defekte gemeldet",v:(a,b)=>stDef(a,b).length,rows:(a,b)=>{const L=stDef(a,b),C={};L.forEach(d=>{const k=d.art||"?";C[k]=(C[k]||0)+1});const top=Object.entries(C).sort((x,y)=>y[1]-x[1])[0];
  return[["davon schon erledigt",L.filter(d=>d.done).length],["davon noch offen",L.filter(d=>!d.done).length],["häufigster Artikel",top?top[0]+" ("+top[1]+")":"–"]]}},
 et:{u:"Ersatzteile verbaut",v:(a,b)=>stEt(a,b).parts,rows:(a,b)=>{const s=stEt(a,b);return s.sum.slice(0,3).map(e=>[e.nm,stNum(e.n)+" "+(e.u||"Stk")])}},
 fm:{u:"Stück in epirent ausgetragen",v:(a,b)=>stFm(a,b).reduce((s,x)=>s+(+x.q||0),0),rows:(a,b)=>{const L=stFm(a,b),C={};L.forEach(x=>{C[x.name]=(C[x.name]||0)+(+x.q||0)});const top=Object.entries(C).sort((x,y)=>y[1]-x[1])[0];
  return[["Einträge ausgetragen",L.length],["Aufträge betroffen",new Set(L.map(x=>x.pk||x.pid)).size],["häufigster Artikel",top?top[0]+" ("+stNum(top[1])+")":"–"]]}},
 fma:{u:"Stück verrechnet, verloren oder nicht geklärt",v:(a,b)=>stFma(a,b).reduce((s,x)=>s+(+x.q||0),0),rows:(a,b)=>stFmaRows(stFma(a,b))},
 aus:{u:"Stück ausgemustert",v:(a,b)=>stAus(a,b).reduce((s,d)=>s+stQ(d),0),rows:(a,b)=>{const L=stAus(a,b);return[["Meldungen",L.length],["noch in epirent auszutragen",typeof FMX!=="undefined"?FMX.filter(x=>x.was==="ausg"&&!(x.aus&&x.aus.t)&&L.some(d=>d.id===x.def)).length:"–"]]}}};
const stQ=d=>typeof dxQ==="function"?dxQ(d):(+d.n||1);
/* 1.229: Personen – hergerichtet (pro Position: h.by/h.by_as, h.t) und weggeräumt (Retourschein: pro Artikel item.w = {Name: Stück}, seit 1.229; ältere: wer abgeschlossen hat) */
const stNm=(o,k)=>o&&o[k+"_as"]?shortName(o[k+"_as"]):(o&&o[k]?shortName(nm(o[k])):"ohne Namen");
const stSum=L=>L.reduce((s,x)=>s+x.q,0);
function stRank(L){const C={};L.forEach(x=>C[x.n]=(C[x.n]||0)+x.q);return Object.entries(C).filter(c=>c[1]>0).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0],"de"))}
function stHerP(a,b){const L=[];stPacks().forEach(p=>{if(pkNoH(p))return;const H=pkH(p);pkItems(p).forEach(o=>{const h=H[o.k];if(!h||!stIn(h.t,a,b))return;const st=pkPS(o.x,h);if(st.s==="open")return;
  let q=+st.q||0;(st.alt||[]).forEach(x=>q+=+x.n||0);if(!stIsStk(o.x))return;if(q>0)L.push({n:stNm(h,"by"),q,t:h.t})})});return L}
/* weggeräumt = zurückgezählt: Zählprotokoll (docs „rlog“, jede Zählung mit Zeit, by/by_as, Menge d) – wird beim ersten Bedarf geladen */
let ST_RL=null,stRLBusy=false;
async function stLoadRL(){if(ST_RL||stRLBusy||typeof SB==="undefined")return;stRLBusy=true;try{if(typeof rlFlush==="function")await rlFlush();let all=[],off=0;for(;;){const {data,error}=await SB.from("docs").select("id,data").eq("col","rlog").range(off,off+999);if(error)throw error;all=all.concat(data||[]);if(!data||data.length<1000)break;off+=1000}
 ST_RL=all.map(x=>x.data||{}).filter(x=>x.t&&x.d);if(view==="stat")draw()}catch(e){console.warn("rlog",e);ST_RL=[]}finally{stRLBusy=false}}
/* 1.243: Zählungen auf gelöschten Retourscheinen zählen nicht (sonst doppelt, wenn neu gezählt wurde) */
function stWegP(a,b){if(!ST_RL){stLoadRL();return[]}const L=[],RI=new Set((typeof rets!=="undefined"?rets:[]).map(r=>r.id));ST_RL.forEach(x=>{if(!stIn(x.t,a,b))return;if(x.rid&&RI.size&&!RI.has(x.rid))return;L.push({n:x.by_as?shortName(x.by_as):x.by?shortName(nm(x.by)):"ohne Namen",q:+x.d||0,r:x.rid})});return L}
function stAuf(a,b){const S=new Map();stPacks().forEach(p=>{if(!stIn(p.db,a,b))return;const k=pkDig(p.ord)||p.id;if(!S.has(k))S.set(k,p)});return[...S.values()]}
function stPs(a,b){let h=0,z=0,c=0;stPacks().forEach(p=>{if(!stIn(p.db,a,b))return;h++;z+=(p.zus||[]).length;c+=Array.isArray(p.chg)?p.chg.length:(p.mod?1:0)});return{h,z,c,n:h+z+c}}
function stHer(a,b){let pos=0,stk=0,pk=0,z=0;stFinList().filter(f=>stIn(f.t,a,b)).forEach(f=>{if(f.z)z++;else pk++;stItemsOf(f.p,f.z).forEach(o=>{if(o.st.s==="open")return;pos++;
 let q=o.st.q||0;(o.st.alt||[]).forEach(x=>q+=+x.n||0);if(stIsStk(o.x))stk+=q})});return{pos,stk,pk,z}}
/* 1.244: Pünktlich (Analyse Sicherung 22.12.):
   – fertig = Tag des letzten Hakens, wenn der vor dem „Fertig“-Knopf liegt (Knopf wird manchmal erst Tage später gedrückt oder nach Wieder-Öffnen erneut)
   – Plantag = Dispo-Beginn bzw. verschoben; kam der Packschein erst am Plantag oder später, gilt bis zum nächsten Werktag nach dem Eingang */
function stNextWd(d){let x=pkAddD(d,1);while([0,6].includes(new Date(x).getDay()))x=pkAddD(x,1);return x}
function stDoneDay(H){let t=H.fin.t,m=0;Object.keys(H).forEach(k=>{if(/^h_/.test(k)&&H[k]&&H[k].t>m)m=H[k].t});return pkDay(m&&m<t?m:t)}
function stPue(a,b){let n=0,ok=0,sh=0,kz=0;stPacks().forEach(p=>{if(pkNoH(p))return;const H=pkH(p);if(!H.fin||!stIn(H.fin.t,a,b))return;n++;const pl=pkHDay(p),up=p.t?pkDay(p.t):0,late=up&&up>=pl;if(late)kz++;
 if(stDoneDay(H)<=(late?stNextWd(up):pl))ok++;if(typeof pkShifted==="function"&&pkShifted(p))sh++});return{n,ok,sh,kz}}
function stAbw(a,b){let n=0,alt=0,less=0;stFinList().filter(f=>stIn(f.t,a,b)).forEach(f=>stItemsOf(f.p,f.z).forEach(o=>{if(!stDev(o))return;n++;if((o.st.alt||[]).length)alt++;else if(o.st.s==="part"||(o.st.q||0)<o.st.need)less++}));return{n,alt,less}}
const stRet=(a,b)=>stRets().filter(r=>r.closed&&stIn(r.closedT,a,b));
function stDis(a,b){const L=[];stPacks().forEach(p=>{if(!p.de||p.art==="verl")return;const E=stEndOf(p);if(!E||!stIn(E.closedT,a,b))return;const d=Math.round((pkDay(E.closedT)-pkDay(p.de))/864e5);if(d>0)L.push({p,d})});return L}
const stRep=(a,b)=>stDefs().filter(d=>d.done&&!d.aus&&stIn(d.doneT,a,b));
const stDef=(a,b)=>stDefs().filter(d=>stIn(d.t,a,b));
const stEt=(a,b)=>typeof etData==="function"?etData([a,b-1]):{parts:0,sum:[]};
const stFm=(a,b)=>(typeof fmAusDone==="function"?fmAusDone():[]).filter(x=>x.was!=="ausg"&&stIn(x.aus.t,a,b));
const stAus=(a,b)=>stDefs().filter(d=>d.aus&&stIn(d.doneT,a,b));
function stCalc(){const R=stRange(stS.per,stS.off),M=ST[stS.m],val=M.v(R.a,R.b),prev=M.v(R.pa,R.pb);
 const bars=M.rank?[]:R.bins.map(x=>({l:x.l,d:x.d,v:M.v(x.a,x.b),now:R.cur&&Date.now()>=x.a&&Date.now()<x.b}));
 let dl=null;if(val!==null&&prev!==null){if(M.pct)dl={t:(val-prev>=0?"+":"")+(val-prev)+" Pkt.",up:val>=prev};else if(prev>0){const d=Math.round((val-prev)/prev*100);dl={t:(d>=0?"+":"")+d+" %",up:d>=0}}else if(val>0)dl={raw:1,up:true}}
 return{R,M,val,prev,bars,dl,rows:M.rows(R.a,R.b),rank:(M.rank||M.people)?M.list(R.a,R.b):null,key:stS.m,name:ST_N[stS.m],cmp:stS.per==="t"?"Vortag":stS.per==="w"?"Vorwoche":stS.per==="m"?"Vormonat":"Vorjahr"}}
function stBig(C){return C.val===null?"–":C.M.pct?C.val+" %":stNum(C.val)}
function statView(){$("#t").textContent="Statistik";if(!stMay()){$("#app").innerHTML='<div class="card mute">Für die Statistik fehlt dir das Recht „Statistik – Sehen“.</div>';return}
 if(!stGroups().some(g=>g[1].some(o=>o[0]===stS.m)))stS.m="auf";
 const C=stCalc(),mx=Math.max(1,...C.bars.map(b=>b.v||0));
 const seg=[["t","Tag"],["w","Woche"],["m","Monat"],["j","Jahr"]].map(p=>'<button type="button" class="stseg'+(stS.per===p[0]?' on':'')+'" data-stp="'+p[0]+'">'+p[1]+'</button>').join("");
 const opts=stGroups().map(g=>'<optgroup label="'+esc(g[0])+'">'+g[1].map(o=>'<option value="'+o[0]+'"'+(stS.m===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join("")+'</optgroup>').join("");
 const rkH=C.rank?'<div class="strank">'+(C.rank.length?C.rank.slice(0,15).map(r=>'<div><div class="strk"><span>'+esc(r[0])+'</span><b>'+stNum(r[1])+'</b></div><div class="strt"><i style="width:'+Math.round(r[1]/C.rank[0][1]*100)+'%"></i></div></div>').join(""):'<div class="mute">Nichts in diesem Zeitraum.</div>')+'</div>':'';
 const chart=(C.rank&&!C.M.people)?'<div class="strank">'+(C.rank.length?C.rank.slice(0,12).map(r=>'<div><div class="strk"><span>'+esc(r[0])+'</span><b>'+r[1]+'</b></div><div class="strt"><i style="width:'+Math.round(r[1]/C.rank[0][1]*100)+'%"></i></div></div>').join(""):'<div class="mute">Keine Aufträge in diesem Zeitraum.</div>')+'</div>':
  '<div class="stch"><div class="stbars">'+C.bars.map(b=>'<div class="stbar"><small>'+(b.v===null?"–":C.M.pct?b.v+"%":stNum(b.v))+'</small><i class="'+(b.now?"now":"")+'" style="height:'+Math.max(2,Math.round((b.v||0)/(C.M.pct?100:mx)*120))+'px"></i></div>').join("")+'</div><div class="stlab">'+C.bars.map(b=>'<span>'+esc(b.l)+(b.d?'<small>'+esc(b.d)+'</small>':'')+'</span>').join("")+'</div></div>';
 $("#app").innerHTML='<div class="stw"><div class="stsegs">'+seg+'</div>'+
  '<div class="stnav"><button type="button" class="stnb" data-sto="-1" aria-label="Zeitraum davor">‹</button><b>'+esc(C.R.label)+'</b><button type="button" class="stnb" data-sto="1" aria-label="Zeitraum danach"'+(stS.off>=0?' disabled':'')+'>›</button></div>'+
  '<label class="stlbl">Kennzahl<select id="stm">'+opts+'</select></label>'+
  '<div class="card stcard"><div class="sthead"><div><div class="stbig">'+stBig(C)+'</div><div class="mute">'+esc(C.M.u)+'</div></div>'+(C.dl?'<span class="stdl '+(C.dl.up?"up":"dn")+'">'+(C.dl.raw?esc(C.cmp)+': 0':(C.dl.up?"▲ ":"▼ ")+esc(C.dl.t)+' zum '+C.cmp)+'</span>':'')+'</div>'+chart+
  (C.M.people?'<b style="font-size:14px">Nach Person</b>'+rkH:'')+'<div class="strows">'+C.rows.map(r=>'<div><span>'+esc(r[0])+'</span><b>'+esc(String(r[1]))+'</b></div>').join("")+'</div>'+
  '<div class="mute" style="font-size:12px">'+esc(stHint())+(C.R.cur&&!C.M.rank?' Heller Balken: läuft noch.':'')+'</div></div>'+
  '<button type="button" class="btn stpdf" id="stpdf">Als PDF speichern</button><button type="button" class="btn ghost stpdf" id="stjb" style="margin-top:8px">Jahresbericht '+stJbYear()+' als PDF (alle Statistiken)</button></div>';
 document.querySelectorAll("[data-stp]").forEach(b=>b.onclick=()=>{stS.per=b.dataset.stp;stS.off=0;stSave();draw()});
 document.querySelectorAll("[data-sto]").forEach(b=>b.onclick=()=>{stS.off=Math.min(0,stS.off+(+b.dataset.sto));draw()});
 $("#stm").onchange=e=>{stS.m=e.target.value;stSave();draw()};$("#stpdf").onclick=()=>stPdfOut();$("#stjb").onclick=()=>stJbOut()}
function stHint(mk){const m=mk||stS.m;return/^(auf|ps|pl)$/.test(m)?"Gezählt nach Dispo-Beginn.":/^(her|abw)$/.test(m)?"Gezählt nach Abschluss des Herrichtens.":m==="ret"?"Gezählt nach Abschluss des Retourscheins.":m==="dis"?"Gezählt nach Endretoure.":m==="herp"?"Gezählt nach dem Abhaken der Position, nur Stück.":m==="wegp"?"Gezählt nach dem Zeitpunkt des Zurückzählens (Zählprotokoll), Korrekturen werden abgezogen.":m==="fma"?"Gezählt nach dem Tag, an dem der Ausgang eingetragen wurde.":m==="pue"?"Pünktlich = alles abgehakt bis zum geplanten Tag (Dispo-Beginn oder verschoben). Kam der Packschein erst am Plantag oder später: bis zum nächsten Werktag.":m==="def"?"Gezählt nach Meldung.":m==="fm"?"Gezählt nach Austragen.":"Gezählt nach Erledigt."}
/* PDF */
async function stPdf(C,perO){const per=perO||stS.per;await wbLoadPdf();const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create(),F=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold);
 const W=595.28,H=841.89,ML=46,CW=W-2*ML,NAVY=rgb(.137,.29,.569),INK=rgb(.106,.141,.2),GREY=rgb(.35,.4,.47),TINT=rgb(.933,.945,.965),LIGHT=rgb(.608,.702,.867),GRN=rgb(.09,.4,.227),RED=rgb(.64,.15,.106);
 let pg=doc.addPage([W,H]);const cl=s=>String(s).replace(/[^\x20-\x7E -ÿ–—‘’“”„•…€]/g,"");
 const txt=(s,x,y,o)=>{o=o||{};const f=o.b?B:F,sz=o.size||10,t=cl(s);let xx=x;if(o.right)xx=x-f.widthOfTextAtSize(t,sz);if(o.center)xx=x-f.widthOfTextAtSize(t,sz)/2;pg.drawText(t,{x:xx,y,size:sz,font:f,color:o.color||INK})};
 let y=H-50;txt("TPC LAGER APP · STATISTIK",ML,y,{b:1,size:9,color:NAVY});y-=26;txt(C.name,ML,y,{b:1,size:22});y-=17;
 txt((per==="w"?"Woche ":per==="m"?"Monat ":"Jahr ")+C.R.label+" · "+stHint(C.key),ML,y,{size:10,color:GREY});
 txt("erstellt "+fmt(Date.now()),W-ML,H-50,{size:8,color:GREY,right:1});txt("von "+(typeof meName==="function"?shortName(meName())||meName():""),W-ML,H-61,{size:8,color:GREY,right:1});
 y-=12;pg.drawRectangle({x:ML,y,width:CW,height:2,color:NAVY});y-=16;
 const bw=(CW-24)/3,box=(i,l,v,c,bg)=>{const x=ML+i*(bw+12);pg.drawRectangle({x,y:y-62,width:bw,height:62,color:bg||TINT});txt(l,x+12,y-18,{size:9,color:c||GREY});txt(v,x+12,y-48,{b:1,size:22,color:c||NAVY})};
 box(0,C.M.u.length>34?C.name:C.M.u,stBig(C));box(1,C.cmp,C.prev===null?"–":C.M.pct?C.prev+" %":stNum(C.prev),GREY);
 if(C.dl&&!C.dl.raw)box(2,"Veränderung",C.dl.t,C.dl.up?GRN:RED,C.dl.up?rgb(.886,.953,.91):rgb(.992,.925,.918));y-=86;
 if(C.rank&&!C.M.people){txt("Rangliste",ML,y,{b:1,size:11});y-=18;const mx=Math.max(1,...C.rank.map(r=>r[1]));C.rank.slice(0,20).forEach(r=>{txt(r[0],ML,y,{size:10});txt(String(r[1]),W-ML,y,{b:1,size:10,right:1,color:NAVY});y-=8;
   pg.drawRectangle({x:ML,y:y-4,width:CW,height:6,color:TINT});pg.drawRectangle({x:ML,y:y-4,width:Math.max(2,CW*r[1]/mx),height:6,color:NAVY});y-=18})}
 else{txt(per==="w"?"Verlauf nach Tag":per==="m"?"Verlauf nach Kalenderwoche":"Verlauf nach Monat",ML,y,{b:1,size:11});y-=16;
  const ch=200,base=y-ch,n=C.bars.length,gap=n>8?8:16,bwid=(CW-gap*(n-1))/n,mx=Math.max(1,...C.bars.map(b=>b.v||0)),top=C.M.pct?100:mx;
  C.bars.forEach((b,i)=>{const x=ML+i*(bwid+gap),h=Math.max(1.5,(b.v||0)/top*(ch-18));pg.drawRectangle({x,y:base,width:bwid,height:h,color:b.now?LIGHT:NAVY});
   txt(b.v===null?"–":C.M.pct?b.v+"%":stNum(b.v),x+bwid/2,base+h+4,{b:1,size:8.5,center:1});txt(b.l,x+bwid/2,base-13,{size:8.5,color:GREY,center:1});if(b.d)txt(b.d,x+bwid/2,base-23,{size:6.5,color:GREY,center:1})});
  pg.drawRectangle({x:ML,y:base-1,width:CW,height:1,color:GREY});y=base-34}
 if(C.M.people&&C.rank){txt("Nach Person",ML,y,{b:1,size:11});y-=18;const mx=Math.max(1,...C.rank.map(r=>r[1]));C.rank.slice(0,15).forEach(r=>{txt(r[0],ML,y,{size:10});txt(stNum(r[1]),W-ML,y,{b:1,size:10,right:1,color:NAVY});y-=8;
   pg.drawRectangle({x:ML,y:y-4,width:CW,height:6,color:TINT});pg.drawRectangle({x:ML,y:y-4,width:Math.max(2,CW*r[1]/mx),height:6,color:NAVY});y-=18});y-=6}
 txt("Details",ML,y,{b:1,size:11});y-=8;C.rows.forEach(r=>{if(y<70){pg=doc.addPage([W,H]);y=H-50;txt(C.name+" – Fortsetzung",ML,y,{b:1,size:11});y-=8}y-=20;txt(String(r[0]).length>95?String(r[0]).slice(0,94)+"…":r[0],ML,y+6,{size:String(r[0]).length>70?8.5:10.5,color:/^▸/.test(r[0])?INK:GREY,b:/^▸/.test(r[0])?1:0});txt(String(r[1]),W-ML,y+6,{b:1,size:10.5,right:1});pg.drawRectangle({x:ML,y:y,width:CW,height:.7,color:rgb(.89,.91,.94)})});
 txt("TPC Lager App · Statistik "+C.name+" · "+C.R.label,ML,26,{size:8,color:GREY});return await doc.save()}
async function stPdfOut(){const b=$("#stpdf"),old=b?b.textContent:"";if(b){b.disabled=true;b.textContent="PDF wird erstellt …"}
 try{const C=stCalc(),bytes=await stPdf(C),fn=("Statistik_"+C.name+"_"+C.R.label).replace(/[^\wÄÖÜäöüß.-]+/g,"_").replace(/_+/g,"_")+".pdf",blob=new Blob([bytes],{type:"application/pdf"}),file=new File([blob],fn,{type:"application/pdf"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[file],title:"Statistik"});return}catch(e){if(e&&e.name==="AbortError")return}}
  const dl=typeof claude!=="undefined"&&claude.use?await claude.use("downloads"):null;if(dl){await dl.save({filename:fn,data:blob});toast("PDF gespeichert: "+fn,1);return}
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
 catch(e){console.error(e);toast("PDF konnte nicht erstellt werden.",1)}finally{if(b){b.disabled=false;b.textContent=old}}}
/* Einstieg: Zeile „Statistik“ (Recht st_s) – Lager Übersicht: in „Berichte und Listen“; Projektleiter und Werkstatt Übersicht: eigene Karte unten */
const stRow=()=>berRow("jvst",'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',"b","Statistik","Aufträge, Lager, Werkstatt","","n");
const _stBer=berCard;berCard=function(){const h=_stBer.apply(this,arguments);return stMay()?h.replace(/<\/div>$/,stRow()+"</div>"):h};
function stAddCard(){try{if(!stMay()||document.getElementById("jvst"))return;const c=document.querySelector("#app .jv");if(c)c.insertAdjacentHTML("beforeend",'<div class="bercard">'+stRow()+'</div>')}catch(e){console.warn(e)}}
if(typeof plView==="function"){const o=plView;plView=function(){const r=o.apply(this,arguments);stAddCard();return r}}
if(typeof wsView==="function"){const o=wsView;wsView=function(){const r=o.apply(this,arguments);stAddCard();return r}}
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#jvst");if(t)go("stat")});
(function(){const c=document.createElement("style");c.textContent=
 '.stw{display:flex;flex-direction:column;gap:14px}.stsegs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:var(--line,#dfe5ef);border-radius:12px;padding:4px}'+
 '.stseg{height:44px;border:0;border-radius:9px;font:inherit;font-size:15px;font-weight:700;background:transparent;color:var(--navy,#234a91);cursor:pointer}.stseg.on{background:var(--navy,#234a91);color:#fff}'+
 '.stnav{display:flex;align-items:center;justify-content:space-between;gap:8px}.stnav b{font-size:16px;text-align:center}.stnb{width:44px;height:44px;border-radius:12px;border:1px solid var(--line,#ccd5e3);background:var(--card,#fff);color:var(--navy,#234a91);font-size:24px;font-weight:700;cursor:pointer}.stnb:disabled{opacity:.35;cursor:default}'+
 '.stlbl{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:var(--mute)}.stlbl select{height:52px;border-radius:12px;border:1.5px solid var(--navy,#234a91);background:var(--card,#fff);color:var(--ink);font:inherit;font-size:17px;font-weight:700;padding:0 12px}'+
 '.stcard{display:flex;flex-direction:column;gap:14px}.sthead{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}.stbig{font-size:44px;font-weight:800;line-height:1;color:var(--navy,#234a91)}'+
 '.stdl{font-size:13px;font-weight:700;padding:6px 10px;border-radius:9px;white-space:nowrap}.stdl.up{background:#e2f3e8;color:#17663a}.stdl.dn{background:#fdecea;color:#a3261b}'+
 '.stbars{height:150px;display:flex;align-items:flex-end;gap:4px;border-bottom:1px solid var(--line,#ccd5e3)}.stbar{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%}.stbar small{font-size:10px;font-weight:700;color:var(--mute)}.stbar i{display:block;width:100%;max-width:26px;border-radius:5px 5px 0 0;background:var(--navy,#234a91)}.stbar i.now{background:#9bb3dd}'+
 '.stlab{display:flex;gap:4px;margin-top:6px}.stlab span{flex:1 1 0;min-width:0;text-align:center;font-size:10px;color:var(--mute);white-space:nowrap;overflow:hidden}.stlab small{display:block;font-size:8.5px;opacity:.8;margin-top:1px}'+
 '.strank{display:flex;flex-direction:column;gap:10px}.strk{display:flex;justify-content:space-between;font-size:14px;gap:8px}.strk b{color:var(--navy,#234a91)}.strt{height:10px;background:var(--bg,#eef1f6);border-radius:5px;margin-top:4px}.strt i{display:block;height:10px;border-radius:5px;background:var(--navy,#234a91)}'+
 '.strows{display:flex;flex-direction:column;border-top:1px solid var(--line,#e3e8f0)}.strows div{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#eef1f6);font-size:14px}.strows span{color:var(--mute)}.strows b{text-align:right}'+
 '.stpdf{height:52px;font-size:16px}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .stbig,:root:not([data-theme="light"]) .strk b{color:#8fb0ea}:root:not([data-theme="light"]) .stdl.up{background:#1f7a4a;color:#fff}:root:not([data-theme="light"]) .stdl.dn{background:#a3261b;color:#fff}:root:not([data-theme="light"]) .stbar i,:root:not([data-theme="light"]) .strt i{background:#5b8ad6}:root:not([data-theme="light"]) .stseg{color:#8fb0ea}:root:not([data-theme="light"]) .stseg.on{background:#3d6fc4;color:#fff}}';
 document.head.appendChild(c)})();


/* ===== 1.240: Jahresbericht – alle Statistiken in einem PDF =====
   Seite 1: Übersicht (jede Kennzahl: Jahr, Vorjahr, Veränderung, nach Gruppen), danach je Kennzahl eine Seite wie „Als PDF speichern“ (Verlauf nach Monat, Rangliste, Details). */
function stJbOff(){return stS.per==="j"?stS.off:0}
function stJbYear(){return new Date().getFullYear()+stJbOff()}
function stCalcFor(m,per,off){const o={...stS};try{stS.m=m;stS.per=per;stS.off=off;return stCalc()}finally{stS.m=o.m;stS.per=o.per;stS.off=o.off}}
async function stJbPdf(off){await wbLoadPdf();if(!ST_RL)await stLoadRL();const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create(),F=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold);
 const W=595.28,H=841.89,ML=46,CW=W-2*ML,NAVY=rgb(.137,.29,.569),INK=rgb(.106,.141,.2),GREY=rgb(.35,.4,.47),TINT=rgb(.933,.945,.965),GRN=rgb(.09,.4,.227),RED=rgb(.64,.15,.106);
 const cl=s=>String(s).replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”„•…€]/g,"");let pg,y;
 const txt=(s,x,yy,o)=>{o=o||{};const f=o.b?B:F,sz=o.size||10,t=cl(s);let xx=x;if(o.right)xx=x-f.widthOfTextAtSize(t,sz);pg.drawText(t,{x:xx,y:yy,size:sz,font:f,color:o.color||INK})};
 const yr=new Date().getFullYear()+off,all=[],JM=ST_M.filter(([g])=>g!=="Personen");JM.forEach(([g,L])=>L.forEach(([k])=>all.push({g,k,C:stCalcFor(k,"j",off)})));
 const R0=stRange("j",off),ex=(f)=>({v:stSum(f(R0.a,R0.b)),p:stSum(f(R0.pa,R0.pb))});
 const newPg=()=>{pg=doc.addPage([W,H]);y=H-50;txt("TPC LAGER APP · JAHRESBERICHT "+yr,ML,y,{b:1,size:9,color:NAVY});txt("erstellt "+fmt(Date.now()),W-ML,y,{size:8,color:GREY,right:1});y-=14};
 newPg();y-=14;txt("Jahresbericht "+yr,ML,y,{b:1,size:26});y-=18;txt("Alle Statistiken auf einen Blick. Ab Seite 2 jede Kennzahl im Detail mit Verlauf nach Monat.",ML,y,{size:10,color:GREY});y-=12;
 pg.drawRectangle({x:ML,y,width:CW,height:2,color:NAVY});y-=10;
 const X1=W-ML-170,X2=W-ML-85,X3=W-ML;
 JM.forEach(([g])=>{if(y<120)newPg();y-=24;txt(g,ML,y,{b:1,size:13,color:NAVY});y-=6;txt(String(yr),X1,y+6,{size:8,color:GREY,right:1});txt(String(yr-1),X2,y+6,{size:8,color:GREY,right:1});txt("Veränderung",X3,y+6,{size:8,color:GREY,right:1});
  all.filter(a=>a.g===g).forEach(({C})=>{y-=20;const big=stBig(C),pv=C.prev===null?"–":C.M.pct?C.prev+" %":stNum(C.prev);
   txt(C.key==="her"?"Hergerichtet (Positionen)":C.name,ML,y+6,{size:10.5});txt(big,X1,y+6,{b:1,size:10.5,right:1});txt(pv,X2,y+6,{size:10.5,right:1,color:GREY});
   if(C.dl&&!C.dl.raw)txt(C.dl.t,X3,y+6,{b:1,size:10,right:1,color:C.dl.up?GRN:RED});pg.drawRectangle({x:ML,y,width:CW,height:.7,color:rgb(.89,.91,.94)});
   if(C.key==="her"){[["Hergerichtet (Stück)",ex(stHerP)],["Weggeräumt (Stück)",ex(stWegP)]].filter(z=>z[0][0]!=="W"||owner||(ST_RL&&ST_RL.length))/* ohne Zugriff aufs Zählprotokoll keine falsche 0 */.forEach(([l,o])=>{y-=20;txt(l,ML,y+6,{size:10.5});txt(stNum(o.v),X1,y+6,{b:1,size:10.5,right:1});txt(stNum(o.p),X2,y+6,{size:10.5,right:1,color:GREY});
    if(o.p>0){const d=Math.round((o.v-o.p)/o.p*100);txt((d>=0?"+":"")+d+" %",X3,y+6,{b:1,size:10,right:1,color:d>=0?GRN:RED})}pg.drawRectangle({x:ML,y,width:CW,height:.7,color:rgb(.89,.91,.94)})})}});
  const top=[];/* 1.242: keine Namen auf der Übersicht */top.forEach(({C})=>{y-=16;txt("Spitze bei „"+C.name+"“: "+C.rank.slice(0,3).map(r=>r[0]+" ("+stNum(r[1])+")").join(", "),ML,y+4,{size:8.5,color:GREY})})});
 txt("Seite 1 · Übersicht",ML,26,{size:8,color:GREY});
 for(const a of all){const bytes=await stPdf(a.C,"j");const src=await PDFDocument.load(bytes);const pp=await doc.copyPages(src,src.getPageIndices());pp.forEach(p=>doc.addPage(p))}
 return await doc.save()}
async function stJbOut(){const b=$("#stjb"),old=b?b.textContent:"";if(b){b.disabled=true;b.textContent="Jahresbericht wird erstellt …"}
 try{const off=stJbOff(),bytes=await stJbPdf(off),fn="Jahresbericht_Lager_"+(new Date().getFullYear()+off)+".pdf",blob=new Blob([bytes],{type:"application/pdf"}),file=new File([blob],fn,{type:"application/pdf"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[file],title:"Jahresbericht"});return}catch(e){if(e&&e.name==="AbortError")return}}
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
 catch(e){console.error(e);toast("Jahresbericht konnte nicht erstellt werden.",1)}finally{if(b){b.disabled=false;b.textContent=old}}}

/* 1.241: Fehlmaterial-Ausgang für den Chef – verrechnet / verloren / nicht geklärt, pro Auftrag mit Artikeln (Zeitpunkt = Eintrag) */
const ST_FMA={verr:"verrechnet",weg:"verloren",nk:"nicht geklärt"};
function stFma(a,b){return (typeof FMX!=="undefined"?FMX:[]).filter(x=>ST_FMA[x.was]&&stIn(x.t,a,b))}
function stFmaRows(L){const S={verr:0,weg:0,nk:0};L.forEach(x=>S[x.was]+=+x.q||0);const R=[["Dem Kunden verrechnet",stNum(S.verr)+" Stk"],["Verloren / gestohlen / kaputt",stNum(S.weg)+" Stk"],["Kann nicht geklärt werden",stNum(S.nk)+" Stk"]];
 const G={};L.forEach(x=>{(G[x.pk]=G[x.pk]||[]).push(x)});
 Object.entries(G).map(([pk,X])=>({p:packs.find(p=>p.id===pk),X})).sort((x,y)=>(x.p&&x.p.db||0)-(y.p&&y.p.db||0)).forEach(({p,X})=>{
  R.push(["▸ "+(p?(p.ev||"–")+" · Auftrag "+(p.ord||"–")+(p.pl?" · "+shortName(p.pl):""):"Auftrag gelöscht"),""]);
  X.forEach(x=>R.push(["    "+pkNum(+x.q||0)+" "+(x.u||"Stk")+" "+x.name+(x.code?" ("+x.code+")":"")+(x.txt?" – „"+x.txt+"“":""),ST_FMA[x.was]]))});return R}
