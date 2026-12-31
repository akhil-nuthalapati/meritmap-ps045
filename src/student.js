import {client} from './identity.js'
import {labels,evaluate} from './matcher.js'
import {options} from './options.js'

const form=document.querySelector('#student')
const status=form.querySelector('[role=status]')
const face=document.querySelector('#face')
const save=form.querySelector('[type=submit]')
const logout=document.querySelector('#logout')
for(const [field,title] of Object.entries(labels)){
 const label=document.createElement('label')
 label.textContent=title+(field==='score'?' (%)':'')
 const input=document.createElement(field==='score'?'input':'select')
 input.name=field
 if(field==='score'){
  input.inputMode='decimal'
  input.placeholder='0–100'
 }else{
  input.add(new Option('Choose or skip',''))
  for(const value of options[field])input.add(new Option(value,value))
 }
 label.append(input)
 document.querySelector(field==='gender'?'#personal':'#criteria').append(label)
}
let avatar
function portrait(saved){
 const first=({Female:0,Male:3})[form.elements.gender.value]??6
 const pool=[first,first+1,first+2]
 const alternatives=pool.filter(id=>id!==avatar)
 avatar=pool.includes(saved)?saved:alternatives[Math.floor(Math.random()*alternatives.length)]
 face.src='assets/avatars/'+avatar+'.svg'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  face.animate([{transform:'scale(.84) rotate(-8deg)'},{transform:'scale(1.06) rotate(4deg)'},{transform:'none'}],{duration:440,easing:'ease-out'})
 }
}
function namePreview(){
 document.querySelector('#nickname').textContent=form.elements.display_name.value.trim()||'Your avatar'
}
async function init(){
 const user=client && (await client.auth.getUser()).data.user
 if(!user){location.replace('./#access');return}
 logout.hidden=false
 logout.onclick=async()=>{
  const {error}=await client.auth.signOut({scope:'local'})
  if(error){status.textContent='Sign-out failed. Please retry.';return}
  form.reset()
  location.replace('./#access')
 }
 const table=()=>client.from('meritmap_profiles')
 const {data,error}=await table().select('*').eq('user_id',user.id).maybeSingle()
 if(error)throw error
 for(const input of form.querySelectorAll('[name]'))input.value=data?.[input.name]??''
 portrait(data?.avatar)
 namePreview()
 form.elements.gender.onchange=()=>portrait()
 form.elements.display_name.oninput=namePreview
 document.querySelector('#shuffle').onclick=()=>portrait()
 for(const fieldset of form.querySelectorAll('fieldset'))fieldset.disabled=false
 save.disabled=false
 status.textContent=''
 form.onsubmit=async event=>{
  event.preventDefault()
  const fields=Object.fromEntries([...new FormData(form)].map(([key,v])=>[key,v.trim()||null]))
  try{evaluate(fields)}catch(e){status.textContent=e.message;return}
  save.disabled=true
  status.textContent='Saving…'
  try{
   const {error}=await table().upsert({...fields,user_id:user.id,avatar})
   status.textContent=error?'Could not save. Please retry.':'Profile saved'
  }finally{save.disabled=false}
 }
}
init().catch(()=>{status.textContent='Unable to load your profile. Refresh to retry.'})
addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
