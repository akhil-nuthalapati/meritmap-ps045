const story=document.querySelector('.story')
const stage=story.firstElementChild
const video=story.querySelector('video')
const still=story.querySelector('img')
const heading=story.querySelector('h1')
const caption=story.querySelector('#caption')
const steps=[...story.querySelectorAll('button')]
const scenes=[
 [heading.innerHTML,caption.textContent],
 ['See why you<br><em>match.</em>','Compare award amounts and eligibility rules. Check which details you still need to confirm.'],
 ['Keep deadlines<br><em>in sight.</em>','Save promising scholarships to My plan. Add important dates to your calendar.'],
 ['Get ready<br><em>to apply.</em>','Check off the documents you have and see what’s missing before you apply.']
]
if(document.querySelector('#access')){
 scenes[1]=['Choose your<br><em>starting point.</em>','Browse as a guest or try a fictional student profile. Both paths lead to the same scholarships.']
 scenes[2]=['Add a little<br><em>context.</em>','Course, grades and region help explain your matches. You can leave fields unknown and explore first.']
 scenes[3]=['Ready to<br><em>explore?</em>','Continue below to choose how you enter MeritMap.']
 const names=['Welcome','Choose how to enter','Optional profile','Start exploring']
 steps.forEach((button,index)=>button.setAttribute('aria-label',names[index]))
}
const stops = [0, 2.75, 5.5, 10]
const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height:650px)')
let active = -1
let playing = false
let animation = 0
let lastWheel = -Infinity
let gestureUsed = false
let distance = 0

function selectChapter(index) {
 if (index === active) return
 cancelAnimationFrame(animation)
 video.pause()
 const start = video.currentTime
 const end = stops[index]
 const previous = active
 active = index
 story.dataset.chapter = String(index)
 heading.innerHTML = scenes[index][0]
 caption.textContent = scenes[index][1]
 steps.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
 still.src = 'assets/images/step' + index + '.webp?v=hf1'
 playing = false
 if (previous < 0 || reduced.matches || video.readyState < 2) return
 for (const element of [heading, caption]) element.animate([{opacity:.25},{opacity:1}], {duration:320})
 const started = performance.now()
 const duration = Math.max(300, Math.min(1900, Math.abs(end-start)*570))
 playing = true
 function finish() {
  video.pause()
  video.currentTime = end
  playing = false
 }
 if (end > start) {
  video.playbackRate = (end-start)*1000/duration
  video.play().catch(() => {if (active === index) finish()})
 }
 function tick(now) {
  if (active !== index || !playing) return
  const progress = Math.min(1,(now-started)/duration)
  if (end >= start ? video.currentTime >= end-.04 || video.ended : progress >= 1) return finish()
  if (end < start && !video.seeking) video.currentTime = start+(end-start)*progress
  animation = requestAnimationFrame(tick)
 }
 animation = requestAnimationFrame(tick)
}
steps.forEach((button,i)=>button.onclick=()=>selectChapter(i))
function captures(direction) {
 return !reduced.matches && !document.querySelector('dialog[open]') &&
  window.scrollY < 3 && (playing || (active+direction >= 0 && active+direction < stops.length))
}
story.addEventListener('wheel', event=>{
 if(event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY) || !event.deltaY)return
 const now=performance.now()
 if(now-lastWheel>200){gestureUsed=false;distance=0}
 lastWheel=now
 const direction=Math.sign(event.deltaY)
 if(!captures(direction) && !gestureUsed)return
 event.preventDefault()
 distance+=event.deltaY*(event.deltaMode===1?16:1)
 if(gestureUsed || Math.abs(distance)<12)return
 gestureUsed=true
 if(!playing)selectChapter(active+direction)
},{passive:false})
let touchHandled = false
let origin
story.addEventListener('touchstart',event=>{
 touchHandled=false
 origin=event.touches.length===1?event.touches[0].clientY:null
},{passive:true})
story.addEventListener('touchmove',event=>{
 if(touchHandled && event.touches.length===1){event.preventDefault();return}
 if(origin==null || event.touches.length!==1)return
 const delta=origin-event.touches[0].clientY
 if(Math.abs(delta)<3 || !captures(Math.sign(delta)))return
 event.preventDefault()
 if(Math.abs(delta)>24){
  touchHandled=true
  origin=null
  if(!playing)selectChapter(active+Math.sign(delta))
 }
},{passive:false})
selectChapter(0)
video.onloadeddata=()=>{
 video.currentTime=stops[active]
 video.classList.add('ready')
}
video.onerror=()=>{video.classList.remove('ready');playing=false}
reduced.addEventListener('change',()=>{
 cancelAnimationFrame(animation)
 video.pause()
 playing=false
 if(video.readyState>=2)video.currentTime=stops[active]
})
function loadVideo(){
 if(reduced.matches||video.src||navigator.connection?.saveData)return
 fetch(video.dataset.src).then(response=>{
  if(!response.ok)throw Error()
  return response.blob()
 }).then(blob=>{video.src=URL.createObjectURL(blob)}).catch(()=>video.onerror())
}
reduced.addEventListener('change',loadVideo)
loadVideo()




