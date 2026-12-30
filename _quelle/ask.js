/* ===== 1.212 – Nachfrage an PL merken (Jürgen 17.12.: „…dass ich wo sehe, dass ich schon nachgefragt habe“) =====
   Im Nachfrage-Fenster (jvAskPlP → jvMailDlg) zählt Mail öffnen / Teilen / Text kopieren als „nachgefragt“ → docs „abask“ {pk,ord,pl,by,t,how} (Standardregel, kein SQL).
   Anzeige: Auftragskonto unter dem Knopf, Verlauf (Auftragskonto + Auftrags-Seite), Reiter „Fehlmaterial“ (Schild), „Zu viel zurück“ unter „Nachfrage an PL“. */
let ASK=[],askOn=false;
function askSub(){if(askOn||typeof db==="undefined"||!me)return;askOn=true;try{db.collection("abask").onSnapshot(s=>{ASK=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.t||0)-(b.t||0));draw()})}catch(e){askOn=false}}
const askOf=p=>p?ASK.filter(a=>a.pk===p.id):[];
const askHow={mail:"Mail geöffnet",share:"geteilt",copy:"Text kopiert"};
function askNote(p,sm){const L=askOf(p);if(!L.length)return"";const a=L[L.length-1];
 return '<div class="asknote'+(sm?' sm':'')+'">✉ '+(L.length>1?L.length+'× nachgefragt, zuletzt ':'Nachgefragt am ')+esc(fmt(a.t).replace(/\.\d{4},?/,"."))+' – '+esc(nmA(a,"by"))+'</div>'}
function askTag(p){const L=askOf(p);if(!L.length)return"";return ' <span class="asktag">✉ nachgefragt '+esc(pkDM(L[L.length-1].t))+'</span>'}
function askEv(p){return askOf(p).map(a=>({t:a.t,l:"Nachfrage an "+(shortName(a.pl||p.pl)||"Projektleiter"),s:esc(nmA(a,"by"))+" · "+esc(askHow[a.how]||""),n:"✉",c:"ask"}))}
function askSave(p,how){if(!p)return;const t=Date.now();try{db.doc("abask/"+t.toString(36)+Math.random().toString(36).slice(2,5)).set({pk:p.id,ord:p.ord||"",pl:p.pl||"",by:me,t,how})}catch(e){console.error(e)}}
const _askJv=jvAskPlP;jvAskPlP=function(p){askSub();const r=_askJv.apply(this,arguments);try{const O=[...document.querySelectorAll(".ov")].filter(o=>o.querySelector("#jvmm")),o=O[O.length-1];
 if(o&&!o._ask){o._ask=1;let done=false;const rec=how=>{if(done)return;done=true;askSave(p,how)};
  [["jvmm","mail"],["jvms2","share"],["jvmc","copy"]].forEach(([id,how])=>{const b=o.querySelector("#"+id);if(b)b.addEventListener("click",()=>rec(how))})}}catch(e){}return r};
