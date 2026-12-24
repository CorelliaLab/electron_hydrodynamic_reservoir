// One signed x measurement per fluid cell, plus the original 32-channel reference.
const {Chamber,rng}=require('./fluid')
const [depth,radius,seed,mode]=process.argv.slice(2).map(Number)
const c=new Chamber({cavity:depth,radius,advect:!!mode}), random=rng(seed)
const pads=c.probes(),extra=Array.from({length:12},(_,k)=>c.nearest(5+10*(k%6),k<6?13:18))
const spots=c.cells.filter(i=>(i>>6)<16) // opposite half redundant by symmetry
const samples=[]
for(let t=0;t<1104;t++){
  const row=c.sample(random(),pads)
  if(t<80)continue
  for(const i of extra)row.push(c.j[i],c.v[i])
  for(const i of spots)row.push(c.j[i])
  samples.push(row)
}
process.stdout.write(JSON.stringify({spots,samples}))
