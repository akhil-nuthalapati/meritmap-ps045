import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
for(const width of [1280,390,320]){
const p=await b.newPage({viewport:{width,height:800},deviceScaleFactor:width>500?.65:1})
await p.goto(process.argv[2]||'http://localhost:3000/finder.html',{waitUntil:'networkidle'})
for(const i of [0,1,2,3,0]){
await p.locator('.steps button').nth(i).click()
await p.waitForFunction(index=>{
 const video=document.querySelector('video')
 return video.paused && video.readyState>=2 && !video.seeking && Math.abs(video.currentTime-[0,2.75,5.5,10][index])<.08
},i,{timeout:12000})
assert.equal(await p.locator('.steps button').nth(i).getAttribute('aria-pressed'),'true')
console.log(width,i,await p.evaluate(()=>{const v=document.querySelector('video');return [v.currentTime,v.error?.message,document.querySelector('h1').innerText]}))
await p.screenshot({path:'reports/scroll-'+width+'-'+i+'.png'})
}
await p.mouse.move(width/2,500)
await p.mouse.wheel(0,780)
await p.waitForFunction(()=>document.querySelector('video').paused && Math.abs(document.querySelector('video').currentTime-2.75)<.05,null,{timeout:5000})
await p.mouse.wheel(0,-780)
await p.waitForFunction(()=>document.querySelector('video').currentTime<.1,null,{timeout:5000})
await p.click('.go')
assert(await p.locator('.layout').evaluate(e=>e.getBoundingClientRect().top<180))
await p.click('.logo')
await p.emulateMedia({reducedMotion:'reduce'})
await p.locator('.steps button').nth(2).click()
assert.match(await p.innerText('h1'),/deadlines/)
await p.close()
}
}finally{await b.close()}