/* Auftragskonto + Zu viel zurück: nach dem Zeichnen einhängen */
const _askAbg=pkAbgView;pkAbgView=function(){askSub();const r=_askAbg.apply(this,arguments);try{const b=$("#abgask"),p=packs.find(x=>x.id===curPack);if(b&&p){const n=askNote(p);if(n)b.insertAdjacentHTML("afterend",n)}}catch(e){}return r};
const _askZv=abgZvView;abgZvView=function(){askSub();const r=_askZv.apply(this,arguments);try{document.querySelectorAll("[data-zaskp]").forEach(b=>{const p=packs.find(x=>x.id===b.dataset.zaskp),n=p&&askNote(p,1);if(n)b.closest(".abgbtnr").insertAdjacentHTML("beforebegin",n)})}catch(e){}return r};
const _askJvV=jarvisView;jarvisView=function(){askSub();const r=_askJvV.apply(this,arguments);try{askJvAdd()}catch(e){}return r};
/* 1.213: „Dispo abgelaufen“ – Nachfrage direkt ohne Retourschein/Abgleich (Jürgen: „muss zuerst einen Retourschein erstellen, damit ich in den Abgleich komme“) */
function askJvAdd(){if(typeof pkGroups!=="function")return;const ov=new Set(((pkGroups()||{}).over||[]).map(p=>p.id));
 document.querySelectorAll("#app .jvln[data-jp]").forEach(b=>{const id=b.dataset.jp;if(!ov.has(id)||!b.querySelector(".jvlr.warn"))return;const p=packs.find(x=>x.id===id);if(!p||!p.pl)return;
  const sm=b.querySelector(".jvlt small");if(sm&&!sm.querySelector(".asktag"))sm.insertAdjacentHTML("beforeend",askTag(p));
  let w=b.nextElementSibling;if(!w||!w.classList.contains("dxjv")){w=document.createElement("div");w.className="dxjv";b.after(w)}
  if(!w.querySelector("[data-askp]"))w.insertAdjacentHTML("afterbegin",'<button type="button" class="dxb sm askb" data-askp="'+esc(p.id)+'">✉ Nachfrage an '+esc(shortName(p.pl))+'</button>')})}
/* Packliste: Knopf + Vermerk im Kopf, wenn Dispo abgelaufen oder etwas fehlt */
const _askPO=packOpenView;packOpenView=function(){askSub();const r=_askPO.apply(this,arguments);try{const p=packs.find(x=>x.id===curPack),h=document.querySelector(".pkhead");
 if(p&&h&&p.pl&&!h.querySelector(".askpk")){let need=pkState(p).k==="over";try{if(!need&&typeof abgBal==="function"){const B=abgBal(p);need=!!(B&&B.fehlt&&pkRets(p).some(x=>x.closed&&x.art==="end"))}}catch(e){}
  if(need||askOf(p).length)h.insertAdjacentHTML("beforeend",'<div class="askpk">'+askNote(p,1)+'<button type="button" class="dxb sm askb" data-askp="'+esc(p.id)+'">✉ Nachfrage an '+esc(shortName(p.pl))+'</button></div>')}}catch(e){}return r};
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-askp]");if(!b)return;e.preventDefault();e.stopPropagation();const p=packs.find(x=>x.id===b.dataset.askp);if(p)jvAskPlP(p)},true);
(function(){const c=document.createElement("style");c.textContent=
 '.asknote{font-size:13px;color:#17663a;background:#e2f3e8;border-radius:9px;padding:7px 10px;margin:-2px 0 6px;font-weight:600}.asknote.sm{margin:6px 0 0}.askpk{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin-top:8px}.dxjv{gap:8px;flex-wrap:wrap}'+
 '.asktag{display:inline-block;font-size:11.5px;font-weight:700;color:#17663a;background:#e2f3e8;border-radius:7px;padding:1px 6px;margin-left:4px;white-space:nowrap}.abgn.ask{color:#17663a}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .asknote,:root:not([data-theme="light"]) .asktag{background:#1f7a4a;color:#fff}:root:not([data-theme="light"]) .abgn.ask{color:#7fd6a3}}';
 document.head.appendChild(c)})();

/* ===== 1.214 – Beim Prüfen: Mail an den PL mit Abgleich + Fotos (Jürgen 17.12.)
   Karte „Wartet auf Prüfung“ (Auftragskonto) und Liste „Zu prüfen“: Knopf „✉ Mail an <PL>“ → rMailAsk der Endretoure,
   Empfänger = PL, „Abgleich mit Packliste“ angehakt; neu im selben Fenster „Fotos einzeln anhängen (n)“ (Retourschein-Fotos als JPG, zusätzlich zu den Fotos in der Excel). */
