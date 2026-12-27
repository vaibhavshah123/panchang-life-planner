import json,datetime as dt
INK,MUTE,LINE="#2A1022","#62506F","#F0E6DE"
Y=json.load(open('yog.json'))
# weekday: 0=Sunday. nakshatra index 0=Ashwini
SARV={0:[0,7,11,12,18,20,25],1:[3,4,7,12,16,21],2:[0,2,11,20,25],3:[3,4,12,16,17,26],4:[0,6,7,16,21,26],5:[0,6,7,16,21,26],6:[3,14,21,26]}
AMRIT={0:12,1:4,2:0,3:16,4:7,5:26,6:3}
YAMA={0:9,1:15,2:5,3:18,4:2,5:3,6:12}
PUSHKAR={'Dwipushkar':[4,13,22],'Tripushkar':[2,6,11,15,20,24]}
def yogas(wd,nk,ti):
    o=[]
    if AMRIT[wd]==nk:o.append('Amrit Siddhi')
    if nk in SARV[wd]:o.append('Sarvartha Siddhi')
    if nk==7 and wd in(0,4):o.append('Guru Pushya' if wd==4 else 'Ravi Pushya')
    if wd in(0,2,6) and ti in(2,7,12):
        o+=[k for k,v in PUSHKAR.items() if nk in v]
    if YAMA[wd]==nk:o.append('Yamaghanta')
    return o
NAMES28="Ananda,Kaladanda,Dhumra,Prajapati,Saumya,Dhwanksha,Dhwaja,Shrivatsa,Vajra,Mudgara,Chhatra,Mitra,Manasa,Padma,Lumbaka,Utpata,Mrityu,Kana,Siddhi,Shubha,Amrita,Musala,Gada,Matanga,Rakshasa,Chara,Sthira,Pravardhamana".split(',')
GOOD={'Ananda','Prajapati','Saumya','Dhwaja','Shrivatsa','Chhatra','Mitra','Manasa','Siddhi','Shubha','Amrita','Matanga','Sthira','Pravardhamana'}
START={0:0,1:4,2:8,3:12,4:16,5:21,6:24}   # positions in the 28-star list (Abhijit is 21)
def anandadi(wd,nk):
    pos=nk if nk<=20 else nk+1
    return NAMES28[(pos-START[wd])%28]
def card(t,x): return f'<section style="background:#fff;border-radius:24px;padding:16px;min-width:0"><h2 style="margin:0 0 10px;font:600 19px \'Fraunces\',serif">{t}</h2>{x}</section>'
def item(a,b): return f'<div style="padding:9px 0;border-bottom:1px solid {LINE};font-size:13px;line-height:1.55"><b>{a}</b><br>{b}</div>'
def note(t): return f'<div style="font-size:12px;line-height:1.5;color:{MUTE};margin-top:8px">{t}</div>'
def pill(t,good): return f'<span style="display:inline-block;margin:0 6px 6px 0;padding:6px 11px;border-radius:999px;font-size:12px;font-weight:700;background:{"#DCEFE3" if good else "#FBDFD8"}">{t}</span>'
NK="Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati".split(',')
def t(s,date): 
    x=dt.datetime.fromisoformat(s); return x.strftime('%H:%M') if s[:10]==date else x.strftime('%H:%M (%-d %b)')

RES=["Success","Danger","Unhappiness","Good fortune","Happiness","Loss of wealth","Good fortune","Prosperity","Decline","Loss of wealth","Honour","Support","Good fortune","Gain of wealth","Loss of wealth","Danger","Danger","Trouble","Success","Well-being","Honour","Loss of wealth","Fear","Family growth","Hardship","Success","Good for a house","Good for marriage"]
# ghatis (24 min) to skip at the start; None = avoid the whole yoga
SKIP={'Kaladanda':None,'Utpata':None,'Mrityu':None,'Rakshasa':None,'Dhumra':1,'Dhwanksha':5,'Vajra':5,'Mudgara':5,'Padma':4,'Lumbaka':4,'Kana':2,'Musala':2,'Gada':7,'Chara':3}
MONEYLOSS={'Dhwanksha','Vajra','Mudgara','Lumbaka','Musala'}
YDO={'Amrit Siddhi':('Start important work, sign papers, invest.','Starting inside Rahu Kalam.'),
 'Sarvartha Siddhi':('Begin the task you want to succeed: applications, purchases, meetings.','Rahu Kalam and Vishti karana.'),
 'Guru Pushya':('Buy gold, start study, open savings or a business.','Treating it as a reason to borrow.'),
 'Ravi Pushya':('Start health or spiritual practice.','Treating it as a reason to borrow.'),
 'Dwipushkar':('Do what you want repeated: save, invest, repay.','Borrowing, spending on repairs or anything you do not want again.'),
 'Tripushkar':('Do what you want repeated: save, invest, repay, buy gold.','Borrowing, lending in haste, quarrels.'),
 'Yamaghanta':('Routine work only.','New work, important travel and money deals.')}
