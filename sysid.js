// Pure numeric interface. Each row is [input, ...simultaneous signed observations].
function createSysID(){
  const sum = a => a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length
  const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
  const cols=a=>a[0].map((_,i)=>a.map(r=>r[i]))
  function center(a){const m=mean(a);return a.map(x=>x-m)}
  function corr(a,b){
    const x=center(a), y=center(b), d=Math.sqrt(dot(x,x)*dot(y,y))
    return d ? dot(x,y)/d : null
  }
  function score(a,b){
    const x=center(a), d=dot(x,x)
    return d ? 1-sum(a.map((v,i)=>(v-b[i])**2))/d : null
  }
  // Train-only standardization, ridge in correlation units, intercept via centering.
  function fit(X,Y,test,ridge=1e-6){
    const m=cols(X).map(mean), s=cols(X).map((a,i)=>Math.sqrt(mean(a.map(v=>(v-m[i])**2)))||1)
    const norm=r=>r.map((v,i)=>(v-m[i])/s[i])
    const A=cols(X.map(norm)), B=cols(Y), bias=B.map(mean)
    const M=A.map((v,i)=>A.map((w,j)=>dot(v,w)/X.length+(i===j?ridge:0))
      .concat(B.map(w=>dot(v,center(w))/X.length)))
    for(let i=0;i<A.length;i++){
      const d=M[i][i]
      M[i]=M[i].map(x=>x/d)
      for(let j=0;j<A.length;j++) if(i!==j){
        const f=M[j][i]
        M[j]=M[j].map((x,k)=>x-f*M[i][k])
      }
    }
    return test.map(row=>{
      const z=norm(row)
      return bias.map((v,k)=>v+sum(z.map((x,j)=>x*M[j][k+A.length])))
    })
  }
  function dimension(H){
    const c=cols(H).map(center).filter(x=>dot(x,x)>0)
    return c.length ? c.length**2/sum(c.map(x=>sum(c.map(y=>corr(x,y)**2)))) : 0
  }
  function check(a){
    if(!Array.isArray(a)||!a.length||!Array.isArray(a[0])||a[0].length<2||
       a.some(r=>!Array.isArray(r)||r.length!==a[0].length||!r.every(Number.isFinite)))
      throw Error('Expected rectangular finite rows [u, ...observations]')
  }
  function analyze(train,test,K=8){
    check(train);check(test)
    if(!Number.isInteger(K)||K<2||Math.min(train.length,test.length)<K+10||train[0].length!==test[0].length)
      throw Error('Check lag, sequence lengths and probe counts')
    function prepare(a){
      const H=a.slice(K).map(r=>r.slice(1))
      const U=H.map((_,i)=>a.slice(i,i+K+1).reverse().map(r=>r[0]))
      const Y=U.map(u=>[...u.slice(1),u[1]*u[2],(3*u[1]**2-1)/2])
      return {H,U,Y}
    }
    const a=prepare(train), b=prepare(test)
    const p=cols(fit(a.H,a.Y,b.H)), y=cols(b.Y)
    const f=cols(fit(a.U,a.H,b.U))
    const R2=y.map((v,i)=>score(v,p[i]))
    const squared=(v,w)=>{const c=corr(v,w);return c===null?null:c*c}
    return {lags:R2.slice(0,K), delayCorrelation2:y.slice(0,K).map((v,i)=>squared(v,p[i])),
      product:R2[K],legendre2:R2[K+1],dimension:dimension(b.H),
      forwardResidual:cols(b.H).map((v,i)=>{const r=squared(v,f[i]);return r===null?null:1-r})}
  }
  // Use matching suffix inputs only. No claim about hidden exponents.
  function compare(a,b,dt=1,floor=0){
    check(a);check(b)
    if(a.length!==b.length||a[0].length!==b[0].length||a.some((r,i)=>r[0]!==b[i][0])||!(dt>0)||!(floor>=0))
      throw Error('Align identical suffix drives and time units')
    const distances=a.map((r,i)=>Math.hypot(...r.slice(1).map((x,j)=>x-b[i][j+1])))
    const k=distances.findIndex(v=>v<=floor), y=distances.slice(0,k<0?undefined:k).map(Math.log)
    const x=y.map((_,i)=>i*dt), t=center(x), c=corr(x,y)
    return {distances,points:y.length,slope:y.length<3?null:dot(t,center(y))/dot(t,t),
      fitR2:y.length<3||c===null?null:c*c,repeat:cols(a).slice(1).map((v,i)=>corr(v,cols(b)[i+1]))}
  }
  return {analyze,compare,dimension,fit,score,corr}
}
const SysID=createSysID()
if(typeof module!=='undefined') module.exports=SysID
if(typeof require!=='undefined'&&require.main===module){
  const data=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))
  console.log(JSON.stringify(SysID.analyze(data.train,data.test,data.K),null,2))
}
