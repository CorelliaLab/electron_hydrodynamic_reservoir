// Secondary sensitivity check on the frozen open-chamber layout.
const {Chamber,rng}=require('./fluid'),S=require('./sysid')
const design=require('./designs.json').filter(d=>!d.noise).sort((a,b)=>b.val-a.val)[0]
function record(seed,force){
  const c=new Chamber({cavity:design.g[0],radius:design.g[1],force}),r=rng(seed),noise=rng(seed+2000)
  const x=Array.from({length:1104},()=>c.sample(r(),design.pads)).slice(80)
  return [x,x.map(row=>row.map((v,i)=>i?v+.0001*noise():v)),c.peak]
}
const lines=['factor,seed,peak,clean,noisy']
for(const factor of [1,.5,.1,.025]){
  for(const seed of [15001,15002,15003]){
    const a=record(seed,.0015*factor),b=record(seed+1000,.0015*factor)
    lines.push([factor,seed,Math.max(a[2],b[2]),S.analyze(a[0],b[0]).product,S.analyze(a[1],b[1]).product].join(','))
  }
}
require('fs').writeFileSync('drive.csv',lines.join('\n')+'\n')
