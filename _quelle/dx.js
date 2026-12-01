/* ===== 1.207: Dispo-Ende manuell ändern (Jürgen, 1.12.) =====
   Anlass: PL meldet „Auftrag verlängert, Dispo-Ende in epirent geändert“ – ohne neue PDF.
   Speicher: packh[<Packliste>].dx_<t> = {d (neues Dispo-Ende, ms), old (vorher, ms), why, by, t}. Immer an der Haupt-Packliste (pkRoot).
   Wirkung: neuestes dx_ gewinnt, solange danach kein neuer/geänderter Packschein hochgeladen wurde (dann zählt wieder die PDF).
   dxFix() läuft nach pkArtFix (Verlängerungen) und vor jedem draw() → p.de überall (Status, Übersicht, Assistent, Wand, Abgleich).
   Ändern: Lager (pk_b) und der Projektleiter des Auftrags. Orte: Packliste, Lager Übersicht „Dispo abgelaufen“, Auftrags-Seite.
   Anzeige wer/wann/warum: Packliste (Kopf + frühere Änderungen), Auftrags-Seite (Kopf + Verlauf), Meine Aufträge (Zeitleiste). */
function dxRoot(p){try{return typeof pkRoot==="function"?pkRoot(p)||p:p}catch(e){return p}}
function dxAll(p){const h=(typeof packh!=="undefined"&&packh[p.id])||{};let q={};try{const e=pkQ()[p.id];if(e&&e.p)q=e.p}catch(e){}
 const o={...h,...q};return Object.keys(o).filter(k=>/^dx_/.test(k)&&o[k]&&o[k].d).map(k=>({k,...o[k]})).sort((a,b)=>(a.t||0)-(b.t||0))}
function dxBase(p){let b=Math.max(p.t||0,(p.mod&&p.mod.t)||0);(p._verl||[]).forEach(id=>{const k=packs.find(x=>x.id===id);if(k)b=Math.max(b,k.t||0,(k.mod&&k.mod.t)||0)});return b}
/* gültige Änderungen (nach dem letzten Hochladen) */
function dxList(p){if(!p||p._z)return[];const r=dxRoot(p),b=dxBase(r);return dxAll(r).filter(x=>(x.t||0)>b)}
function dxFix(){if(typeof packs==="undefined")return;packs.forEach(p=>{if(p._z)return;if(p._deB===undefined)p._deB=p.de;const L=dxList(p);if(p.art==="verl"&&dxRoot(p)!==p){return}const x=L[L.length-1];if(x){p._dx=x;p.de=x.d}else{p._dx=null;p.de=p._deB}})}
const _dxArtFix=pkArtFix;pkArtFix=function(){const r=_dxArtFix.apply(this,arguments);try{dxFix();dxHookDraw()}catch(e){}return r};
/* draw() steht in einem späteren Skript – erst wenn alles geladen ist umhüllen */
function dxHookDraw(){if(typeof draw!=="function"||draw._dx)return;const o=draw;draw=function(){try{dxFix()}catch(e){}return o.apply(this,arguments)};draw._dx=1}
document.addEventListener("DOMContentLoaded",dxHookDraw);setTimeout(dxHookDraw,0);
function dxCan(p){if(!p)return false;try{if(can("pk_b"))return true}catch(e){}try{return can("au_s")&&typeof auIsMine==="function"&&auIsMine(dxRoot(p))}catch(e){return false}}
const dxD=t=>{try{return pkWd(t)}catch(e){return new Date(t).toLocaleDateString("de-DE")}};
const dxWho=x=>{try{return shortName(nm(x.by))||"?"}catch(e){return"?"}};
const dxWhen=t=>fmt(t).replace(/\.\d{4},?/,".");
function dxTxt(x){return dxD(x.old)+" → "+dxD(x.d)+" · "+dxWho(x)+", "+dxWhen(x.t)+(x.why?" · „"+x.why+"“":"")}
function dxVer(x){return "Dispo-Ende geändert: "+dxD(x.old)+" → "+dxD(x.d)+" ("+dxWho(x)+(x.why?" – "+x.why:"")+")"}
/* Hinweis + Knopf (Packliste / Auftrags-Seite) */
function dxNote(p,cls){const r=dxRoot(p),L=dxList(r),x=L[L.length-1];
 return '<div class="dxbox '+(cls||"")+'">'+(x?'<div class="dxn"><b>✎ Dispo-Ende von Hand geändert</b><span>'+esc(dxD(x.old))+' → <b>'+esc(dxD(x.d))+'</b></span><span>'+esc(dxWho(x))+', '+esc(dxWhen(x.t))+'</span>'+(x.why?'<span class="dxw">„'+esc(x.why)+'“</span>':'')+
  (L.length>1?'<details class="dxh"><summary>Frühere Änderungen ('+(L.length-1)+')</summary>'+L.slice(0,-1).reverse().map(y=>'<div>'+esc(dxTxt(y))+'</div>').join("")+'</details>':'')+'</div>':'')+
  (dxCan(r)?'<button type="button" class="dxb" data-dxp="'+esc(r.id)+'">✎ Dispo-Ende ändern</button>':'')+'</div>'}
