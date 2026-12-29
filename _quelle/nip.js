/* ===== 1.254: Block „Nicht im Packschein“ (Jürgen 29.12. im Gespräch) =====
   Orange unter allen Packscheinen, eigener Knopf zum Hinzufügen, KEIN Abschließen: zählt sofort, jederzeit änderbar, Packscheine bleiben zu.
   Daten wie bisher: packh.x_<id> {n,u,nm,a,why,by,ts,z?}; z (früher bei einem Zusatz eingetragen) wird nur noch angezeigt. */
(function(){const c=document.createElement("style");c.textContent=
'.nip{background:#fff8ee;border:3px solid #c25e00;border-radius:14px;margin:0 0 14px;overflow:hidden;color:#1b2433}.niph{background:#c25e00;color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px}.niph>span{flex:1;min-width:0}.niph b{display:block;font-size:18px}.niph small{font-size:13px}.niph em{flex:none;font-style:normal;font-weight:800;background:#fff;color:#8a4300;border-radius:999px;padding:2px 10px}'+
'.nipb{padding:4px 12px 12px}.nipr{display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px 0;border:0;border-bottom:1px solid #ecd3b4;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.nipr>b{flex:none;min-width:64px;font-size:16px}.nipr>span{flex:1;min-width:0;overflow-wrap:anywhere}.nipr small{display:block;color:#5d4a33;font-size:13px}.nipr i{flex:none;font-style:normal;color:#8a4300;font-weight:700;font-size:14px}'+
'.nipr:focus-visible{outline:3px solid #c25e00;outline-offset:-3px}.nip .pkxadd{border-color:#c25e00;color:#8a4300;background:#fff;margin:12px 0 0}';document.head.appendChild(c)})();
function nipHtml(p){const X=pkX(p),n=X.length;
 return '<section class="nip" id="nip"><div class="niph"><span><b>Nicht im Packschein</b><small>zusätzlich mitgegeben</small></span>'+(n?'<em>'+n+'</em>':'')+'</div><div class="nipb">'+
  X.map(e=>'<button type="button" class="nipr" data-pkxe="'+esc(e.id)+'"><b>'+esc(pkNum(e.n))+' '+esc(e.u||"Stk")+'</b><span>'+esc(pkXName(e))+(e.a?' <small style="display:inline">'+esc(e.a)+'</small>':'')+(e.why?'<small>Grund: '+esc(e.why)+'</small>':'')+
   '<small>'+esc(nmA(e,"by"))+', '+fmt(e.ts).slice(0,6)+' '+fmt(e.ts).slice(-5)+(e.z?' · bei Zusatz '+esc(e.z):'')+'</small></span><i>Ändern</i></button>').join("")+
  '<button class="pkxadd" type="button" id="pkxadd" data-pkxadd="">+ Material hinzufügen</button></div></section>'}
/* Kurztext für Abgleich, Excel, Mail */
const nipTx=n=>pkNum(n)+" zusätzlich mitgegeben (nicht im Packschein)";
