/* Test 1.260: Titel Chef → Projektleiter Übersicht; Rechte st_s / st_p für die Statistik */
const {chromium}=require("playwright"),fs=require("fs"),S=(process.env.SP||"/tmp")+"/",J=o=>JSON.stringify(o),T=Date.now(),day=864e5;
const pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0}),B={au_b:true,au_s:true,jv_s:true,pk_b:true,pk_s:true,def_s:true,inf_s:true,ret_s:true};
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
const mk=(tit,x,rl)=>[{col:"titel",id:"chef",data:{name:"Chef",o:1,r:{...B,...(tit==="chef"?x:{})}}},{col:"titel",id:"projektleiter",data:{name:"Projektleiter",o:2,r:{...B,...(tit==="projektleiter"?x:{})}}},{col:"titel",id:"lagerleiter",data:{name:"Lagerleitung",o:3,r:{...B,...(tit==="lagerleiter"?x:{})}}},{col:"titel",id:"werkstatt",data:{name:"Werkstatt",o:4,r:{...B,...(tit==="werkstatt"?x:{})}}},
 {col:"rolle",id:"u1",data:{t:tit}},{col:"pack",id:"P1",data:{ord:"260100001",ps:"P1",ev:"Gala A",pl:"Heinz Tester",db:T,de:T+3*day,pos:[pos("1",10,"Schuko 20m","1081")],by:"u1",t:T-day}},{col:"packh",id:"P1",data:{h_1:{ok:true,by:"u1",t:T},fin:{by:"u1",t:T}}},
 {col:"retour",id:"r1",data:{ev:"Gala A",ord:"260100001",by:"u1",t:T,closed:true,art:"teil",closedT:T,closedBy:"u1",itemsJson:"{}"}}].concat(rl?[{col:"rlog",id:"l1",data:{t:T,rid:"r1",k:"1081",name:"Schuko 20m",d:3,by:"u1"}}]:[]);
(async()=>{const b=await chromium.launch();
 const run=async(n,docs,role,fn)=>{const ctx=await b.newContext({viewport:{width:390,height:900}}),p=await ctx.newPage(),E=[];p.on("pageerror",e=>E.push(e.message));const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]",()=>"const T={docs:"+J(docs)).replace('role:"admin"','role:"'+role+'"');
  await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
  await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,420);await p.waitForTimeout(400);console.log("== "+n);await fn(p);ok("keine JS-Fehler",!E.length,J(E));await ctx.close()};
 const jv=async p=>{await p.evaluate(()=>{view="jarvis";draw()});await p.waitForTimeout(400);return p.textContent("#t")};
 const opt=p=>p.$$eval("#stm option",o=>o.map(x=>x.value).join());
 await run("Chef mit beiden Rechten",mk("chef",{st_s:true,st_p:true},1),"user",async p=>{ok("Kachel Projektleiter Übersicht",/Projektleiter Übersicht/.test(await p.textContent("#app"))&&!/Lager Übersicht/.test(await p.textContent("#app")));
  ok("Ansicht",await jv(p)==="Projektleiter Übersicht");ok("Zeile Statistik genau 1×",(await p.$$("#jvst")).length===1);await p.screenshot({path:S+"chef.png",fullPage:true});
  await p.click("#jvst");await p.waitForTimeout(400);ok("Statistik offen, mit Personen",/herp,wegp/.test(await opt(p)));await p.selectOption("#stm","wegp");await p.waitForTimeout(700);ok("Weggeräumt 3",(await p.textContent(".stbig")).trim()==="3")});
 await run("Chef, SQL fehlt",mk("chef",{st_s:true,st_p:true},0),"user",async p=>{await jv(p);await p.click("#jvst");await p.waitForTimeout(300);await p.selectOption("#stm","wegp");await p.waitForTimeout(700);ok("Hinweis noch nicht freigegeben",/noch nicht freigegeben/.test(await p.textContent(".strows")))});
 await run("Lagerleitung ohne Recht",mk("lagerleiter",{}),"user",async p=>{ok("Lager Übersicht",!/Projektleiter/.test(await jv(p)),await p.textContent("#t"));ok("keine Zeile",!(await p.$("#jvst")));await p.evaluate(()=>go("stat"));await p.waitForTimeout(300);ok("gesperrt",/fehlt dir das Recht/.test(await p.textContent("#app")))});
 await run("Lagerleitung nur Sehen",mk("lagerleiter",{st_s:true}),"user",async p=>{await p.evaluate(()=>{stS.m="herp"});await jv(p);await p.click("#jvst");await p.waitForTimeout(300);const o=await opt(p);ok("ohne Personen",!/herp|wegp/.test(o)&&/auf/.test(o),o)});
 await run("Werkstatt",mk("werkstatt",{st_s:true}),"user",async p=>{ok("Werkstatt Übersicht",/Werkstatt/.test(await jv(p)));ok("Zeile",(await p.$$("#jvst")).length===1)});
 await run("Admin: Häkchen",mk("",{}),"admin",async p=>{await jv(p);ok("Admin sieht Zeile",(await p.$$("#jvst")).length===1);await p.evaluate(()=>go("users"));await p.waitForTimeout(500);
  const q='[data-tbox="chef"] [data-k="',get=()=>p.evaluate(()=>TIT.chef.r);await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));
  await p.click(q+'st_p"]');await p.waitForTimeout(500);let r=await get();ok("Mit Personen setzt Sehen mit",r.st_p&&r.st_s&&r.jv_s);await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));
  await (await p.$('[data-tbox="chef"]')).screenshot({path:S+"strecht.png"});ok("Zusammenfassung",/Statistik: sehen, mit Personen/.test(await p.textContent("#app")));
  await p.click(q+'st_s"]');await p.waitForTimeout(500);r=await get();ok("Sehen weg nimmt Personen weg",!r.st_p&&!r.st_s)});
 console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
