/* Test 1.212: Nachfrage an PL wird gemerkt und angezeigt */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5,pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0});
const seed=[{col:"pack",id:"A",data:{ord:"260125701",ps:"A1",ev:"Infrarotheizungen Schladming",pl:"Didi Mayer",db:now-14*day,de:now-3*day,pos:[pos("1",20,"ETHERMA ET-SOLID-NA 1800W","3701"),pos("2",2,"Schuko 20m","1081")],by:"u1",t:now-15*day}},
 {col:"retour",id:"r1",data:{ev:"Infrarotheizungen Schladming",ord:"260125701",by:"u1",t:now-day,closed:true,art:"end",closedT:now-day,closedBy:"u1",fotos:["f1.jpg","f2.jpg"],itemsJson:J({"1081":{nr:"1081",name:"Schuko 20m",q:2}})}}];
const XL=`(()=>{const mkCell=()=>({});class WS{constructor(n){this.name=n;this.rows={};this.cf=[]}
 getRow(i){const r=this.rows[i]=this.rows[i]||{cells:{},height:0,getCell(n){return this.cells[n]=this.cells[n]||mkCell()},eachCell(o,f){if(typeof o==="function")f=o;Object.values(this.cells).forEach((c,k)=>f(c,k+1))}};
  if(!("values" in r))Object.defineProperty(r,"values",{set(v){(Array.isArray(v)?v:[]).forEach((x,k)=>{r.getCell(k+1).value=x})},get(){return Object.values(r.cells).map(c=>c.value)}});return r}
 getCell(a){const m=a.match(/([A-Z]+)(\\d+)/);return this.getRow(+m[2]).getCell(m[1].charCodeAt(0)-64)}
 mergeCells(){}addImage(){}addConditionalFormatting(o){this.cf.push(o)}set columns(c){}addRow(v){const n=Object.keys(this.rows).length+1;this.getRow(n).values=v;return this.getRow(n)}}
 window.ExcelJS={Workbook:class{constructor(){this.ws=[];this.xlsx={writeBuffer:async()=>new TextEncoder().encode(JSON.stringify(this.ws.map(w=>({name:w.name,cf:w.cf,rows:Object.fromEntries(Object.entries(w.rows).map(([i,r])=>[i,Object.fromEntries(Object.entries(r.cells).map(([k,c])=>[k,{v:c.value,f:c.numFmt}]))]))}))))}}
  addWorksheet(n){const w=new WS(n);this.ws.push(w);return w}addImage(){return 1}}}})();`;
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:900}});await ctx.addInitScript(XL);const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>{curPack="A";go("pkabg")});await p.waitForTimeout(400);
 ok("Knopf Nachfrage da",!!(await p.$("#abgask")));ok("noch kein Vermerk",!(await p.$(".asknote")));
 await p.click("#abgask");await p.waitForTimeout(200);
 await p.evaluate(()=>{document.querySelector("#jvmm").removeAttribute("href")});await p.click("#jvmm");await p.waitForTimeout(600);
 const n=await p.evaluate(()=>ASK.length);ok("gespeichert",n===1,n);
 await p.evaluate(()=>{document.querySelectorAll(".ov").forEach(o=>o.remove());draw()});await p.waitForTimeout(300);
 let t=await p.textContent(".asknote").catch(()=>"");ok("Vermerk beim Knopf",/Nachgefragt am/.test(t),t);
 t=(await p.textContent("#app")).replace(/\s+/g," ");ok("Verlauf: Nachfrage an Didi M.",/Nachfrage an Didi M/.test(t));
 await p.screenshot({path:S+"ask.png",fullPage:true});
 /* zweite Nachfrage über Text kopieren */
 await p.click("#abgask");await p.waitForTimeout(200);await p.click("#jvmc");await p.waitForTimeout(500);await p.evaluate(()=>{document.querySelectorAll(".ov").forEach(o=>o.remove());draw()});await p.waitForTimeout(300);
 t=await p.textContent(".asknote");ok("2× nachgefragt",/2× nachgefragt/.test(t),t);
 await p.evaluate(()=>{view="jarvis";jvTab="miss";draw()});await p.waitForTimeout(400);
 t=await p.textContent("#app");ok("Fehlmaterial-Reiter: Schild",/nachgefragt \d/.test(t));
 await p.evaluate(()=>{curAuf="o:260125701";view="auftr";draw()});await p.waitForTimeout(400);
 ok("Auftrags-Seite: Verlauf",/Nachfrage an Didi M/.test(await p.textContent("#app")));
 /* 1.213: Dispo abgelaufen ohne Retourschein */
 await p.evaluate(()=>{const P={...packs.find(x=>x.id==="A")};delete P.id;db.doc("pack/B").set({...P,ord:"260125799",ps:"B1",ev:"Ohne Retour",pl:"Heinz Tester"});});await p.waitForTimeout(400);
 await p.evaluate(()=>{view="jarvis";jvTab="over";draw()});await p.waitForTimeout(400);
 ok("Dispo abgelaufen: Knopf Nachfrage",!!(await p.$('.dxjv [data-askp="B"]')));
 await p.evaluate(()=>document.querySelectorAll(".eov").forEach(o=>o.remove()));await p.click('.dxjv [data-askp="B"]');await p.waitForTimeout(200);
 const body=await p.evaluate(()=>document.querySelector("#jvmt").value);ok("Text: noch nicht zurück",/noch nicht zurück/.test(body),body.slice(0,120));
 await p.evaluate(()=>{document.querySelector("#jvmm").removeAttribute("href")});await p.click("#jvmm");await p.waitForTimeout(500);await p.evaluate(()=>{document.querySelectorAll(".ov").forEach(o=>o.remove());draw()});await p.waitForTimeout(300);
 ok("Schild in der Zeile",/nachgefragt/.test(await p.evaluate(()=>document.querySelector('.jvln[data-jp="B"]').textContent)));
 await p.screenshot({path:S+"ask_over.png"});
 await p.evaluate(()=>{curPack="B";view="packopen";draw()});await p.waitForTimeout(400);
 ok("Packliste: Vermerk + Knopf",!!(await p.$(".pkhead .askpk .asknote"))&&!!(await p.$('.pkhead [data-askp="B"]')));
 /* 1.214: Mail beim Prüfen */
 await p.evaluate(()=>{curPack="A";go("pkabg")});await p.waitForTimeout(400);
 ok("Knopf Mail an PL beim Prüfen",!!(await p.$('[data-askmail="A"]')),await p.evaluate(()=>!!document.querySelector("#abgpr")));
 await p.evaluate(()=>{window.__sh=null;navigator.canShare=()=>true;navigator.share=async o=>{window.__sh={n:o.files.map(f=>f.name),t:o.title}}});
 await p.click('[data-askmail="A"]');await p.waitForTimeout(300);
 const mto=await p.inputValue("#mto");ok("Empfänger = PL",/Didi/.test(mto),mto);ok("Abgleich angehakt",await p.isChecked("#mtabg"));ok("Fotos einzeln (2) angehakt",await p.isChecked("#mtfo")&&/\(2\)/.test(await p.textContent(".ov")));
 await p.screenshot({path:S+"askmail.png"});
 await p.click("#mtg");await p.waitForTimeout(1500);const sh=await p.evaluate(()=>window.__sh);ok("geteilt: Retourschein + Abgleich",sh&&sh.n.length>=2,JSON.stringify(sh));
 /* 1.215: PC – Teilen nicht möglich → speichern + Mail */
 await p.evaluate(()=>{navigator.canShare=()=>false;window.__saved=[];claude.use=async()=>({save:async o=>{window.__saved.push(o.filename)}});document.querySelectorAll(".ov").forEach(o=>o.remove())});
 await p.click('[data-askmail="A"]');await p.waitForTimeout(300);await p.click("#mtg");await p.waitForTimeout(1500);
 ok("Fenster „Dateien sind fertig“",/Dateien sind fertig/.test(await p.textContent("body")));
 await p.screenshot({path:S+"askshare.png"});
 await p.evaluate(()=>{HTMLAnchorElement.prototype.click=function(){if(/^mailto:/.test(this.href))window.__mail=this.href}});
 await p.click("#shsv");await p.waitForTimeout(500);const sv=await p.evaluate(()=>[window.__saved,window.__mail]);
 ok("gespeichert + Mail geöffnet",sv[0].length>=2&&/^mailto:/.test(sv[1]||""),JSON.stringify(sv).slice(0,200));
 {const bt=await p.evaluate(()=>document.body.innerText);const i=bt.indexOf("konnte nicht");ok("kein Fehler-Fenster",i<0,bt.slice(Math.max(0,i-200),i+60))}
 /* 1.216: .eml */
 await p.evaluate(()=>{document.querySelectorAll(".ov").forEach(o=>o.remove());window.__saved=[];window.__eml=null;claude.use=async()=>({save:async o=>{window.__saved.push(o.filename);if(/\.eml$/.test(o.filename))window.__eml=await o.data.text()}})});
 await p.click('[data-askmail="A"]');await p.waitForTimeout(300);await p.click("#mtg");await p.waitForTimeout(1500);await p.click("#sheml");await p.waitForTimeout(800);
 const eml=await p.evaluate(()=>window.__eml||"");fs.writeFileSync(S+"test.eml",eml);
 ok(".eml gespeichert, Entwurf mit 2 Anhängen",/X-Unsent: 1/.test(eml)&&(eml.match(/Content-Disposition: attachment/g)||[]).length===2,eml.length);
 ok("keine JS-Fehler",!errs.length,J(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
