// Browser-independent regression checks. Mock DOM and canvas, real solver and worker source.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const docs=['index.html','simulator.html','monographs.html']
for(const file of docs){
  const html=read(file)
  for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(data:|https?:)/.test(url)) continue
    const [path,hash]=url.split('#'),target=path.split('?')[0]||file
    assert(fs.existsSync(target),url)
    if(hash)assert(read(target).includes('id="'+hash+'"')||read(target).includes('data-book="'+hash+'"'),url)
  }
}
const elements={},canvas=new Proxy({},{get:()=>()=>{}})
function node(){
  return {style:{},setAttribute(){},classList:{toggle(){}},getContext:()=>canvas,
    append(){},click(){return this.onclick()},selectedIndex:0,
    set innerHTML(s){
      const m=s.match(/id="(\w+)" min=.*value="(.*?)"/)
      if(m)get(m[1]).value=m[2]
    }}
}
function get(k){return elements[k]??=node()}
const tabs=Array.from({length:4},node)
const document={getElementById:get,querySelectorAll:()=>tabs,createElement:node}
const location={search:'?layout=1'}
class Worker{
  constructor(url){this.blob=require('node:buffer').resolveObjectURL(url)}
  terminate(){}
  async postMessage(data){
    const ctx={postMessage:data=>this.onmessage({data})}
    vm.runInNewContext(await this.blob.text(),ctx)
    ctx.onmessage({data:structuredClone(data)})
  }
}
function execute(files,extra=''){
  return new Function('document','location','Worker','setInterval','matchMedia',
    files.map(read).join('\n;')+';'+extra)(document,location,Worker,()=>{},()=>({matches:false}))
}
async function check(){
  const step=execute(['fluid.js','walk.js'],'return advance')
  for(let i=0;i<720;i++)step()
  for(let i=0;i<4;i++){tabs[i].click();assert.equal(get('count').textContent,'0'+(i+1))}
  get('next').click();assert.equal(location.href,'simulator.html?layout=2')
  const lab=execute(['fluid.js','sysid.js','guided-lab.js'],'return {advance,run}')
  for(let i=0;i<200;i++)lab.advance()
  for(let i=0;get('save').disabled&&i<500;i++)await new Promise(f=>setTimeout(f,50))
  assert.equal(get('prod').textContent,'0.2763')
  for(const [index,expected] of [[0,'-0.0043'],[2,'0.4150'],[3,'0.3311']]){
    get('layout').selectedIndex=index
    get('noise').checked=index===3
    await get('apply').click()
    assert.equal(get('prod').textContent,expected)
    assert(get('meaning').textContent.includes('linear control'))
  }
  get('model').value='0';get('model').onchange();await lab.run()
  assert.equal(get('prod').textContent,get('base').textContent)
  console.log('Links, walkthrough, deep link, four layouts, score guidance and linear baseline passed.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
