import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {evaluate,sample} from '../src/matcher.js'
const match=(code,fields)=>evaluate({...sample,...fields}).find(a=>a.code===code)
assert.equal(match('TATA_PANKH',{score:'59'}).status,2)
assert.equal(match('TATA_PANKH',{score:'60'}).status,0)
assert.equal(match('SBI_UG',{score:'66',category:'SC'}).status,1)
assert.equal(match('SBI_UG',{score:'66',category:'General',disability:'No'}).status,2)
assert.equal(match('KA_SSP',{category:'SC'}).date.slice(0,10),'2027-01-31')
const b=await chromium.launch()
try{
for(const width of [390,1280,320]){
 const p=await b.newPage({viewport:{width,height:840}})
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.argv[2]||'http://localhost:3000/')+'finder.html?v=dbd5773#discover',{timeout:40000,waitUntil:'domcontentloaded'})
 await p.waitForSelector('article')
 assert.equal(await p.locator('#content article').count(),39)
 assert.equal(await p.locator('article a.provider[href^="https://"]').count(),39)
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
 await fits()
 await p.click('#student-link')
 await p.waitForSelector('.editing')
 await fits()
 await p.fill('[name=score]','59')
 await p.click('[data-act=check]')
 await p.click('[data-act=tab][data-id="1"]')
 await p.locator('article [data-act=detail]').first().click()
 await p.waitForSelector('dialog .provider')
 await p.keyboard.press('Escape')
 await p.click('[data-act=save]')
 await p.click('nav a[href="#plan"]')
 await p.waitForSelector('#content h2')
 await fits()
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await p.close()
}
}finally{await b.close()}

