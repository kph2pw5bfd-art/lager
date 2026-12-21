/* Test 1.226: manueller Artikel aus der Packliste mit epirent-Nummer (nicht in der Artikelliste) zählt im Abgleich */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5;
const seed=[{col:"pack",id:"A",data:{ord:"260100009",ps:"A9",ev:"Truss Test",pl:"Max Muster",db:now-3*day,de:now+day,pos:[{p:"1",n:2,u:"Stk",t:"Halbschelle Alu",a:"98765",f:0},{p:"2",n:1,u:"Stk",t:"Rollwagen",a:"",f:0}],by:"u1",t:now-4*day}},
 {col:"retour",id:"r1",data:{ev:"Truss Test",ord:"260100009",by:"u1",t:now,closed:false,itemsJson:J({"M:halbschellealu":{nr:"",name:"Halbschelle Alu",g:"Manuell",q:2,manual:true},"M:rollwagen":{nr:"",name:"Rollwagen",g:"Manuell",q:1,manual:true}})}}];
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:800,height:900}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(400,450);await p.waitForTimeout(400);
 const L=await p.evaluate(()=>abgBal(packs.find(x=>x.id==="A")).L.map(e=>[e.name,e.soll,e.back]));
 const hs=L.find(e=>e[0]==="Halbschelle Alu");ok("Halbschelle Alu: 2 von 2 zurück (alter Eintrag ohne Nummer)",hs&&hs[2]===2,J(L));
 ok("keine doppelte Zeile",L.filter(e=>e[0]==="Halbschelle Alu").length===1);
 ok("Rollwagen weiter ok",(L.find(e=>e[0]==="Rollwagen")||[])[2]===1);
 ok("keine JS-Fehler",!errs.length,J(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
