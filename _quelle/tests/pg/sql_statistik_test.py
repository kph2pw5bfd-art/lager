import subprocess,sys,json
H=["psql","-h","/home/postgres/pgt","-p","5499","-U","postgres","-X","-q","-t","-A"]
def sql(q,user=None,ok_err=False):
    pre="set role authenticated; select set_config('request.jwt.claim.sub','%s',false) \\g /dev/null\n"%user if user else ""
    r=subprocess.run(H+["-d","pk","-v","ON_ERROR_STOP=1"],input=pre+q,capture_output=True,text=True)
    if r.returncode and not ok_err: print("SQL-FEHLER:",r.stderr,q[:200]);sys.exit(1)
    return r.stdout.strip(),r.stderr.strip()
subprocess.run(H+["-d","postgres","-c","drop database if exists pk"],capture_output=True);subprocess.run(H+["-d","postgres","-c","create database pk"],check=True)
sql(open("/home/postgres/pgt/mock.sql").read().replace("create role anon nologin; create role authenticated nologin;",""))
sql(open("/home/claude/gh/datenbank.sql").read())
A,M,L,X="00000000-0000-0000-0000-00000000000a","00000000-0000-0000-0000-00000000000c","00000000-0000-0000-0000-00000000000d","00000000-0000-0000-0000-00000000000e"
sql(f"insert into auth.users(id,email) values ('{A}','a@x'),('{M}','m@x'),('{L}','l@x'),('{X}','x@x'); update profiles set active=true")
for f in ["rechte.sql","materialliste.sql","protokoll.sql"]: sql(open("/home/claude/gh/"+f).read())
print(sql(open("/home/claude/gh/packliste.sql").read())[0].splitlines()[-1]);print(sql(open("/home/claude/gh/packliste.sql").read())[0].splitlines()[-1])
sql(open("/home/claude/gh/packliste.sql").read())
print(sql(open("/home/claude/gh/auftraege.sql").read())[0].splitlines()[-1]);print(sql(open("/home/claude/gh/auftraege.sql").read())[0].splitlines()[-1])
sql(open("/home/claude/gh/auftraege.sql").read())
print(sql(open("/home/claude/gh/online.sql").read())[0].splitlines()[-1]);print(sql(open("/home/claude/gh/online.sql").read())[0].splitlines()[-1])
sql(f"""insert into docs(col,id,data) values ('rolle','{M}','{{"t":"monteur"}}'),('rolle','{L}','{{"t":"lagerarbeiter","x":{{"pk_s":true}}}}') on conflict (col,id) do update set data=excluded.data""")
F=0
def chk(t,g,e):
    global F;ok=g==e;F+=not ok;print(("OK   " if ok else "FEHLT")+f" {t}: {g}"+("" if ok else f" (erwartet {e})"))
sql("insert into docs(col,id,data) values ('rlog','z1','{\"d\":3}'),('rlog','z2','{\"d\":1}')")
sql(f"""insert into docs(col,id,data) values ('rolle','{X}','{{"t":"chef"}}') on conflict (col,id) do update set data=excluded.data""")
n=lambda u:sql("select count(*) from docs where col='rlog'",user=u)[0]
r0=sql("select data->'r' from docs where col='titel' and id='chef'")[0]
chk("vorher: Chef liest Protokoll nicht",n(X),"0")
for _ in (1,2): print(sql(open("/home/claude/gh/statistik.sql").read())[0].splitlines()[-1])
r1=json.loads(sql("select data->'r' from docs where col='titel' and id='chef'")[0]);chk("andere Chef-Rechte bleiben",{k:v for k,v in r1.items() if k not in("st_s","st_p")}=={k:v for k,v in json.loads(r0).items()},True)
chk("Chef liest Protokoll",n(X),"2");chk("Lager nicht",n(L),"0");chk("Monteur nicht",n(M),"0");chk("Admin",n(A),"2")
o,e=sql("with x as (delete from docs where col='rlog' returning 1) select count(*) from x",user=X,ok_err=True);chk("Chef löscht nichts",o,"0")
o,e=sql("with x as (update docs set data='{}' where col='rlog' returning 1) select count(*) from x",user=X,ok_err=True);chk("Chef ändert nichts",o if not e else "0","0")
chk("Packlisten-Regel unverändert (Monteur)",sql("select count(*) from docs where col='pack'",user=M)[0],"0")
sql(f"update profiles set active=false where id='{X}'");chk("gesperrter Chef liest nichts",n(X),"0")
print("FEHLER GESAMT:",F)
