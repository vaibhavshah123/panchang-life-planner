import swisseph as swe,json,subprocess,datetime as dt
C=[("1992-08-15T10:30:00+05:30",19.076,72.877),("1958-03-02T04:15:00+05:30",28.614,77.209),("1967-11-21T23:50:00+05:30",22.573,88.364),("1975-06-30T12:00:00+05:30",13.083,80.270),("1980-01-09T06:45:00+05:30",23.023,72.571),("1988-09-18T18:20:00+05:30",12.972,77.595),("1996-02-29T00:05:00+05:30",26.912,75.787),("2003-05-12T15:35:00+01:00",51.507,-0.128),("2011-12-05T09:10:00-05:00",40.713,-74.006),("2024-04-08T21:00:00+04:00",25.204,55.270)]
json.dump(C,open('cases.json','w'))
mine=json.loads(subprocess.check_output(['node','mine.js']))
swe.set_sid_mode(swe.SIDM_LAHIRI)
B={'Sun':swe.SUN,'Moon':swe.MOON,'Mars':swe.MARS,'Mercury':swe.MERCURY,'Jupiter':swe.JUPITER,'Venus':swe.VENUS,'Saturn':swe.SATURN,'Rahu':swe.MEAN_NODE}
mx={};mis=[];tot=0
for i,(iso,la,lo) in enumerate(C):
    u=dt.datetime.fromisoformat(iso).astimezone(dt.timezone.utc)
    jd=swe.julday(u.year,u.month,u.day,u.hour+u.minute/60)
    ref={k:swe.calc_ut(jd,v,swe.FLG_SIDEREAL|swe.FLG_MOSEPH)[0][0] for k,v in B.items()}
    ref['Asc']=swe.houses_ex(jd,la,lo,b'P',swe.FLG_SIDEREAL)[1][0]
    for k,r in ref.items():
        m=mine[i][k];d=abs((m-r+180)%360-180)*60
        mx[k]=max(mx.get(k,0),d)
        for nm,w in [('sign',30),('nakshatra',40/3),('pada',10/3),('D60',0.5)]:
            tot+=1
            if int(m//w)!=int(r//w): mis.append((i+1,k,nm,round(d,2)))
print({k:round(v,2) for k,v in mx.items()},'arc-min max')
from collections import Counter
print(Counter(x[2] for x in mis)); print([x for x in mis if x[2]!='D60'])
