# 1.254: Artikelsuche im Retourschein (basis.html) über aqFind; Excel-Spalte „davon defekt“ inkl. extra gemeldeter Defekte
rep('const q=rs.q.trim().toLowerCase(),A=k.filter(a=>(a.name+" "+a.nr).toLowerCase().includes(q)).sort(rSort),S=A.slice(0,60);','const A=aqFind(rs.q,k.slice().sort(rSort)),S=A.slice(0,60);')
