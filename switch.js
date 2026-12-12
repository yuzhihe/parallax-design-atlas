const links=[...document.querySelectorAll('[data-file]')], frame=document.querySelector('iframe')
function locate(){
 const el=links.find(a=>a.hash===location.hash)||links[0]
 document.body.style.setProperty('--left',el.offsetLeft+'px')
 document.body.style.setProperty('--width',el.offsetWidth+'px')
 return el
}
function show(){
 const el=locate()
 links.forEach(a=>a===el?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 frame.title=el.textContent
 frame.contentWindow.location.replace(new URL(el.dataset.file,location.href))
}
onhashchange=show;onresize=locate;show()
frame.onload=()=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)frame.animate([{opacity:.4},{opacity:1}],{duration:230})}
