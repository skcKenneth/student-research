const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const params=new URLSearchParams(location.search),zh=document.documentElement.lang.startsWith('zh')
function sync(){
 const q=params.size?'?'+params:''
 history.replaceState(null,'',location.pathname+q)
 one('.lang').search=q
}
if(one('#items')){
 const items=one('#items'), entries=[...items.children], selects=all('select')
 let mode=['team','stage'].includes(params.get('mode'))?params.get('mode'):'gallery'
 function render(){
  items.replaceChildren()
  items.className=mode==='gallery'?'grid':'list'
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  const filtered=entries.filter(a=>selects.every(s=>!s.value||s.value===a.dataset[s.name]))
  one('output').textContent=filtered.length+(zh?' 項成績':' results')
  one('#none').hidden=!!filtered.length
  if(mode==='gallery')items.append(...filtered)
  else for(const key of new Set(filtered.map(a=>a.dataset[mode]))){
   const group=filtered.filter(a=>a.dataset[mode]===key)
   const h=document.createElement('h2')
   if(mode==='team'){
    const anchor=document.createElement('a')
    anchor.href=group[0].dataset.href
    anchor.textContent=key+' ↗'
    h.append(anchor)
   }else h.textContent=key
   items.append(h,...group)
  }
  sync()
 }
 for(const s of selects){
  s.value=params.get(s.name)||''
  if(s.selectedIndex<0)s.selectedIndex=0
  s.onchange=()=>{s.value?params.set(s.name,s.value):params.delete(s.name);render()}
 }
 all('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;params.set('mode',mode);render()})
 one('#reset').onclick=()=>{for(const s of selects){s.selectedIndex=0;params.delete(s.name)}render()}
 render()
}
if(one('form')){
 const f=one('form'),q=f.elements.q
 q.value=params.get('q')||''
 function search(){
  const words=q.value.trim().toLowerCase().split(/\s+/)
  let n=0
  for(const a of all('.result')){
   a.hidden=!words.every(w=>a.textContent.toLowerCase().includes(w))
   if(!a.hidden)n++
  }
  one('output').textContent=n+(zh?' 筆結果':' results')
  if(q.value)params.set('q',q.value);else params.delete('q')
  sync()
 }
 f.onsubmit=e=>{e.preventDefault();search()}
 q.oninput=search
 search()
}
if(one('#zoom')){
 const d=one('dialog')
 one('#zoom').onclick=()=>{d.showModal();d.requestFullscreen?.().catch(()=>{})}
 const scale=one('#scale')
 function zoom(bigger){
  d.classList.toggle('large',bigger)
  scale.setAttribute('aria-pressed',String(bigger))
  const viewport=d.querySelector('div')
  viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2
  viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2
 }
 scale.onclick=()=>zoom(!d.classList.contains('large'))
 one('#close').onclick=()=>d.close()
 d.onclose=()=>{zoom(false);if(document.fullscreenElement===d)document.exitFullscreen();one('#zoom').focus()}
}
