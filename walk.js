// Same solver as the lab. Scores are five-pair means from holdout.csv.
const byId=id=>document.getElementById(id), ctx=byId('flow').getContext('2d')
const tabs=[...document.querySelectorAll('.chap-btn')]
const notes=[
  ['A two-pulse loop','Watch the colors reverse','A positive pulse pushes right. A negative pulse follows. Then the drive stops. The flow takes time to settle, so each new pulse meets a trace of the last.'],
  ['Product score · 0.0003','Memory is only half the task','The eight gold probes can recall the last pulse quite well. But a simple weighted sum of their readings barely predicts the product of the last two pulses.'],
  ['Product score · 0.2867','Same flow, better view','We moved the eight probes. Their new readings reveal more of the interaction. They beat the original 32 measurements, which scored 0.2219.'],
  ['Product score · 0.4080','Take out the obstacle','We removed the circle and searched again for eight locations. This combination scored highest. Add noise or weaken the drive and much of the advantage can disappear.']
]
const c=new Chamber(),openFlow=new Chamber({radius:0})
let step=0,clock=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(){
  const model=step===3?openFlow:c
  const pads=[c.probes(),c.probes(),[548,608,237,539,490,170,664,982],[351,359,663,172,345,688,165,161]][step]
  ctx.fillStyle='#0a1922';ctx.fillRect(0,0,960,480)
  for(const i of model.cells){
    const x=i%64*15,y=(i>>6)*15,j=model.j[i],v=model.v[i],a=Math.min(1,Math.abs(j)/.037)
    ctx.fillStyle=j>=0?'rgb(18,'+(50+150*a)+','+(70+104*a)+')':'rgb('+(18+208*a)+','+(50+65*a)+','+(70+19*a)+')'
    ctx.fillRect(x,y,15,15)
    if(i%3===0&&(i>>6)%2===0&&Math.hypot(j,v)>.0007){
      ctx.save();ctx.translate(x+7,y+7);ctx.rotate(Math.atan2(v,j))
      ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(9,0);ctx.lineTo(3,5);ctx.moveTo(9,0);ctx.lineTo(3,-5)
      ctx.strokeStyle='#f8fffbc4';ctx.lineWidth=2;ctx.stroke();ctx.restore()
    }
  }
  for(const i of pads){
    ctx.beginPath();ctx.arc(i%64*15+7,(i>>6)*15+7,12,0,Math.PI*2)
    ctx.fillStyle='#ffdb81';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#1d2430';ctx.stroke()
  }
}
function advance(){
  const phase=clock++%120,u=phase<27?.68:phase<65?-.64:0
  for(let i=0;i<2;i++){c.tick(u);openFlow.tick(u)}
}
function show(k){
  step=k
  tabs.forEach((tab,i)=>{tab.classList.toggle('active',i===k);tab.setAttribute('aria-pressed',i===k)})
  byId('count').textContent='0'+(k+1)
  ;['metric','chapter','story'].forEach((id,i)=>byId(id).textContent=notes[k][i])
  byId('next').textContent=k===3?'Try this layout ↗':'Next step →'
  draw()
}
tabs.forEach((t,i)=>t.onclick=()=>show(i))
byId('next').onclick=()=>{if(step===3)location.href='simulator.html?layout=2';else show(step+1)}
function button(){byId('play').textContent=paused?'Play flow':'Pause flow'}
byId('play').onclick=()=>{paused=!paused;button()}
for(let i=0;i<17;i++)advance()
button();show(0)
setInterval(()=>{if(!paused&&!document.hidden&&byId('flow').getBoundingClientRect().bottom>0){advance();draw()}},55)
