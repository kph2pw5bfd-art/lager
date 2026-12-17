/* ===== 1.224 – Packliste mit Zusätzen: „Eine Liste für alles“ (Vorschlag C, Jürgen 17.12.)
   Entwurf: https://claude.ai/artifact/EPn2LhAo7nR3mMM7x74FAu („C ausgearbeitet“). Nur für Packlisten MIT Zusatz-Packscheinen.
   Oben Kacheln je Packschein/Zusatz (3 pro Reihe, dann neue Reihe; Fortschritt, Herricht-Tag, Stand; Antippen = nur dieser, nochmal/✕ = alle),
   EIN Filter „Alle / Noch offen“ (Standard: Noch offen) und EIN Scan-Knopf für alle Packscheine. Darunter die Packscheine als Gruppen
   (Kopfzeile + Zahnrad, Fotos bleiben), ohne eigene Kacheln/Filter/Scan/Zuklappen. Erledigtes in „Alle“ klein und grau.
   Komplett hergerichtet, noch nicht abgeschlossen → „Abschließen“ in der Gruppen-Kopfzeile (pkFinish / pkZFinish).
   ZURÜCK zur alten Ansicht: in build.py die Zeile mit pkc.js entfernen (oder PKC_OFF=true). ===== */
let pkcS={pid:null,mode:"offen",only:null};
function pkcOn(p){return !window.PKC_OFF&&p&&!p._z&&(p.zus||[]).length>0}
function pkcInfo(p,key){const z=key==="main"?null:pkZOf(p,key.slice(1)),ps=z?String(z.ps):null,g=z?pkZProg(p,ps):pkProg(p),fin=z?!!pkZFin(p,z):!!(pkH(p).fin&&pkH(p).fin.t),
 day=z?pkZDay(p,z):(pkSto(p)?(p.db?pkDay(p.db):0):pkHDay(p));return{key,z,ps,n:g.n,d:g.d,dev:g.dev,fin,day,name:z?String(z.ps):"Packschein "+(p.ps||"–")}}
const _pkcPO=packOpenView;packOpenView=function(){const p=packs.find(x=>x.id===curPack);if(!pkcOn(p))return _pkcPO.apply(this,arguments);
 if(pkcS.pid!==p.id)pkcS={pid:p.id,mode:"offen",only:null};
 const keys=["main"].concat((p.zus||[]).map(z=>"z"+z.ps));if(pkcS.only&&!keys.includes(pkcS.only))pkcS.only=null;
 keys.forEach(k=>{pkFS.open[k]=true;pkFS.filt[k]=pkcS.mode});
 const r=_pkcPO.apply(this,arguments);try{pkcDecor(p,keys)}catch(e){console.error(e)}return r};
function pkcDecor(p,keys){const secs=[...document.querySelectorAll("#app section.pkf[data-pkf]")];if(!secs.length)return;
 const I=keys.map(k=>pkcInfo(p,k));let nAll=0,nOpen=0;I.forEach(x=>{nAll+=x.n;nOpen+=x.n-x.d});
 const tiles=I.map(x=>{const done=x.n&&x.d>=x.n,sel=pkcS.only===x.key,cls=x.fin||done?"ok":"open";
  return '<button type="button" class="pkct '+cls+(sel?' sel':'')+'" data-pkct="'+esc(x.key)+'" aria-pressed="'+sel+'"><span class="pkctn">'+(x.z?'<span class="pkzb">ZUSATZ</span>'+esc(x.name):esc(x.name))+'</span>'+
   '<span class="pkcts">'+(x.fin?'✓ abgeschlossen':done?'fertig – abschließen':x.d+' / '+x.n+' hergerichtet')+(x.dev?' · '+x.dev+' Abw.':'')+'</span><span class="pkctb"><span style="display:block;height:6px;border-radius:3px;width:'+Math.max(3,x.n?Math.round(x.d/x.n*100):0)+'%;background:'+(x.fin||done?'#2e7d4f':'#e07b00')+'"></span></span><span class="pkctd">Herrichten '+esc(pkWd(x.day))+'</span></button>'}).join("");
 const scan=document.querySelector("#app .pkfscan"),lock=!scan;
 const bar='<div class="pkcbar"><div class="pkcg">'+tiles+'</div>'+(I.every(x=>x.fin)?'<div class="pkcall">✓ Alles hergerichtet – alle Packscheine sind abgeschlossen.</div>':'')+
  '<div class="pkcf"><button type="button" class="'+(pkcS.mode==="alle"?'on':'')+'" data-pkcm="alle">Alle ('+nAll+')</button><button type="button" class="'+(pkcS.mode==="offen"?'on':'')+'" data-pkcm="offen">Noch offen ('+nOpen+')</button></div>'+
  (pkcS.only?'<div class="pkconly">Nur <button type="button" data-pkct="'+esc(pkcS.only)+'">'+esc((I.find(x=>x.key===pkcS.only)||{}).z?"Zusatz "+pkcS.only.slice(1):"Packschein "+(p.ps||""))+'  ✕</button></div>':'')+
  '<div class="pkcscan"></div></div>';
 secs[0].insertAdjacentHTML("beforebegin",bar);
 if(scan){const sl=document.querySelector(".pkcscan");scan.classList.add("pkcsb");const tn=[...scan.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).pop();if(tn)tn.textContent=" Artikel scannen – sucht in allen Packscheinen";sl.appendChild(scan)}
 let hid=0;
 secs.forEach(s=>{const x=I.find(i=>i.key===s.dataset.pkf);if(!x)return;s.classList.add("pkcsec");if(x.fin)s.classList.add("pkc-fin");
  if(pkcS.only&&pkcS.only!==x.key){s.style.display="none";return}
  const done=x.n&&x.d>=x.n;
  if(pkcS.mode==="offen"){hid+=x.d;if(x.fin){s.style.display="none";return}}
  const h=s.querySelector(".pkfh");if(h&&done&&!x.fin&&!lock)h.insertAdjacentHTML("beforeend",'<button type="button" class="pkcfin" data-pkcfin="'+esc(x.key)+'">Abschließen</button>');
  if(h&&x.fin)h.insertAdjacentHTML("beforeend",'<span class="pkcfd">✓ abgeschlossen</span>')});
 if(hid>0){const last=secs.filter(s=>s.style.display!=="none").pop()||secs[secs.length-1];last.insertAdjacentHTML("afterend",'<div class="pkchid">'+hid+(hid===1?' fertige Position':' fertige Positionen')+' ausgeblendet – „Alle“ zeigt sie klein und grau.</div>')}
 document.querySelectorAll("[data-pkct]").forEach(b=>b.onclick=()=>{const k=b.dataset.pkct;pkcS.only=pkcS.only===k?null:k;packOpenView()});
 document.querySelectorAll("[data-pkcm]").forEach(b=>b.onclick=()=>{pkcS.mode=b.dataset.pkcm;packOpenView()});
 document.querySelectorAll("[data-pkcfin]").forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.pkcfin;if(k==="main")pkFinish(p);else pkZFinish(p,k.slice(1))});
 document.querySelectorAll("#app .pkcsec .pkft0").forEach(b=>b.onclick=()=>{})}
