/* ===== 1.245: Fehler-Melder – Liste für Admins =====
   docs „errlog“ {t,msg,src,line,stack,view,appv,ua,w,by,by_as?}. Zeile in „Berichte und Listen“ nur für owner. */
let ERRL=null;
async function errLoad(){try{const {data,error}=await SB.from("docs").select("id,data").eq("col","errlog").limit(500);if(error)throw error;ERRL=(data||[]).map(d=>({id:d.id,...(d.data||{})})).sort((a,b)=>(b.t||0)-(a.t||0));if(view==="errlog")draw()}catch(e){ERRL=[]}}
const errDev=ua=>/iPad/.test(ua)?"iPad":/iPhone/.test(ua)?"iPhone":/Android/.test(ua)?(/Mobile/.test(ua)?"Android-Handy":"Android-Tablet"):/Windows/.test(ua)?"Windows-PC":/Mac/.test(ua)?"Mac":"Gerät";
/* 1.249: alle „Langsames Laden“ in einer Karte */
const errSlow=x=>/^Langsames Laden/.test(x.msg||"");
function errSlowT(X){const Z=X.map(x=>{const m=/: (?:(\d+(?:,\d+)?) s|über 60 s)/.exec(x.msg);return m?(m[1]?+m[1].replace(",","."):60):0}).filter(Boolean),f=z=>z>=60?"über 60":String(z.toFixed(1)).replace(".",",");if(!Z.length)return"Langsames Laden";const a=Math.min(...Z),b=Math.max(...Z);return"Langsames Laden: "+(a===b?f(a):f(a)+" bis "+f(b))+" s bis die Aufträge da waren"}
function errLogView(){$("#t").textContent="Fehler-Melder";if(!owner){view="start";return startView()}if(!ERRL){errLoad();$("#app").innerHTML='<div class="card mute">Wird geladen …</div>';return}
 const G={};ERRL.forEach(x=>{const k=errSlow(x)?"slow":x.msg+"|"+x.src+"|"+x.line;(G[k]=G[k]||[]).push(x)});const L=Object.values(G).sort((a,b)=>b[0].t-a[0].t);
 $("#app").innerHTML='<div class="card mute" style="font-size:13px">Hier landen Fehler, die in der App bei irgendwem aufgetreten sind – automatisch, ohne dass jemand etwas tun muss. Gleiche Fehler sind zusammengefasst.</div>'+
  (L.length?L.map((X,i)=>{const x=X[0],who=[...new Set(X.map(y=>{try{return nmA(y,"by")}catch(e){return""}}))].filter(Boolean).join(", ");
   const sl=errSlow(x);return '<section class="card"><b style="display:block;word-break:break-word">'+esc(sl?errSlowT(X):x.msg)+'</b>'+(sl&&x.stack?'<div style="font-size:13px;margin:4px 0">Zuletzt: '+esc(x.stack)+'</div>':'')+'<small class="mute">'+X.length+'× · zuletzt '+fmt(x.t)+' · Version '+esc(x.appv||"?")+' · Seite „'+esc(x.view||"?")+'“ · '+esc(errDev(x.ua||""))+(who?' · '+esc(who):'')+'</small>'+
    '<details style="margin-top:6px"><summary class="mute" style="font-size:12px">Technische Details</summary><pre style="white-space:pre-wrap;font-size:11px;margin:6px 0 0">'+esc(sl?X.map(y=>{let w="";try{w=nmA(y,"by")}catch(e){}return fmt(y.t)+" · "+errDev(y.ua||"")+(w?" · "+w:"")+" · Version "+(y.appv||"?")+"\n"+y.msg+(y.stack?"\n"+y.stack:"")}).join("\n\n"):(x.src||"")+":"+(x.line||"")+"\n"+(x.stack||""))+'</pre></details>'+
    '<div class="row" style="margin-top:8px"><button class="btn ghost s" type="button" data-errx="'+i+'">Erledigt – löschen</button></div></section>'}).join(""):'<div class="card mute">Keine Fehler gemeldet. 👍</div>');
 document.querySelectorAll("[data-errx]").forEach(b=>b.onclick=()=>{const X=L[+b.dataset.errx];ask("Diesen Fehler ("+X.length+"×) aus der Liste löschen?",async()=>{await rSave(async()=>{for(const y of X)await db.doc("errlog/"+y.id).delete()},"Gelöscht");ERRL=null;draw()})})}
const _errBer=berCard;berCard=function(){const h=_errBer.apply(this,arguments);if(!owner)return h;const n=ERRL?ERRL.length:0;if(!ERRL)errLoad();
 const row=berRow("jverr",'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',n?"r":"b","Fehler-Melder",n?n+" Meldung"+(n===1?"":"en")+" · nur Admins":"Keine Fehler · nur Admins","","n");
 return h.replace(/<\/div>$/,row+"</div>")};
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#jverr");if(t){ERRL=null;go("errlog")}});
/* 1.246/1.249: Warnung bei langsamem Start – Zeit vom Öffnen bis die Aufträge da sind. Über 3 s → Fehler-Melder, mit Dauer je Schritt.
   Nicht, wenn man sich erst anmelden musste oder die App beim Start im Hintergrund war. */
const errSec=ms=>(Math.max(0,ms)/1000).toFixed(1).replace(".",",")+" s";
(function(){let skip=document.visibilityState!=="visible";document.addEventListener("visibilitychange",()=>{skip=true},{once:true});
 const iv=setInterval(()=>{try{if(document.getElementById("le"))skip=true;const now=performance.now(),ok="pack" in TM;if(!ok&&now<60000&&!skip)return;clearInterval(iv);if(skip)return;const ms=ok?TM.pack:now;if(ms<=3000)return;
  setTimeout(()=>{const nav=(performance.getEntriesByType("navigation")||[])[0],html=nav&&nav.responseEnd>0?nav.responseEnd:0,P=[["Seite laden",html],["Programm starten",TM.prog],["Anmeldung prüfen",TM.sess],["Profil",TM.prof],["Aufträge",TM.pack]];let last=0;
   const st=P.map(([n,t])=>{if(t===undefined)return n+": nicht fertig";const d=t-last;last=Math.max(last,t);return n+" "+errSec(d)}).join(" · ");
   const n=packs.length,r=rets.length,c=navigator.connection&&navigator.connection.effectiveType?" · Netz "+navigator.connection.effectiveType:"";
   errNote("Langsames Laden: "+(ok?errSec(ms):"über 60 s")+" bis die Aufträge da waren ("+n+" Aufträge, "+r+" Retourscheine"+c+")","start",Math.round(ms/1000),st)},2500)}catch(e){clearInterval(iv)}},200)})();
