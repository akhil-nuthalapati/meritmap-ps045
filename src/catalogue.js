import {url,key} from './public-config.js'
const el=(tag,value)=>Object.assign(document.createElement(tag),{textContent:String(value).replace(/;\s*/g,' · ').replace(/\bRs\.?\s*(?=\d)/g,'₹')})
const query=document.querySelector('#query'),kind=document.querySelector('#kind'),grid=document.querySelector('.catalog'),status=document.querySelector('[role=status]')
const dialog=document.querySelector('dialog'),details=document.querySelector('#details')
let records=[]
function section(title,items){
 details.append(el('h3',title))
 const list=document.createElement('ul')
 for(const item of items)list.append(el('li',item))
 details.append(list)
}
const names={levels:'Study level',min_score:'Minimum score (%)',max_income:'Maximum family income (INR)',states:'State',year_in:'Year',genders:'Gender',courses:'Courses',categories:'Categories',flags:'Other conditions',min_score_if_disability:'Minimum score with disability',min_score_by_category:'Minimum score by category',income_by_category:'Income limit by category',deadline_by_category:'Deadline by category'}
function value(x){return Array.isArray(x)?x.map(value).join(', '):x && typeof x==='object'?Object.entries(x).map(([k,v])=>k+' — '+value(v)).join(', '):String(x).replaceAll('_',' ').replace('disability 40','Certified disability of at least 40%').replace('capf ward','CAPF family relationship').replace('orphan or covid or martyr ward','Orphan, COVID bereavement or service family').replace('ex servicemen ward','Ex-service family relationship')}
function openRecord(row){
 const a=row.record,title=el('h2',a.name);title.id='title'
 const dest=el('a','Visit official website ↗');dest.href=row.provider_url;dest.target='_blank';dest.rel='noopener noreferrer';dest.className='go'
 details.replaceChildren(title,el('p',a.provider),dest,el('p',a.amount),el('p','Reported deadline · '+(a.deadline||'Unconfirmed')+'. '+(a.deadline_note||'')),el('p','Verification · '+a.verification+' · Dataset dated '+row.as_of))
 if(a.closed_reported)details.append(el('p','Reported closed in the dataset.'))
 section('Eligibility criteria',Object.entries(a.rules).map(([k,v])=>(names[k]||k)+' — '+value(v)))
 if(a.manual_review.length)section('Confirm with the provider',a.manual_review)
 section('Documents · '+a.documents_basis,a.documents)
 section('Dataset sources',[])
 for(const source of a.sources){const u=new URL(source);if(!['http:','https:'].includes(u.protocol))continue;const link=el('a',u.hostname);link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';details.append(link,document.createElement('br'))}
 dialog.showModal();dialog.scrollTop=0
}
function render(){
 const term=query.value.toLowerCase().trim()
 const rows=records.filter(({record:a})=>(!kind.value||kind.value===a.type)&&[a.name,a.provider,a.id,a.type].join(' ').toLowerCase().includes(term))
 status.textContent=rows.length+' of '+records.length+' scholarship records · Snapshot '+records[0].as_of
 grid.replaceChildren(...rows.map(row=>{const a=row.record,card=document.createElement('article'),button=el('button','View scholarship →');button.onclick=()=>openRecord(row);card.append(el('small',a.type),el('h2',a.name),el('p',a.provider),el('strong',a.amount),el('p','Reported deadline · '+(a.deadline||'Unconfirmed')),button);return card}))
 if(!rows.length)grid.append(el('p','No matches. Try another name or scheme type.'))
}
async function load(){
 try{
 const response=await fetch(url+'/rest/v1/meritmap_scholarships?select=id,record,provider_url,as_of&order=id',{headers:{apikey:key}})
 if(!response.ok)throw Error()
 records=await response.json()
 if(!records.length)throw Error()
 for(const type of [...new Set(records.map(row=>row.record.type))].sort())kind.add(new Option(type,type))
 query.oninput=kind.onchange=render;render()
 }catch{status.replaceChildren(el('span','Could not load the scholarship directory. '));const retry=el('button','Retry');retry.onclick=load;status.append(retry)}
}
load()


