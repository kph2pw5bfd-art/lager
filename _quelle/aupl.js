/* ===== 1.251: Laufende Aufträge nach Projektleiter (Chef-Wunsch, Jürgen 28.12.: Variante A mit PDF, sichtbar für alle mit Recht „Aufträge – sehen“) =====
   View "aupl". Karte je Projektleiter mit Anzahl und Problemen, antippen klappt die Aufträge auf. „Laufend“ = wie in „Meine Aufträge“ (auInfo().done===false).
   Einstieg: Knopf oben in „Meine Aufträge“ und Zeile in „Berichte und Listen“. */
(function(){const c=document.createElement("style");c.textContent=
'.apl{background:var(--card);border:2px solid var(--line);border-radius:12px;margin-bottom:10px;overflow:hidden}.aplh{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-height:64px}'+
'.aplh:focus-visible,.aplr:focus-visible{outline:3px solid var(--navy);outline-offset:-3px}.apln{flex:none;min-width:46px;height:46px;padding:0 6px;border-radius:10px;background:var(--navy);color:#fff;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center}'+
'.aplt{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.aplt b{font-size:18px;overflow-wrap:anywhere}.aplp{display:flex;flex-wrap:wrap;gap:4px}.aplh>svg{flex:none;transition:transform .15s}.apl.auf .aplh>svg{transform:rotate(90deg)}'+
'.aplr{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.aplr>span:first-child{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.aplr b{font-size:15px;overflow-wrap:break-word}.aplr small{font-size:13px;color:var(--mute)}.aplr .abgt,.aplr .aplst{flex:none;max-width:45%}'+
'.aplb{display:flex;gap:8px;margin:0 0 12px}.aplb .btn{flex:1;margin:0}.aplgo{width:100%;margin:0 0 10px;display:flex;align-items:center;justify-content:center;gap:8px}@media (hover:hover){.aplh:hover,.aplr:hover{background:rgba(17,74,151,.05)}}';document.head.appendChild(c)})();
let aplOpen=new Set();
const aplSum=X=>{const n=f=>X.filter(f).length;return{over:n(I=>I.over&&!I.B.hasEnd),miss:n(I=>I.missShow),late:n(I=>I.late),soon:n(aplSoon)}};
/* noch nicht im Lager begonnen: Herrichttag in der Zukunft und nichts hergerichtet/zurück */
function aplSoon(I){return !I.g.fin&&!I.g.d&&!I.B.R.length&&(pkHDay(I.p)||0)>pkDay(Date.now())}
function aplData(){const G={};packs.forEach(p=>{if(p.art==="verl"&&pkRoot(p)!==p)return;const I=auInfo(p);if(I.done)return;const nm=String(p.pl||"").trim(),k=auToks(nm).sort().join(" ")||"-";(G[k]=G[k]||{k,nm:nm||"Ohne Projektleiter",L:[]}).L.push(I)});
 return Object.values(G).map(g=>{g.L.sort((a,b)=>(b.hot-a.hot)||(aplSoon(a)-aplSoon(b))||((a.p.de||9e15)-(b.p.de||9e15)));g.S=aplSum(g.L);return g}).sort((a,b)=>((a.k==="-")-(b.k==="-"))||b.L.length-a.L.length||a.nm.localeCompare(b.nm,"de"))}