def plus(s,m): return (dt.datetime.fromisoformat(s)+dt.timedelta(minutes=m)).strftime('%H:%M')
def advice(name,a):
    k=SKIP.get(name,0)
    if k is None: return 'Keep to routine work and pending items.','New work, money deals and important travel in this period.'
    till=plus(a,24*k) if k else ''
    if not k:
        if name=='Sthira': return 'House matters, repairs, settling something for the long term.','Nothing specific.'
        if name=='Pravardhamana': return 'Marriage talks and anything meant to grow.','Nothing specific.'
        return 'Good for important work: applications, meetings, purchases.','Nothing specific.'
    av=f'Important starts from {a[11:]} to {till}.'
    if name in MONEYLOSS: av+=' Lending, borrowing or investing in that window; extra care with money all period.'
    return f'Routine work first. Begin what matters after {till}.',av
def lines(do,av): return f'<div style="margin-top:4px;line-height:1.55"><b style="color:#1F8A5B">Do:</b> {do}<br><b style="color:#C4453C">Avoid:</b> {av}</div>'

def today_card():
    d=Y[0]; rows=''
    for s in d['segs']:   # same sunrise and star change as the rest of the dashboard
        for k in ('a','b'): s[k]=s[k].replace('2026-12-28T07:10','2026-12-28T07:12').replace('2026-12-28T16:33','2026-12-28T16:32')
    seen=[]
    for s in d['segs']:
        if seen and seen[-1][0]==s['nk']: seen[-1][2]=s['b']; continue
        seen.append([s['nk'],s['a'],s['b'],s['ti']])
    for nk,a,b,ti in seen:
        an=anandadi(d['wd'],nk)
        ys=yogas(d['wd'],nk,ti)
        rows+=f'<div style="padding:9px 0;border-bottom:1px solid {LINE};font-size:13px"><b>Monday + {NK[nk]}</b> <span style="color:{MUTE}">{t(a,d["date"])} to {t(b,d["date"])}</span><div style="margin-top:6px">'+pill(an+' (Anandadi)',an in GOOD)+''.join(pill(y,y!='Yamaghanta') for y in ys)+'</div>'+f'<div style="color:{MUTE}">{an}: {RES[NAMES28.index(an)].lower()}</div>'+lines(*advice(an,a))+''.join(f'<div style="margin-top:6px"><b>{y}</b>{lines(*YDO[y])}</div>' for y in ys)+'</div>'
    tail='' if any(yogas(d['wd'],s['nk'],s['ti']) for s in d['segs']) else ' No Siddhi yoga today.'
    return card("Today's vaar + nakshatra yogas",rows+note('Results and skip periods follow the traditional Anandadi list; the Do and Avoid wording is the planner\'s suggestion.'+tail))

MONEY=[('Paying a debt','Pay an instalment on Tuesday; Tuesday + Krittika or Ashwini also forms a Siddhi yoga. Visit Hanuman, give jaggery and black chana, recite Rina Mochan Mangal Stotra.'),
 ('Borrowing','Not on Tuesday, Sankranti or Sunday + Hasta. Avoid Dwipushkar and Tripushkar, which are said to repeat the result.'),
 ('Investing and saving','Prefer Guru Pushya or a Siddhi yoga. Thursday: Kubera mantra. Friday: "Om Shreem Mahalakshmyai Namah" 108 times, and give food.'),
 ('Gold or property','Guru or Ravi Pushya, or Tripushkar. For gold, skip Tuesday and Saturday.')]
def money_card():
    return card('Money remedies',''.join(item(a,b) for a,b in MONEY)+note('Traditional practice with no proven effect. A good date does not make an investment safe: check risk, cost and the seller first.'))

def money_today():
    rows=[('Bills and dues','Pay what is due, after 09:12.'),
     ('Borrowing and lending','Not before 09:12; extra care with money till 16:32.'),
     ('Investing, gold, property','No Siddhi or Pushya yoga today, so not a day picked for these.')]
    return card('Money today · Mon 28 Dec',''.join(item(a,b) for a,b in rows)+note('For this day only. Other dates are on the Dates page. Not investment advice.'))

def calendar_card():
    out=[]
    for d in Y:
        best={}
        for s in d['segs']:
            for y in yogas(d['wd'],s['nk'],s['ti']):
                if y not in best: best[y]=[s['a'],s['b']]
                elif best[y][1]==s['a']: best[y][1]=s['b']
        for y,(a,b) in best.items(): out.append((d['date'],y,a,b))
    rows=''.join(f'<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid {LINE};font-size:13px"><b style="white-space:nowrap">{dt.date.fromisoformat(dd).strftime("%a %-d %b")}</b><span style="flex:1">{pill(y,y!="Yamaghanta").replace("margin:0 6px 6px 0","margin:0")}</span><span style="text-align:right;font-size:12px">{t(a,dd)} to {t(b,dd)}</span></div>' for dd,y,a,b in out)
    guide=card('What to do in each yoga',''.join(f'<div style="padding:9px 0;border-bottom:1px solid {LINE};font-size:13px">'+pill(y,y!='Yamaghanta')+lines(*v)+'</div>' for y,v in YDO.items()))
    return guide+card('Yoga calendar · next 5 weeks',note('Mumbai, sunrise to sunrise. Sources differ on the Pushkar and Yamaghanta star lists.')+rows), out
