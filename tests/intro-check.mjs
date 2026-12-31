import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
await Promise.all([390,1280].map(async width=>{
 const mobile=width===390
 const p=await browser.newPage({viewport:{width,height:820},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:0.65})
 await p.goto(process.argv[2]||'http://localhost:3000/',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.querySelector('video').currentTime>0.1)
 await p.waitForSelector('.choices:visible',{timeout:15000})
 assert(await p.locator('video').evaluate(v=>v.ended))
 await p.waitForTimeout(700)
 await p.screenshot({path:'reports/intro'+width+'.png'})
 await p.click('.choices a[href="#register"]')
 await p.waitForSelector('[value=register]:visible')
 await p.goBack()
 await p.click('.choices a[href="#access"]')
 await p.waitForSelector('[value=login]:visible')
 assert.equal(await p.locator('[data-provider]:visible').count(),2)
 await p.waitForTimeout(550)
 await p.screenshot({path:'reports/sign'+width+'.png'})
 await p.click('#guest a')
 await p.waitForSelector('#content article')
 console.log(width,'passed')
}))
}finally{await browser.close()}


