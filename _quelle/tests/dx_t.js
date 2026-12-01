/* Test 1.207: Dispo-Ende manuell ändern (SP = Ordner mit fakesb.js) */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5;
const seed=[
 {col:"pack",id:"A",data:{ord:"260130001",ps:"14402",ev:"Gala Wien 2026",pl:"Max Muster",db:now-9*day,de:now-3*day,pos:[{p:"1",n:4,u:"Stk",t:"Verteiler 63A",a:"1048",f:0}],by:"u1",t:now-10*day}},
 {col:"packh",id:"A",data:{c:1,h_1:{ok:true,by:"u1",t:1},fin:{by:"u1",t:now-9*day}}}];
(async()=>{const b=await chromium.launch();let fail=0;const ok=(t,c,x)=>{if(!c)fail++;console.log((c?"OK   ":"FEHLT")+" "+t+(x!==undefined?" → "+x:""))};const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message+" "+(e.stack||"").split("\n").slice(1,3).join(" ")));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 ok("Dispo abgelaufen vorher",await p.evaluate(()=>pkGroups().over.some(x=>x.id==="A")));
 await p.evaluate(()=>{view="jarvis";jvTab="over";draw()});await p.waitForTimeout(400);
 ok("Lager Übersicht: Knopf unter der Zeile",await p.evaluate(()=>!!document.querySelector('.dxjv [data-dxp="A"]')));
 await p.click('.dxjv [data-dxp="A"]');await p.waitForTimeout(200);
 ok("Dialog offen",!!(await p.$(".dxov #dxd")));
 const nd=await p.evaluate(()=>{const d=new Date(Date.now()+5*864e5);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")});
 await p.fill("#dxd",nd);await p.click("#dxok");ok("Grund ist Pflicht",/warum/.test(await p.textContent("#dxerr")));await p.click('[data-dxc="Laut PL verlängert"]');await p.click("#dxok");await p.waitForTimeout(500);
 ok("Dialog zu",!(await p.$(".dxov")));
 ok("nicht mehr abgelaufen",await p.evaluate(()=>!pkGroups().over.some(x=>x.id==="A")));
 ok("p.de = neues Datum",await p.evaluate(nd=>{const P=packs.find(x=>x.id==="A");const d=new Date(P.de);return d.getDate()===+nd.slice(8)},nd));
 await p.evaluate(()=>{curPack="A";view="packopen";draw()});await p.waitForTimeout(400);
 let t=await p.textContent(".pkhead");ok("Packliste: Hinweis mit Grund und Name",/von Hand geändert/.test(t)&&/Laut PL verlängert/.test(t),t.slice(0,200));
 ok("Packliste: Knopf",!!(await p.$('.pkhead [data-dxp="A"]')));
 await p.screenshot({path:S+"dx_pk.png"});
 await p.evaluate(()=>{curAuf="o:260130001";view="auftr";draw()});await p.waitForTimeout(400);
 t=await p.textContent("#app");ok("Auftrags-Seite: Hinweis + Verlauf",/von Hand geändert/.test(t)&&/Dispo-Ende geändert:/.test(t));
 await p.screenshot({path:S+"dx_af.png",fullPage:true});
 await p.evaluate(()=>{curAu="A";view="auopen";draw()});await p.waitForTimeout(400);
 t=await p.textContent("#app");ok("Meine Aufträge: Zeitleiste",/Dispo-Ende geändert/.test(t));
 /* neuer Packschein hochgeladen → PDF gilt wieder */
 await p.evaluate(()=>{const P=packs.find(x=>x.id==="A");P.mod={by:"u1",t:Date.now()+1000};dxFix()});
 ok("nach neuem Packschein gilt wieder die PDF",await p.evaluate(()=>pkGroups().over.some(x=>x.id==="A")));
 ok("keine JS-Fehler",!errs.length,J(errs));
 console.log(fail?"FEHLER: "+fail:"ALLES OK");await b.close()})();
