const titles=['Your starting point','Your scholarship matches','Your application plan','Ready to apply']
export function milestone(index){
 return '<div class="milestone" data-scene="'+index+'"><video muted playsinline preload="none" aria-hidden="true" poster="assets/images/action'+index+'.webp"></video><b>'+titles[index]+'</b></div>'
}
export function playMoment(container){
 const block=container?.querySelector('.milestone')
 if(!block || matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData)return
 const video=block.querySelector('video')
 video.src='assets/videos/action'+block.dataset.scene+'.mp4'
 video.play().catch(()=>{})
}
