const scene=document.querySelector('.story')
const film=scene.querySelector('video')
const still=scene.querySelector('img')
const panel=document.querySelector('#access')
const choices=document.querySelector('.choices')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let fallback
function settle(){
 clearTimeout(fallback)
 film.pause()
 film.hidden=true
 still.src='assets/images/intro3.webp'
 scene.classList.add('settled')
 choices.hidden=false
}
function start(){
 if(motion.matches || navigator.connection?.saveData || scene.hidden)return settle()
 film.muted=true
 film.playbackRate=1.45
 film.onplaying=()=>{film.hidden=false}
 film.onended=settle
 film.onerror=settle
 film.ontimeupdate=()=>{
  if(film.currentTime>1.4)scene.classList.add('unfolded')
 }
 fallback=setTimeout(settle,12000)
 film.src='assets/videos/intro.mp4'
 film.play().catch(settle)
}
motion.onchange=settle
export function route(){
 const signup=location.hash==='#register'
 const access=signup||['#access','#account','#reset-password'].includes(location.hash)||new URLSearchParams(location.search).has('code')||location.hash.includes('error=')
 scene.hidden=access
 panel.hidden=!access
 document.querySelector('#skip').hidden=access
 if(!access)return
 const form=document.querySelector('#credentials')
 form.querySelector('[value=register]').hidden=!signup
 form.querySelector('[value=login]').hidden=signup
 form.querySelector('[value=recover]').hidden=signup
 form.elements.password.autocomplete=signup?'new-password':'current-password'
 document.querySelector('#switch').href=signup?'#access':'#register'
 document.querySelector('#switch').textContent=signup?'Already a user? Sign in':'Create an account'
 if(document.querySelector('#member').hidden && document.querySelector('#new-password').hidden){
  panel.querySelector('h2').textContent=signup?'Get started':'Welcome back'
  panel.querySelector('p').textContent=signup?'Create your MeritMap account.':'Sign in to access your student profile.'
 }
 window.scrollTo(0,0)
}
addEventListener('hashchange',route)
route()

start()

