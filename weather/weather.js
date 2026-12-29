'use strict';
const $ = id => document.getElementById(id);
const cities = [
  ['南京',118.8,32.06],['扬州',119.42,32.39],['上海',121.47,31.23],
  ['杭州',120.16,30.25],['合肥',117.23,31.82],['南昌',115.86,28.68]
];
const dates = meteo.rain.map((_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));
const months = Array.from({length:12},(_,i)=>dates.map((d,j)=>+d.slice(5,7)===i+1?j:-1).filter(j=>j>=0));
const fixed = n => (n/100).toFixed(2);
const sum = a => a.reduce((s,v)=>s+v,0);
const lon = k => 115+(k%13)*.625;
const lat = k => 27+Math.floor(k/13)*.5;
const nearest = (x,y)=> Math.round((y-27)*2)*13+Math.round((x-115)/.625);
const cellLabel = k => lon(k)+'°E · '+lat(k)+'°N';
const nj = nearest(...cities[0].slice(1));
const njRain = meteo.rain.map(r=>r[nj]);
const peakDay = njRain.indexOf(Math.max(...njRain));
const fmtDate = d => dates[d].slice(5).replace('-','/');
const dataNote = 'NASA POWER · MERRA-2 | 2026-12-30 | LST | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/';
let day=peakDay, point=0, x=cities[0][1], y=cities[0][2], cell=nj;
let mode='rain', month=+dates[day].slice(5,7)-1;
let monthly=[];
const palette=['#e2eaf5','#c1e7f3','#83cce6','#4395ca','#365ab0','#6540a4','#ba3d76','#f17654'];
const bins=[0,.1,1,5,10,25,50,100];
const color=v=>palette[bins.filter(n=>v>=n*100).length-1];
function download(name,columns,rows,process){
  const content=[columns.concat('数据与许可','处理方式'),...rows.map(r=>r.concat(dataNote,process))]
    .map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/csv;charset=utf-8'}));
  a.download=name+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('scale').innerHTML=bins.map((n,i)=>`<span style="border-color:${palette[i]}">${i===0?'&lt;0.1':'≥'+n}</span>`).join('');
$('point').innerHTML=cities.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')+'<option value="-1" disabled>自选坐标</option>';
$('presets').innerHTML=cities.map(([name],i)=>`<button data-city="${i}">${name}</button>`).join('');
function drawMap(){
  const values=meteo.rain[day], max=Math.max(...values), best=values.indexOf(max);
  const px=k=>32+(k%13)*30,py=k=>12+(16-Math.floor(k/13))*22;
  let marks=values.map((v,k)=>`<rect data-k="${k}" x="${px(k)}" y="${py(k)}" width="29.6" height="21.6" fill="${color(v)}"><title>${cellLabel(k)} · ${fixed(v)} mm</title></rect>`).join('');
  for(let i=0;i<17;i+=4)marks+=`<text x="26" y="${py(i*13)+15}" text-anchor="end">${27+i/2}°</text>`;
  for(let i=0;i<13;i+=3)marks+=`<text x="${px(i)+15}" y="403" text-anchor="middle">${lon(i)}°</text>`;
  for (const [i,[name,cx,cy]] of cities.entries()){
    const k=nearest(cx,cy), dy=i===1?-7:17;
    marks+=`<g pointer-events="none"><circle cx="${px(k)+15}" cy="${py(k)+11}" r="3" fill="#142c4b" stroke="white"/><text class="caption" text-anchor="middle" x="${px(k)+15}" y="${py(k)+11+dy}">${name}</text></g>`;
  }
  marks+=`<g pointer-events="none" fill="none"><rect x="${px(cell)+1}" y="${py(cell)+1}" width="28" height="20" rx="3" stroke="white" stroke-width="4"/><rect x="${px(cell)+1}" y="${py(cell)+1}" width="28" height="20" rx="3" stroke="#162844" stroke-width="2"/></g>`;
  $('raster').innerHTML=`<svg viewBox="0 0 438 410" font-size="13">${marks}</svg>`;
  $('day').value=dates[day];
  $('mapDate').textContent=dates[day];
  $('prev').disabled=day===0;
  $('next').disabled=day===364;
  $('location').innerHTML=`<p>${point<0?'自选':cities[point][0]}网格 · ${cellLabel(cell)}</p><strong>${fixed(values[cell])}<small>mm</small></strong><p>${dates[day]} · 选中网格日降水量</p>`;
  $('spatial').textContent=`当日有 ${values.filter(v=>v>=2500).length} 个网格达到 25 mm。区域最大值为 ${fixed(max)} mm（${cellLabel(best)}）。`;
  timeline();
}
function setDay(i){
  if(i>=0 && i<365){day=i;drawMap()}else $('day').value=dates[day];
}
function selectPoint(i,cx,cy){
  point=i;
  [x,y]=i<0?[cx,cy]:cities[i].slice(1);
  cell=nearest(x,y);
  $('point').value=i;
  $('coordinates').elements.lon.value=x;
  $('coordinates').elements.lat.value=y;
  $('presets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.city===i));
  $('matched').textContent=`查询 ${x}°E · ${y}°N　匹配网格 ${cellLabel(cell)}　共 365 天`;
  drawMap();
  summarize();
}
$('point').onchange=e=>selectPoint(+e.target.value);
$('presets').onclick=e=>{if(e.target.dataset.city!=null)selectPoint(+e.target.dataset.city)};
$('coordinates').onsubmit=e=>{
  e.preventDefault();
  const fields=e.currentTarget.elements;
  selectPoint(-1,fields.lon.valueAsNumber,fields.lat.valueAsNumber);
};
$('prev').onclick=()=>setDay(day-1);
$('next').onclick=()=>setDay(day+1);
$('day').onchange=e=>setDay(dates.indexOf(e.target.value));
$('peak').onclick=()=>{day=peakDay;selectPoint(0)};
function useCell(k){selectPoint(-1,lon(k),lat(k))}
$('raster').tabIndex=0;
$('raster').onclick=e=>{const k=e.target.closest('[data-k]');if(k)useCell(+k.dataset.k)};
$('raster').onkeydown=e=>{
  const move={ArrowUp:13,ArrowDown:-13,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!move)return;
  e.preventDefault();
  if((move===1 && cell%13===12)||(move===-1 && cell%13===0))return;
  const k=cell+move;
  if(k>=0 && k<221)useCell(k);
};
$('saveGrid').onclick=()=>download('rain-'+dates[day],['日期_LST','经度_E','纬度_N','日降水_mm'],meteo.rain[day].map((v,k)=>[dates[day],lon(k),lat(k),fixed(v)]),'区域逐日切片');

// Both plots accept keyboard selection. Keep focus when replacing SVG bars.
function plot(id,values,labels,selected,onSelect,unit,fill){
  const box=$(id),width=Math.max(box.clientWidth,265),height=id==='monthly'?215:148;
  const top=23,bottom=height-27,high=Math.max(...values,1),low=Math.min(0,...values);
  const pos=v=>bottom-(v-low)/(high-low)*(bottom-top);
  const step=width/values.length, bw=step*.62;
  const focused=box.contains(document.activeElement);
  let source='';
  for(const level of [0,.5,1]){
    const y=pos(high*level);
    source+=`<path d="M0 ${y} H${width}" stroke="var(--line)" stroke-dasharray="${level?'3 4':'0'}"/>`;
  }
  values.forEach((v,i)=>{
    const cx=step*(i+.5), active=i===selected;
    const h=Math.abs(pos(0)-pos(v));
    const showNumber=active || (id==='monthly' && step>=45);
    const anchor=step<42 && i===0?'start':step<42 && i===values.length-1?'end':'middle';
    const tx=anchor==='start'?0:anchor==='end'?width:cx;
    source+=`<g role="button" tabindex="${active?0:-1}" aria-label="${labels[i]} ${v.toFixed(2)} ${unit}" aria-pressed="${active}" data-i="${i}">
      <title>${labels[i]} · ${v.toFixed(2)} ${unit}</title>
      <rect x="${cx-step/2}" width="${step}" height="${height}" fill="transparent"/>
      <rect x="${cx-bw/2}" width="${bw}" y="${Math.min(pos(0),pos(v))}" height="${Math.max(1,h)}" rx="${Math.min(h/2,4)}" fill="${active?'var(--hot)':fill}" opacity="${active?1:.82}"/>
      ${showNumber?`<text text-anchor="${anchor}" x="${tx}" y="${Math.min(pos(0),pos(v))-7}" style="fill:${active?'var(--hot)':'var(--muted)'}" font-weight="${active?700:500}">${v.toFixed(1)}</text>`:''}
      ${id==='monthly'||i%3===1?`<text text-anchor="middle" x="${cx}" y="${height-5}">${id==='monthly' && step<37?i+1:labels[i]}</text>`:''}
    </g>`;
  });
  box.innerHTML=`<svg width="100%" height="${height}" font-size="${step<40?11:12}" aria-label="${unit}，用左右键切换">${source}</svg>`;
  box.onclick=e=>{const g=e.target.closest('g[data-i]');if(g)onSelect(+g.dataset.i)};
  box.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){
      e.preventDefault();
      const n=selected+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0);
      if(n>=0&&n<values.length)onSelect(n);
    }
  };
  if(focused)box.querySelector('[tabindex="0"]').focus({preventScroll:true});
}
function timeline(){
  const start=Math.max(0,Math.min(day-7,350));
  const ids=Array.from({length:15},(_,i)=>start+i);
  plot('timeline',ids.map(i=>meteo.rain[i][cell]/100),ids.map(fmtDate),day-start,i=>setDay(i+start),'mm','var(--bar)');
}
function summarize(){
  const rain=meteo.rain.map(r=>r[cell]),temp=meteo.temp.map(r=>r[cell]);
  monthly=months.map(ids=>{
    const p=ids.map(i=>rain[i]);
    return {temp:sum(ids.map(i=>temp[i]))/ids.length,rain:sum(p),wet:p.filter(v=>v>=100).length,max:Math.max(...p)};
  });
  const stats=[['全年降水量 · mm',fixed(sum(rain))],['年平均气温 · °C',fixed(sum(temp)/365)],['降水日 · 天',rain.filter(v=>v>=100).length],['最大日降水 · mm',fixed(Math.max(...rain))]];
  $('annual').innerHTML=stats.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
  showMonth(month);
}
function showMonth(i){
  month=i;
  const m=monthly[i];
  const unit=mode==='rain'?'mm':'°C';
  $('monthTitle').textContent='逐月统计 · '+unit;
  plot('monthly',monthly.map(v=>v[mode]/100),months.map((_,i)=>i+1+'月'),i,showMonth,unit,mode==='rain'?'var(--bar)':'var(--good)');
  $('monthDetail').textContent=`${i+1} 月　累计降水 ${fixed(m.rain)} mm　平均气温 ${fixed(m.temp)} °C　降水日 ${m.wet} 天　最大日降水 ${fixed(m.max)} mm`;
}
$('mode').onclick=e=>{
  if(!e.target.dataset.mode)return;
  mode=e.target.dataset.mode;
  $('mode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  showMonth(month);
};
const pointFields=['查询点','查询经度_E','查询纬度_N','网格经度_E','网格纬度_N'];
const pointRow=(name,cx,cy,k)=>[name,cx,cy,lon(k),lat(k)];
const current=()=>pointRow(point<0?'自选':cities[point][0],x,y,cell);
function daily(row){
  const k=nearest(row[1],row[2]);
  return dates.map((d,i)=>[...row,d,fixed(meteo.temp[i][k]),fixed(meteo.rain[i][k])]);
}
const dayFields=[...pointFields,'日期_LST','2米日均温_C','日降水_mm'];
$('savePoint').onclick=()=>download(current()[0]+'-2025-daily',dayFields,daily(current()),'经纬度最近格点');
$('saveCities').onclick=()=>download('six-points-2025',dayFields,cities.flatMap(([name,cx,cy])=>daily(pointRow(name,cx,cy,nearest(cx,cy)))),'经纬度最近格点');
$('saveMonth').onclick=()=>download(current()[0]+'-2025-monthly',[...pointFields,'月份_LST','2米平均气温_C','累计降水_mm','降水日_至少1mm','最大日降水_mm'],
  monthly.map((m,i)=>[...current(),dates[months[i][0]].slice(0,7),fixed(m.temp),fixed(m.rain),m.wet,fixed(m.max)]),'逐日值按月汇总');

const tags=['命中','漏报','空报','正确无雨'];
const colors=['var(--good)','#e49040','#c65677','var(--line)'];
const classify=(wet,yes)=>wet?(yes?0:1):(yes?2:3);
function verify(pred){
  const result=njRain.map((v,i)=>classify(v>=100,pred[i]));
  const counts=tags.map((_,t)=>result.filter(v=>v===t).length);
  const [h,m,f]=counts;
  return {result,counts,csi:h/(h+m+f),pod:h/(h+m),far:h+f?f/(h+f):null};
}
const base=verify(meteo.prior.map(v=>v>=100));
const rate=v=>v===null?'—':(v*100).toFixed(1)+'%';
function experiment(){
  const threshold=+$('threshold').value/100;
  $('pct').value=$('threshold').value+'%';
  const model=verify(meteo.prob.map(p=>p>=threshold));
  const methods=[['逻辑回归',model],['沿用前一天',base]];
  const [h,m,f]=model.counts;
  const d=model.csi-base.csi;
  const compare=d===0?'与基线相同':`比基线${d>0?'高':'低'} ${Math.abs(d).toFixed(3)}`;
  $('verdict').textContent=`全年有 ${h+m} 个降水日。模型命中 ${h} 天、漏报 ${m} 天，另有 ${f} 天空报。CSI ${compare}。`;
  $('matrix').innerHTML=methods.map(([name,t])=>`<p>${name} · ${t.counts.map((n,i)=>tags[i]+' '+n).join(' / ')}</p><div>${t.counts.map((v,i)=>v?`<span title="${tags[i]} ${v} 天" style="background:${colors[i]};flex:${v}"></span>`:'').join('')}</div>`).join('');
  $('legend').innerHTML=tags.map((v,i)=>`<span><i style="background:${colors[i]}"></i>${v}</span>`).join('');
  $('scores').innerHTML=methods.map(([name,t])=>`<tr><td>${name}</td><td>${t.csi.toFixed(3)}</td><td>${rate(t.pod)}</td><td>${rate(t.far)}</td></tr>`).join('');
  $('saveModel').onclick=()=>download('nanjing-2025-'+$('threshold').value+'pct',['日期_LST','前日降水_mm','当日参考降水_mm','报雨概率','概率阈值','逻辑回归','沿用前一天'],
    dates.map((v,i)=>[v,fixed(meteo.prior[i]),fixed(njRain[i]),meteo.prob[i],threshold,tags[model.result[i]],tags[base.result[i]]]),'南京网格次日降水回测_事件阈值1mm');
}
$('threshold').oninput=experiment;
$('reset').onclick=()=>{$('threshold').value=50;experiment()};
let noticeTimer;
async function copy(text){
  try {
    await navigator.clipboard.writeText(text);
    $('notice').textContent='已复制';
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>$('notice').textContent='',2200);
  }catch{
    $('manual').hidden=false;
    $('manual').textContent=text;
    $('manual').scrollIntoView({block:'center'});
  }
}
$('copy').onclick=()=>copy('用途与截止时间\n研究区或经纬度清单\n时间范围、时区与逐时/逐日/逐月\n需要的变量、单位与统计规则\n数据来源（站点实测或网格资料）及授权情况\n期望格式、表头或参考图');
document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{
  const u=new URL('https://lewchen.github.io/weather/');
  u.hash=b.dataset.share;
  if(b.dataset.share==='model')u.searchParams.set('threshold',$('threshold').value);
  else if(b.dataset.share!=='batch'){
    u.searchParams.set('lon',x);u.searchParams.set('lat',y);u.searchParams.set('date',dates[day]);
    if(b.dataset.share==='series'){u.searchParams.set('month',month+1);u.searchParams.set('mode',mode)}
  }
  copy(u.href);
});
const params=new URLSearchParams(location.search);
const validDay=dates.indexOf(params.get('date'));
if(validDay>=0)day=validDay;
const m=Number(params.get('month'));
if(Number.isInteger(m)&&m>0&&m<=12)month=m-1;
if(params.get('mode')==='temp'){
  mode='temp';
  $('mode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
}
const threshold=Number(params.get('threshold'));
if(threshold>=10&&threshold<=90&&threshold%5===0)$('threshold').value=threshold;
const cx=Number(params.get('lon')),cy=Number(params.get('lat'));
if(cx>=115&&cx<=122.5&&cy>=27&&cy<=35)selectPoint(cities.findIndex(c=>c[1]===cx&&c[2]===cy),cx,cy);
else selectPoint(0);
experiment();
window.addEventListener('resize',()=>{timeline();showMonth(month)});
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('../sw.js',{updateViaCache:'none'}).catch(()=>{});
}

