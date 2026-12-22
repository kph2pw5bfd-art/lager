/* Test 1.58: Packliste herrichten – abhaken, Fremdmiete klären, Menge + Alternative, Filter, abschließen, Info an PL, Wieder öffnen, Jarvis */
const {chromium}=require("playwright");const fs=require("fs");const S=(process.env.SP||"/tmp")+"/";
const t0=new Date();t0.setHours(0,0,0,0);const T0=t0.getTime(),day=864e5;
const pos=[{p:"1.18",n:2,u:"Stk",t:"E-Heizer 15KW",a:"1182",f:0},{p:"1.14",n:20,u:"Stk",t:"Kabel Schuko 3x2,5mm Gummi 20m",a:"1081",f:11},{p:"1.7",n:16,u:"Stk",t:"Kabel CEE 32A 5pol 50m",a:"1098",f:0},{p:"1.12",n:10,u:"Stk",t:"VT Zugang CEE 16A 5pol auf 3xSchuko Gummi",a:"4670",f:3},{p:"3.4",n:10,u:"",t:"Kette ca 1m",a:"",f:0}];
const seed=[{col:"pack",id:"20260714",data:{ord:"260111401",ps:"20260714",ev:"Winterwunder Mörbisch",pl:"Marvin Wellisch",db:T0+8*36e5,de:T0+60*day,pos,by:"u1",t:Date.now()}},
 {col:"rkat",id:"k1",data:{nr:"1097",g:"Kabel",u:"CEE 32A",name:"CEE 32A 25m",o:2}},{col:"rkat",id:"k2",data:{nr:"1098",g:"Kabel",u:"CEE 32A",name:"CEE 32A 50m",o:1}},{col:"rkat",id:"k3",data:{nr:"4670",g:"Verteiler",u:"16A",name:"VT 16A auf 3x Schuko",o:3}},{col:"rkat",id:"k4",data:{nr:"1182",g:"Heizung",u:"",name:"E-Heizer 15kW",o:5}}];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});
 await ctx.addInitScript(()=>{window.__said=[];localStorage.setItem("tpc_jv_engine","device");localStorage.setItem("tpc_jv_style","sachlich");const V=[{name:"Google Deutsch",lang:"de-DE",voiceURI:"g",localService:true}];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
  Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>V,addEventListener(){},cancel(){},speak(u){__said.push(u.text);setTimeout(()=>u.onend&&u.onend(),5)}}})});
 const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const fk=fs.readFileSync(S+"fakesb.js","utf8").replace("const T={docs:[]","const T={docs:"+JSON.stringify(seed));
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.evaluate(()=>window.MF_NOASK=true);await p.evaluate(()=>window.PK_FOPEN=true);await p.waitForTimeout(800);await p.mouse.click(195,420);await p.waitForTimeout(400);
 const prog=()=>p.evaluate(()=>[...document.querySelectorAll(".pkf.main .pkft")].map(e=>e.textContent).join("/")+" | "+[...document.querySelectorAll(".pkp")].map(r=>r.className.replace("pkp ","")).join(","));
 const H=()=>p.evaluate(()=>JSON.stringify((__T.docs.find(d=>d.col==="packh")||{}).data||{}));
 console.log("Version",await p.evaluate(()=>APPV));
 await p.click('[data-g="pack"]');await p.waitForTimeout(200);await p.evaluate(()=>go("packall"));await p.waitForTimeout(200);/* ab 1.77: über „Alle Packlisten“ – am Wochenende liegt heute im zugeklappten Freitag-Fach */await p.click('[data-pk="20260714"]');await p.waitForTimeout(300);
 console.log("Start:",await prog());
 console.log("Gruppen-Überschriften:",await p.evaluate(()=>[...document.querySelectorAll(".pkl .pkg, .pkl .pkp .pkt")].map(e=>e.classList.contains("pkg")?"["+e.textContent+"]":e.childNodes[0].textContent.trim()).join(" → ")));
 console.log("Namen (Artikelliste vor Packschein):",await p.evaluate(()=>[...document.querySelectorAll(".pkp .pkt")].map(e=>e.childNodes[0].textContent).join(" | ")));
 await p.click('[data-pe="2"]');await p.waitForTimeout(150);console.log("Dialog-Kopf:",await p.evaluate(()=>document.querySelector(".ov .card").innerText.split("\n").slice(0,3).join(" / ")));await p.click("#pex");await p.waitForTimeout(100);
 await p.click('[data-pc="0"]');await p.waitForTimeout(250);console.log("Pos 1 abgehakt:",await prog());
 await p.click('[data-pc="1"]');await p.waitForTimeout(200);console.log("Fremd-Dialog:",(await p.textContent(".ov .card")).replace(/\s+/g," "));
 await p.click("#fmm");await p.waitForTimeout(250);console.log("zugemietet:",await prog(),"→",await p.evaluate(()=>document.querySelectorAll(".pkp")[1].querySelector("em").textContent));
 await p.click('[data-pe="2"]');await p.waitForTimeout(200);await p.fill("#peq","15");await p.fill("#pean","2");await p.fill("#peat","25m");await p.waitForTimeout(150);
 console.log("Suchtreffer:",await p.evaluate(()=>[...document.querySelectorAll("#peres button")].map(b=>b.textContent).join(" | ")));
 await p.click('#peres [data-ar="0"]');await p.click("#peadd");await p.waitForTimeout(100);console.log("Alternativen im Dialog:",await p.textContent("#pel"));
 await p.screenshot({path:S+"herr_edit.png"});await p.click("#pes");await p.waitForTimeout(250);
 console.log("Menge+Alternative:",await prog(),"→",await p.evaluate(()=>[...document.querySelectorAll(".pkp")[2].querySelectorAll("em")].map(e=>e.textContent).join(" / ")));
 await p.click('[data-pc="0"]');await p.waitForTimeout(250);console.log("Pos 1 wieder offen:",await prog());await p.click('[data-pc="0"]');await p.waitForTimeout(250);
 await p.click('[data-pc="3"]');await p.waitForTimeout(150);await p.click("#fml");await p.waitForTimeout(250);
 console.log("Datensatz behält alle Positionen:",Object.keys(JSON.parse(await H())).filter(k=>k.startsWith("h_")).join(","));
 await p.click('[data-pkff="main"][data-v="offen"]');await p.waitForTimeout(150);console.log("Filter Noch offen:",await p.evaluate(()=>[...document.querySelectorAll(".pkp .pkt")].map(e=>e.textContent.slice(0,25)).join(" | ")));await p.click('[data-pkff="main"][data-v="alle"]');
 await p.screenshot({path:S+"herr_view.png",fullPage:true});
 await p.click('[data-pkfg="main"]');await p.click("#pkfin");await p.waitForTimeout(150);console.log("Abschließen-Frage:",(await p.textContent(".ov p")).trim());await p.click(".ov #y");await p.waitForTimeout(400);
 /* 1.223: keine PL-Info-Frage mehr */await p.waitForTimeout(300);


 console.log("Nach Abschluss:",await prog(),"| Kreise gesperrt:",await p.evaluate(()=>[...document.querySelectorAll(".pkc")].every(b=>b.disabled)));
 await p.click('[data-pe="4"]');await p.waitForTimeout(200);console.log("Text antippen →",await p.evaluate(()=>{const e=document.querySelector(".eov");const t=e&&e.textContent.replace(/\s+/g," ");if(e)e.remove();return t||"(kein Hinweis)"}));
 await p.click("#bk");await p.waitForTimeout(200);console.log("Liste:",await p.evaluate(()=>document.querySelector('[data-pk="20260714"]').innerText.replace(/\s+/g," ")));
 await p.evaluate(()=>{view="jarvis";hist=["start"];draw()});await p.waitForTimeout(300);await p.click("#jvsp");await p.waitForTimeout(2500);console.log("Briefing:",(await p.evaluate(()=>__said)).slice(0,2).join(" / "));
 await p.evaluate(()=>{curPack="20260714";view="packopen";hist=["start"];draw()});await p.waitForTimeout(200);await p.click('[data-pkfg="main"]');await p.click("#pkreo");await p.click(".ov #y");await p.waitForTimeout(300);
 console.log("Wieder geöffnet:",await prog());
 await p.evaluate(()=>{view="jarvis";hist=["start"];draw()});await p.waitForTimeout(300);await p.evaluate(()=>__said.length=0);await p.click("#jvsp");await p.waitForTimeout(2500);console.log("Briefing:",(await p.evaluate(()=>__said)).slice(0,2).join(" / "));
 await p.evaluate(()=>{jvTab="herr";jarvisView()});/* ab 1.76 Reiter */console.log("Jarvis-Zeile:",await p.evaluate(()=>document.querySelector('[data-jp]').innerText.replace(/\s+/g," ")));
 console.log("Fehler:",errs);await b.close()})();
