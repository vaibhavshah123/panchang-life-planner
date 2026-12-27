"""One verdict per day. Only Tara Bala and the Moon's house decide it. Midday Moon."""
import json,datetime as dt
V=json.load(open('vd.json'))
TARA=['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhana','Naidhana','Mitra','Ati Mitra']
STAR,SIGN=23,10   # Asha: Shatabhisha, Kumbha
def verdict(date):
    nk,rs=V[date]; t=(nk-STAR)%27%9; h=(rs-SIGN)%12+1
    ts='against' if t in(2,4,6) else 'neutral' if t==0 else 'for'
    ms='for' if h in(1,3,6,7,10,11) else 'against'
    word='Careful' if h==8 or (ts=='against' and ms=='against') else 'Good' if ts=='for' and ms=='for' else 'Mixed'
    return dict(word=word,tara=TARA[t],ts=ts,house=h,ms=ms)
