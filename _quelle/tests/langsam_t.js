/* Test 1.257: Seite kommt langsam an – zwischen erstem und letztem Script DELAY ms Pause; es darf kein Laufzeitfehler auftreten. HTML=Datei */
const {chromium}=require("playwright"),http=require("http"),fs=require("fs");const H=fs.readFileSync(process.env.HTML||"/home/claude/gh/index.html","utf8"),D=+(process.env.DELAY||12000);
const i=H.lastIndexOf("\n<script>")>0?H.lastIndexOf("\n<script>"):H.lastIndexOf("<script>"),fk=fs.readFileSync((process.env.SP||"/tmp/sp")+"/fakesb.js","utf8");
(async()=>{const srv=http.createServer((q,r)=>{if(q.url!=="/"){r.statusCode=404;return r.end()}r.setHeader("content-type","text/html; charset=utf-8");r.write(H.slice(0,i));setTimeout(()=>r.end(H.slice(i)),D)}).listen(0);
 const url="http://localhost:"+srv.address().port+"/",b=await chromium.launch(),p=await b.newPage(),E=[];p.on("pageerror",e=>E.push(e.message+" @ "+((e.stack||"").split("\n")[1]||"").trim()));
 await p.route(u=>!u.href.startsWith(url),r=>r.request().url().includes("supabase-js")?r.fulfill({body:fk,contentType:"text/javascript"}):r.fulfill({status:404,body:""}));
 await p.goto(url,{waitUntil:"commit"});await p.waitForTimeout(D+4000);const n=await p.evaluate(()=>document.querySelector("#app").innerText.length);
 const U=[...new Set(E)];console.log("Teil 2 beginnt bei Zeichen",i,"| App-Text",n,"| Fehler",E.length);U.forEach(x=>console.log("  ",x));console.log(!E.length&&n>100?"ALLES OK":"FEHLER");await b.close();srv.close()})();
