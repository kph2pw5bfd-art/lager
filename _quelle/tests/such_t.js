/* Test 1.254: Artikelsuche überall, Block-Vermerk in Abgleich + Mail, extra gemeldete Defekte nur beim offenen Retourschein (SP = Ordner mit fakesb.js) */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/",N=Date.now(),H=36e5,D=864e5;
const kat=JSON.parse(fs.readFileSync(__dirname+"/rkat.json","utf8")).map((x,i)=>({col:"rkat",id:"k"+i,data:x}));
const de=(id,o)=>({col:"defects",id,data:{art:"63A Kabel 25m",anr:"1103",desc:"x",by:"u1",...o}});
const seed=kat.concat([
 {col:"pack",id:"A",data:{ord:"2601400",ps:"14800",ev:"Gala Linz",pl:"Max Muster",db:N-5*D,de:N-D,pos:[{p:"1",n:6,u:"Stk",t:"63A Kabel 25m",a:"1103",f:0}],by:"u1",t:N-6*D}},
 {col:"packh",id:"A",data:{h_1:{ok:true,by:"u1",t:1},x_a:{n:2,u:"Stk",nm:"32A Kabel 50m",a:"1098",why:"Anruf",by:"u1",ts:N-4*D}}},
 {col:"retour",id:"r1",data:{ev:"Gala Linz",ord:"2601400",itemsJson:'{"1103":{"nr":"1103","name":"63A Kabel 25m","q":2,"g":"Kabel","u":"63A"}}',by:"u1",t:N-3*D,closed:true,closedT:N-2*D}},
 {col:"retour",id:"r2",data:{ev:"Gala Linz",ord:"2601400",itemsJson:'{"1103":{"nr":"1103","name":"63A Kabel 25m","q":4,"g":"Kabel","u":"63A"}}',by:"u1",t:N-D}},
 {col:"retour",id:"r3",data:{ev:"Andere Baustelle",ord:"2601401",itemsJson:'{}',by:"u1",t:N-3*D}}]);
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]",()=>"const T={docs:"+JSON.stringify(seed));
 await p.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.evaluate(()=>{window.PKC_OFF=true;window.PK_FOPEN=true});await p.waitForTimeout(900);await p.mouse.click(195,420);await p.waitForTimeout(400);
 const f=q=>p.evaluate(q=>aqFind(q,rkat).map(a=>a.name),q);
 for(const q of ["63 25","25m 63","25 63a kabel","Kabel 63 Ampere 25 Meter"]){const L=await f(q);ok("„"+q+"“ → 63A Kabel 25m zuerst",L[0]==="63A Kabel 25m",L.slice(0,3).join(" | "))}
 ok("25 ist nicht 125",!(await f("25 50")).some(n=>/^125A/.test(n)));ok("Artikelnummer",(await f("1098"))[0]==="32A Kabel 50m");ok("Unsinn → nichts",(await f("xyzq 63")).length===0);
 /* Retourschein-Suche */
 await p.evaluate(()=>{curRet="r2";view="retopen";draw()});await p.waitForTimeout(300);await p.click("#red");await p.waitForTimeout(500);
 await p.evaluate(()=>{rs.lvl="groups";rs.q="";retEdit()});await p.waitForTimeout(200);await p.fill("#rasq","63 25");await p.waitForTimeout(400);ok("Suche im Retourschein",/63A Kabel 25m/.test(await p.textContent("#app")));await p.screenshot({path:S+"such_ret.png"});
 /* Defekte */
 const as=await p.evaluate(({N,D,H})=>{const x=(o)=>({id:"d",art:"63A Kabel 25m",anr:"1103",by:"u1",...o});return{a:dxRetFor(x({ord:"2601400",t:N-2.5*D})),b:dxRetFor(x({ord:"2601400",t:N-H})),c:dxRetFor(x({ev:"Gala Linz",t:N-H})),d:dxRetFor(x({ev:"Gala",t:N-H})),e:dxRetFor(x({ord:"2601400",t:N-1.5*D}))}},{N,D,H});
 ok("Nur beim damals offenen Retourschein",as.a==="r1"&&as.b==="r2");ok("Ohne Nummer: gleicher Name",as.c==="r2");ok("Anderer Name: nirgends",as.d===null);ok("Keiner offen → nächster",as.e==="r2");
 await p.evaluate(({N,H})=>{defs.push({id:"d1",art:"63A Kabel 25m",anr:"1103",desc:"Mantel",ord:"2601400",ev:"Gala Linz",ret:"r2",by:"u1",t:N-H,done:true,doneT:N,rep:"neu"},{id:"d2",art:"63A Kabel 25m",anr:"1103",desc:"Stecker",ord:"2601400",ev:"Gala Linz",by:"u1",t:N-H/2});rs=null;document.activeElement.blur();curRet="r2";go("retopen")},{N,H});await p.waitForTimeout(400);
 const st=await p.evaluate(()=>(document.getElementById("dxret")||{}).innerText||"");ok("Streifen",/2 Stk defekt gemeldet[\s\S]*1 beim Zählen, 1 extra/.test(st),st.replace(/\n/g," / "));await p.screenshot({path:S+"such_def.png"});
 await p.click("#dxreta");await p.waitForTimeout(200);const lt=await p.evaluate(()=>document.querySelector(".ov").innerText);ok("Ansehen: Liste nur dieser Defekte",/beim Zählen[\s\S]*repariert/.test(lt)&&/extra über[\s\S]*noch in Reparatur/.test(lt));await p.screenshot({path:S+"such_lst.png"});await p.click("#dxlx");
 ok("Mail nennt beide",await p.evaluate(()=>{const m=rMailBody(rets.find(r=>r.id==="r2"));return /Mantel/.test(m)&&/Stecker/.test(m)}));ok("Mail vom ersten Retourschein nicht",await p.evaluate(()=>!/Stecker/.test(rMailBody(rets.find(r=>r.id==="r1")))));
 const e=await p.evaluate(()=>{const e=abgBal(packs[0]).L.find(x=>x.name==="32A Kabel 50m");return JSON.stringify([e.soll,e.x,e.xw])});ok("Abgleich: raus 2, davon 2 zusätzlich",e==='[2,2,["Anruf"]]',e);
 await p.evaluate(()=>{curPack="A";view="packopen";draw()});await p.waitForTimeout(400);await p.locator("#nip").scrollIntoViewIfNeeded();await p.screenshot({path:S+"such_nip.png"});
 ok("keine JS-Fehler",!errs.length,errs.join(" / "));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
