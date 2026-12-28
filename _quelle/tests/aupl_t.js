/* 1.251: Aufträge nach Projektleiter. SEED=/pfad.json für echte Daten */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";
const day=864e5,now=Date.now(),J=JSON.stringify,P=(id,pl,ev,a,b,x)=>({col:"pack",id,data:{ord:"27"+id,ps:id,ev,pl,db:now+a*day,de:now+b*day,pos:[{p:"1",n:5,u:"Stk",t:"Schuko 20m",a:"1081",f:0}],by:"u1",t:now+a*day,...x}});
const R=(id,o,art,q)=>({col:"retour",id,data:{ev:"x",ord:"27"+o,by:"u1",t:now,closed:true,art,closedT:now,closedBy:"u1",itemsJson:J({"1081":{nr:"1081",name:"Schuko 20m",q}})}});
const seed=process.env.SEED?JSON.parse(fs.readFileSync(process.env.SEED)):[P("001","Stefan Hammer","Markt A",-9,-2),P("002","Hammer Stefan","Markt B",-9,-1),R("r2","002","end",3),P("003","Stefan Hammer","Fertig",-9,-1),R("r3","003","end",5),P("004","Werner Sperger","Kommt",5,9),P("005","","Ohne",-1,3)];
(async()=>{const b=await chromium.launch();let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 let fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]",()=>"const T={docs:"+J(seed));
 await p.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});if(u.includes("pdf-lib"))return r.fulfill({body:fs.readFileSync("/opt/npm-tools/node_modules/pdf-lib/dist/pdf-lib.min.js"),contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(3000);await p.evaluate(()=>{view="start";go("au")});await p.waitForTimeout(300);await p.click("#aplgo");await p.waitForTimeout(300);
 const d=await p.evaluate(()=>aplData().map(g=>[g.nm,g.L.length,g.S]));console.log("   ",J(d));
 if(!process.env.SEED){ok("Gruppen, Name egal in welcher Reihenfolge, Erledigte raus",d.length===3&&d[0][1]===2&&d[0][2].over===1&&d[0][2].miss===1);ok("kommt noch",d[1][2].soon===1);ok("ohne Projektleiter zuletzt",d[2][0]==="Ohne Projektleiter")}
 const lauf=await p.evaluate(()=>{auf="lauf";auq="";const L=auList();return L.mine.length+L.rest.length});ok("gleiche Anzahl wie „Meine Aufträge – Laufend“",lauf===d.reduce((a,x)=>a+x[1],0),lauf);
 await p.screenshot({path:S+"aupl1.png"});await p.click('[data-apl="0"]');await p.waitForTimeout(200);ok("aufgeklappt",(await p.$$("[data-aplo]")).length===d[0][1]);await p.screenshot({path:S+"aupl2.png"});
 ok("nichts ragt seitlich raus",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click("[data-aplo]");await p.waitForTimeout(300);ok("öffnet Auftrag",await p.evaluate(()=>view==="auopen"));await p.click("#bk");await p.waitForTimeout(300);ok("zurück: noch aufgeklappt",await p.evaluate(()=>view==="aupl"&&!!document.querySelector("[data-aplo]")));
 const pdf=await p.evaluate(async()=>Array.from(await aplPdf()));fs.writeFileSync(S+"aupl.pdf",Buffer.from(pdf));ok("PDF",pdf.length>1500,pdf.length);
 await p.evaluate(()=>go("jarvis"));await p.waitForTimeout(400);await p.click("#jvapl");await p.waitForTimeout(200);ok("Zeile in „Berichte und Listen“",await p.evaluate(()=>view==="aupl"));
 ok("ohne Recht gesperrt",await p.evaluate(()=>{const c=can;can=k=>k==="au_s"?false:c(k);const h=berCard();view="aupl";draw();const v=view;can=c;return !/jvapl/.test(h)&&v==="start"}));
 ok("keine JS-Fehler",!errs.length,errs.join());console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
