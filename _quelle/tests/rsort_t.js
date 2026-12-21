/* Test 1.181: manuell mitgegebene Artikel im Retourschein – „Aus der Packliste“, Vorschläge beim Manuell eintragen, ähnliche Namen (SP = Ordner mit fakesb.js) */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";const J=o=>JSON.stringify(o);
const t0=new Date();t0.setHours(0,0,0,0);const D=n=>t0.getTime()+n*864e5+8*36e5;
const kat=JSON.parse(fs.readFileSync("/home/claude/gh/tests"+"/rkat.json","utf8")).map((x,i)=>({col:"rkat",id:"k"+i,data:x}));
(async()=>{const b=await chromium.launch();let fail=0;const ok=(t,c,x)=>{if(!c)fail++;console.log((c?"OK   ":"FEHLT")+" "+t+(x!==undefined?" → "+x:""))};const errs=[];
 const K=kat.map(k=>k.data).filter(k=>k.nr);const sel=[K[40],K[5],K[200],K[1]].filter(Boolean);const pos=sel.map((k,i)=>({p:String(i+1),n:2,u:"Stk",t:k.name,a:k.nr,f:0}));
 const seed=kat.concat([{col:"pack",id:"A",data:{ord:"2601400-01",ps:"14800",ev:"Gala Wien",pl:"Max Muster",db:D(-3),de:D(-1),pos,by:"u1",t:D(-4)}},
  {col:"packh",id:"A",data:{h_1:{ok:true,by:"u1",t:D(-3)},x_1:{nm:"Kette mit Zahlenschloss 2m",n:4,u:"Stk",by:"u1",ts:D(-3)},fin:{by:"u1",t:D(-3)}}},
  {col:"retour",id:"rA",data:{ev:"Gala Wien",ord:"2601400-01",itemsJson:"{}",by:"u1",t:D(-1)}}]);
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+J(seed));
 const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(900);await p.mouse.click(200,400);await p.waitForTimeout(400);
 ok("ähnlich: Tippfehler/Leerzeichen",await p.evaluate(()=>abgSimilar("Kette mit Zahlenschloss 2m","Kette mit Zahlenschlos 2 m")&&abgSimilar("Kette mit Zahlenschloss 2m","kette zahlenschloss 2m")&&!abgSimilar("Kette mit Zahlenschloss 2m","Kette mit Zahlenschloss 5m")&&!abgSimilar("Kette 2m","Kabel 32A 25m")));
 const open=async()=>{await p.evaluate(()=>{const r=rets.find(x=>x.id==="rA");rs={...rEd(r),lvl:"groups",g:null,u:null};view="retedit";draw()});await p.waitForTimeout(500)};
 await open();
 const t=await p.$$eval("#rpksec .rtile b",l=>l.map(x=>x.innerText.trim()));const want=await p.evaluate(()=>{const P=packs.find(x=>x.id==="A"),I=pkItems(P);return pkSortIdx(P).map(i=>I[i].x.t)});
 console.log(J(t),J(want));ok("Reihenfolge wie Herrichten",J(t.slice(0,want.length))===J(want.map(x=>x)),"");
 ok("keine Fehler",!errs.length,J(errs));console.log(fail?"FEHLER":"ALLES OK");await b.close()})();