function askEnd(p){try{return pkRets(p).filter(r=>r.closed&&r.art==="end").sort((a,b)=>(b.closedT||0)-(a.closedT||0))[0]||null}catch(e){return null}}
async function rFotoFiles(r){const F=r.fotos||[],out=[],base=String(r.ev||"Retourschein").replace(/[^A-Za-z0-9äöüÄÖÜß]+/g,"_").slice(0,40);
 for(let i=0;i<F.length;i++){try{const u=await rPhoto(F[i]);if(!u)continue;const b=await (await fetch(u)).blob();out.push(new File([b],base+"_Foto_"+(i+1)+".jpg",{type:"image/jpeg"}))}catch(e){}}return out}
if(typeof abgMailOpt==="function"){const _amo=abgMailOpt;abgMailOpt=function(r){const h=_amo.apply(this,arguments),n=(r&&r.fotos||[]).length;if(!n)return h;
 const fo='<label class="abgchkl"><input type="checkbox" id="mtfo" checked><span>Fotos einzeln anhängen ('+n+')<small class="mute">zusätzlich zu den Fotos in der Excel</small></span></label>';
 return h?h.replace(/<\/div>$/,fo+"</div>"):'<div class="abgbox" style="margin:10px 0"><b class="abglh">Anhänge</b>'+fo+'</div>'}}
/* 1.218 (Jürgen 17.12.: „Den Retourschein lass weg. Nur den Abgleich und die Fotos … sobald man klickt, lädt das Mail herunter“):
   Klick → Abgleich-Excel + Fotos (einzeln) → .eml (X-Unsent) wird sofort heruntergeladen; öffnen = fertige Outlook-Mail mit Anhängen. */
