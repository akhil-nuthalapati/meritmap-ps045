import {route} from './intro.js'
import {client} from './identity.js'
if(['#plan','#discover','#content','#profile'].includes(location.hash))location.replace('finder.html'+location.hash)
if(!client)document.querySelector('#account-status').textContent='Open the hosted site or localhost:3000 for account access.'
if(client){
 const get=id=>document.getElementById(id)
 const auth=client.auth
 let recovery=sessionStorage.getItem('meritmap-recovery')==='yes'
 const status=get('account-status')
 function display(session){
  const signed=Boolean(session)
  if(signed){document.querySelector('.story').hidden=true;get('access').hidden=false;get('skip').hidden=true}
  get('guest').hidden=signed
  get('access').querySelector('h2').textContent=signed?(recovery?'Reset your password':'You’re signed in'):'Make a start.'
  get('access').querySelector('p').textContent=signed?(recovery?'Choose a new password.':'Continue to your student profile or browse scholarships.'):'Explore scholarships now, or start by choosing a student profile.'
  get('account-identity').textContent=session?.user.email || ''
  get('identity').hidden=Boolean(session)
  get('member').hidden=!session || recovery
  get('new-password').hidden=!session || !recovery
 }
 auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){recovery=true;sessionStorage.setItem('meritmap-recovery','yes')}
  if(event==='SIGNED_OUT'){recovery=false;sessionStorage.removeItem('meritmap-recovery')}
  if(session && event==='SIGNED_IN' && !recovery){location.replace('student.html');return}
  display(session)
  if(session && event!=='TOKEN_REFRESHED'){history.replaceState(null,'',recovery?'#reset-password':'#account');get('access').scrollIntoView()}
  if(event==='SIGNED_OUT')history.replaceState(null,'','#access')
  if(!session)route()
  if(session)get('skip').hidden=true
 })
 const incoming=new URL(location.href)
 const callbackCode=incoming.searchParams.get('code')
 const callbackError=incoming.searchParams.has('error') || new URLSearchParams(incoming.hash.slice(1)).has('error')
 if(callbackCode || callbackError){
  history.replaceState(null,'',location.pathname+'#access')
  route()
  get('access').scrollIntoView()
  if(callbackError)status.textContent='Provider sign-in was cancelled or declined. Please try again.'
  else {
   status.textContent='Completing sign-in…'
   auth.exchangeCodeForSession(callbackCode).then(({error,data})=>{
    status.textContent=error || !data.session?'This sign-in link could not be completed. Start again in this tab.':''
   }).catch(()=>{status.textContent='The sign-in service could not be reached. Please try again.'})
  }
 }
 async function request(button,action,success){
  if(button.disabled)return
  button.disabled=true
  try{
   const {error}=await action()
   if(error)throw error
   status.textContent=success
   return true
  }catch(error){status.textContent=error.message || 'Connection unavailable.';return false}
  finally{button.disabled=false}
 }
 for(const button of document.querySelectorAll('[data-provider]')){
  button.onclick=()=>request(button,()=>auth.signInWithOAuth({provider:button.dataset.provider,options:{redirectTo:new URL('./',location.href).href}}),'Opening provider…')
 }
 get('credentials').onsubmit=async event=>{
  event.preventDefault()
  const form=event.target,button=event.submitter
  const {email,password,code}=Object.fromEntries(new FormData(form))
  const action=button.value
  if(action==='register' && password.length<12){status.textContent='Use at least 12 characters.';return}
  if(action==='login'&&!password){status.textContent='Enter your password.';return}
  if(action.startsWith('verify')&&!/^\d{6,10}$/.test(code.trim())){status.textContent='Enter the numeric code from your email.';return}
  const callbacks={
   login:()=>auth.signInWithPassword({email,password}),
   register:()=>auth.signUp({email,password,options:{emailRedirectTo:new URL('./',location.href).href}}),
   recover:()=>auth.resetPasswordForEmail(email,{redirectTo:new URL('./',location.href).href}),
   verify:()=>auth.verifyOtp({email,token:code.trim(),type:'email'}),
   verifyRecovery:()=>auth.verifyOtp({email,token:code.trim(),type:'recovery'})
  }
  if(action==='verifyRecovery')recovery=true
  const ok=await request(button,callbacks[action],['recover','register'].includes(action)?'Check your inbox for the next step.':'')
  if(!ok && action==='verifyRecovery')recovery=false
  form.elements.password.value=''
  if(ok && action==='verifyRecovery'){recovery=true;sessionStorage.setItem('meritmap-recovery','yes');display((await auth.getSession()).data.session)}
 }
 get('new-password').onsubmit=async event=>{
  event.preventDefault()
  const form=event.target
  if(await request(event.submitter,()=>auth.updateUser({password:form.elements.newPassword.value}),'Password updated.')){
   form.reset();recovery=false;sessionStorage.removeItem('meritmap-recovery');display((await auth.getSession()).data.session);location.replace('student.html')
  }
 }
 get('logout').onclick=()=>request(get('logout'),()=>auth.signOut({scope:'local'}),'Signed out.')
}





