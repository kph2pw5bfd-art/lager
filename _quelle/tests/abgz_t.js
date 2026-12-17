/* Test 1.222: Recht „Zuordnen“ */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5,pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0});
const seed=[{col:"pack",id:"A",data:{ord:"260100001",ps:"A1",ev:"Fest A",pl:"Max Muster",db:now-5*day,de:now-day,pos:[pos("1",2,"Schuko 20m","1081")],by:"u1",t:now-6*day}},
 {col:"pack",id:"B",data:{ord:"260100002",ps:"B1",ev:"Fest B",pl:"Max Muster",db:now-5*day,de:now-day,pos:[pos("1",3,"Schuko 20m","1081")],by:"u1",t:now-6*day}},
 {col:"retour",id:"r1",data:{ev:"Fest A",ord:"260100001",by:"u1",t:now,closed:true,art:"end",closedT:now,closedBy:"u1",itemsJson:J({"1081":{nr:"1081",name:"Schuko 20m",q:5}})}},
 {col:"titel",id:"tl",data:{name:"Lagerarbeiter",o:1,r:{jv_s:true,pk_s:true,pk_b:true,ret_s:true,ret_b:true,abg_p:true}}},{col:"rolle",id:"u1",data:{t:"tl"}}];
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
async function run(b,admin){const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 let fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));if(!admin)fk=fk.replace('role:"admin"','role:"user"');
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>go("abgzv"));await p.waitForTimeout(400);
 const n=await p.evaluate(()=>document.querySelectorAll("[data-zuo],[data-zoth]").length),h=!!(await p.$(".zrno"));
 if(admin){ok("Admin: Zuordnen-Knöpfe da",n>0&&!h,n);
  await p.evaluate(()=>{window.ask=(q,y)=>y()});await p.click("[data-zuo]");await p.waitForTimeout(500);
  const z=await p.evaluate(()=>[ABZ.length,abgBal(packs.find(x=>x.id==="B")).L[0].back]);ok("zugeordnet: B bekommt 3",z[0]===1&&z[1]===3,JSON.stringify(z));
  await p.evaluate(()=>go("abgzv"));await p.waitForTimeout(300);await p.click("[data-zundo]");await p.waitForTimeout(500);
  const u=await p.evaluate(()=>[ABZ.length,!!ABZ[0].undone,abgBal(packs.find(x=>x.id==="B")).L[0].back]);ok("rückgängig: bleibt gespeichert, zählt nicht",u[0]===1&&u[1]&&u[2]===0,JSON.stringify(u));
  await p.evaluate(()=>{curPack="B";go("pkabg")});await p.waitForTimeout(400);
  ok("Verlauf: durchgestrichen + rückgängig gemacht",!!(await p.$(".abgev.undo"))&&/rückgängig gemacht von/.test(await p.textContent("#app")));await p.screenshot({path:S+"undo.png",fullPage:true})}else{ok("Lagerarbeiter ohne Recht: keine Knöpfe + Hinweis",n===0&&h,n);await p.screenshot({path:S+"abgz.png"})}
 ok((admin?"Admin":"User")+": keine JS-Fehler",!errs.length,J(errs));await ctx.close()}
(async()=>{const b=await chromium.launch();await run(b,true);await run(b,false);console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
