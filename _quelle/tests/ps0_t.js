/* Test 1.209: Packscheinnummer 0 – nicht mit anderem „0“-Packschein verwechseln */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";
const now=Date.now(),day=864e5,pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0});
const seed=[{col:"pack",id:"0",data:{ord:"260111100",ps:"0",ev:"Alter Auftrag",pl:"Heinz Tester",db:now+day,de:now+5*day,pos:[pos("1",3,"Schuko 20m","1081")],by:"u1",t:now-day}}];
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+JSON.stringify(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.evaluate(()=>{window.PK_FOPEN=true;window.MF_NOASK=true});await p.waitForTimeout(900);await p.mouse.click(195,420);await p.waitForTimeout(500);
 const up=async P=>{await p.evaluate(P=>{window.pkRead=async()=>P;pkUpload([{name:"x.pdf"}])},P);await p.waitForTimeout(400)};
 await up({ord:"260222200",ps:"0",ev:"Neuer Auftrag",pl:"Max Muster",db:now+2*day,de:now+6*day,pos:[pos("1",5,"Kabel CEE 32A 25m","1097")]});
 const t=await p.evaluate(()=>[...document.querySelectorAll(".ov")].map(o=>o.innerText).join(" | "));
 ok("kein „Packschein schon da / ersetzen“",!/schon da|ersetzt|Ersetzen/.test(t),t.slice(0,160));
 ok("Fenster „Packliste erkannt“",/Packliste erkannt/.test(t));
 await p.evaluate(()=>{const b=[...document.querySelectorAll(".ov button")].find(x=>/Speichern|Übernehmen|Hochladen|OK/i.test(x.textContent));b&&b.click()});await p.waitForTimeout(500);
 const r=await p.evaluate(()=>packs.map(x=>[x.id,x.ord,x.ps,x.ev]));
 ok("alter Auftrag unverändert",r.some(x=>x[0]==="0"&&x[3]==="Alter Auftrag"),JSON.stringify(r));
 ok("neuer Auftrag eigene Packliste",r.some(x=>x[1]==="260222200"&&x[0]==="A260222200"&&x[2]===""),JSON.stringify(r));
 /* zweiter Packschein Nr. 0 zum neuen Auftrag → Vergleich (kein Überschreiben) */
 await up({ord:"260222200",ps:"0",ev:"Neuer Auftrag",pl:"Max Muster",db:now+2*day,de:now+6*day,pos:[pos("1",2,"Verteiler 3-fach","1026")]});
 const t2=await p.evaluate(()=>[...document.querySelectorAll(".ov")].map(o=>o.innerText).join(" | "));
 ok("zweiter Nr.-0-Packschein: Vergleich mit Zusatz-Wahl",/zu Auftrag 260222200 erkannt/.test(t2)&&/Zusatz/.test(t2),t2.slice(0,200));
 ok("keine JS-Fehler",!errs.length,JSON.stringify(errs));
 console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