function dxHeadPk(p){return dxNote(p,"pk")}
function dxHeadAf(p){return p?dxNote(p,"af"):""}
function dxBindAll(){document.querySelectorAll("[data-dxp]").forEach(b=>{if(b._dx)return;b._dx=1;b.onclick=e=>{e.stopPropagation();e.preventDefault();const p=packs.find(x=>x.id===b.dataset.dxp);if(p)dxDlg(p)}})}
const dxIso=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function dxDlg(p0){const p=dxRoot(p0);if(!dxCan(p))return toast("Keine Berechtigung, das Dispo-Ende zu ändern.",1);
 const o=document.createElement("div");o.className="ov dxov";
 o.innerHTML='<div class="card dlg" style="width:100%;max-width:420px;margin:0"><h3 style="margin-top:0">Dispo-Ende ändern</h3><p class="mute" style="margin:0 0 10px">'+esc(p.ev||"Packliste")+' · Auftrag '+esc(p.ord||"–")+'<br>Dispo '+esc(dxD(p.db))+' – <b>'+esc(dxD(p.de))+'</b></p>'+
  '<label class="dxl">Neues Dispo-Ende<input type="date" id="dxd" value="'+dxIso(p.de||Date.now())+'"'+(p.db?' min="'+dxIso(p.db)+'"':'')+'></label>'+
  '<label class="dxl">Warum? (Pflicht)<textarea id="dxwhy" rows="3" placeholder="z. B. Laut PL verlängert, in epirent geändert"></textarea></label>'+
  '<div class="dxchips">'+["Laut PL verlängert","Kunde verlängert","Früher zurück","Dispo in epirent korrigiert"].map(c=>'<button type="button" data-dxc="'+esc(c)+'">'+esc(c)+'</button>').join("")+'</div>'+
  '<p class="dxerr" id="dxerr" hidden></p><div class="dxbtns"><button type="button" class="btn ghost" id="dxno">Abbrechen</button><button type="button" class="btn" id="dxok">Speichern</button></div>'+
  '<p class="mute" style="font-size:12px;margin:10px 0 0">Wird ein neuer Packschein hochgeladen, gilt wieder das Datum aus der PDF.</p></div>';
 document.body.appendChild(o);const W=o.querySelector("#dxwhy"),E=o.querySelector("#dxerr"),close=()=>o.remove();
 o.querySelectorAll("[data-dxc]").forEach(b=>b.onclick=()=>{W.value=b.dataset.dxc;W.focus()});
 o.querySelector("#dxno").onclick=close;o.onclick=e=>{if(e.target===o)close()};
 o.querySelector("#dxok").onclick=()=>{const v=o.querySelector("#dxd").value,why=W.value.trim(),err=t=>{E.textContent=t;E.hidden=false};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return err("Bitte ein Datum wählen.");
  const old=p.de||0,od=new Date(old||Date.now()),[y,m,d]=v.split("-").map(Number),nd=new Date(y,m-1,d,od.getHours(),od.getMinutes()).getTime();
  if(p.db&&pkDay(nd)<pkDay(p.db))return err("Das Dispo-Ende kann nicht vor dem Dispo-Beginn liegen.");
  if(old&&pkDay(nd)===pkDay(old))return err("Das ist schon das aktuelle Dispo-Ende.");
  if(!why)return err("Bitte kurz angeben, warum das Dispo-Ende geändert wird.");
  const t=Date.now();pkHSet(p,{["dx_"+t]:{d:nd,old,why:why.slice(0,300),by:me,t}});close();try{dxFix()}catch(e){}draw();toast("Dispo-Ende geändert auf "+dxD(nd),1)};
 setTimeout(()=>W.focus(),50)}
