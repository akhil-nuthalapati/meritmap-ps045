import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
 const page = await browser.newPage({viewport:{width:390,height:800},hasTouch:true,isMobile:true})
 await page.goto(process.argv[2] || 'http://localhost:3000/finder.html')
 await page.waitForSelector('video.ready')
 const client = await page.context().newCDPSession(page)
 async function swipe() {
  for (const [type,y] of [['touchStart',650],['touchMove',610],['touchMove',530],['touchMove',440],['touchEnd',0]]) {
   await client.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:180,y}]:[]})
   await page.waitForTimeout(35)
  }
 }
 for (const stop of [2.75,5.5,10]) {
  await swipe()
  await page.waitForFunction(stop=>{
   const video=document.querySelector('video')
   return video.paused && Math.abs(video.currentTime-stop)<.05
  },stop,{timeout:5000})
  assert.equal(await page.evaluate(()=>scrollY),0)
 }
 await swipe()
 await page.waitForFunction(()=>scrollY>20,null,{timeout:4000})
 console.log('Touch chapters and final page scroll passed')
} finally {await browser.close()}

