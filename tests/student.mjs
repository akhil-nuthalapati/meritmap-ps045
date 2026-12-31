import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
 for(const width of [390,1280]){
 const p=await b.newPage({viewport:{width,height:850}})
 p.setDefaultTimeout(6000)
 const base=process.argv[2]||'http://localhost:3000/'
 if(process.env.PREVIEW)await p.route(base+'**',async r=>r.fulfill({response:await r.fetch({url:r.request().url().replace(base,process.env.PREVIEW)})}))
 const user={id:'test-user',email:'sample@example.invalid'}
 let record
 await p.route('**/auth/v1/**',r=>{
 const path=new URL(r.request().url()).pathname
 if(path.endsWith('logout'))return r.fulfill({status:204})
 return r.fulfill({json:path.endsWith('user')?user:{access_token:'test',refresh_token:'test',expires_in:3600,user}})
 })
 await p.route('**/rest/v1/meritmap_profiles**',r=>{
 if(r.request().method()==='POST')record=r.request().postDataJSON()
 return r.fulfill({json:record?[record]:[]})
 })
 await p.goto(base+'#access')
 await p.fill('[name=email]',user.email)
 await p.fill('[name=password]','synthetic-password')
 await p.click('[value=login]')
 await p.waitForSelector('#student fieldset:enabled')
 await p.fill('[name=display_name]','Sample Student')
 await p.fill('[name=college]','Coastal College')
 await p.selectOption('[name=gender]','Female')
 const first=await p.getAttribute('#face','src')
 await p.click('#shuffle')
 const avatar=await p.getAttribute('#face','src')
 assert.notEqual(first,avatar)
 await p.click('[type=submit]')
 await p.getByText('Profile saved').waitFor()
 await p.reload()
 await p.waitForSelector('#student fieldset:enabled')
 assert.equal(await p.inputValue('[name=college]'),'Coastal College')
 assert.equal(await p.getAttribute('#face','src'),avatar)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.querySelector('#face').naturalWidth>0))
 await p.click('#logout')
 await p.waitForSelector('[value=login]:visible')
 console.log(width,'passed')
 await p.close()
 }
}finally{await b.close()}
