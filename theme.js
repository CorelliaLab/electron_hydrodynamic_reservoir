function theme(mode){
  document.documentElement.dataset.theme=mode
  document.getElementById('icon-moon').style.display=mode==='light'?'':'none'
  document.getElementById('icon-sun').style.display=mode==='dark'?'':'none'
  try{localStorage.setItem('vortex-theme',mode)}catch{}
}
let initial='light'
try{initial=localStorage.getItem('vortex-theme')||initial}catch{}
theme(initial)
document.getElementById('btn-theme-toggle').onclick=()=>theme(document.documentElement.dataset.theme==='light'?'dark':'light')