async function askMailPr(p){const r=askEnd(p);if(!r)return toast("Keine Endretoure gefunden.",1);
 const b=document.querySelector('[data-askmail="'+p.id+'"]'),old=b?b.innerHTML:"";if(b){if(b.disabled)return;b.disabled=true;b.textContent="Mail wird erstellt …"}
 try{const dl=typeof claude!=="undefined"&&claude.use?await claude.use("downloads"):null,ax=typeof abgXlFile==="function"?await abgXlFile(r):null,fo=await rFotoFiles(r);
  if(!ax&&!fo.length)return toast("Abgleich konnte nicht erstellt werden.",1);
  const files=(ax?[ax.file]:[]).concat(fo);
  /* Vorlage wie von Jürgen in Outlook gezeigt (17.12.) */
  let B=null;try{B=abgBal(p)}catch(e){}
  const L=B?B.L.filter(e=>e.soll>0):[],raus=L.reduce((a,e)=>a+(+e.soll||0),0),miss=B?B.L.filter(e=>e.soll>e.back):[],more=B?B.L.filter(e=>e.back>e.soll+(e.fr||0)+(e.l55||0)):[];
  const st=!B?"–":!miss.length&&!more.length?"Alles Zurück":(miss.length?"Fehlmaterial ("+pkNum(B.fehlt)+" Stück)":"")+(miss.length&&more.length?", ":"")+(more.length?pkNum(B.zuviel)+" Stück zu viel zurück":"");
  const det=(miss.length?"\n\nFehlmaterial:\n"+miss.map(e=>"- "+pkNum(e.soll-e.back)+"× "+e.name).join("\n"):"")+(more.length?"\n\nZu viel zurück:\n"+more.map(e=>"- "+pkNum(e.back-e.soll-(e.fr||0)-(e.l55||0))+"× "+e.name).join("\n"):"");
  /* 1.254: Mitgegebenes ohne Packschein und Defekte erwähnen */
  const xl=pkX(p).map(e=>[pkNum(e.n)+(e.u&&e.u!=="Stk"?" "+e.u:"×"),pkXName(e)+(e.why?" – "+e.why:"")]),dA=typeof dfaDefs==="function"?dfaDefs(p,null):[],
   dl9=dA.length?dfaSum(dA)+" (Details im Blatt „Defekte“)":"";
  const body="Hallo,\n\nanbei der Abgleich für folgende Veranstaltung:\n\nVeranstaltung: "+(p.ev||"–")+"\nAuftragsnummer: "+(p.ord||"–")+"\nStatus: "+st+"\nPositionen: "+L.length+" ("+pkNum(raus)+" Stück)"+det+(xl.length?"\n\nZusätzlich mitgegeben (nicht im Packschein):\n"+xl.map(x=>"- "+x[0]+" "+x[1]).join("\n"):"")+(dl9?"\n\nDefekte: "+dl9:"")+
   (r.rem?"\n\nBemerkungen: "+r.rem:"")+"\n\nDie vollständige Liste ist als Excel-Datei im Anhang.\n\nLiebe Grüße\n"+meName();
  /* 1.220: dieselbe Mail als HTML, Wichtiges fett (Jürgen: „schöner … mit fett geschriebenen Dingen“) */
  const h=t=>esc(String(t)),ok=!miss.length&&!more.length,stc=ok?"#17663a":miss.length?"#b3261e":"#b45309";
  const row=(k,v,x)=>'<tr><td style="padding:2px 14px 2px 0;color:#555">'+k+':</td><td style="padding:2px 0'+(x||"")+'">'+v+'</td></tr>';
  const lst=(t,a,c)=>a.length?'<p style="margin:14px 0 4px"><b style="color:'+c+'">'+t+':</b></p><ul style="margin:0;padding-left:20px">'+a.map(x=>'<li><b>'+h(x[0])+'×</b> '+h(x[1])+'</li>').join("")+'</ul>':"";
  const html='<html><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1b2433">'+
   '<p>Hallo,</p><p>anbei der Abgleich für folgende Veranstaltung:</p>'+
   '<table style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:11pt">'+row("Veranstaltung","<b>"+h(p.ev||"–")+"</b>")+row("Auftragsnummer","<b>"+h(p.ord||"–")+"</b>")+
   row("Status",'<b style="color:'+stc+'">'+h(st)+'</b>')+row("Positionen",h(L.length+" ("+pkNum(raus)+" Stück)"))+(dl9?row("Defekte",h(dl9)):"")+'</table>'+
   lst("Fehlmaterial",miss.map(e=>[pkNum(e.soll-e.back),e.name]),"#b3261e")+lst("Zu viel zurück",more.map(e=>[pkNum(e.back-e.soll-(e.fr||0)-(e.l55||0)),e.name]),"#b45309")+(xl.length?'<p style="margin:14px 0 4px"><b style="color:#8a4300">Zusätzlich mitgegeben (nicht im Packschein):</b></p><ul style="margin:0;padding-left:20px">'+xl.map(x=>'<li><b>'+h(x[0])+'</b> '+h(x[1])+'</li>').join("")+'</ul>':"")+
   (r.rem?'<p style="margin-top:14px"><b>Bemerkungen:</b> '+h(r.rem)+'</p>':'')+
   '<p style="margin-top:14px">Die vollständige Liste ist als Excel-Datei im Anhang.'+(fo.length?' '+(fo.length===1?'Das Foto':'Die Fotos')+' vom Retourschein '+(fo.length===1?'ist':'sind')+' ebenfalls angehängt.':'')+'</p>'+
   '<p>Liebe Grüße<br>'+h(meName())+'</p></body></html>';
  const f=await rEmlFile(files,"Retourschein "+(p.ev||"")+" – Auftragsnummer "+(p.ord||""),body,"",html);
  if(dl)await dl.save({filename:f.name,data:f});else{const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
  try{await rMarkSent(r,p.pl||"")}catch(e){}
  toast("Mail heruntergeladen – öffnen, Empfänger eintragen, senden.",1)}
 catch(e){if(e&&e.code==="declined")return;console.error(e);toast("Mail konnte nicht erstellt werden.",1)}
 finally{if(b){b.disabled=false;b.innerHTML=old}}}
function askMailBtn(p){if(!p||!askEnd(p))return"";return '<button type="button" class="btn askmail" data-askmail="'+esc(p.id)+'">✉ Mail an '+esc(shortName(p.pl)||"Projektleiter")+' · Abgleich + Fotos</button>'}
/* 1.256: Endretoure ohne Packliste → gleiche Mail mit Retourschein-Excel statt Abgleich (Projektleiter ist dort nicht bekannt) */
function askMailBtnR(r){return r?'<div class="askmw askmr"><button type="button" class="btn askmail" data-askmailr="'+esc(r.id)+'">✉ Mail an Projektleiter · Retourschein + Fotos</button></div>':""}
async function askMailRet(r){const b=document.querySelector('[data-askmailr="'+r.id+'"]'),old=b?b.innerHTML:"";if(b){if(b.disabled)return;b.disabled=true;b.textContent="Mail wird erstellt …"}
 try{const dl=typeof claude!=="undefined"&&claude.use?await claude.use("downloads"):null,x=await retXl(r,{mk:1});if(!x)return;/* Meldung kommt aus retXl */
  const fo=await rFotoFiles(r),D=dfaDefs(null,r),it=rIt(r),h=t=>esc(String(t)),pz=Object.values(it).filter(i=>+i.q>0).length+" ("+pkNum(rTot(it))+" Stück)",df=D.length?dfaSum(D)+" (Details im Blatt „Defekte“)":"";
  const body="Hallo,\n\nanbei der Retourschein für folgende Veranstaltung:\n\nVeranstaltung: "+(r.ev||"–")+"\nAuftragsnummer: "+(r.ord||"–")+"\nStatus: Endretoure abgeschlossen\nPositionen: "+pz+(df?"\n\nDefekte: "+df:"")+(r.rem?"\n\nBemerkungen: "+r.rem:"")+"\n\nDie vollständige Liste ist als Excel-Datei im Anhang.\n\nLiebe Grüße\n"+meName();
  const row=(k,v)=>'<tr><td style="padding:2px 14px 2px 0;color:#555">'+k+':</td><td style="padding:2px 0">'+v+'</td></tr>';
  const html='<html><body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1b2433"><p>Hallo,</p><p>anbei der Retourschein für folgende Veranstaltung:</p><table style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:11pt">'+
   row("Veranstaltung","<b>"+h(r.ev||"–")+"</b>")+row("Auftragsnummer","<b>"+h(r.ord||"–")+"</b>")+row("Status","<b>Endretoure abgeschlossen</b>")+row("Positionen",h(pz))+(df?row("Defekte",h(df)):"")+'</table>'+(r.rem?'<p style="margin-top:14px"><b>Bemerkungen:</b> '+h(r.rem)+'</p>':'')+
   '<p style="margin-top:14px">Die vollständige Liste ist als Excel-Datei im Anhang.'+(fo.length?' '+(fo.length===1?'Das Foto':'Die Fotos')+' vom Retourschein '+(fo.length===1?'ist':'sind')+' ebenfalls angehängt.':'')+'</p><p>Liebe Grüße<br>'+h(meName())+'</p></body></html>';
  const f=await rEmlFile([x].concat(fo),rMailSubj(r),body,"",html);
  if(dl)await dl.save({filename:f.name,data:f});else{const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
  try{await rMarkSent(r,"")}catch(e){}
  toast("Mail heruntergeladen – öffnen, Empfänger eintragen, senden.",1)}
 catch(e){if(e&&e.code==="declined")return;console.error(e);toast("Mail konnte nicht erstellt werden.",1)}
 finally{if(b){b.disabled=false;b.innerHTML=old}}}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-askmailr]");if(!b)return;e.preventDefault();e.stopPropagation();const r=rets.find(x=>x.id===b.dataset.askmailr);if(r)askMailRet(r)},true);
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-askmail]");if(!b)return;e.preventDefault();e.stopPropagation();const p=packs.find(x=>x.id===b.dataset.askmail);if(p)askMailPr(p)},true);
const _askAbg2=pkAbgView;pkAbgView=function(){const r=_askAbg2.apply(this,arguments);try{const pr=$("#abgpr"),p=packs.find(x=>x.id===curPack);if(pr&&p){const h=askMailBtn(p),c=pr.closest(".abgchk")||pr.parentElement;if(h&&c&&!document.querySelector("[data-askmail]"))c.insertAdjacentHTML("afterend",'<div class="askmw">'+h+'</div>')}}catch(e){}return r};
(function(){const c=document.createElement("style");c.textContent='.askmw{margin:-4px 0 12px}.askmw.askmr{margin:8px 0 0}.askmail{width:100%}';document.head.appendChild(c)})();