// Keep pasted records local. Never write arbitrary text to HTML or spreadsheet cells.
const demo=['2025-08-10,118.80,32.06','2025-08-11,118.80,32.06','2025-08-11,119.42,32.39','2025-08-12,120.16,30.25','2025-08-12,113.20,31.30'];
function parseSample(line,n){
  const fields=line.includes('\t')?line.split('\t'):line.match(/[,，]/)?line.split(/[,，]/):line.trim().split(/ +/);
  const [d='',x='',y='']=fields.map(v=>v.trim());
  const validCoord=s=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) && Number.isFinite(+s);
  const i=dates.indexOf(d);
  const row=[n,/^\d{4}-\d{2}-\d{2}$/.test(d)?d:'',validCoord(x)?+x:'',validCoord(y)?+y:''];
  const issue=msg=>row.concat('','','','',msg);
  if(fields.length!==3)return issue('列数有误');
  if(i<0)return issue('日期有误或超出范围');
  if(!validCoord(x)||!validCoord(y))return issue('坐标有误');
  if(+x<115||+x>122.5||+y<27||+y>35)return issue('超出区域');
  const k=nearest(+x,+y);
  return row.concat(lon(k),lat(k),fixed(meteo.temp[i][k]),fixed(meteo.rain[i][k]),'已匹配');
}
function matchRecords(){
  const lines=$('samples').value.split(/\r?\n/);
  const tooLong=lines.length>500;
  const rows=tooLong?[]:lines.flatMap((line,i)=>line.trim()?[parseSample(line,i+1)]:[]);
  const count=rows.filter(r=>r[8]==='已匹配').length;
  $('result').textContent=tooLong?'超过 500 行，请分批处理':`已匹配 ${count} 条 · 待核对 ${rows.length-count} 条${rows.length>10?'（预览前 10 条）':''}`;
  $('rows').replaceChildren();
  for(const [n,d,,,a,b,t,p,status] of rows.slice(0,10)){
    const tr=$('rows').insertRow();
    if(status!=='已匹配')tr.className='issue';
    for(const v of [n,d,a?`${a} / ${b}`:'',t,p,status])tr.insertCell().textContent=v||'—';
  }
  $('saveBatch').disabled=!rows.length;
  $('saveBatch').onclick=()=>download('matched-2025',['原行号','日期_LST','查询经度_E','查询纬度_N','网格经度_E','网格纬度_N','日均温_C','日降水_mm','状态'],rows,'日期与最近格点匹配');
}
$('samples').oninput=matchRecords;
$('example').onclick=()=>{$('samples').value=demo.join('\n');matchRecords()};
$('example').onclick();
