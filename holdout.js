const {Chamber,rng}=require('./fluid'),S=require('./sysid'),assert=require('node:assert/strict')
const designs=require('./designs.json')
const primary=designs[0],winner=designs.filter(d=>!d.noise).sort((a,b)=>b.val-a.val)[0],robust=designs.find(d=>d.noise)
function simulate(design,advect,seed){
  const [cavity,radius]=design.g
  const c=new Chamber({cavity,radius,advect}),r=rng(seed)
  const extra=Array.from({length:12},(_,k)=>c.nearest(5+10*(k%6),k<6?13:18))
  const groups={original:[],mixed:[],selected:[]}
  if(design===winner)groups.robust=[]
  const p=c.probes()
  for(const i of design.pads)assert(!c.solid[i])
  for(let t=0;t<1104;t++){
    const u=r(),row=c.sample(u,p)
    if(t<80)continue
    groups.original.push(row)
    groups.mixed.push([...row,...extra.flatMap(i=>[c.j[i],c.v[i]])])
    groups.selected.push([u,...design.pads.map(i=>c.j[i])])
    if(groups.robust)groups.robust.push([u,...robust.pads.map(i=>c.j[i])])
  }
  return groups
}
function add(rows,seed){
  const random=rng(seed)
  return rows.map(row=>row.map((v,i)=>i?v+random()*.0001:v))
}
const results=['depth,radius,seed,quadratic,layout,noise,product,lag1']
for(const design of [primary,winner])for(const advect of [true,false]){
  for(const seed of [5001,5002,5003,5004,5005]){
    const a=simulate(design,advect,seed), b=simulate(design,advect,seed+1000)
    for(const name of Object.keys(a))for(const noise of [false,true]){
      const v=S.analyze(noise?add(a[name],seed+2000):a[name],noise?add(b[name],seed+3000):b[name])
      results.push([...design.g,seed,+advect,name,+noise,v.product,v.lags[0]].join(','))
    }
  }
  console.log('Checked',design.g,advect)
}
require('fs').writeFileSync('holdout.csv',results.join('\n')+'\n')
