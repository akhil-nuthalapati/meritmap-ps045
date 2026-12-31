import './story.js'
import {bindProfile} from './profile.js'
import {milestone,playMoment} from './actions.js'
import {sample,labels,bands,awards,money,dateText,statuses,evaluate,checklist} from './matcher.js'
import {Activity,UserRound,Sparkles,LockKeyhole,ScanSearch,X,Waves,Sun,Leaf,BookOpen,Footprints,Cog,Sunrise,Mountain,Atom,Handshake,Palette,ChartColumn,Bookmark,ArrowRight,CheckCircle2,Info,CircleX,CalendarDays,ArrowUpDown,SlidersHorizontal,GraduationCap,MapPin,IndianRupee} from 'lucide'
const icons={Activity,UserRound,Sparkles,LockKeyhole,ScanSearch,X,Waves,Sun,Leaf,BookOpen,Footprints,Cog,Sunrise,Mountain,Atom,Handshake,Palette,ChartColumn,Bookmark,ArrowRight,CheckCircle2,Info,CircleX,CalendarDays,ArrowUpDown,SlidersHorizontal,GraduationCap,MapPin,IndianRupee}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function icon(k){return '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'}
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
const options={gender:['Female','Male','Other'],disability:['Yes','No'],program:['B.E','B.Arch','MBBS','BAMS','BHMS','BDS','UG','PG','Diploma','ITI','PhD','Class 1-8','Class 9-10','Class 11-12','B.Tech','B.Sc','B.Com','B.A.','BFA','M.Sc','MBA'],year:['1st year','2nd year','3rd year','4th year'],category:['General','SC','ST','OBC','EWS','BC','EBC','DNT','Kapu','Minority'],state:['Andhra Pradesh','Telangana','Karnataka','Kerala','Tamil Nadu','Maharashtra','West Bengal','Uttar Pradesh','Chhattisgarh','Other state'],income:Object.keys(bands)}
const form=$('#profile'),content=$('#content'),dlg=$('dialog')
form.innerHTML=Object.keys(labels).map(k=>'<label>'+labels[k]+(k==='score'?' (%)':'')+(k==='score'?'<input name="score" inputmode="decimal" maxlength="6" placeholder="Unknown">':'<select name="'+k+'"><option value="">Unknown</option>'+options[k].map(v=>'<option>'+v+'</option>').join('')+'</select>')+'</label>').join('')+'<span role="alert" id="error"></span>'
function fill(p){for(const k in labels)form.elements[k].value=p[k]??''}
fill(sample)
let rows=[],tab=3,sort='deadline',saved=new Set(),done=new Set(),compare=new Set(),log=[],timer,change='',active=null
const planning=()=>location.hash==='#plan'
const badge=a=>'<span class="pill s'+a.status+'">'+icon(['CheckCircle2','Info','CircleX'][a.status])+statuses[a.status]+'</span>'
const act=(id,key,label,cls='')=>'<button class="'+cls+'" data-act="'+key+'" data-id="'+id+'">'+label+'</button>'
const get=id=>rows.find(a=>a.id===id)
function notify(s){const t=$('#toast');t.textContent=s;t.className='on';clearTimeout(timer);timer=setTimeout(()=>t.className='',3700)}
function run(reason){
 const start=performance.now(),prev=rows
 const p=Object.fromEntries(new FormData(form))
 try{rows=evaluate(p);$('#error').textContent=''}catch(e){$('#error').textContent=e.message;tab=3;rows=[];content.innerHTML='<h2>Check the highlighted field to update your matches.</h2>';log=[];return}
 const plan=checklist(rows)
 const moved=rows.filter(a=>prev.find(b=>a.id===b.id&&a.status!==b.status))
 change=moved.slice(0,2).map(a=>a.name+' → '+statuses[a.status]).join(' · ')
 if(moved.length)tab=3
 log.unshift([reason,rows.length+' awards evaluated',statuses.map((s,i)=>rows.filter(a=>a.status===i).length+' '+s.toLowerCase()).join(' · '),plan.docs.size+' distinct documents · '+plan.events.length+' timeline entries',Math.ceil(performance.now()-start)+' ms for matching and planning'])
 log=log.slice(0,8)
 render()
 if(change)notify(moved.length+' eligibility updates')
}
function website(a){return '<a class="provider" href="'+a.url+'" target="_blank" rel="noopener noreferrer">Official website ↗</a>'}
function card(a){
 const failed=a.checks.find(c=>c.status===a.status)
 const line=a.status?(labels[failed.k]||'Manual review')+' · '+failed.need+' — '+failed.detail:'Matches all '+a.checks.length+' criteria'
 return '<article><div class="cardtop"><div class="stamp c'+(a.id%4)+'">'+icon(a.icon)+'</div><div class="name"><h3>'+act(a.id,'detail',a.name)+'</h3><small>'+a.org+'</small></div>'+act(a.id,'save',icon('Bookmark')+'<span class="sr">'+(saved.has(a.id)?'Unsave ':'Save ')+a.name+'</span>',saved.has(a.id)?'saved mark':'mark')+'</div><div class="facts"><strong>'+money(a.amount)+'</strong><span>'+icon('CalendarDays')+(a.closed?'Closed · ':a.date?'Reported deadline · ':'')+dateText(a.date)+'</span>'+badge(a)+'</div><div class="bottom"><span>'+line+'</span>'+website(a)+act(a.id,'detail','View details '+icon('ArrowRight'))+'</div></article>'
}
function render(){
 $('#badge').textContent=saved.size||''
 all('nav a').forEach((x,i)=>x.classList.toggle('active',Boolean(i)===planning()))
 if(planning()){content.innerHTML=planHTML();return}
 const list=rows.filter(a=>tab===3||a.status===tab)
 list.sort((a,b)=>Number(a.closed)-Number(b.closed)||(sort==='name'?a.name.localeCompare(b.name):Number(a.closed)-Number(b.closed)||(a.date||'9999').localeCompare(b.date||'9999')))
 content.innerHTML=milestone(1)+'<div class="row"><h2>Your matches</h2><label class="sort">'+icon('ArrowUpDown')+'<select aria-label="Sort results" id="sort"><option value="deadline">Deadline first</option><option value="name">Name A–Z</option></select></label></div><div class="tabs">'+[...statuses,'All'].map((s,i)=>'<button data-act="tab" data-id="'+i+'" aria-pressed="'+(tab===i)+'">'+s+' <b>'+rows.filter(a=>i===3||a.status===i).length+'</b></button>').join('')+'</div>'+
 (change?'<p class="change">'+change+'</p>':'')+(compare.size?act(0,'compare','Compare selections ('+compare.size+')','outline'):'')+
 (list.map(card).join('')||'<article>No matches in this group. Try All or update your profile.</article>')
 $('#sort').value=sort
 $('#sort').onchange=e=>{sort=e.target.value;render();$('#sort').focus()}
}
function current(){return checklist(rows.filter(a=>!saved.size||saved.has(a.id)))}
function planHTML(){
 const {docs,events}=current()
 const blocked=rows.filter(a=>saved.has(a.id)&&(a.closed||a.status===2))
 return milestone(docs.size && [...docs.keys()].every(d=>done.has(d))?3:2)+'<div class="row"><h2>My plan</h2>'+act(0,'print','Print plan','outline')+'</div><p>'+(saved.size?'Showing bookmarked awards. Remove all bookmarks to see every match.':'All eligible and review awards. Bookmark a scholarship to focus your plan.')+'</p>'+blocked.map(a=>'<p>'+a.name+' is no longer active or eligible.</p>').join('')+
 rows.filter(a=>saved.has(a.id)).map(card).join('')+
 '<article><h3>Documents · '+[...docs.keys()].filter(d=>done.has(d)).length+' of '+docs.size+'</h3>'+[...docs].map(([d,as])=>'<label class="doc"><input type="checkbox" value="'+d+'" '+(done.has(d)?'checked':'')+'><span>'+d+'<small>'+as.map(a=>a.name+(a.status?' (review)':'')).join(', ')+'</small></span></label>').join('')+'</article><article><div class="row"><h3>Timeline · IST</h3>'+(events.length?act(0,'calendar','Export calendar'):'')+'</div>'+events.map(e=>'<p class="event"><b>'+dateText(e.time)+'</b> '+e.label+(e.offset?' · Suggested':' · Confirm time')+(e.late?' · Start now':'')+'<small>'+e.a.name+(e.a.status?' · Confirm eligibility first':'')+'</small></p>').join('')+'</article>'
}
function modal(title,body){
 $('#panel').innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function detail(a){
 active=a.id
 modal(a.name,'<p>'+a.org+' · '+money(a.amount)+'</p>'+badge(a)+'<h3>Eligibility breakdown</h3>'+a.checks.map(c=>'<div class="rule"><b>'+(labels[c.k]||'Manual review')+' · '+c.need+'</b><small>Profile · '+c.actual+'</small><span class="pill s'+c.status+'">'+c.detail+'</span></div>').join('')+'<h3>Documents</h3><p>'+a.docs.join(' · ')+'</p><p>'+(a.closed?'Closed · ':a.date?'Reported deadline · ':'')+dateText(a.date)+'</p><p>'+a.note+'</p>'+website(a)+'<p>Source status · '+a.source+' · Documents · '+a.basis+'</p><small>Dataset 31 Dec 2026 · '+a.code+'</small><div class="actions">'+act(a.id,'save',saved.has(a.id)?'Remove bookmark':'Save to plan','primary')+act(a.id,'toggle',compare.has(a.id)?'Remove comparison':'Compare','outline')+act(a.id,'plan','My plan →')+'</div>')
}
function exportCalendar(){
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MeritMap//EN']
 for(const e of current().events.filter(e=>!e.offset))rows.push('BEGIN:VEVENT','UID:demo-'+e.a.id+'@meritmap','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(e.time),'SUMMARY:Reported deadline - '+e.a.name,'END:VEVENT')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[...rows,'END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}));a.download='MeritMap-demo.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const id=Number(b.dataset.id)
 switch(b.dataset.act){
 case 'tab':tab=id;render();$('.tabs [aria-pressed=true]').focus();break
 case 'blank':fill({});tab=1;rows=[];change='';run('Blank example');form.elements.program.focus();break
 case 'reset':fill(sample);saved.clear();done.clear();compare.clear();log=[];tab=3;rows=[];run('Sample restored');notify('Sample restored');break
 case 'check':if(location.hash==='#student')location.hash='discover';run('Check eligibility');playMoment(content);if(rows.length){notify(rows.filter(a=>a.status===0).length+' eligible · '+rows.filter(a=>a.status===1).length+' need review');content.focus()}break
 case 'plan':saved.add(id);dlg.close();location.hash='plan';render();content.focus();break
 case 'detail':detail(get(id));break
 case 'save':{const firstSave=!saved.size; saved.has(id)?saved.delete(id):saved.add(id);render();if(firstSave && !planning()){const block=content.querySelector('.milestone');if(block){block.outerHTML=milestone(2);playMoment(content)}}}if(dlg.open)detail(get(id));else notify(saved.has(id)?'Saved to My plan':'Bookmark removed');break
 case 'toggle':if(compare.has(id))compare.delete(id);else if(compare.size<3)compare.add(id);else return modal('Compare up to three','Remove a selection first.');dlg.close();render();if(compare.size>1)showCompare();else notify('Open another award and choose Compare');break
 case 'compare':showCompare();break
 case 'clear':compare.clear();dlg.close();render();break
 case 'log':modal('Agent activity','<p>Rule-based agent · latest run first</p>'+log.map(l=>'<article><b>'+l[0]+'</b><p>1. Eligibility matcher · '+l[1]+'</p>'+l[2]+'<p>2. Checklist generator · '+l[3]+'</p><small>'+l[4]+'</small></article>').join(''));break
 case 'about':modal('How it works','<p>MeritMap checks your sample profile against 39 scholarship records. Each change runs the eligibility matcher and rebuilds your checklist and timeline.</p><h3>What the labels mean</h3><p>Eligible means every listed rule passed. Review means information is missing or uncertain. Not eligible means a required rule failed. Open View details for the evidence.</p><h3>Sources & privacy</h3><p>The 31 December 2026 dataset includes secondary and historical sources. Confirm availability, closing times and documents on the provider website. Guest edits last until reload. When signed in you may explicitly save or delete an example profile. Use only fictional details.</p>');break
 case 'help':modal('Help','<p>Open a scholarship to see each criterion. Review means you need to confirm details.</p><p>Use bookmarks to narrow My plan, then tick documents and export deadlines. Reset clears all changes.</p>');break
 case 'print':window.print();break
 case 'calendar':exportCalendar()
 }
})
function showCompare(){modal('Compare awards',[...compare].map(id=>get(id)).map(a=>'<article><h3>'+a.name+'</h3>'+badge(a)+'<p>'+money(a.amount)+' · '+dateText(a.date)+'</p>'+a.checks.map(c=>(labels[c.k]||'Manual review')+': '+c.need).join('<br>')+'</article>').join('')+act(0,'clear','Clear comparison','outline'))}
content.onchange=e=>{if(e.target.type==='checkbox'){const d=e.target.value;e.target.checked?done.add(d):done.delete(d);render();if(content.querySelector('[data-scene="3"]'))playMoment(content);all('.doc input').find(x=>x.value===d)?.focus()}}
form.onsubmit=e=>e.preventDefault()
form.oninput=e=>run(labels[e.target.name]+' changed')
function profileView(){
 const editing=location.hash==='#student'
 document.body.classList.toggle('editing',editing)
 if(editing)window.scrollTo(0,0)
}
profileView()
window.onhashchange=()=>{profileView();if(rows.length)render();if(planning())playMoment(content);if(['#plan','#discover'].includes(location.hash)){content.focus({preventScroll:true});$('#discover').scrollIntoView()}}
run('Example profile checked')


if(planning())playMoment(content)
const profileArt = document.querySelector('#profile-art')
profileArt.innerHTML=milestone(0)
new IntersectionObserver((entries,observer)=>{
 if(entries.some(entry=>entry.isIntersecting)){playMoment(profileArt);observer.disconnect()}
}).observe(profileArt)
bindProfile(form,fill,run).catch(()=>notify('Account storage is unavailable.'))


