/* 1.249: schneller Start – Reihenfolge, kein doppeltes Laden, Nachholen verpasster Änderungen, Bibliotheken bei Bedarf, Zeiten im Fehler-Melder.
   Vergleich mit alter Fassung: ALT=/pfad/index.html */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";
(async()=>{const b=await chromium.launch();let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
 const now=Date.now(),seed=[{col:"pack",id:"P1",data:{ord:"270001",ps:"P1",ev:"Test",pl:"A B",db:now,de:now+864e5,pos:[{p:"1",n:2,u:"Stk",t:"Kabel",a:"1081",f:0}],by:"u1",t:now}},{col:"retour",id:"r1",data:{ev:"Test",ord:"270001",by:"u1",t:now}}];
 /* Netz nachstellen: jede Abfrage 150 ms, Verbindung nach 900 ms; Abfragen zählen */
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+JSON.stringify(seed))
  .replace("Q.prototype.then=function(res,rej){return Promise.resolve(this.run()).then(res,rej)}","window.__n=[];Q.prototype.then=function(res,rej){window.__n.push([Math.round(performance.now()),this.tab,this.rng?'voll':this.op]);return new Promise(r=>setTimeout(()=>r(this.run()),150)).then(res,rej)}")
  .replace('cb("SUBSCRIBED"),10)','cb("SUBSCRIBED"),window.__sub||900)');
 const XL=[];const open=async(html,o={})=>{const ctx=await b.newContext({viewport:{width:1000,height:900}});const p=await ctx.newPage();p.errs=[];p.libs=[];p.on("pageerror",e=>p.errs.push(e.message));if(o.init)await p.addInitScript(o.init);
  await ctx.route("**/*",async r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync(html),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});
   const m=/exceljs|zxing|barcode-detector/.exec(u);if(m){p.libs.push(m[0]);await new Promise(x=>setTimeout(x,o.lib||600));if(o.fail)return r.abort();return r.fulfill({contentType:"text/javascript",body:m[0]==="exceljs"?"window.ExcelJS={ok:1}":m[0]==="zxing"?"window.ZXing={ok:1}":"window.BarcodeDetector=window.BarcodeDetector||function(){}"})}return r.fulfill({status:404,body:""})});
  const t=Date.now();await p.goto("https://app.test/",{waitUntil:"commit"});await p.waitForFunction(()=>typeof packs!=="undefined"&&packs.length>0,null,{timeout:15000,polling:20});p.ms=Date.now()-t;return p};
 const NEU="/home/claude/gh/index.html";
 if(process.env.ALT){const a=await open(process.env.ALT);await a.waitForTimeout(3000);console.log("   alt: Aufträge nach",a.ms,"ms,",await a.evaluate(()=>__n.filter(x=>x[2]==="voll").length),"volle Abfragen")}
 const p=await open(NEU);const early=p.libs.slice();
 ok("Aufträge da, ohne Excel/Scanner geladen",!early.length,p.ms+" ms "+early);
 await p.waitForTimeout(2200);const n=await p.evaluate(()=>__n);const voll=n.filter(x=>x[2]==="voll").length,cols=await p.evaluate(()=>performance.now()&&1);
 console.log("   neu:",voll,"volle Abfragen");ok("nicht doppelt geladen",voll<=30,voll);
 ok("Retourscheine da",await p.evaluate(()=>rets.length===1));
 await p.waitForTimeout(4500);ok("danach im Hintergrund geladen",await p.evaluate(()=>!!window.ExcelJS&&!!window.ZXing),p.libs.join());ok("je nur einmal",new Set(p.libs).size===p.libs.length);ok("keine JS-Fehler",!p.errs.length,p.errs.join("|"));
 /* Änderung zwischen Laden und Verbinden */
 const q=await open(NEU,{init:()=>{window.__sub=2500}});
 await q.evaluate(()=>{const r=__T.docs.find(x=>x.id==="P1");r.data={...r.data,ev:"Geändert"};r.updated_at=new Date().toISOString();__T.docs.push({col:"pack",id:"P2",updated_at:new Date().toISOString(),data:{...r.data,ps:"P2",ord:"270002"}})});
 await q.waitForTimeout(3200);ok("Zwischendurch Geändertes nachgeholt",await q.evaluate(()=>packs.length===2&&packs.find(x=>x.id==="P1").ev==="Geändert"),await q.evaluate(()=>packs.map(x=>x.id+":"+x.ev).join()));
 /* Excel sofort nach dem Start */
 const x=await open(NEU);ok("Excel bei Bedarf sofort",await x.evaluate(async()=>{await libXl();return !!window.ExcelJS}));ok("Scanner bei Bedarf sofort",await x.evaluate(async()=>{await libScan();return !!(window.ZXing&&window.BarcodeDetector)}));
 /* Laden scheitert → später nochmal möglich */
 const y=await open(NEU,{fail:1});const c0=await y.evaluate(async()=>{await libXl();return !!window.ExcelJS});await y.evaluate(()=>libXl());ok("Fehlschlag blockiert nicht, neuer Versuch",!c0&&y.libs.filter(z=>z==="exceljs").length===2,y.libs.join());
 /* gesperrter Benutzer */
 const w=await (async()=>{const ctx=await b.newContext();const p=await ctx.newPage();await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync(NEU),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk.replace('role:"admin",active:true','role:"user",active:false'),contentType:"text/javascript"});return r.fulfill({status:404,body:""})});await p.goto("https://app.test/");await p.waitForTimeout(1500);
  const t1=await p.textContent("#app");await p.evaluate(()=>{__T.profiles[0].active=true});await p.click("#wr");await p.waitForTimeout(1500);return[/nicht freigegeben/.test(t1),await p.evaluate(()=>packs.length)]})();ok("gesperrt → Warteseite, nach Freigabe geht es weiter",w[0]&&w[1]===1,w.join());
 /* Fehler-Melder */
 const z=await open(NEU,{init:()=>{const o=performance.now.bind(performance);performance.now=()=>o()+4000}});await z.waitForTimeout(6000);
 await z.evaluate(()=>{__T.docs.push({col:"errlog",id:"alt1",data:{t:Date.now()-1e6,msg:"Langsames Laden: 5,6 s bis die Aufträge da waren (67 Aufträge)",src:"start",line:6,stack:"",view:"start",appv:"1.247",ua:"iPhone",by:"u1"}},{col:"errlog",id:"alt2",data:{t:Date.now()-2e6,msg:"Echter Fehler",src:"x",line:6,stack:"abc",view:"start",appv:"1.247",ua:"iPhone",by:"u1"}});ERRL=null;view="errlog";draw()});await z.waitForTimeout(700);
 const cards=await z.$$eval("#app section.card",l=>l.map(c=>c.innerText));ok("Langsames Laden in einer Karte",cards.length===2,cards.map(c=>c.slice(0,330)).join(" ## "));
 ok("Schritte dabei",/Programm starten .*Anmeldung prüfen .*Profil .*Aufträge/.test(cards.join()));await z.screenshot({path:S+"errslow.png"});
 console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