(function(){const c=document.createElement("style");c.textContent=
 '.pkcbar{background:var(--card,#fff);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;margin:0 0 12px;box-shadow:0 1px 2px rgba(20,40,80,.06)}'+
 '.pkcg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'+
 '.pkct{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:5px;text-align:left;border-radius:11px;padding:9px 10px;border:2px solid transparent;font:inherit;color:var(--ink,#1b2433);cursor:pointer;min-width:0}'+
 '.pkct.open{background:#fff4e5}.pkct.ok{background:#e2f3e8}.pkct.sel{border-color:var(--navy,#234a91)}'+
 '.pkctn{font-size:13px;font-weight:700;display:flex;align-items:center;gap:5px;flex-wrap:wrap}.pkctn .pkzb{font-size:9.5px}'+
 '.pkcts{font-size:12px;font-weight:700}.pkct.open .pkcts{color:#a3261b}.pkct.ok .pkcts{color:#17663a}.pkctd{font-size:11.5px;color:var(--mute,#4a5568)}'+
 '.pkctb{display:block;width:100%;height:6px;border-radius:3px;background:rgba(0,0,0,.08)}.pkctb i{display:block;height:6px;border-radius:3px;background:#e07b00}.pkct.ok .pkctb i{background:#2e7d4f}'+
 '.pkcall{background:#e2f3e8;color:#17663a;font-weight:700;border-radius:10px;padding:10px 12px;font-size:14px}'+
 '.pkcf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pkcf button{height:44px;border-radius:10px;border:1.5px solid var(--line,#c9d1de);background:var(--card,#fff);color:var(--ink,#1b2433);font:inherit;cursor:pointer}.pkcf button.on{background:var(--navy,#234a91);border-color:var(--navy,#234a91);color:#fff;font-weight:700}'+
 '.pkconly{font-size:13px;color:var(--mute);display:flex;align-items:center;gap:8px}.pkconly button{border:0;border-radius:14px;background:#e6ecf7;color:#234a91;padding:7px 12px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}'+
 '.pkcscan .pkcsb{width:100%;margin:0}'+
 '.pkcsec .pkftiles,.pkcsec .pkfbar,.pkcsec .pkfchips,.pkcsec .pkfclose,.pkcsec .pkfmore,.pkcsec .pkfscan{display:none!important}'+
 '.pkcsec .pkfh{align-items:center}.pkcfin{margin-left:auto;height:40px;border:0;border-radius:9px;background:#2e7d4f;color:#fff;font:inherit;font-weight:700;font-size:14px;padding:0 16px;cursor:pointer;flex:none}'+
 '.pkcfd{margin-left:auto;font-size:12.5px;font-weight:700;color:#2e7d4f;white-space:nowrap}'+
 '.pkc-fin .pkp,.pkcsec .pkp.pk-ok{padding-top:3px!important;padding-bottom:3px!important;min-height:0!important;opacity:.62}.pkc-fin .pkp .pkc,.pkcsec .pkp.pk-ok .pkc{width:24px!important;height:24px!important;min-width:24px!important;font-size:13px!important}'+
 '.pkc-fin .pkp .pkn,.pkcsec .pkp.pk-ok .pkn,.pkc-fin .pkp .pkt,.pkcsec .pkp.pk-ok .pkt{font-size:13px!important}.pkc-fin .pkfh{opacity:.8}.pkc-fin .pkby{display:none}'+
 '.pkchid{font-size:13px;color:var(--mute,#5a6578);text-align:center;margin:-4px 0 12px}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .pkct.open{background:#8a4b0c;color:#fff}:root:not([data-theme="light"]) .pkct.ok{background:#1f6b3f;color:#fff}:root:not([data-theme="light"]) .pkct .pkcts,:root:not([data-theme="light"]) .pkct .pkctd{color:#fff}:root:not([data-theme="light"]) .pkcall{background:#1f6b3f;color:#fff}:root:not([data-theme="light"]) .pkconly button{background:#22406f;color:#fff}}';
 document.head.appendChild(c)})();
