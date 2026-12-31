import records from '../data/awards.json' with {type:'json'}
export const labels={program:'Program',year:'Year of study',score:'Academic score',income:'Annual family income',category:'Category',state:'Domicile state',gender:'Gender',disability:'Disability concession'}
export const bands={'Up to ₹2 lakh':[0,200000],'₹2–3 lakh':[200001,300000],'₹2–4 lakh':[200001,400000],'₹3–5 lakh':[300001,500000],'Above ₹5 lakh':[500001,Infinity]}
export const sample={program:'B.Tech',year:'2nd year',score:'74',income:'₹2–4 lakh',category:'General',state:'Andhra Pradesh'}
export const statuses=['Eligible','Review','Not eligible']
export const awards=records
export const money=value=>value
export const dateText=d=>d?new Date(d).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'}):'Confirm with provider'
const flags={disability_40:'Certified disability of at least 40%',orphan_or_covid_or_martyr_ward:'Orphan, COVID bereavement or eligible service family',capf_ward:'Eligible CAPF family relationship',ex_servicemen_ward:'Eligible ex-service family relationship',orphan_or_semi_orphan:'Orphan or semi-orphan status'}
const clean=s=>String(s??'').replace(/;\s*/g,' · ').replace(/\bRs\.?\s*(?=\d)/g,'₹').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function evaluate(p,now=Date.now()){
 const score=String(p.score??'').trim()
 if(score&&(!/^\d+(\.\d{1,2})?$/.test(score)||Number(score)>100))throw Error('Enter 0 to 100 with up to two decimals.')
 return records.map(({record:a,provider_url},index)=>{
  const r=a.rules,checks=[]
  function add(k,need,actual,status){
   checks.push({k,need:clean(need),actual:clean(actual||'Unknown'),status,detail:['Meets requirement','Confirm this criterion','Outside requirement'][status]})
  }
  const level=['M.Sc','MBA','PG'].includes(p.program)?'PG':['Diploma','ITI','PhD','Class 1-8','Class 9-10','Class 11-12'].includes(p.program)?p.program:p.program?'UG':''
  function match(k,allowed,v){
   if(allowed)add(k,allowed.join(' or '),v,!v?1:allowed.includes(v)?0:2)
  }
  match('program',r.levels,level)
  match('program',r.courses,p.program==='UG'?'':p.program?.replaceAll('.',''))
  match('year',r.year_in,parseInt(p.year))
  match('category',r.categories,p.category)
  match('state',r.states,p.state)
  match('gender',r.genders,p.gender)
  const cap=r.income_by_category?.[p.category]??r.max_income
  const band=bands[p.income]
  if(cap)add('income','At most ₹'+cap.toLocaleString('en-IN'),p.income,!band?1:band[1]<=cap?0:band[0]>cap?2:1)
  else if(r.income_by_category)add('income','Check the limit for your category',p.income,1)
  let min=r.min_score_by_category?.[p.category]??r.min_score
  if(r.min_score_if_disability && p.disability==='Yes')min=r.min_score_if_disability
  if(min!=null){
   const possible=(!p.category&&Object.values(r.min_score_by_category||{}).some(n=>+score>=n))||(!p.disability&&+score>=r.min_score_if_disability)
   add('score','At least '+min+'%'+(possible&&+score<min?' · check concessions':''),score,!score?1:+score>=min?0:possible?1:2)
  }
  const manual=[...a.manual_review,...(r.flags||[]).map(f=>flags[f])]
  if(r.deadline_by_category&&!r.deadline_by_category[p.category])manual.push('Check the closing date for your category')
  for(const condition of manual)add('manual',condition,'Provider confirmation',1)
  const day=r.deadline_by_category?r.deadline_by_category[p.category]:a.deadline
  const date=day?day+'T23:59:59+05:30':''
  return {id:index+1,code:a.id,name:clean(a.name),org:clean(a.provider),amount:clean(a.amount),date,closed:Boolean(a.closed_reported||date&&Date.parse(date)<=now),icon:'GraduationCap',docs:a.documents.map(clean),basis:clean(a.documents_basis),note:clean(a.deadline_note),source:a.verification,url:provider_url,checks,status:Math.max(0,...checks.map(c=>c.status))}
 })
}
 export function checklist(rows,now=Date.now()){
 const docs=new Map(),events=[]
 for(const a of rows.filter(x=>x.status!==2&&!x.closed)){
 for(const doc of a.docs){if(!docs.has(doc))docs.set(doc,[]);docs.get(doc).push(a)}
 if(!a.date)continue 
 for(const [offset,label] of [[14,'Request documents'],[3,'Review application'],[0,'Submission deadline']]){
 const time=Date.parse(a.date)-offset*86400000
 events.push({time,label,a,offset,late:time<now})
 }
 }
 return {docs,events:events.sort((a,b)=>a.time-b.time)}
}

