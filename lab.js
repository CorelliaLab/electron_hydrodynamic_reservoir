// Older cached pages still request this entry point.
if (document.getElementById('meaning')) {
  const script=document.createElement('script')
  script.src='guided-lab.js'
  document.head.appendChild(script)
} else {
  location.replace('simulator.html'+location.search)
}