/* Packliste */
const _dxPO=packOpenView;packOpenView=function(){const r=_dxPO.apply(this,arguments);dxBindAll();return r};
/* Lager Übersicht: unter jeder Zeile „Dispo abgelaufen“ ein Knopf */
const _dxJV=jarvisView;jarvisView=function(){const r=_dxJV.apply(this,arguments);try{dxJvAdd()}catch(e){}return r};
function dxJvAdd(){if(typeof pkGroups!=="function")return;const ov=new Set(((pkGroups()||{}).over||[]).map(p=>p.id));
 document.querySelectorAll("#app .jvln[data-jp]").forEach(b=>{const id=b.dataset.jp;if(!ov.has(id)||!b.querySelector(".jvlr.warn"))return;const p=packs.find(x=>x.id===id);if(!p||!dxCan(p))return;
  const n=b.nextElementSibling;if(n&&n.classList.contains("dxjv"))return;const w=document.createElement("div");w.className="dxjv";w.innerHTML='<button type="button" class="dxb sm" data-dxp="'+esc(dxRoot(p).id)+'">✎ Dispo-Ende ändern</button>';b.after(w)});dxBindAll()}
(function(){const c=document.createElement("style");c.textContent=
 '.dxbox{margin:8px 0 0}.dxn{display:flex;flex-direction:column;gap:2px;background:#fff6e0;border:1px solid #f0d48a;border-radius:10px;padding:8px 10px;font-size:13px;color:#5a4300;margin-bottom:8px}.dxn b{font-weight:700}.dxn .dxw{font-style:italic}'+
 '.dxh summary{cursor:pointer;margin-top:4px;font-size:12px}.dxh div{font-size:12px;padding:3px 0;border-top:1px solid #f0d48a}'+
 '.dxb{background:none;border:1.5px solid var(--navy,#234a91);color:var(--navy,#234a91);border-radius:9px;padding:9px 12px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}.dxb.sm{padding:6px 10px;font-size:13px}'+
 '.dxjv{display:flex;justify-content:flex-end;padding:0 0 8px}'+
 '.dxov .dlg{max-height:calc(100dvh - 40px);overflow:auto}.dxl{display:block;font-size:13px;font-weight:600;margin:0 0 10px}.dxl input,.dxl textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;padding:10px;border:1px solid var(--line,#ccd);border-radius:9px}'+
 '.dxchips{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px}.dxchips button{background:#eef2fa;border:0;border-radius:14px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}'+
 '.dxerr{color:var(--bad,#b33);font-weight:600;font-size:13px;margin:0 0 8px}.dxbtns{display:flex;gap:8px;justify-content:flex-end}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .dxn{background:#8a4b0c;border-color:#a8601a;color:#fff}:root:not([data-theme="light"]) .dxh div{border-top-color:#a8601a}:root:not([data-theme="light"]) .dxb{color:#8fb0ea;border-color:#8fb0ea}:root:not([data-theme="light"]) .dxchips button{background:#22406f;color:#fff}}';
 document.head.appendChild(c)})();
