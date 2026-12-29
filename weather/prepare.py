"""Rebuild the static examples with Python, numpy, netCDF4 and scikit-learn.
Place the POWER files listed in sources below next to this file. Run python3 prepare.py.
"""
from pathlib import Path
from datetime import date, timedelta
import json
import numpy as np
from netCDF4 import Dataset, num2date
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

folder = Path(__file__).parent
base = "https://power.larc.nasa.gov/api/temporal/daily/"
sources = {
    param+".nc": base+"regional?latitude-min=27&latitude-max=35&longitude-min=115&longitude-max=123&parameters="+param+
    "&community=AG&start=20250101&end=20251231&format=NETCDF&time-standard=LST"
    for param in ['T2M','PRECTOTCORR']
}
sources["nj.json"] = base+"point?parameters=T2M,PRECTOTCORR,RH2M,PS,WS2M&community=AG&longitude=118.8&latitude=32.06&start=20150101&end=20251231&format=JSON&time-standard=LST"

def days(start):
    return [start + timedelta(days=i) for i in range((date(2026,1,1)-start).days)]

def grid(key):
    with Dataset(folder/(key+'.nc')) as ds:
        t=ds['time']
        assert [v.strftime('%Y%m%d') for v in num2date(t[:],t.units,t.calendar)] == [v.strftime('%Y%m%d') for v in days(date(2025,1,1))]
        assert np.array_equal(ds['lat'][:],np.arange(27,35.1,.5))
        assert np.array_equal(ds['lon'][:],np.arange(115,123,.625))
        field=ds[key]
        assert field.dimensions==('time','lat','lon')
        arr=field[:]
        assert not np.ma.is_masked(arr) and np.isfinite(arr).all() and arr.min()>=field.valid_min and arr.max()<=field.valid_max
        return np.rint(np.asarray(arr,dtype=float)*100).astype(int).reshape(365,-1)

def point():
    records=json.loads((folder/'nj.json').read_text())
    assert records['header']['time_standard']=='LST' and not records['messages']
    assert records['geometry']['coordinates'][:2]==[118.8,32.06]
    variables=records['properties']['parameter']
    keys=[d.strftime('%Y%m%d') for d in days(date(2015,1,1))]
    columns=[]
    for name in ['T2M','PRECTOTCORR','RH2M','PS','WS2M']:
        assert set(variables[name])==set(keys)
        columns.append([variables[name][k] for k in keys])
    a=np.array(columns,dtype=float).T
    assert np.isfinite(a).all() and not (a==records['header']['fill_value']).any() and (a[:,1]>=0).all()
    return a

def predict(a):
    # Each target day uses the previous calendar day's five variables only.
    X=a[:-1]
    y=(a[1:,1]>=1).astype(int)
    split=len(y)-365
    model=make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000))
    model.fit(X[:split],y[:split])
    prob=model.predict_proba(X[split:])[:,1].round(6)
    print('train/test:',split,len(prob))
    return {'prob':prob.tolist(),'prior':np.rint(X[split:,1]*100).astype(int).tolist()}

if __name__=='__main__':
    a=point()
    rain=grid('PRECTOTCORR')
    temp=grid('T2M')
    for i,field in enumerate([temp,rain]):
        assert np.array_equal(np.rint(a[-365:,i]*100),field[:,10*13+6])
    obj=dict(sources=sources,rain=rain.tolist(),temp=temp.tolist(),**predict(a))
    (folder/'data.js').write_text('const meteo = '+json.dumps(obj,separators=(',',':'))+';\n')