const aplPills=S=>[[S.over,"Dispo abgelaufen","red"],[S.miss,"mit Fehlmaterial","red"],[S.late,"nicht hergerichtet","red"],[S.soon,S.soon===1?"kommt noch":"kommen noch","grey"]].filter(x=>x[0]);
/* Jahr nur, wenn es nicht das heutige ist */
const aplD1=t=>t?pkDM(t)+(new Date(t).getFullYear()!==new Date().getFullYear()?String(new Date(t).getFullYear()).slice(2):""):"?";
const aplDsp=p=>aplD1(p.db)+" – "+aplD1(p.de);
const aplCls=I=>({red:"red",b:"blue",ok:"ok",g:"grey"})[I.cls]||"grey";
function auplView(){if(!can("au_s")){view="start";return startView()}$("#t").textContent="Aufträge nach Projektleiter";const G=aplData(),n=G.reduce((a,g)=>a+g.L.length,0),all=G.length&&G.every(g=>aplOpen.has(g.k));
 $("#app").innerHTML='<p style="margin:2px 2px 10px"><b>'+n+(n===1?' laufender Auftrag':' laufende Aufträge')+'</b> <span class="mute">bei '+G.length+' Projektleiter'+(G.length===1?'':'n')+'</span></p>'+
  (G.length?'<div class="aplb"><button type="button" class="btn ghost" id="aplall">'+(all?'Alle zuklappen':'Alle aufklappen')+'</button><button type="button" class="btn" id="aplpdf">Als PDF</button></div>':'<div class="card mute">Keine laufenden Aufträge.</div>')+
  G.map((g,i)=>{const o=aplOpen.has(g.k),P=aplPills(g.S);return '<section class="apl'+(o?' auf':'')+'"><button type="button" class="aplh" data-apl="'+i+'" aria-expanded="'+o+'"><span class="apln">'+g.L.length+'</span><span class="aplt"><b>'+esc(g.nm)+'</b><span class="aplp">'+(P.length?P.map(([c,l,k])=>abgTag(c+" "+l,k)).join(""):abgTag("alles im Plan","ok"))+'</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'+
   (o?g.L.map(I=>'<button type="button" class="aplr" data-aplo="'+esc(I.p.id)+'"><span><b>'+esc(I.p.ev||"Ohne Namen")+'</b><small>'+esc(I.p.ord||"–")+' · Dispo '+aplDsp(I.p)+'</small></span>'+abgTag(I.lab,aplCls(I))+'</button>').join(""):'')+'</section>'}).join("")+
  '<p class="mute" style="font-size:12px;margin:12px 2px 0;line-height:1.4">Laufend = es gibt eine Packliste und der Auftrag ist noch nicht erledigt. Aufträge ohne Packliste kennt die App nicht.</p>';
 document.querySelectorAll("[data-apl]").forEach(b=>b.onclick=()=>{const k=G[+b.dataset.apl].k;aplOpen.has(k)?aplOpen.delete(k):aplOpen.add(k);auplView()});
 document.querySelectorAll("[data-aplo]").forEach(b=>b.onclick=()=>{curAu=b.dataset.aplo;go("auopen")});
 if($("#aplall"))$("#aplall").onclick=()=>{aplOpen=new Set(all?[]:G.map(g=>g.k));auplView()};if($("#aplpdf"))$("#aplpdf").onclick=()=>aplPdfOut()}
