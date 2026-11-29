/* ===== Weihnachten & Silvester (1.177, Jürgen 15.11.; Vorschau https://claude.ai/artifact/NBpeBYbpz2MgLiagX9nPwF) =====
   Dezent: Weihnachten (1. Advent – 26.12.) ein bisschen Schnee + warm-weiße Lichterkette + Christbaumkugeln (1.205) im blauen Kopfbalken,
   Silvester (27.12. – 6.1.) im Kopfbalken aufsteigende weiße Striche mit Funkenstern. Startbild: unverändert + Schnee bzw. Striche (splashpatch.py).
   Nichts sonst wird bunt. Einstellungen → Schalter „Weihnachten & Silvester“ (pro Gerät, Standard an = automatisch). Druckstation ohne Deko.
   Gemeinsame Zeitraum-Regel: tpcSeason() (steht auch im Startbild-Skript). */
if(typeof window.tpcSeason!=="function")window.tpcSeason=function(d){d=d||new Date();var y=d.getFullYear(),m=d.getMonth(),t=d.getDate();
 if((m===11&&t>=27)||(m===0&&t<=6))return "s";var x=new Date(y,11,24),a1=new Date(y,11,24-x.getDay()-21);
 if(d>=a1&&(m===10||(m===11&&t<=26)))return "w";return ""};
PREF_DEF.xmas=true;
function xmOn(){try{if(localStorage.getItem("tpc_druckst")==="1")return ""}catch(e){}return pref("xmas")?tpcSeason():""}
function xmApply(force){const h=document.querySelector("header");if(!h)return;let el=h.querySelector(".xdeco");const k=xmOn();
 if(!k){if(el)el.remove();return}
 if(el&&el.dataset.k===k&&!force)return;if(el)el.remove();
 const H=Math.max(48,h.offsetHeight||60);el=document.createElement("div");el.className="xdeco";el.dataset.k=k;el.setAttribute("aria-hidden","true");
 let seed=7;const r=()=>{seed=(seed*9301+49297)%233280;return seed/233280};let x="";
 if(k==="w"){for(let i=0;i<10;i++)x+='<i class="xfl" style="left:'+Math.round(r()*100)+'%;width:'+(2+Math.round(r()*2))+'px;height:'+(2+Math.round(r()*2))+'px;opacity:'+(.35+r()*.35).toFixed(2)+';animation-duration:'+(7+r()*6).toFixed(1)+'s;animation-delay:'+(-r()*12).toFixed(1)+'s"></i>';
  const KB=[[34,.30,"#e9c46a"],[44,.52,"#c9ced8"],[53,.22,"#b8323a"],[62,.44,"#e9c46a"],[71,.28,"#c9ced8"]];
  KB.forEach((k,i)=>{const L=Math.max(10,Math.round(H*k[1])),c=k[2];
   x+='<i class="xkb" style="left:'+k[0]+'%;display:none;animation-duration:'+(5+i*.7).toFixed(1)+'s;animation-delay:'+(-i*1.3).toFixed(1)+'s"><svg width="18" height="'+(L+18)+'" viewBox="0 0 18 '+(L+18)+'"><path d="M9 0V'+(L+1)+'" stroke="#c9d3e6" stroke-width="1" opacity=".7"/><rect x="6.5" y="'+L+'" width="5" height="3.2" rx="1" fill="#d9c27a"/><circle cx="9" cy="'+(L+10)+'" r="7" fill="'+c+'"/><circle cx="9" cy="'+(L+10)+'" r="7" fill="url(#xmk)"/><ellipse cx="6.6" cy="'+(L+7.6)+'" rx="2" ry="1.4" fill="#fff" opacity=".55"/></svg></i>'});
  x+='<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="xmk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs></svg>';
  const W=Math.max(320,h.offsetWidth||400),n=Math.max(4,Math.round(W/52)),sp=W/n;let wire="M-2 4",b1="",b2="";
  for(let i=0;i<n;i++){const x0=i*sp,xm=x0+sp/2,x1=x0+sp;wire+=" Q"+xm.toFixed(1)+" 18 "+x1.toFixed(1)+" 4";
   const by=11,c='<g transform="translate('+xm.toFixed(1)+' '+by+')"><circle cy="6" r="9" fill="url(#xmh)"/><rect x="-1.6" y="-1" width="3.2" height="3" rx=".6" fill="#0d2550"/><ellipse cy="6" rx="3" ry="4" fill="#ffd98c"/><ellipse cy="5.4" rx="1.4" ry="2" fill="#fff6dc"/></g>';if(i%2)b2+=c;else b1+=c}
  wire+=" L"+(W+2)+" 4";
  x+='<svg class="xli" width="'+W+'" height="26" viewBox="0 0 '+W+' 26"><defs><radialGradient id="xmh"><stop offset="0" stop-color="#ffcf70" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><path d="'+wire+'" fill="none" stroke="#0d2550" stroke-width="1.8" stroke-linecap="round"/><g class="xlg">'+b1+'</g><g class="xlg xlg2">'+b2+'</g></svg>'}
 else{for(let i=0;i<3;i++){const p=Math.round(10+i*38+r()*8),d=(4+r()*2).toFixed(1),w=(-r()*5).toFixed(1);
  x+='<i class="xrk" style="left:'+p+'%;animation-duration:'+d+'s;animation-delay:'+w+'s"><svg width="14" height="46" viewBox="0 0 14 46"><path d="M7 2V44" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg></i>'+
   '<i class="xbu" style="left:calc('+p+'% - 17px);animation-duration:'+d+'s;animation-delay:'+w+'s"><svg width="48" height="48" viewBox="0 0 34 34"><g stroke="#fff3c4" stroke-width="1.5" stroke-linecap="round"><path d="M17 2v7M17 25v7M2 17h7M25 17h7M6.4 6.4l5 5M22.6 22.6l5 5M27.6 6.4l-5 5M11.4 22.6l-5 5"/></g></svg></i>'}}
 el.innerHTML=x+'<style>.xdeco{--xr:-'+(H-4)+'px;--xf:'+(H+12)+'px}.xdeco .xbu{top:'+Math.round(H*.35-30)+'px}</style>';
 h.insertBefore(el,h.firstChild);requestAnimationFrame(xmKbPos)}
