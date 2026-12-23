const get=id=>document.getElementById(id)
const stage=get('stage'),desktop=get('desktop'),glass=get('glass'),light=get('light')
let inside=false,traveling=false,muted=false,audio
function chime(notes,length=.24) {
  if(muted||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    notes.forEach((f,i)=>{
      const start=audio.currentTime+i*length*.42
      const tone=audio.createOscillator(),gain=audio.createGain()
      tone.type='sine';tone.frequency.value=f
      tone.connect(gain);gain.connect(audio.destination)
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime(.068,start+.01)
      gain.gain.exponentialRampToValueAtTime(.0001,start+length*1.6)
      tone.start(start);tone.stop(start+length*1.7)
    })
  }catch{ /* Sound is optional on devices with audio restrictions. */ }
}
function controls(){
  const full=!!document.fullscreenElement
  for(const [selector,icon,title] of [
    ['[data-sound]',muted?'mute':'volume',muted?'Enable system sounds':'Mute system sounds'],
    ['[data-full]',full?'collapse':'expand',full?'Exit full screen':'Full screen']
  ]){
    document.querySelectorAll(selector).forEach(button=>{
      if(selector==='[data-full]')button.hidden=!document.fullscreenEnabled
      button.title=title;button.setAttribute('aria-label',title)
      button.querySelector('use')?.setAttribute('href','#'+icon)
      if(!button.querySelector('svg'))button.textContent=title
    })
  }
}
let showProfile=false
function enter(){
  if(inside||traveling)return
  traveling=true
  stage.inert=true
  document.body.classList.add('traveling')
  chime([392,493.88,587.33,783.99],.35)
  room.travel(true)
}
function linkedPlugin(){
  return location.hash==='#plugins'?0:pluginNames.findIndex(name=>'#'+name.toLowerCase()===location.hash)
}
function linkedApp(){
  if(location.hash==='#shorts')return 'shorts'
  if(linkedPlugin()>=0)return 'plugins'
}
function clearDesktopLink(id){
  if(id!==linkedApp())return
  const url=new URL(location.href)
  url.hash=''
  try{history.replaceState(null,'',url.href)}catch{location.hash=''}
}
function leave(){
  if(!inside||traveling)return
  traveling=true
  portfolio.clear()
  desktop.inert=true
  document.body.classList.add('traveling')
  document.body.classList.remove('inside')
  desktop.style.opacity='1'
  chime([587.33,392],.33)
  room.travel(false)
}
function ready(isInside){
  inside=isInside;traveling=false
  stage.inert=inside;desktop.inert=!inside
  document.body.classList.toggle('inside',inside)
  document.body.classList.remove('traveling')
  if(inside&&showProfile){showProfile=false;portfolio.showAbout()}
}
const room=Room.make({stage,glass,desktop,light,glow:get('glow'),enter,ready})
const portfolio=mountPortfolio()
function openDeepLink(){
  const app=linkedApp()
  if(!app||traveling)return
  if(!inside)room.skipToDesktop()
  if(app==='shorts')portfolio.showShorts()
  else portfolio.showPlugins(linkedPlugin())
}
openDeepLink()
window.addEventListener('hashchange',openDeepLink)
get('signature').addEventListener('click',()=>{showProfile=true;enter()})
get('enter').addEventListener('click',enter)
light.addEventListener('click',()=>{chime([660],.06);room.toggle()})
document.addEventListener('click',async e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.hasAttribute('data-exit'))leave()
  if(button.hasAttribute('data-sound')){
    muted=!muted;controls();chime([659,880],.11)
  }
  if(button.hasAttribute('data-full')){
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{button.title='Full screen is disabled in this browser'}
  }
})
document.addEventListener('fullscreenchange',controls)
controls()
window.addEventListener('keydown',e=>{
  if(traveling||e.repeat||e.defaultPrevented)return
  if(!inside){
    if(e.key==='Tab'||e.ctrlKey&&e.key!=='Control'||e.metaKey&&e.key!=='Meta')return
    if(e.target.closest?.('button')&&[' ','Enter'].includes(e.key))return
    e.preventDefault();enter()
  } else if(e.key==='Escape'){
    if(document.fullscreenElement?.tagName==='VIDEO')return
    e.preventDefault()
    if(!portfolio.closeTop())leave()
  }else if(!e.altKey&&!e.ctrlKey&&!e.metaKey)portfolio.keydown(e)
})