/* ===== 1.215 – Teilen robust (Jürgen 17.12.: am PC „Excel konnte nicht erstellt werden“)
   Ursache: Nach dem Erstellen der Excel-Dateien und Fotos ist die „Antipp-Erlaubnis“ des Browsers abgelaufen (navigator.share → NotAllowedError),
   bzw. am PC darf der Browser Excel-Dateien gar nicht teilen (canShare false). Neu: rShareFiles(files,…) →
   direkt teilen, wenn erlaubt; sonst Fenster „Dateien sind fertig“: „Jetzt teilen“ (frisches Antippen) / „Dateien speichern + Mail öffnen“. */
function rShareFiles(files,subj,body,to,dl){return new Promise(res=>{const can=!!(navigator.canShare&&(()=>{try{return navigator.canShare({files})}catch(e){return false}})());
 const doShare=async()=>{try{await navigator.share({files,title:subj,text:body});return"shared"}catch(e){return e&&e.name==="AbortError"?"cancel":"fail"}};
 const save=async()=>{for(const f of files){try{if(dl)await dl.save({filename:f.name,data:f});else{const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}catch(e){if(e&&e.code==="declined")return false}}return true};
 const mail=()=>{const m=/@/.test(to||"")?to:"";const a=document.createElement("a");a.href="mailto:"+encodeURIComponent(m).replace(/%40/g,"@")+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(body+"\n\nAnhänge:\n"+files.map(f=>"- "+f.name).join("\n"));document.body.appendChild(a);a.click();a.remove()};
 const dlg=(msg)=>{const o=document.createElement("div");o.className="ov";
  o.innerHTML='<div class="card" style="width:100%;max-width:420px;margin:0;max-height:calc(100dvh - 40px);overflow:auto"><b>Dateien sind fertig</b><p class="mute" style="margin:6px 0 10px;line-height:1.45">'+esc(msg)+'</p><div class="shfl">'+files.map(f=>'<div>📎 '+esc(f.name)+'</div>').join("")+'</div>'+
   (can?'<button class="btn" id="shgo" type="button" style="width:100%;margin-top:10px">Jetzt teilen</button>':'')+
   '<button class="btn ghost" id="shsv" type="button" style="width:100%;margin-top:8px">Anhänge herunterladen + Mail öffnen</button><button class="btn ghost" id="shx" type="button" style="width:100%;margin-top:8px">Abbrechen</button></div>';
  document.body.appendChild(o);const end=v=>{o.remove();res(v)};
  if(can)o.querySelector("#shgo").onclick=async()=>{const r=await doShare();if(r==="shared")end("shared");else if(r==="fail")toast("Teilen hat nicht geklappt. Bitte „Anhänge herunterladen + Mail öffnen“ nehmen.",1)};
  o.querySelector("#shsv").onclick=async()=>{const ok=await save();if(!ok)return;mail();toast("Anhänge heruntergeladen – bitte aus „Downloads“ in die Mail ziehen.",1);end("saved")};
  o.querySelector("#shx").onclick=()=>end("cancel")};
 (async()=>{/* 1.217 (Jürgen: „Mach bitte eine normale Mailvorlage und lade die Anhänge herunter“): am PC ohne Fenster direkt speichern + Mail öffnen; Teilen nur am Handy/Tablet */
  const mob=/iPhone|iPad|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
  if(!mob||!can){const ok=await save();if(!ok)return res("cancel");mail();toast(files.length+(files.length===1?" Anhang":" Anhänge")+" heruntergeladen – bitte aus „Downloads“ in die Mail ziehen.",1);return res("saved")}
  if(can&&(!navigator.userActivation||navigator.userActivation.isActive)){const r=await doShare();if(r==="shared")return res("shared");if(r==="cancel")return res("cancel")}
  dlg("Tippe auf „Jetzt teilen“ und wähle dein Mailprogramm.")})()})}
(function(){const c=document.createElement("style");c.textContent='.shfl{font-size:13px;display:flex;flex-direction:column;gap:4px;background:var(--bg,#eef1f6);border-radius:9px;padding:8px 10px;word-break:break-all}.askmail{background:var(--navy,#234a91)!important;color:#fff!important;border-color:var(--navy,#234a91)!important}';document.head.appendChild(c)})();

/* 1.216: .eml-Datei (X-Unsent: 1) – Outlook öffnet sie als fertigen Entwurf MIT Anhängen (Jürgen 17.12.: mailto kann keine Anhänge, Teilen am PC geht nicht) */
function rB64(buf){const u=new Uint8Array(buf);let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/.{76}/g,"$&\r\n")}
const rAsc=t=>String(t).replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/Ä/g,"Ae").replace(/Ö/g,"Oe").replace(/Ü/g,"Ue").replace(/ß/g,"ss").replace(/[^\x20-\x7E]/g,"_").replace(/["\\]/g,"_");
const rEnc=t=>"=?UTF-8?B?"+btoa(unescape(encodeURIComponent(t)))+"?=";
/* 1.258: kein fester Absender mehr (1.235–1.257: lager@…) – Exchange lehnte ab (SendAsDenied); Outlook nimmt das eigene Konto, „Von“ wählt man selbst */
async function rEmlFile(files,subj,body,to,html){const B="tpc_"+Date.now().toString(36),A=B+"_alt",L=[];const te=new TextEncoder();
 L.push("X-Unsent: 1","To: "+(/@/.test(to||"")?to:""),"Subject: "+rEnc(subj),"MIME-Version: 1.0","Content-Type: multipart/mixed; boundary=\""+B+"\"","","--"+B);
 if(html)L.push("Content-Type: multipart/alternative; boundary=\""+A+"\"","","--"+A,"Content-Type: text/plain; charset=\"UTF-8\"","Content-Transfer-Encoding: base64","",rB64(te.encode(body)),"--"+A,"Content-Type: text/html; charset=\"UTF-8\"","Content-Transfer-Encoding: base64","",rB64(te.encode(html)),"--"+A+"--");
 else L.push("Content-Type: text/plain; charset=\"UTF-8\"","Content-Transfer-Encoding: base64","",rB64(te.encode(body)));
 for(const f of files){const buf=await f.arrayBuffer(),an=rAsc(f.name);L.push("--"+B,"Content-Type: "+(f.type||"application/octet-stream")+"; name=\""+an+"\"","Content-Disposition: attachment; filename=\""+an+"\"","Content-Transfer-Encoding: base64","",rB64(buf))}
 L.push("--"+B+"--","");const nm=("Mail_"+subj).replace(/[^\wÄÖÜäöüß.-]+/g,"_").replace(/_+/g,"_").slice(0,80)+".eml";
 return new File([L.join("\r\n")],nm,{type:"message/rfc822"})}
