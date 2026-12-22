/* 1.245 Fehler-Melder */
const {chromium}=require("playwright");const fs=require("fs");const S=process.env.SP+"/";
(async()=>{const b=await chromium.launch();let F=0;const ok=(t,c,v)=>{F+=!c;console.log((c?"OK   ":"FEHLT")+" "+t+(v!==undefined?": "+v:""))};
 const ctx=await b.newContext({viewport:{width:1100,height:900}});const p=await ctx.newPage();
 const fk=fs.readFileSync(S+"fakesb.js","utf8");
 await ctx.route("**/*",r=>{const u=r.request().url();if(u.startsWith("https://app.test/"))return r.fulfill({body:fs.readFileSync("/home/claude/gh/index.html"),contentType:"text/html"});if(u.includes("supabase-js"))return r.fulfill({body:fk,contentType:"text/javascript"});return r.fulfill({status:404,body:""})});
 await p.goto("https://app.test/");await p.waitForTimeout(1200);await p.mouse.click(200,400);await p.waitForTimeout(400);
 await p.evaluate(()=>{setTimeout(()=>{throw new Error("Testfehler A")},0);setTimeout(()=>{throw new Error("Testfehler A")},5);Promise.reject(new Error("Versprechen kaputt"))});
 await p.waitForTimeout(2500);
 const n=await p.evaluate(async()=>((await SB.from("docs").select("id,data").eq("col","errlog")).data||[]).map(d=>d.data.msg));ok("2 Meldungen gespeichert (doppelte zusammengefasst)",n.length===2&&n.some(m=>/Testfehler A/.test(m)),JSON.stringify(n));
 await p.evaluate(()=>{ERRL=null;view="errlog";draw()});await p.waitForTimeout(600);const t=await p.textContent("#app");ok("Liste zeigt Fehler",/Testfehler A/.test(t)&&/Versprechen kaputt/.test(t),t.slice(0,200));
 await p.screenshot({path:S+"errlog.png"});
 await p.click('[data-errx="0"]');await p.waitForTimeout(200);await p.evaluate(()=>{const o=[...document.querySelectorAll(".ov button")].find(x=>/^(Ja|OK|Löschen)/i.test(x.textContent.trim()));if(o)o.click()});await p.waitForTimeout(600);
 const n2=await p.evaluate(async()=>((await SB.from("docs").select("id,data").eq("col","errlog")).data||[]).length);ok("Löschen",n2===1,n2);
 {const p2=await ctx.newPage();await p2.addInitScript(()=>{const o=performance.now.bind(performance);performance.now=()=>o()+5000});await p2.goto("https://app.test/");await p2.waitForTimeout(8000);
  const m=await p2.evaluate(async()=>((await SB.from("docs").select("id,data").eq("col","errlog")).data||[]).map(d=>d.data.msg).filter(x=>/Langsames Laden/.test(x)));ok("Langsames Laden gemeldet",m.length>=1,JSON.stringify(m));await p2.close()}
 await p.evaluate(()=>{view="jarvis";draw()});await p.waitForTimeout(400);
 console.log(F?"FEHLER: "+F:"ALLES OK");await b.close()})();
