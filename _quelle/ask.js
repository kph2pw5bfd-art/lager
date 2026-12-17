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
const _askJvV=jarvisView;jarvisView=function(){askSub();return _askJvV.apply(this,arguments)};
(function(){const c=document.createElement("style");c.textContent=
 '.asknote{font-size:13px;color:#17663a;background:#e2f3e8;border-radius:9px;padding:7px 10px;margin:-2px 0 6px;font-weight:600}.asknote.sm{margin:6px 0 0}'+
 '.asktag{display:inline-block;font-size:11.5px;font-weight:700;color:#17663a;background:#e2f3e8;border-radius:7px;padding:1px 6px;margin-left:4px;white-space:nowrap}.abgn.ask{color:#17663a}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .asknote,:root:not([data-theme="light"]) .asktag{background:#1f7a4a;color:#fff}:root:not([data-theme="light"]) .abgn.ask{color:#7fd6a3}}';
 document.head.appendChild(c)})();
