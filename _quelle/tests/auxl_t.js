/* Test 1.208: Abgleich als Excel in „Meine Aufträge“ (PL ohne Packlisten-/Retourschein-Recht) */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5;
const seed=[
 {col:"pack",id:"A",data:{ord:"260130001",ps:"14402",ev:"Gala Wien 2026",pl:"Jürgen Hartmann",db:now-9*day,de:now-3*day,pos:[{p:"1",n:6,u:"Stk",t:"Schuko 20m",a:"1081",f:0}],by:"u1",t:now-10*day}},
 {col:"pack",id:"B",data:{ord:"260130002",ps:"14403",ev:"Fremder Auftrag",pl:"Heinz Tester",db:now-9*day,de:now+3*day,pos:[{p:"1",n:2,u:"Stk",t:"Schuko 20m",a:"1081",f:0}],by:"u1",t:now-10*day}},
 {col:"retour",id:"rT",data:{ev:"Gala Wien 2026",ord:"260130001",by:"u1",t:now-6*day,closed:true,art:"teil",closedT:now-6*day,closedBy:"u1",itemsJson:J({"1081":{nr:"1081",name:"Schuko 20m",g:"Kabel",q:4}})}},
 {col:"titel",id:"tpl",data:{name:"Projektleiter",o:6,r:{jv_s:true,au_s:true,au_b:true}}},{col:"rolle",id:"u1",data:{t:"tpl"}}];
(async()=>{const b=await chromium.launch();let fail=0;const ok=(t,c,x)=>{if(!c)fail++;console.log((c?"OK   ":"FEHLT")+" "+t+(x!==undefined?" → "+x:""))};const errs=[];
 const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed)).replace('role:"admin"','role:"user"');
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 ok("PL ohne pk_s/ret_s",await p.evaluate(()=>!can("pk_s")&&!can("ret_s")&&can("au_s")));
 await p.evaluate(()=>{window.__xl=null;abgXlMake=async P=>{window.__xl={id:P.id,bal:abgBal(P).zur};return{fn:"x.xlsx",blob:new Blob(["x"])}};claude.use=async()=>({save:async o=>{window.__saved=o.filename}});curAu="A";view="auopen";draw()});await p.waitForTimeout(400);
 ok("eigener Auftrag: Knopf da",!!(await p.$("#auabgxl")));
 await p.screenshot({path:S+"auxl.png",fullPage:true});
 await p.click("#auabgxl");await p.waitForTimeout(400);
 const x=await p.evaluate(()=>[window.__xl,window.__saved]);ok("Excel erstellt mit Retourschein-Daten",x[0]&&x[0].id==="A"&&x[1]==="x.xlsx",J(x));
 await p.evaluate(()=>{curAu="B";view="auopen";draw()});await p.waitForTimeout(300);
 ok("fremder Auftrag: kein Knopf",!(await p.$("#auabgxl")));
 ok("keine JS-Fehler",!errs.length,J(errs));
 console.log(fail?"FEHLER: "+fail:"ALLES OK");await b.close()})();
