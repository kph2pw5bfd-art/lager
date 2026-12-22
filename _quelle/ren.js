/* ===== 1.221 – Veranstaltung umbenennen (Jürgen 17.12., per Sprache)
   Anlass: epirent-Auftrag „Silvesterpfad Materialdispo nicht verrechnen“ – der Zusatz stand überall, auch auf den Etiketten.
   Packliste-Kopf: „✎ Umbenennen“ (nur pk_b = Lager-Recht). Speichert pack.ev = neu, pack.ev0 = Name aus epirent (bleibt), pack.evR = [{old,neu,by,t}].
   Alle Retourscheine des Auftrags (pkRets) bekommen den neuen Namen. Ein neuer/geänderter Packschein (pkReplace) behält den eigenen Namen (ev0 = Name der neuen PDF).
   Verlauf: Auftragskonto, Auftrags-Seite. ===== */
function evRenHead(p){if(!p||p._z)return"";let h='';const L=p.evR||[];
 if(p.ev0&&p.ev0!==p.ev)h+='<div class="pkhm evr0">In epirent: '+esc(p.ev0)+'</div>';
 if(can("pk_b"))h+='<button type="button" class="evrb" data-evren="'+esc(p.id)+'">✎ Umbenennen</button>';return h}
function evRenDlg(p){if(!can("pk_b"))return toast("Keine Berechtigung.",1);const o=document.createElement("div");o.className="ov";
 o.innerHTML='<div class="card" style="width:100%;max-width:440px;margin:0;max-height:calc(100dvh - 40px);overflow:auto"><h3 style="margin-top:0">Veranstaltung umbenennen</h3>'+
  '<p class="mute" style="margin:0 0 10px">Auftrag '+esc(p.ord||"–")+(p.ev0&&p.ev0!==p.ev?'<br>In epirent: '+esc(p.ev0):'')+'</p>'+
  '<label style="display:block;font-size:13px;font-weight:600">Neuer Name<input id="evrn" type="text" value="'+esc(p.ev||"")+'" style="display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:17px;padding:10px;border:1px solid var(--line,#ccd);border-radius:9px"></label>'+
  '<p class="mute" style="font-size:12.5px;margin:8px 0 12px">Gilt überall: Etiketten, Übersicht, Suche, Mails, Excel und alle Retourscheine dieses Auftrags. Ein neuer Packschein überschreibt den Namen nicht.</p>'+
  '<p id="evre" style="color:var(--bad,#b33);font-weight:600;font-size:13px;margin:0 0 8px" hidden></p>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">'+(p.ev0&&p.ev0!==p.ev?'<button class="btn ghost" id="evrb0" type="button">Name aus epirent</button>':'')+'<button class="btn ghost" id="evrx" type="button">Abbrechen</button><button class="btn" id="evrok" type="button">Speichern</button></div></div>';
 document.body.appendChild(o);const I=o.querySelector("#evrn"),E=o.querySelector("#evre");setTimeout(()=>{I.focus();I.select()},50);
 o.querySelector("#evrx").onclick=()=>o.remove();if(o.querySelector("#evrb0"))o.querySelector("#evrb0").onclick=()=>{I.value=p.ev0};
 const save=async()=>{const neu=I.value.replace(/\s+/g," ").trim();if(!neu){E.textContent="Bitte einen Namen eingeben.";E.hidden=false;return}if(neu===p.ev){o.remove();return}
  const b=o.querySelector("#evrok");b.disabled=true;b.textContent="Speichern …";
  try{const t=Date.now(),old=p.ev||"";await db.doc("pack/"+p.id).update({ev:neu,ev0:p.ev0||old,evR:(p.evR||[]).concat([{old,neu,by:me,t}])});
   let n=0;for(const r of (typeof pkRets==="function"?pkRets(p):[])){try{await db.doc("retour/"+r.id).update({ev:neu});n++}catch(e){}}
   o.remove();toast("Umbenannt in „"+neu+"“"+(n?" – auch "+n+(n===1?" Retourschein":" Retourscheine"):""),1)}
  catch(e){console.error(e);E.textContent="Speichern fehlgeschlagen.";E.hidden=false;b.disabled=false;b.textContent="Speichern"}};
 o.querySelector("#evrok").onclick=save;I.onkeydown=e=>{if(e.key==="Enter")save()}}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-evren]");if(!b)return;e.preventDefault();e.stopPropagation();const p=packs.find(x=>x.id===b.dataset.evren);if(p)evRenDlg(p)},true);
/* Verlauf im Auftragskonto */
if(typeof askEv==="function"){const _evAsk=askEv;askEv=function(p){return _evAsk.apply(this,arguments).concat((p&&p.evR||[]).map(x=>({t:x.t,l:"Umbenannt",s:"„"+esc(x.old)+"“ → „"+esc(x.neu)+"“ · "+esc(nmA(x,"by")),n:"✎",c:""})))}}
(function(){const c=document.createElement("style");c.textContent='.evrb{background:none;border:0;padding:4px 0;margin:-2px 0 2px;font:inherit;font-size:13px;font-weight:600;color:var(--navy,#234a91);cursor:pointer;min-height:32px}.evr0{font-size:12px!important;opacity:.85}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .evrb{color:#8fb0ea}}';document.head.appendChild(c)})();

