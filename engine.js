export const labels={program:'Program',year:'Year of study',score:'Academic score',income:'Annual family income',category:'Category',state:'Domicile state'}
export const bands={'Up to ₹2 lakh':[0,200000],'₹2–3 lakh':[200001,300000],'₹2–4 lakh':[200001,400000],'₹3–5 lakh':[300001,500000],'Above ₹5 lakh':[500001,Infinity]}
export const sample={program:'B.Tech',year:'2nd year',score:'74',income:'₹2–4 lakh',category:'General',state:'Andhra Pradesh'}
export const statuses=['Eligible','Review','Not eligible']
const transcript='Current academic transcript',enrol='Enrollment certificate',proof='Income certificate',dom='Domicile certificate'
function award(id,name,org,amount,date,icon,rules,docs){
 return {id,name,org,amount,date:date+'T17:00:00+05:30',icon,rules,docs}
}
export const awards=[
 award(1,'Coastal Scholars Grant','Coastal Education Trust',50000,'2027-01-31','Waves',{program:['B.Tech'],year:['2nd year'],score:70,state:['Andhra Pradesh']},[transcript,enrol,dom]),
 award(2,'Bright Futures Fellowship','Sunrise Foundation',35000,'2027-02-12','Sun',{score:65,year:['1st year','2nd year']},[transcript,enrol]),
 award(3,'Green Leaf Scholarship','Evergreen Collective',20000,'2027-03-05','Leaf',{score:60,program:['B.Tech','B.Sc','B.Com']},[transcript,'Statement of purpose']),
 award(4,'Open Pages Award','Open Pages Foundation',40000,'2027-02-04','BookOpen',{income:300000,score:70},[proof,transcript]),
 award(5,'Next Step Bursary','Step Forward Trust',30000,'2027-02-25','Footprints',{income:250000,year:['2nd year','3rd year']},[proof,enrol]),
 award(6,'Rising Engineers','Engineers Guild',60000,'2027-02-01','Cog',{program:['B.Tech'],year:['2nd year'],score:75},[transcript,enrol]),
 award(7,'First Light Award','First Light Society',25000,'2027-02-08','Sunrise',{year:['1st year'],score:65},[transcript,enrol]),
 award(8,'Southern Horizons','Horizon Trust',18000,'2027-02-14','Mountain',{state:['Kerala','Tamil Nadu']},[dom,enrol]),
 award(9,'Science Explorers','Discovery Fund',45000,'2027-02-18','Atom',{program:['B.Sc','M.Sc'],score:70},[transcript,enrol]),
 award(10,'Equal Access Grant','Access Foundation',50000,'2027-03-03','Handshake',{category:['SC','ST','OBC'],income:500000},['Category certificate',proof]),
 award(11,'Arts & Letters','Studio Foundation',15000,'2027-03-12','Palette',{program:['B.A.','BFA']},[enrol,'Creative portfolio']),
 award(12,'Commerce Leaders','Civic Trust',32000,'2027-03-19','ChartColumn',{program:['B.Com','MBA'],score:80},[transcript,enrol])
]
export const money=n=>'₹'+n.toLocaleString('en-IN')
export const dateText=d=>new Date(d).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})
export function evaluate(profile,now=Date.now(),dataset=awards){
 const score=String(profile.score??'').trim()
 if(score&&(!/^\d+(\.\d{1,2})?$/.test(score)||Number(score)>100))throw Error('Enter 0 to 100 with up to two decimals.')
 return dataset.map(a=>{
 const checks=Object.entries(a.rules).map(([k,r])=>{
 const v=profile[k],band=bands[v]
 let status=1,need
 if(k==='income'){need='At most '+money(r);if(band)status=band[1]<=r?0:band[0]>r?2:1}
 else if(k==='score'){need='At least '+r+'%';if(score)status=Number(score)>=r?0:2}
 else {need=r.join(' or ');if(v)status=r.includes(v)?0:2}
 const detail=!v&&v!==0?'Confirm this field':status===1?'Band crosses the limit. Confirm your income tier':k==='score'&&status===2?Number((r-Number(score)).toFixed(2))+' percentage points below minimum':status===2?'Outside requirement':'Meets requirement'
 return {k,status,need,actual:(v||v===0)?v+(k==='score'?'%':''):'Unknown',detail}
 })
 return {...a,checks,status:Math.max(...checks.map(c=>c.status)),closed:Date.parse(a.date)<=now}
 }).sort((a,b)=>Number(a.closed)-Number(b.closed)||a.status-b.status||a.date.localeCompare(b.date))
}
export function checklist(rows,now=Date.now()){
 const docs=new Map(),events=[]
 for(const a of rows.filter(x=>x.status!==2&&!x.closed)){
 for(const doc of a.docs){if(!docs.has(doc))docs.set(doc,[]);docs.get(doc).push(a)}
 for(const [offset,label] of [[14,'Request documents'],[3,'Review application'],[0,'Submission deadline']]){
 const time=Date.parse(a.date)-offset*86400000
 events.push({time,label,a,offset,late:time<now})
 }
 }
 return {docs,events:events.sort((a,b)=>a.time-b.time)}
}
