/* Test 1.227: Info zum Herrichten nachträglich pro Zusatz */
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
 await p.click('[data-pkfg="z14460"]');await p.waitForTimeout(200);
 ok("Menüpunkt da",!!(await p.$('[data-pkzhi="14460"]')));await p.click('[data-pkzhi="14460"]');await p.waitForTimeout(200);
 ok("Dialog zeigt Zusatz",/Zusatz 14460/.test(await p.textContent(".ov")));await p.fill("#pkhit","Stative bitte mit Bodenplatte");await p.click("#pkhio");await p.waitForTimeout(500);
 const h=await p.evaluate(()=>Object.entries(pkH(packs.find(x=>x.id==="A"))).filter(([k])=>/^hi_/.test(k)).map(([k,v])=>v));
 ok("gespeichert mit z=14460",h.length===1&&h[0].z==="14460"&&/Bodenplatte/.test(h[0].txt),JSON.stringify(h));
 ok("Info im Block von Zusatz 14460",await p.evaluate(()=>{const s=document.querySelector('section[data-pkf="z14460"] .pkhiin');return !!s&&/Bodenplatte/.test(s.textContent)}));
 ok("nicht mehr oben im gemeinsamen Kasten",await p.evaluate(()=>![...document.querySelectorAll(".pkhi:not(.pkhiin)")].some(b=>/Bodenplatte/.test(b.textContent))));
 await p.screenshot({path:S+"pkzhi.png",fullPage:true});
 await p.click('[data-hiz="14460"]');await p.waitForTimeout(200);ok("+ Weitere Info im Zusatz → Dialog für Zusatz",/Zusatz 14460/.test(await p.textContent(".ov")));
 ok("keine JS-Fehler",!errs.length,JSON.stringify(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