/* Kugeln nur in der freien Fläche zwischen Titel und Logo (Titel ändert sich beim Blättern) */
function xmKbPos(){const h=document.querySelector("header"),K=h&&[...h.querySelectorAll(".xdeco .xkb")];if(!K||!K.length)return;
 const hr=h.getBoundingClientRect(),t=h.querySelector("#t"),w=h.querySelector("#who"),lg=h.querySelector(".logo");
 let L=hr.left+16;[t,w].forEach(e=>{if(e&&e.offsetParent){const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();if(b.width)L=Math.max(L,b.right+16)}});
 let R=hr.right-16;if(lg&&lg.offsetParent){const b=lg.getBoundingClientRect();if(b.width)R=Math.min(R,b.left-10)}
 const n=Math.max(0,Math.min(K.length,Math.floor((R-L)/38)));const st=n?(R-L)/n:0;
 K.forEach((k,i)=>{if(i<n){k.style.display="";k.style.left=Math.round(L-hr.left+st*(i+.5)-9)+"px"}else k.style.display="none"})}
(function(){let o=null;const go=()=>{const t=document.querySelector("header #t");if(!t)return setTimeout(go,500);o=new MutationObserver(()=>requestAnimationFrame(xmKbPos));o.observe(t,{childList:true,characterData:true,subtree:true});const w=document.querySelector("header #who");if(w)o.observe(w,{childList:true,characterData:true,subtree:true})};go()})();
function xmPrefBlock(){return tpcSeason()?prefRow("xmas","Weihnachten &amp; Silvester","Etwas Schnee und Lichterkette bzw. Raketen im Kopfbalken (1. Advent bis 6. Jänner)"):prefRow("xmas","Weihnachten &amp; Silvester","Vom 1. Advent bis 6. Jänner etwas Deko im Kopfbalken")}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest('[data-pref="xmas"]'))setTimeout(()=>xmApply(true),0)});
(function(){try{const st=document.createElement("style");st.textContent=
'header .xdeco{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}header>*:not(.xdeco){position:relative;z-index:1}'+
'@keyframes xmfall{0%{transform:translateY(-10px)}100%{transform:translateY(var(--xf))}}@keyframes xmrise{0%{transform:translateY(0);opacity:0}10%{opacity:1}55%{transform:translateY(var(--xr));opacity:1}62%,100%{transform:translateY(var(--xr));opacity:0}}'+
'@keyframes xmpop{0%,55%{opacity:0;transform:scale(.3)}62%{opacity:1;transform:scale(1)}80%,100%{opacity:0;transform:scale(1.3)}}@keyframes xmswing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes xmglow{0%,100%{opacity:1}50%{opacity:.5}}'+
'.xdeco .xfl{position:absolute;top:-8px;border-radius:50%;background:#fff;animation:xmfall linear infinite}.xdeco .xrk{position:absolute;bottom:-46px;line-height:0;animation:xmrise ease-out infinite}'+
'.xdeco .xbu{position:absolute;line-height:0;opacity:0;animation:xmpop ease-out infinite}.xdeco .xkb{position:absolute;top:0;line-height:0;transform-origin:9px 0;animation:xmswing ease-in-out infinite}.xdeco .xli{position:absolute;left:0;bottom:0;display:block}.xdeco .xlg{animation:xmglow 4s ease-in-out infinite}.xdeco .xlg2{animation-delay:-2s}'+
'@media (prefers-reduced-motion:reduce){.xdeco *{animation:none!important}.xdeco .xrk,.xdeco .xbu{display:none}}';document.head.appendChild(st)}catch(e){}})();
/* einschalten, sobald der Kopfbalken da ist; um Mitternacht/Zeitraum-Wechsel stündlich prüfen */
setTimeout(()=>xmApply(),300);setInterval(()=>xmApply(),3600e3);window.addEventListener("resize",()=>{clearTimeout(window.__xmR);window.__xmR=setTimeout(()=>xmApply(true),400)});
