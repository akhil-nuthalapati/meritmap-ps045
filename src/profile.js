import {client} from './identity.js'
export async function bindProfile(form,fill,run){
 if(!client)return
 const {data:{user}}=await client.auth.getUser()
 if(!user)return
 document.querySelector('#student-link').textContent='My profile'
 document.querySelector('#profile-state').textContent='Signed in · Save your details below'
 document.querySelector('#student-link').href='student.html'
 const controls=document.querySelector('#storage-tools')
 controls.hidden=false
 document.querySelector('.privacy').textContent='Save only fictional details to your private profile.'
 const status=controls.querySelector('[role=status]')
 const table=()=>client.from('meritmap_profiles')
 const {data,error}=await table().select('program,year,score,income,category,state,gender,disability').eq('user_id',user.id).maybeSingle()
 if(data){fill(data);run('Saved profile loaded')}
 if(error)status.textContent='Could not load your saved profile.'
 controls.onclick=async event=>{
  const button=event.target.closest('button')
  if(!button || !form.reportValidity())return
  const saving=button.id==='save-profile'
  if(saving && document.querySelector('#error').textContent){status.textContent='Correct the academic score before saving.';return}
  for(const b of controls.querySelectorAll('button'))b.disabled=true
  try{
   const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v || null]))
   const result=saving?await table().upsert({...fields,user_id:user.id}):await table().delete().eq('user_id',user.id)
   status.textContent=result.error?'Could not update your profile.':saving?'Example profile saved.':'Saved profile deleted.'
   if(!saving && !result.error){fill({});run('Saved profile deleted')}
  }finally{for(const b of controls.querySelectorAll('button'))b.disabled=false}
 }
}

