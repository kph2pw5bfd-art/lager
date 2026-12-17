/* Test 1.221: Veranstaltung umbenennen */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const now=Date.now(),day=864e5,pos=(p,n,t,a)=>({p,n,u:"Stk",t,a,f:0});
const seed=[{col:"pack",id:"A",data:{ord:"260199001",ps:"A1",ev:"Silvesterpfad Materialdispo nicht verrechnen",pl:"Didi Mayer",db:now,de:now+3*day,pos:[pos("1",4,"Schuko 20m","1081")],by:"u1",t:now-day}},
 {col:"retour",id:"r1",data:{ev:"Silvesterpfad Materialdispo nicht verrechnen",ord:"260199001",by:"u1",t:now,closed:false,itemsJson:J({})}}];
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>{window.PK_FOPEN=true;curPack="A";view="packopen";draw()});await p.waitForTimeout(400);
 ok("Knopf Umbenennen",!!(await p.$('.pkhead [data-evren="A"]')));
 await p.evaluate(()=>document.querySelectorAll(".eov").forEach(o=>o.remove()));
 await p.click('[data-evren="A"]');await p.waitForTimeout(200);await p.fill("#evrn","Silvesterpfad");await p.click("#evrok");await p.waitForTimeout(600);
 const st=await p.evaluate(()=>{const P=packs.find(x=>x.id==="A");return{ev:P.ev,ev0:P.ev0,n:(P.evR||[]).length,r:rets.find(r=>r.id==="r1").ev}});
 ok("Packliste umbenannt",st.ev==="Silvesterpfad"&&st.ev0==="Silvesterpfad Materialdispo nicht verrechnen"&&st.n===1,J(st));ok("Retourschein umbenannt",st.r==="Silvesterpfad");
 ok("Kopf zeigt epirent-Name",/In epirent: Silvesterpfad Materialdispo/.test(await p.textContent(".pkhead")));
 await p.screenshot({path:S+"ren.png"});
 const lbl=await p.evaluate(()=>gbLabel({art:"pl",ord:"260199001",ev:packs.find(x=>x.id==="A").ev,n:1}));ok("Etikett ohne Zusatz",!/verrechnen/.test(lbl));
 /* Packschein ersetzen behält Namen */
 const P2=await p.evaluate(()=>{const P=packs.find(x=>x.id==="A");return{...P,ev:"Silvesterpfad Materialdispo nicht verrechnen",pos:[...P.pos]}});
 const sv=await p.evaluate(async P=>{const M=packs.find(x=>x.id==="A");try{await pkReplace(M,P)}catch(e){return "ERR "+e.message}await new Promise(r=>setTimeout(r,400));const N=packs.find(x=>x.id==="A");return[N.ev,N.ev0]},P2);
 ok("nach Ersetzen bleibt eigener Name",Array.isArray(sv)&&sv[0]==="Silvesterpfad",J(sv));
 await p.evaluate(()=>{curAuf="o:260199001";view="auftr";draw()});await p.waitForTimeout(300);ok("Auftrags-Seite: Verlauf Umbenannt",/Umbenannt/.test(await p.textContent("#app")));
 /* ohne Lager-Recht kein Knopf */
 await p.evaluate(()=>{const c0=can;window.can=k=>k==="pk_b"?false:c0(k);curPack="A";view="packopen";draw()});await p.waitForTimeout(300);ok("ohne pk_b kein Knopf",!(await p.$('[data-evren]')));
 ok("keine JS-Fehler",!errs.length,J(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