/* ===== 1.222 – Recht „Zuordnen“ (abg_z) (Jürgen 17.12., per Sprache: eine Kollegin am Lager-Tablet konnte Artikel anderen Baustellen zuordnen)
   Nur mit Recht „Zuordnen“ (Benutzerverwaltung → Abgleich) bzw. Admin: „Zu … zuordnen“, „Anderer Auftrag …“, „Rückgängig“. Ohne Recht: Knöpfe weg, Hinweis. ===== */
const _zvRen=abgZvView;abgZvView=function(){const r=_zvRen.apply(this,arguments);try{if(!can("abg_z")){let n=0;document.querySelectorAll("[data-zuo],[data-zoth],[data-zundo]").forEach(b=>{b.remove();n++});
 if(n&&!document.querySelector(".zrno"))($("#app .card")||$("#app")).insertAdjacentHTML("afterbegin",'<div class="zrno">Zuordnen darf nur, wer das Recht „Zuordnen“ hat. Vorschläge ansehen, Notizen und Nachfragen gehen trotzdem.</div>')}}catch(e){}return r};
(function(){const c=document.createElement("style");c.textContent='.zrno{background:#fff6e0;border:1px solid #f0d48a;color:#5a4300;border-radius:10px;padding:8px 10px;font-size:13px;margin-bottom:10px}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .zrno{background:#8a4b0c;border-color:#a8601a;color:#fff}}';document.head.appendChild(c)})();

/* 1.223: zurückgenommene Zuordnungen bleiben im Verlauf, durchgestrichen + „rückgängig gemacht“ (abzu.undone={by,t} statt löschen) */
(function(){const c=document.createElement("style");c.textContent='.abgev.undo .abgt b,.abgev.undo .abgn{text-decoration:line-through;opacity:.55}.abgundo{color:var(--bad,#b3261e);font-weight:600;text-decoration:none}';document.head.appendChild(c)})();

/* 1.228: Info zum Herrichten eines Zusatzes direkt im Block des Zusatzes (unter der Kopfzeile) */
const _hiPO=packOpenView;packOpenView=function(){const r=_hiPO.apply(this,arguments);try{const p=packs.find(x=>x.id===curPack);if(p)(p.zus||[]).forEach(z=>{const ps=String(z.ps),h=pkHiBox(p,ps);if(!h)return;const sec=document.querySelector('#app section.pkf[data-pkf="z'+CSS.escape(ps)+'"]');if(!sec||sec.querySelector(".pkhiin"))return;const hd=sec.querySelector(".pkfh");(hd||sec.firstElementChild).insertAdjacentHTML("afterend",h)})}catch(e){console.error(e)}return r};
(function(){const c=document.createElement("style");c.textContent='.pkhi.pkhiin{margin:8px 12px 10px}';document.head.appendChild(c)})();

/* 1.231: Tempo – abgBal pro Auftrag innerhalb eines Durchlaufs nur einmal rechnen.
   Die Lager Übersicht fragt bei jedem fehlenden Artikel alle Aufträge ab (abgMoreElse) → vorher tausende Male dasselbe.
   Zwischenspeicher gilt nur bis zum Ende der aktuellen Aufgabe (setTimeout 0), danach wieder frisch. */
(function(){if(typeof abgBal!=="function")return;const o=abgBal;let C=null;
 window.abgBal=function(p,ov){if(ov||!p||!p.id)return o.apply(this,arguments);if(!C){C=new Map();setTimeout(()=>{C=null},0)}let r=C.get(p.id);if(!r||r.p!==p){r=o.call(this,p);C.set(p.id,r)}return r};
 window.abgBalClear=()=>{C=null}})();

/* 1.245: Tempo bei vielen Daten (Belastungstest: 6× Datenmenge) – artCode merken, Retourscheine nach Auftragsnummer vorsortieren */
(function(){if(typeof artCode!=="function")return;const o=artCode,M=new Map();
 window.artCode=function(nr){const k=nr==null?"":typeof nr==="string"?nr:String(nr);let r=M.get(k);if(r===undefined){r=o(k);if(M.size>20000)M.clear();M.set(k,r)}return r}})();
(function(){if(typeof pkRets!=="function")return;let ref=null,len=-1,IX=null;
 const ix=()=>{if(ref!==rets||len!==rets.length){IX=new Map();rets.forEach(x=>{const k=pkDig(x.ord);if(!k)return;let a=IX.get(k);if(!a)IX.set(k,a=[]);a.push(x)});ref=rets;len=rets.length}return IX};
 window.pkRets=function(p){const r=pkRoot(p),os=new Set([r].concat(pkVerlKids(r)).map(x=>pkDig(x.ord)).filter(Boolean));if(!os.size)return[];const I=ix();if(os.size===1){const a=I.get([...os][0]);return a?a.slice():[]}
  return rets.filter(x=>os.has(pkDig(x.ord)))}})();
