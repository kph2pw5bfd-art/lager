/* Test 1.210 + 1.229 Personen/Tag: Statistik (nur Admin) – Werte, Umschalten, PDF */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const d0=new Date();d0.setHours(10,0,0,0);const T=+d0,day=864e5,pos=(p,n,t,a,u)=>({p,n,u:u||"Stk",t,a,f:0});
const seed=[
 {col:"pack",id:"P1",data:{ord:"260100001",ps:"P1",ev:"Gala A",pl:"Max Muster",db:T,de:T+3*day,pos:[pos("1",10,"Schuko 20m","1081"),pos("2",5,"Kabel CEE 32A 25m","1097"),pos("3",50,"Kabel 3x2,5","9",'m')],zus:[{ps:"Z1",v:2,t:T,pos:[pos("1",4,"Verteiler","1026")]}],by:"u1",t:T-day}},
 {col:"pack",id:"P2",data:{ord:"260100002",ps:"P2",ev:"Messe B",pl:"Max Muster",db:T,de:T-2*day,pos:[pos("1",3,"Schuko 20m","1081")],chg:[{t:T}],by:"u1",t:T-day}},
 {col:"pack",id:"P3",data:{ord:"260100003",ps:"P3",ev:"Fest C",pl:"Heinz Tester",db:T,de:T+day,pos:[pos("1",7,"Schuko 20m","1081")],by:"u1",t:T-day}},
 {col:"packh",id:"P1",data:{c:1,h_1:{ok:true,by:"u1",t:T},h_2:{q:3,alt:[{n:2,t:"Kabel CEE 32A 50m",a:"1098"}],by:"u1",by_as:"Rosa Tablet",t:T},h_3:{ok:true,by:"u1",t:T},fin:{by:"u1",t:T}}},
 {col:"retour",id:"r1",data:{ev:"Messe B",ord:"260100002",by:"u1",t:T,closed:true,art:"end",closedT:T+0,closedBy:"u1",itemsJson:J({"1081":{nr:"1081",name:"Schuko 20m",q:3}})}},
 {col:"fmx",id:"f1",data:{pk:"A",k:"c:1081",code:"1081",name:"Schuko 20m",u:"Stk",q:2,was:"verr",txt:"Re 4711",by:"u1",t:T,aus:null}},
 {col:"fmx",id:"f2",data:{pk:"A",k:"c:1097",code:"1097",name:"32A Kabel 25m",u:"Stk",q:1,was:"nk",txt:"Monteur weiß nichts",by:"u1",t:T,aus:null}},
 {col:"rlog",id:"l9",data:{t:T,rid:"geloescht",k:"1081",nr:"1081",name:"Schuko 20m",d:100,by:"u1"}},
 {col:"rlog",id:"l1",data:{t:T,rid:"r1",k:"1081",nr:"1081",name:"Schuko 20m",d:3,by:"u1"}},
 {col:"rlog",id:"l2",data:{t:T+60e3,rid:"r1",k:"1081",nr:"1081",name:"Schuko 20m",d:5,by:"u1",by_as:"Rosa Tablet"}},
 {col:"rlog",id:"l3",data:{t:T+120e3,rid:"r1",k:"1081",nr:"1081",name:"Schuko 20m",d:-1,by:"u1",by_as:"Rosa Tablet"}},
 {col:"defekte",id:"d1",data:{art:"Schuko 25m",ev:"Gala A",t:T,by:"u1",done:true,doneT:T,doneBy:"u1",rz:45,fv:true,et:[{nm:"Schukodose",n:2,u:"Stk"}]}},
 {col:"defekte",id:"d2",data:{art:"Schuko 25m",ev:"Gala A",t:T,by:"u1"}}];
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("pdf-lib"))return r.fulfill({body:fs.readFileSync("/opt/npm-tools/node_modules/pdf-lib/dist/pdf-lib.min.js"),contentType:"text/javascript"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>{view="jarvis";draw()});await p.waitForTimeout(300);
 ok("Zeile Statistik in Berichte (Admin)",!!(await p.$("#jvst")));
 await p.click("#jvst");await p.waitForTimeout(300);
 const big=async()=>(await p.textContent(".stbig")).trim(),rows=async()=>(await p.textContent(".strows")).replace(/\s+/g," ");
 ok("Monat: 3 Aufträge",await big()==="3",await big());
 let r=await rows();ok("Artikel gesamt Stück (10+5+4+3+7=29, Meter nicht)",/Artikel gesamt\s*29 Stück/.test(r),r);ok("Positionen 6",/Positionen gesamt\s*6/.test(r));
 ok("Ø nicht dabei",!/Ø/.test(r));
 await p.screenshot({path:S+"stat_auf.png",fullPage:true});
 const pick=async v=>{await p.selectOption("#stm",v);await p.waitForTimeout(250)};
 await pick("ps");ok("Packscheine 3+1 Zusatz+1 geändert=5",await big()==="5",await big());
 await pick("pl");ok("Rangliste Max 2",/Max M\.?\s*2/.test((await p.textContent(".strank")).replace(/\s+/g," ")),(await p.textContent(".strank")).replace(/\s+/g," "));
 await pick("her");ok("Hergerichtet 3 Positionen",await big()==="3",await big());r=await rows();ok("Stück 10+3+2 Alternative=15",/Stück gesamt\s*15/.test(r),r);
 await pick("abw");ok("Abweichung 1",await big()==="1",await big());
 await pick("ret");ok("Retourscheine 1",await big()==="1");ok("3 Stück zurück",/zurückgezählt\s*3/.test(await rows()));
 await pick("dis");ok("Dispo abgelaufen 1 (2 Tage)",await big()==="1"&&/zusammen\)\s*2/.test(await rows()),await rows());
 await pick("rep");ok("Reparaturen 1",await big()==="1");r=await rows();ok("Zeit + Fremdverschulden",/45/.test(r)&&/Fremdverschulden\s*1/.test(r),r);
 await pick("def");ok("Defekte 2",await big()==="2");
 await pick("et");ok("Ersatzteile 2",await big()==="2",await big());
 await pick("herp");ok("Personen hergerichtet 15",await big()==="15",await big());let rk=(await p.textContent("#app")).replace(/\s+/g," ");ok("Rosa 5 (3+2 Alt.)",/Rosa T\.?\s*5/.test(rk),rk);
 await pick("wegp");await p.waitForTimeout(500);ok("Weggeräumt 3+5-1=7",await big()==="7",await big());rk=(await p.textContent("#app")).replace(/\s+/g," ");ok("Rosa 4",/Rosa T\.?\s*4/.test(rk),rk);
 await p.click('[data-stp="t"]');await p.waitForTimeout(250);ok("Tag: 7 Balken",(await p.$$(".stbar")).length===7,(await p.$$(".stbar")).length);ok("Tag: 7 weggeräumt",await big()==="7",await big());
 await p.screenshot({path:S+"stat_tag.png",fullPage:true});
 await pick("herp");const pdf2=await p.evaluate(async()=>(await stPdf(stCalc())).length);ok("PDF Personen",pdf2>1500);
 {const r=await p.evaluate(async()=>{const by=await stJbPdf(0);const d=await PDFLib.PDFDocument.load(by);return {n:d.getPageCount(),len:by.length}});const nm=await p.evaluate(()=>ST_M.filter(g=>g[0]!=="Personen").reduce((a,g)=>a+g[1].length,0));ok("Jahresbericht: Übersicht + 1 Seite je Kennzahl",r.n>=nm+1,JSON.stringify(r)+" / "+nm);
  const by=await p.evaluate(async()=>Array.from(await stJbPdf(0)));require("fs").writeFileSync(S+"jb.pdf",Buffer.from(by));if(await p.evaluate(()=>FMX.length)){await p.evaluate(()=>{stS.per="j";stS.off=0});await pick("fma");ok("fma: 3 Stück",await big()==="3",await big());ok("fma Zeilen",/Schuko 20m.*verrechnet/.test((await p.textContent("#app")).replace(/\s+/g," ")),"")}ok("Knopf Jahresbericht",!!(await p.$("#stjb")))}
 await p.click('[data-stp="m"]');await pick("auf");
 ok("KW mit Datum",/KW5114\.12\.–20\.12\./.test((await p.textContent(".stlab")).replace(/\s+/g,"")),await p.textContent(".stlab"));await p.screenshot({path:S+"stat_kw.png"});
 await p.click('[data-stp="j"]');await p.waitForTimeout(250);ok("Jahr: 12 Balken",(await p.$$(".stbar")).length===12);
 await p.click('[data-stp="w"]');await p.waitForTimeout(250);ok("Woche: 7 Balken",(await p.$$(".stbar")).length===7);
 await p.click('[data-sto="-1"]');await p.waitForTimeout(250);ok("Vorwoche: 0",await big()==="0",await big());
 {const r=await p.evaluate(async()=>{const by=await stJbPdf(0);const d=await PDFLib.PDFDocument.load(by);return {n:d.getPageCount(),len:by.length}});const nm=await p.evaluate(()=>ST_M.filter(g=>g[0]!=="Personen").reduce((a,g)=>a+g[1].length,0));ok("Jahresbericht: Übersicht + 1 Seite je Kennzahl",r.n>=nm+1,JSON.stringify(r)+" / "+nm);
  const by=await p.evaluate(async()=>Array.from(await stJbPdf(0)));require("fs").writeFileSync(S+"jb.pdf",Buffer.from(by));if(await p.evaluate(()=>FMX.length)){await p.evaluate(()=>{stS.per="j";stS.off=0});await pick("fma");ok("fma: 3 Stück",await big()==="3",await big());ok("fma Zeilen",/Schuko 20m.*verrechnet/.test((await p.textContent("#app")).replace(/\s+/g," ")),"")}ok("Knopf Jahresbericht",!!(await p.$("#stjb")))}
 await p.click('[data-stp="m"]');await pick("auf");
 const pdf=await p.evaluate(async()=>{const by=await stPdf(stCalc());return by.length});ok("PDF erstellt",pdf>1500,pdf);
 const b64=await p.evaluate(async()=>{const by=await stPdf(stCalc());let s="";by.forEach(c=>s+=String.fromCharCode(c));return btoa(s)});fs.writeFileSync(S+"stat.pdf",Buffer.from(b64,"base64"));
 /* kein Admin → keine Zeile */
 await p.evaluate(()=>{owner=false;view="jarvis";draw()});await p.waitForTimeout(250);ok("Nicht-Admin: keine Zeile",!(await p.$("#jvst")));
 ok("keine JS-Fehler",!errs.length,J(errs));
 console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
