/* ===== 1.245: Fehler-Melder – Liste für Admins =====
   docs „errlog“ {t,msg,src,line,stack,view,appv,ua,w,by,by_as?}. Zeile in „Berichte und Listen“ nur für owner. */
let ERRL=null;
async function errLoad(){try{const {data,error}=await SB.from("docs").select("id,data").eq("col","errlog").limit(500);if(error)throw error;ERRL=(data||[]).map(d=>({id:d.id,...(d.data||{})})).sort((a,b)=>(b.t||0)-(a.t||0));if(view==="errlog")draw()}catch(e){ERRL=[]}}
const errDev=ua=>/iPad/.test(ua)?"iPad":/iPhone/.test(ua)?"iPhone":/Android/.test(ua)?(/Mobile/.test(ua)?"Android-Handy":"Android-Tablet"):/Windows/.test(ua)?"Windows-PC":/Mac/.test(ua)?"Mac":"Gerät";
function errLogView(){$("#t").textContent="Fehler-Melder";if(!owner){view="start";return startView()}if(!ERRL){errLoad();$("#app").innerHTML='<div class="card mute">Wird geladen …</div>';return}
 const G={};ERRL.forEach(x=>{const k=x.msg+"|"+x.src+"|"+x.line;(G[k]=G[k]||[]).push(x)});const L=Object.values(G).sort((a,b)=>b[0].t-a[0].t);
 $("#app").innerHTML='<div class="card mute" style="font-size:13px">Hier landen Fehler, die in der App bei irgendwem aufgetreten sind – automatisch, ohne dass jemand etwas tun muss. Gleiche Fehler sind zusammengefasst.</div>'+
  (L.length?L.map((X,i)=>{const x=X[0],who=[...new Set(X.map(y=>{try{return nmA(y,"by")}catch(e){return""}}))].filter(Boolean).join(", ");
   return '<section class="card"><b style="display:block;word-break:break-word">'+esc(x.msg)+'</b><small class="mute">'+X.length+'× · zuletzt '+fmt(x.t)+' · Version '+esc(x.appv||"?")+' · Seite „'+esc(x.view||"?")+'“ · '+esc(errDev(x.ua||""))+(who?' · '+esc(who):'')+'</small>'+
    '<details style="margin-top:6px"><summary class="mute" style="font-size:12px">Technische Details</summary><pre style="white-space:pre-wrap;font-size:11px;margin:6px 0 0">'+esc((x.src||"")+":"+(x.line||"")+"\n"+(x.stack||""))+'</pre></details>'+
    '<div class="row" style="margin-top:8px"><button class="btn ghost s" type="button" data-errx="'+i+'">Erledigt – löschen</button></div></section>'}).join(""):'<div class="card mute">Keine Fehler gemeldet. 👍</div>');
 document.querySelectorAll("[data-errx]").forEach(b=>b.onclick=()=>{const X=L[+b.dataset.errx];ask("Diesen Fehler ("+X.length+"×) aus der Liste löschen?",async()=>{await rSave(async()=>{for(const y of X)await db.doc("errlog/"+y.id).delete()},"Gelöscht");ERRL=null;draw()})})}
const _errBer=berCard;berCard=function(){const h=_errBer.apply(this,arguments);if(!owner)return h;const n=ERRL?ERRL.length:0;if(!ERRL)errLoad();
 const row=berRow("jverr",'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',n?"r":"b","Fehler-Melder",n?n+" Meldung"+(n===1?"":"en")+" · nur Admins":"Keine Fehler · nur Admins","","n");
 return h.replace(/<\/div>$/,row+"</div>")};
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#jverr");if(t){ERRL=null;go("errlog")}});
/* 1.246: Warnung bei langsamem Start – Zeit vom Öffnen bis die Aufträge geladen sind. Über 3 s → Eintrag im Fehler-Melder (nicht, wenn erst angemeldet werden musste) */
(function(){let login=false,tMe=0;const t0=Date.now(),iv=setInterval(()=>{try{if(document.getElementById("le"))login=true;const hasMe=typeof me!=="undefined"&&me,now=performance.now()/1000;if(hasMe&&!tMe)tMe=now;const full=hasMe&&typeof packs!=="undefined"&&packs.length,ok=full||(tMe&&now-tMe>2);const s=full?now:(tMe||now);
 if(ok||s>60){clearInterval(iv);if(login)return;if(s>3){const n=typeof packs!=="undefined"?packs.length:0,r=typeof rets!=="undefined"?rets.length:0;const c=navigator.connection&&navigator.connection.effectiveType?" · Netz "+navigator.connection.effectiveType:"";
  errNote("Langsames Laden: "+(ok?s.toFixed(1).replace(".",",")+" s":"über 60 s")+" bis die Aufträge da waren ("+n+" Aufträge, "+r+" Retourscheine"+c+")","start",Math.round(s),"")}}}catch(e){clearInterval(iv)}},200)})();
