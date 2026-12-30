/* Test 1.256: Mail beim Prüfen ohne Packliste (Retourschein-Excel + Fotos), Hinweis „Defekte“ auf der Hauptseite. Echtes ExcelJS: EX=/pfad/exceljs.min.js */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/",J=o=>JSON.stringify(o),now=Date.now(),day=864e5;
const EX=process.env.EX||"/tmp/ex/node_modules/exceljs/dist/exceljs.min.js";
const it=J({"1048":{nr:"1048",name:"Verteiler 63A",g:"Verteiler",q:4}}),ret=(id,ev,ord,art,x)=>({col:"retour",id,data:{ev,ord,by:"u1",t:now-2*day,closed:true,art,closedT:now-day,closedBy:"u1",itemsJson:it,...x}});
let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:900}}),p=await ctx.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));
 const IMG=await p.evaluate(()=>{const c=document.createElement("canvas");c.width=400;c.height=300;const g=c.getContext("2d");g.fillStyle="#c33";g.fillRect(0,0,400,300);return c.toDataURL("image/jpeg")});
 const seed=[ret("rA","Ohne Packliste","260140001","end",{rem:"Test & Co",fotos:["f1"]}),ret("rB","Ohne Defekt","260140002","end"),ret("rT","Ohne Packliste","260140001","teil"),ret("rP","Mit Packliste","260140003","end"),
  {col:"pack",id:"P",data:{ord:"260140003",ps:"1",ev:"Mit Packliste",pl:"Max Muster",db:now-9*day,de:now-3*day,pos:[{p:"1",n:4,u:"Stk",t:"Verteiler 63A",a:"1048",f:0}],by:"u1",t:now-10*day}},
  {col:"defekte",id:"d1",data:{by:"u1",t:now-2*day,done:false,art:"Verteiler 63A",anr:"1048",ev:"Ohne Packliste",ord:"260140001",desc:"FI",n:1,fn:1,foto:true}},
  {col:"defekte",id:"d2",data:{by:"u1",t:now-2*day,done:true,doneBy:"u1",doneT:now-day,art:"Schuko 20m",ev:"Ohne Packliste",ret:"rA",desc:"Kupplung",n:2,fn:0,rep:"ok",rz:95,rfn:1}},
  {col:"defekte",id:"d3",data:{by:"u1",t:now-2*day,done:false,art:"Verteiler 63A",ev:"Mit Packliste",ord:"260140003",n:1,fn:1,foto:true}},
  ...["f1","d1-0","d2r-0","d3-0"].map(id=>({col:"fotos",id,data:{d:IMG}}))];
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]",()=>"const T={docs:"+J(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});if(/exceljs/i.test(u))return r.fulfill({body:fs.readFileSync(EX),contentType:"text/javascript",headers:{"access-control-allow-origin":"*"}});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1500);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>{window.__o=[];claude.use=async()=>({save:async o=>{const u=new Uint8Array(await o.data.arrayBuffer());let s="";u.forEach(x=>s+=String.fromCharCode(x));__o.push([o.filename,btoa(s)])}});abgPrT="zu";go("abgpr")});await p.waitForTimeout(400);
 ok("Knopf nur bei Aufträgen ohne Packliste",(await p.evaluate(()=>[...document.querySelectorAll("[data-askmailr]")].map(x=>x.dataset.askmailr).sort().join()))==="rA,rB");
 await p.screenshot({path:S+"rxmail.png",fullPage:true});
 const eml=async id=>{await p.evaluate(()=>{__o=[]});await p.click('[data-askmailr="'+id+'"]');await p.waitForFunction(()=>__o.length,null,{timeout:15000});await p.waitForTimeout(400);const o=await p.evaluate(()=>__o);const t=Buffer.from(o[0][1],"base64").toString();return{n:o.length,fn:o[0][0],t,parts:t.split(/--tpc_\w+\r\n/).filter(x=>/^Content-Type/.test(x)).map(x=>{const i=x.indexOf("\r\n\r\n");return{h:x.slice(0,i),b:Buffer.from(x.slice(i).split("--tpc")[0].replace(/\s/g,""),"base64")}})}};
 const book=async(buf,f)=>{fs.writeFileSync(S+f,buf);const w=new (require(EX).Workbook)();await w.xlsx.load(buf);return w};
 const main=w=>{const s=w.worksheets[0];for(let i=5;i<16;i++)if(s.getCell("A"+i).value==="Defekte")return s.getCell("B"+i).value;return null};
 let m=await eml("rA");ok("eine .eml",m.n===1&&/\.eml$/.test(m.fn),m.fn);
 const at=(m.t.match(/filename="[^"]+"/g)||[]).join(" ");ok("Anhang Retourschein + Foto, kein Abgleich",/Retourschein_.*xlsx/.test(at)&&/Foto_1\.jpg/.test(at)&&!/Abgleich_/.test(at),at);
 const tx=m.parts.find(x=>/text\/plain/.test(x.h)).b.toString();ok("Text mit Defekten",/Defekte: 3 Stück, davon 1 noch in Reparatur/.test(tx)&&/Test & Co/.test(tx));console.log(tx);
 let w=await book(m.parts.find(x=>/spreadsheet/.test(x.h)).b,"rA.xlsx");ok("Retourschein: Blatt + 2 Fotos",w.worksheets.length===2&&w.getWorksheet("Defekte").getImages().length===2);
 let h=main(w);ok("Hinweis auf Hauptseite mit Link",h&&/3 Stück, davon 1 noch in Reparatur/.test(h.text)&&h.hyperlink==="#Defekte!A1",J(h));
 {const s=w.getWorksheet("Defekte");let g=null;s.eachRow(r=>{if(r.getCell(1).value==="Gesamt")g=[1,2,3,4,5].map(n=>r.getCell(n).value)});ok("Gesamt-Zeile mit Reparaturzeit (1.259)",g&&g[1]==="3 Stück"&&g[3]==="Reparaturzeit bisher"&&/35/.test(g[4]),J(g))}
 ok("als gesendet vermerkt",await p.evaluate(()=>(rets.find(r=>r.id==="rA").sent||[]).length===1));
 m=await eml("rB");w=await book(m.parts.find(x=>/spreadsheet/.test(x.h)).b,"rB.xlsx");ok("ohne Defekte: kein Hinweis, kein Blatt",main(w)===null&&w.worksheets.length===1);
 await p.evaluate(()=>{__o=[]});await p.evaluate(()=>retXl(rets.find(r=>r.id==="rT")));w=await book(Buffer.from(await p.evaluate(()=>__o[0][1]),"base64"),"rT.xlsx");ok("Teilretoure: kein Hinweis",main(w)===null&&w.worksheets.length===1);
 await p.evaluate(async()=>{__o=[];await abgXl(packs[0])});w=await book(Buffer.from(await p.evaluate(()=>__o[0][1]),"base64"),"abg.xlsx");h=main(w);ok("Abgleich: Hinweis + Blatt mit Foto",h&&/1 Stück, noch in Reparatur – siehe Blatt „Defekte“ .mit Fotos/.test(h.text)&&w.getWorksheet("Defekte").getImages().length===1,J(h));
 ok("kein fester Absender in der .eml (1.258)",!/^From:/m.test(m.t.split('--tpc_')[0]));
 ok("keine JS-Fehler",!errs.length,J(errs));console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
