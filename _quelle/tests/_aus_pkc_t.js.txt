/* Test 1.224: Packliste mit Zusätzen – Eine Liste für alles (pkc.js) */
const {chromium}=require("playwright");let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5,pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0});
const seed=[{col:"pack",id:"A",data:{ord:"260100001",ps:"14402",ev:"Weihnachtsmarkt Halbturn 2026",pl:"Max Muster",db:now,de:now+9*day,pos:[pos("1",10,"Schuko 25m","1082"),pos("2",4,"Verteiler Schuko 3-fach Gummi","1026"),pos("3",2,"125A Kabel 10m","1106"),pos("4",1,"Verteiler 125A Indu TV","2955"),pos("5",6,"32A Kabel 25m","1097")],
 zus:[{ps:"14460",v:2,t:now,by:"u1",pos:[pos("1",4,"Schuko 20m","1081"),pos("2",2,"Strahlenheizung 2500W","5066")]},{ps:"14481",v:2,t:now,by:"u1",pos:[pos("1",3,"Stativ Schwarz","3003"),pos("2",1,"63A Kabel 50m","1104")]}],by:"u1",t:now-day}},
 {col:"packh",id:"A",data:{c:1,h_1:{ok:true,by:"u1",t:1},h_2:{ok:true,by:"u1",t:1},h_3:{ok:true,by:"u1",t:1},h_4:{ok:true,by:"u1",t:1},h_5:{ok:true,by:"u1",t:1},fin:{by:"u1",t:now}}}];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:800,height:1280}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.evaluate(()=>{window.PK_FOPEN=true;window.MF_NOASK=true});await p.waitForTimeout(1200);await p.mouse.click(400,600);await p.waitForTimeout(400);
 await p.evaluate(()=>{document.querySelectorAll(".eov").forEach(o=>o.remove());curPack="A";view="packopen";draw()});await p.waitForTimeout(600);
 ok("3 Kacheln",(await p.$$(".pkct")).length===3);
 ok("Standard Noch offen: fertiger Hauptpackschein ausgeblendet",await p.evaluate(()=>getComputedStyle(document.querySelector('section[data-pkf="main"]')).display==="none"));
 ok("nur EIN sichtbarer Scan-Knopf",await p.evaluate(()=>[...document.querySelectorAll("[data-pkfscan]")].filter(b=>b.offsetParent).length===1));
 ok("keine Abschnitts-Filter sichtbar",await p.evaluate(()=>[...document.querySelectorAll(".pkfchips")].every(b=>!b.offsetParent)));
 ok("Hinweis ausgeblendet",/5 fertige Positionen ausgeblendet/.test(await p.textContent("#app")));
 await p.click('[data-pkcm="alle"]');await p.waitForTimeout(300);
 ok("Alle: Hauptpackschein sichtbar, klein/grau",await p.evaluate(()=>{const s=document.querySelector('section[data-pkf="main"]');return s.offsetParent&&s.classList.contains("pkc-fin")}));
 await p.click('[data-pkct="z14460"]');await p.waitForTimeout(300);
 ok("Kachel: nur Zusatz 14460",await p.evaluate(()=>[...document.querySelectorAll("section.pkf")].filter(s=>s.offsetParent).map(s=>s.dataset.pkf).join()==="z14460"));
 await p.click('.pkconly button');await p.waitForTimeout(300);ok("✕ hebt Filter auf",await p.evaluate(()=>[...document.querySelectorAll("section.pkf")].filter(s=>s.offsetParent).length===3));
 await p.evaluate(async()=>{const P=packs.find(x=>x.id==="A");const pt={};pkItems(P).forEach(o=>{if(o.z==="14460")pt[o.k]={ok:true,by:me,t:Date.now()}});await pkHSet(P,pt);packOpenView()});await p.waitForTimeout(300);
 ok("komplett → Abschließen",!!(await p.$('[data-pkcfin="z14460"]')));
 await p.click('[data-pkcfin="z14460"]');await p.waitForTimeout(500);ok("Zusatz abgeschlossen",await p.evaluate(()=>!!pkH(packs.find(x=>x.id==="A"))["zf_"+pkZK("14460")]));
 await p.screenshot({path:S+"pkc.png",fullPage:true});
 ok("ohne Zusatz: alte Ansicht",await p.evaluate(()=>{const P=packs.find(x=>x.id==="A");return pkcOn({...P,zus:[]})===false}));
 ok("keine JS-Fehler",!errs.length,JSON.stringify(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