/* PDF: Übersicht oben, dann je Projektleiter eine Liste */
async function aplPdf(){await wbLoadPdf();const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create(),F=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold);
 const W=595.28,H=841.89,ML=46,CW=W-2*ML,NAVY=rgb(.137,.29,.569),INK=rgb(.106,.141,.2),GREY=rgb(.35,.4,.47),TINT=rgb(.933,.945,.965),LINE=rgb(.89,.91,.94),RED=rgb(.64,.15,.106),GRN=rgb(.09,.4,.227);
 const cl=s=>String(s).replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”„•…€]/g,"").trim();let pg,y,no=0;
 const fit=(s,f,sz,w)=>{s=cl(s);if(f.widthOfTextAtSize(s,sz)<=w)return s;while(s.length>1&&f.widthOfTextAtSize(s+"…",sz)>w)s=s.slice(0,-1);return s.trim()+"…"};
 const txt=(s,x,yy,o)=>{o=o||{};const f=o.b?B:F,sz=o.size||10,t=o.w?fit(s,f,sz,o.w):cl(s);pg.drawText(t,{x:o.right?x-f.widthOfTextAtSize(t,sz):x,y:yy,size:sz,font:f,color:o.color||INK})};
 const newPg=()=>{pg=doc.addPage([W,H]);no++;y=H-50;txt("TPC LAGER APP · AUFTRÄGE NACH PROJEKTLEITER",ML,y,{b:1,size:9,color:NAVY});txt("Stand "+fmt(Date.now()),W-ML,y,{size:8,color:GREY,right:1});txt("Seite "+no,W-ML,28,{size:8,color:GREY,right:1});y-=16};
 const G=aplData(),n=G.reduce((a,g)=>a+g.L.length,0);newPg();y-=14;txt("Laufende Aufträge",ML,y,{b:1,size:22});y-=17;txt(n+(n===1?" Auftrag":" Aufträge")+" bei "+G.length+" Projektleiter"+(G.length===1?"":"n"),ML,y,{size:10,color:GREY});y-=12;pg.drawRectangle({x:ML,y,width:CW,height:2,color:NAVY});
 const C=[W-ML-210,W-ML-105,W-ML];y-=18;txt("Laufend",C[0],y,{size:8,color:GREY,right:1});txt("Dispo abgelaufen",C[1],y,{size:8,color:GREY,right:1});txt("Mit Fehlmaterial",C[2],y,{size:8,color:GREY,right:1});y-=4;
 G.forEach(g=>{if(y<70)newPg();y-=18;txt(g.nm,ML,y+5,{size:10.5,w:CW-260});txt(g.L.length,C[0],y+5,{b:1,size:10.5,right:1});[[g.S.over,C[1]],[g.S.miss,C[2]]].forEach(([v,x])=>txt(v||"–",x,y+5,{b:v?1:0,size:10.5,right:1,color:v?RED:GREY}));pg.drawRectangle({x:ML,y,width:CW,height:.7,color:LINE})});y-=14;
 const X=[ML+8,ML+236,ML+292,ML+374],head=(g,c)=>{y-=24;pg.drawRectangle({x:ML,y,width:CW,height:22,color:NAVY});txt(g.nm+(c?" (Fortsetzung)":""),ML+8,y+7,{b:1,size:11.5,color:rgb(1,1,1),w:CW-120});txt(g.L.length+(g.L.length===1?" Auftrag":" Aufträge"),W-ML-8,y+7,{size:10,color:rgb(1,1,1),right:1});
  y-=14;["Veranstaltung","Auftrag","Dispo","Stand"].forEach((l,i)=>txt(l,X[i],y+3,{size:8,color:GREY}))};
 G.forEach(g=>{if(y<130)newPg();y-=8;head(g);g.L.forEach((I,i)=>{if(y<62){newPg();head(g,1)}y-=18;if(i%2===0)pg.drawRectangle({x:ML,y,width:CW,height:18,color:TINT});
   txt(I.p.ev||"Ohne Namen",X[0],y+6,{b:1,size:9,w:X[1]-X[0]-8});txt(I.p.ord||"–",X[1],y+6,{size:8.5,w:X[2]-X[1]-6});txt(aplDsp(I.p),X[2],y+6,{size:8.5,w:X[3]-X[2]-4});
   txt(I.lab,X[3],y+6,{b:I.cls==="red"?1:0,size:8.5,w:W-ML-6-X[3],color:I.cls==="red"?RED:I.cls==="ok"?GRN:INK})})});
 return await doc.save()}
async function aplPdfOut(){const b=$("#aplpdf"),old=b?b.textContent:"";if(b){b.disabled=true;b.textContent="PDF wird erstellt …"}
 try{const d=new Date(),fn="Auftraege_nach_Projektleiter_"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+".pdf",blob=new Blob([await aplPdf()],{type:"application/pdf"}),file=new File([blob],fn,{type:"application/pdf"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[file],title:"Aufträge nach Projektleiter"});return}catch(e){if(e&&e.name==="AbortError")return}}
  const dl=await claude.use("downloads");await dl.save({filename:fn,data:blob});toast("PDF gespeichert: "+fn,1)}
 catch(e){console.error(e);toast("PDF konnte nicht erstellt werden.")}finally{if(b){b.disabled=false;b.textContent=old}}}
/* Einstiege */
const APL_ICO='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 5h5M17 9h4M18 13h3"/></svg>';
const _aplAu=auView;auView=function(){const r=_aplAu.apply(this,arguments);const q=$("#auq");if(view==="au"&&q&&!$("#aplgo")){q.insertAdjacentHTML("beforebegin",'<button type="button" class="btn ghost aplgo" id="aplgo">'+APL_ICO+'Nach Projektleiter ansehen</button>');$("#aplgo").onclick=()=>go("aupl")}return r};
const _aplBer=berCard;berCard=function(){const h=_aplBer.apply(this,arguments);if(!can("au_s"))return h;const n=packs.filter(p=>!(p.art==="verl"&&pkRoot(p)!==p)&&!auInfo(p).done).length;
 const row=berRow("jvapl",APL_ICO,"b","Aufträge nach Projektleiter","Wer hat gerade was · PDF",n+" laufend","n");return h.replace('id="bercard">','id="bercard">'+row)};
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#jvapl");if(t)go("aupl")});
