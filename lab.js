const el=id=>document.getElementById(id), put=(id,x)=>el(id).textContent=x
const map=el('map'),ctx=map.getContext('2d'), aqua='#69efd1',gold='#ffe295'
let chamber,pads,paused=false,t=0,pulse=0,historyRows=[],drag=-1,serial=0,last,preview=rng(77)
let params={}
const fields=[
 ['nu','Viscosity',.06,.22,.01,.09],['drag','Momentum loss',.004,.04,.002,.008],
 ['cavity','Cavity depth',0,9,1,9],['radius','Obstacle radius',0,4,1,3],
 ['force','Drive amplitude',.0003,.0021,.0001,.0015],['steps','Ticks / symbol',4,18,1,10]]
const tips={
  nu:'How strongly neighboring layers smooth out speed differences.',
  drag:'How much motion fades each tick. More loss shortens the trace.',
  cavity:'How far the channel widens above and below. Zero closes the pockets.',
  radius:'Size of the round barrier. Zero removes it.',
  force:'Strength of the push. Weak interactions can disappear in noise.',
  steps:'How long each input lasts. Longer pulses give the previous one more time to fade.'
}
for(const [id,title,min,max,step,value] of fields){
  const l=document.createElement('label')
  l.innerHTML=title+'<output id="o'+id+'"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" aria-label="'+title+'"><small>'+tips[id]+'</small>'
  el('controls').append(l);el(id).oninput=()=>reset()
}
function clear(){
  put('meaning','');serial++;last=null;el('save').disabled=true;el('progress').style.width='0%'
  for(const k of ['prod','base','sq','dim','res'])put(k,'—')
  el('lags').getContext('2d').clearRect(0,0,420,200)
  const blind=el('blind').checked
  put('scope',blind?'Eight movable probes only. The worker receives no grid, geometry or model parameters.':'Diagnostic mode adds 24 fixed interior samples (both components at 12 sites). Compare with the eight probes alone.')
  put('n',blind?'8 channels':'32 channels')
  put('msg','Ready · 1,024 train + 1,024 test symbols per model.')
}
function reset(defaults=false){
  for(const [k,,,,,v] of fields){
    if(defaults)el(k).value=v
    params[k]=+el(k).value;put('o'+k,params[k])
  }
  if(defaults){el('layout').selectedIndex=0;el('noise').checked=false;el('model').value='1';el('blind').checked=true;el('drive').selectedIndex=0}
  params.advect=!!+el('model').value
  chamber=new Chamber(params)
  pads=defaults||!pads?chamber.probes():pads.map(i=>chamber.nearest(i%64,i>>6))
  t=0;pulse=0;historyRows=[];preview=rng(77);clear();paint()
}
function paint(){
  const {j,v,cells}=chamber
  const scale=Math.max(.00001,...cells.map(i=>Math.abs(j[i])))
  put('scale',scale.toFixed(5));put('peak','peak '+(chamber.peak||0).toFixed(4))
  ctx.fillStyle='#081520';ctx.fillRect(0,0,960,480)
  for(const i of cells){
    const x=i%64*15,y=(i>>6)*15,s=Math.abs(j[i])/scale
    ctx.fillStyle=j[i]>=0?'rgb(19,'+(53+133*s)+','+(73+108*s)+')':'rgb('+(19+202*s)+','+(53+50*s)+','+(73+21*s)+')'
    ctx.fillRect(x,y,15,15)
    if(i%3===0&&(i>>6)%2===0&&Math.hypot(j[i],v[i])>scale*.018){
      ctx.save();ctx.translate(x+7,y+7);ctx.rotate(Math.atan2(v[i],j[i]))
      ctx.strokeStyle='#e9ffffb0';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(9,0);ctx.lineTo(4,-4);ctx.moveTo(9,0);ctx.lineTo(4,4);ctx.stroke();ctx.restore()
    }
  }
  pads.forEach((i,k)=>{
    const x=i%64*15+7,y=(i>>6)*15+7
    ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();ctx.fillStyle='#102232';ctx.textAlign='center';ctx.font='bold 18px monospace';ctx.fillText(k+1,x,y+6)
  })
  const g=el('trace').getContext('2d');g.clearRect(0,0,800,106)
  for(let k=0;k<2;k++){
    g.beginPath();g.strokeStyle=k?aqua:gold;g.lineWidth=2
    const d=Math.max(.00001,...historyRows.map(r=>Math.abs(r[k])))
    historyRows.forEach((r,i)=>g.lineTo(i*5,53-46*r[k]/d));g.stroke()
  }
}
function point(e){
  const b=map.getBoundingClientRect()
  return chamber.nearest((e.clientX-b.left)*64/b.width-.5,(e.clientY-b.top)*32/b.height-.5)
}
map.onpointerdown=e=>{
  const i=point(e);drag=pads.findIndex(p=>Math.hypot(p%64-i%64,(p>>6)-(i>>6))<2.6)
  if(drag>=0)map.setPointerCapture(e.pointerId)
}
map.onpointermove=e=>{if(drag>=0){pads[drag]=point(e);clear();paint()}}
map.onlostpointercapture=()=>drag=-1
el('pause').onclick=()=>{paused=!paused;put('pause',paused?'Resume':'Pause')}
el('reset').onclick=()=>{reset(true);paused=false;put('pause','Pause')}
el('inject').onclick=()=>{pulse=3;if(paused)el('pause').click()}
el('apply').onclick=()=>{
  const index=el('layout').selectedIndex,noise=el('noise').checked
  reset(true)
  el('layout').selectedIndex=index
  el('noise').checked=noise
  if(index>0){
    pads=[[548,608,237,539,490,170,664,982],[351,359,663,172,345,688,165,161],[101,791,675,411,492,480,293,161]][index-1]
    if(index>=2)el('radius').value='0'
    reset()
  }
  return run()
}
el('noise').onchange=clear
el('blind').onchange=clear;el('model').onchange=()=>reset()
function advance(){
  if(paused)return
  const u=pulse>0?.8:[t%18<5?.6:t%18<10?-.6:0,.6*Math.sin(t*.42),preview(),0][el('drive').selectedIndex]
  t++;if(pulse>0)pulse--
  try{historyRows.push(chamber.sample(u,pads));if(historyRows.length>160)historyRows.shift();paint()}
  catch(e){el('pause').click();put('peak','Guard · reduce drive and reset')}
}
const source='const S=('+createSysID.toString()+')();onmessage=e=>{const {train,test}=e.data;postMessage(S.analyze(train,test))}'
function measure(data){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
    const w=new Worker(url);URL.revokeObjectURL(url)
    w.onmessage=e=>{w.terminate();resolve(e.data)}
    w.onerror=()=>{w.terminate();reject(Error('Analysis worker failed'))}
    w.postMessage(data)
  })
}
async function run(){
  clear()
  const id=serial,blind=el('blind').checked,noise=el('noise').checked,records=[]
  let count=0
  try{
    for(const advect of params.advect?[true,false]:[false]){
      const data={}
      for(const [key,seed] of [['train',12],['test',1012]]){
        const c=new Chamber({...params,advect}), r=rng(seed),jitter=rng(seed+2000),rows=[]
        const extra=Array.from({length:12},(_,k)=>c.nearest(5+10*(k%6),k<6?13:18))
        for(let t=0;t<1104;t++){
          if(id!==serial)return
          const row=c.sample(r(),pads)
          if(!blind)for(const i of extra)row.push(c.j[i],c.v[i])
          if(t>=80)rows.push(noise?row.map((v,i)=>i?v+.0001*jitter():v):row)
          if(t%48===0){
            put('msg',(advect?'Quadratic':'Linear')+' · '+key+' · '+t+' / 1104')
            el('progress').style.width=(100*(count+t/1104)/(params.advect?4:2))+'%'
            await new Promise(f=>setTimeout(f,0))
          }
        }
        count++;data[key]=rows
      }
      records.push({advect,...data,metrics:await measure(data)})
      if(id!==serial)return
    }
    last={params:{...params},pads:[...pads],blind,noise,train:records[0].train,test:records[0].test,metrics:records[0].metrics,control:records[records.length-1]}
    el('save').disabled=false
    const m=last.metrics,f=x=>x==null?'—':x.toFixed(4)
    put('prod',f(m.product));put('base',f(last.control.metrics.product));put('dim',f(m.dimension));put('sq',f(m.legendre2))
    const good=m.forwardResidual.filter(x=>x!==null)
    put('res',f(good.length?good.reduce((a,b)=>a+b)/good.length:null))
    const baseline=last.control.metrics.product
    const delta=m.product-baseline
    put('meaning',!params.advect?'You selected the comparison model. Both columns show the same result. Choose quadratic transport to test interactions.':
      m.product==null||baseline==null?'The score is undefined for this record.':
      (m.product<=0?'The average guess did at least as well. ':'The readout reduced squared error by '+(100*m.product).toFixed(1)+'% versus the average guess. ')+
      'Difference from linear control: '+(delta>0?'+':'')+delta.toFixed(3)+' R².')
    el('lags').setAttribute('aria-label','Recall scores by lag: '+m.lags.map(f).join(', '))
    put('msg',params.advect?'Matched pair complete · seeds 12 / 1012':'Linear preview selected · both scores show the same control.')
    el('progress').style.width='100%'
    const g=el('lags').getContext('2d');g.font='15px monospace';g.textAlign='center'
    m.lags.forEach((x,k)=>{
      g.fillStyle=x<0?'#ed8876':aqua;g.fillRect(k*52+9,146,34,-125*Math.max(-.12,x))
      g.fillStyle='#c6d8e5';g.fillText(k+1,k*52+26,186);g.fillText(x===null?'—':x.toFixed(2),k*52+26,138-125*Math.max(0,x))
    })
  }catch(e){if(id===serial)put('msg',e.message)}
}
el('run').onclick=run
el('save').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(last)],{type:'application/json'}))
  a.download='vortex.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
reset(true)
const requested=Number(new URLSearchParams(location.search).get('layout'))
if([1,2,3].includes(requested)){
  el('layout').selectedIndex=requested
  el('apply').click()
}else run()
setInterval(advance,55)
