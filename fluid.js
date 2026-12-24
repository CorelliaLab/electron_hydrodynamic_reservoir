// D2Q9 perturbations around unit density. Force applied by exact equilibrium shift.
function rng(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1)
}
class Chamber {
  constructor({nu=.09,drag=.008,cavity=9,radius=3,advect=true,force=.0015,steps=10}={}){
    Object.assign(this,{nu,drag,cavity,radius,advect,force,steps})
    const W=this.W=64,H=this.H=32,N=W*H
    this.x=[0,1,0,-1,0,1,-1,-1,1];this.y=[0,0,1,0,-1,1,1,-1,-1]
    this.w=[4/9,1/9,1/9,1/9,1/9,1/36,1/36,1/36,1/36]
    this.a=new Float64Array(N*9);this.b=this.a.slice()
    this.j=new Float64Array(N);this.v=this.j.slice()
    this.cells=[];this.solid=new Uint8Array(N);this.dest=new Int32Array(N*9)
    for(let i=0;i<N;i++){
      const x=i%W,y=i>>6
      const wall=(y<10||y>21)&&!(x>=25&&x<=45&&y>=10-cavity&&y<=21+cavity)
      this.solid[i]=wall||Math.hypot(x-18,y-15.5)<radius
      if(!this.solid[i])this.cells.push(i)
    }
    const opposite=[0,3,4,1,2,7,8,5,6]
    for(const i of this.cells)for(let q=0;q<9;q++){
      const n=i-i%W+((i+this.x[q]+W)%W)+this.y[q]*W
      this.dest[9*i+q]=this.solid[n]?9*i+opposite[q]:9*n+q
    }
  }
  tick(u){
    const {a,b,x,y,w,dest,advect}=this, omega=1/(.5+3*this.nu)
    let max=0
    for(const i of this.cells){
      const k=i*9
      let p=0,j=0,v=0
      for(let q=0;q<9;q++){const z=a[k+q];p+=z;j+=z*x[q];v+=z*y[q]}
      this.j[i]=j;this.v[i]=v
      max=Math.max(max,j*j+v*v)
      const J=j*(1-this.drag)+this.force*u,V=v*(1-this.drag)
      const e=1.5*(j*j+v*v), E=1.5*(J*J+V*V)
      for(let q=0;q<9;q++){
        const d=x[q]*j+y[q]*v,D=x[q]*J+y[q]*V
        const old=3*d+(advect?4.5*d*d-e:0), next=3*D+(advect?4.5*D*D-E:0)
        b[dest[k+q]]=(1-omega)*a[k+q]+w[q]*(omega*p+(omega-1)*old+next)
      }
    }
    if(!(max<.15**2))throw Error('Speed guard reached. Reduce drive or raise drag.')
    this.a=b;this.b=a
    this.peak=Math.max(this.peak||0,Math.sqrt(max))
  }
  sample(u,pads){
    for(let t=0;t<this.steps;t++)this.tick(u)
    return [u,...pads.map(i=>this.j[i])]
  }
  nearest(x,y){
    return this.cells.reduce((a,i)=>((i%64-x)**2+((i>>6)-y)**2<(a%64-x)**2+((a>>6)-y)**2)?i:a)
  }
  probes(){return [[11,12],[17,11],[21,20],[26,13],[31,9],[36,18],[44,12],[51,19]].map(p=>this.nearest(...p))}
}
if(typeof module!=='undefined')module.exports={Chamber,rng}
