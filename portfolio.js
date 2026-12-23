function mountPortfolio(){
  const mail='mykhailomyshchah@gmail.com'
  const folders={
    work:[
      ['Energy drinks',52,1], ['Cocktails',39,2], ['Flight rules',33,3],
      ['Deep dive',40,4], ['Movie night',52,5], ['Cat languages',35,6], ['Japan',34,7], ['Football',39,8]
    ],
    ai:[
      ['Vending Machine Attack',45,'ai-vending'], ['Forest duel',44,'ai-2'], ['Desert chase · Alt cut',42,'ai-3']
    ],
    shorts:[
      ['Night Courier',18,'night-courier'], ['Winter Coat',37,'winter-coat'], ['Bear Dance',8,'bear-dance'],
      ['Coin Express',16,'coin-express'], ['Moon Dunk',17,'moon-dunk']
    ]
  }
  const apps={
    about:['About me','file'], work:['My work','folder'], ai:['AI videos','ai'], shorts:['AI Shorts','shorts'],
    plugins:['Plugins','plugins'], player:['Video player','player'],
    contact:['Contact','contact'], photo:['Wallpaper','photo'], settings:['Settings','settings'],intro:['Intro.mp4','work']
  }
  const shortcuts=get('shortcuts'), dock=get('dock'), windows=get('windows')
  const start=get('start'), menu=get('start-menu')
  start.insertAdjacentHTML('afterbegin',appIcon('flag'))
  document.querySelectorAll('.bear-head').forEach(image=>image.src=Welcome.avatar)
  function launcher(id,label=apps[id][0]){
    return '<button data-app="'+id+'" title="'+label+'">'+appIcon(apps[id][1])+'<span>'+label+'</span></button>'
  }
  const libraries=Object.keys(folders)
  shortcuts.innerHTML=[...libraries,'plugins','about','contact','intro'].map(id=>launcher(id,id==='about'?'About me.txt':undefined)).join('')
  menu.querySelector('.programs').innerHTML=[...libraries,'plugins','player','intro'].map(id=>launcher(id)).join('')
  menu.querySelector('.places').innerHTML=['about','contact','photo','settings'].map(id=>launcher(id)).join('')
  get('bar').querySelector('[data-desktop]').innerHTML=appIcon('desktop')
  dock.innerHTML=['about',...libraries,'plugins','player','contact','photo','settings'].map(id=>launcher(id)).join('')+
    '<button data-exit>'+appIcon('exit')+'<span>Back to room</span></button>'
  for(const button of dock.querySelectorAll('button'))button.removeAttribute('title')
  function startMenu(show){
    menu.hidden=!show
    start.setAttribute('aria-expanded',String(show))
  }
  function dismissMenu(e){
    if(!menu.hidden&&!menu.contains(e.target)&&!start.contains(e.target))startMenu(false)
  }
  document.addEventListener('pointerdown',dismissMenu)
  document.addEventListener('focusin',dismissMenu)
  function time(){
    const now=new Date()
    get('clock').textContent=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
    get('clock').title=now.toLocaleDateString('en-GB',{dateStyle:'long'})
  }
  setInterval(time,10000);time()
  const stack=[]
  let folder='work',clip=0,wallpaper='Hill'
  const grid=Object.fromEntries(libraries.map(id=>[id,true]))
  const runtime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  function content(id){
    if(id==='plugins')return ''
    if(folders[id]){
      const clips=folders[id]
      return '<div class="library"><div class="tools">'+appIcon(apps[id][1])+'<strong>'+apps[id][0]+'</strong><span>'+clips.length+' videos</span><button data-layout aria-label="Change layout"></button></div><div class="clips">'+
        clips.map(([name,duration,file],i)=>'<button data-clip="'+i+'"><div class="film"><img src="assets/media/'+file+'.webp" alt=""><i></i><small>'+runtime(duration)+'</small></div><span>'+name+'</span></button>').join('')+
        '</div></div>'
    }
    if(id==='about')return `
      <article class="about" lang="en">
        <div class="bear-banner"><img src="${Welcome.avatar}" alt=""></div>
        <h1>miarktos</h1>
        <div class="bio">
          <p>I’m Mykhailo Myshchak. I’ve been editing short-form videos for over two years.</p>
          <p>I spent over a year at <strong>24 Kanal</strong>, a Ukrainian TV channel, where I edited <strong>nearly 1,000 videos</strong> for TikTok, Instagram Reels and YouTube Shorts. I cut the footage, corrected the color, added captions and sound effects, and tailored each export to the platform.</p>
          <p>I edit in Premiere Pro and create motion graphics in After Effects. I also model 3D characters in Blender and use ComfyUI to generate images and video.</p>
        </div>
        <div class="actions"><button data-app="contact">Contact</button><button class="primary" data-app="work">View my work</button></div>
      </article>`
    if(id==='contact')return '<div class="card">'+appIcon('contact')+'<h2>Get in touch</h2><a class="address" href="mailto:'+mail+'">'+mail+'</a><div class="actions"><button data-copy>Copy email</button><a class="primary" href="mailto:'+mail+'">Write an email</a></div></div>'
    if(id==='photo')return '<div class="papers">'+['Hill','Dusk','Bear'].map(n=>'<button data-wall="'+n+'" aria-pressed="'+(wallpaper===n)+'"><div class="sample '+n+'"></div>'+n+'</button>').join('')+'</div>'
    if(id==='settings')return '<div class="preferences"><button data-app="photo">Wallpaper <b>›</b></button><button data-sound></button><button data-full></button><button data-icons>'+(shortcuts.hidden?'Show':'Hide')+' desktop icons</button><button data-exit>Back to room <kbd>Esc</kbd></button></div>'
    return '<div class="movie"><video controls playsinline preload="metadata"></video><a class="fault" href="https://miarktosfx.ace.me/" target="_blank" rel="noopener" hidden>Open video on my original site ↗</a><div class="transport"><button aria-label="Previous video" data-step="-1">◀</button><button data-app="work">My work</button><button aria-label="Next video" data-step="1">▶</button></div></div>'
  }
  const top=()=>stack.filter(win=>!win.hidden).at(-1)
  const find=id=>stack.find(win=>win.dataset.window===id)
  let desktopRestore=[]
  function activate(win){
    if(win){
      desktopRestore=[]
      stack.splice(stack.indexOf(win),1)
      stack.push(win);win.hidden=false
    }
    const active=top()
    for(const [index,item] of stack.entries()){
      item.style.zIndex=index+1
      item.classList.toggle('active',item===active)
      item.task.setAttribute('aria-pressed',String(item===active))
      if(item!==active){
        item.showcase?.pause()
        item.querySelector('video')?.pause()
      }
    }
  }
  function toggleDesktop(){
    if(desktopRestore.length){
      for(const win of desktopRestore)restore(win)
      desktopRestore=[]
    }else{
      desktopRestore=stack.filter(win=>!win.hidden)
      for(const win of desktopRestore)win.hidden=true
    }
    activate()
  }
  function close(win,minimize=false){
    if(!win)return false
    const video=win.querySelector('video')
    video?.pause()
    if(minimize)win.hidden=true
    else {
      clearDesktopLink(win.dataset.window)
      win.showcase?.destroy()
      stack.splice(stack.indexOf(win),1)
      win.task.classList.remove('running')
      win.task.removeAttribute('aria-pressed')
      win.remove()
      if(video){video.removeAttribute('src');video.load()}
    }
    activate()
    return true
  }
  function setPos(win,x,y){
    win.style.left=Math.max(0,Math.min(x,windows.clientWidth-win.offsetWidth))+'px'
    win.style.top=Math.max(0,Math.min(y,windows.clientHeight-win.offsetHeight))+'px'
  }
  function center(win){
    setPos(win,(windows.clientWidth-win.offsetWidth)/2,(windows.clientHeight-win.offsetHeight)/2)
  }
  function restore(win){
    win.hidden=false
    if(win.classList.contains('large'))return
    // Let centered windows follow the viewport. Keep a dragged position across resize and maximize.
    if(win.placement)setPos(win,...win.placement)
    else center(win)
  }
  function maximize(win){
    const large=win.classList.toggle('large')
    const button=win.querySelector('[data-action="max"]')
    button.title=large?'Restore down':'Maximize'
    button.setAttribute('aria-label',button.title)
    if(!large)restore(win)
  }
  function drag(win){
    const handle=win.querySelector('.title')
    handle.addEventListener('pointerdown',e=>{
      if(e.button!==0||e.target.closest('button')||win.classList.contains('large'))return
      handle.setPointerCapture(e.pointerId)
      const dx=e.clientX-win.offsetLeft,dy=e.clientY-win.offsetTop
      handle.onpointermove=event=>{
        setPos(win,event.clientX-dx,event.clientY-dy)
        win.placement=[win.offsetLeft,win.offsetTop]
      }
      handle.onlostpointercapture=()=>{handle.onpointermove=null}
    })
    handle.ondblclick=e=>{if(!e.target.closest('button'))maximize(win)}
    win.addEventListener('pointerdown',()=>{if(win!==top())activate(win)})
    win.addEventListener('focusin',()=>{if(win!==top())activate(win)})
  }
  function layout(win){
    const showGrid=grid[win.dataset.window]
    win.querySelector('.clips').classList.toggle('list',!showGrid)
    const button=win.querySelector('[data-layout]')
    button.innerHTML=showGrid?'☰':'⊞'
    button.title=showGrid?'List view':'Grid view'
  }
  function open(id,number,plugin){
    startMenu(false)
    if(id==='intro'){folder='work';number=-1;id='player'}
    let win=find(id)
    const fresh=!win
    if(fresh){
      win=document.createElement('section')
      win.className='window'
      win.dataset.window=id
      win.setAttribute('role','dialog')
      win.setAttribute('aria-label',apps[id][0])
      win.innerHTML=`<header class="title"><strong>${apps[id][0]}</strong>
        <div class="caption-buttons">
          <button aria-label="Minimize" title="Minimize" data-action="minimize">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8.5h12"/></svg>
          </button>
          <button aria-label="Maximize" title="Maximize" data-action="max">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path class="max" d="M2.5 2.5h11v11h-11z"/><path class="restore" d="M5.5 5.5v-3h8v8h-3M2.5 5.5h8v8h-8z"/></svg>
          </button>
          <button aria-label="Close" title="Close" data-action="close">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5l11 11m0-11-11 11"/></svg>
          </button>
        </div></header><div class="content">${content(id)}</div>`
      win.task=dock.querySelector('[data-app="'+id+'"]')
      win.task.classList.add('running')
      windows.append(win);stack.push(win)
      drag(win);controls()
      if(id==='plugins')win.showcase=mountShowcase(win.querySelector('.content'))
      if(folders[id])layout(win)
    }
    if(id==='plugins'&&(fresh||plugin!==undefined))win.showcase.select(plugin??0)
    activate(win)
    if(id==='player'){
      const video=win.querySelector('video')
      if(number!==undefined||fresh){
        clip=number??clip
        const intro=clip===-1
        const [name,,file]=intro?['Intro',16,0]:folders[folder][clip]
        win.querySelector('.title strong').textContent=name+'.mp4'
        video.setAttribute('aria-label',name)
        win.classList.toggle('landscape',intro||folder==='ai')
        const back=win.querySelector('.transport [data-app]')
        back.dataset.app=folder
        back.textContent=apps[folder][0]
        const fault=win.querySelector('.fault')
        fault.href=folder==='work'?'https://miarktosfx.ace.me/':'assets/media/'+file+'.mp4'
        fault.textContent=folder==='work'?'Open video on my original site ↗':'Open video ↗'
        fault.hidden=true;video.onerror=()=>{if(video.hasAttribute('src'))fault.hidden=false}
        video.poster='assets/media/'+file+'.webp'
        video.src='assets/media/'+file+'.mp4'
        video.loop=intro
      }
      video.play().catch(()=>{})
    }
    restore(win)
  }
  async function copyEmail(button){
    let success=false
    try{await navigator.clipboard.writeText(mail);success=true}
    catch {
      const range=document.createRange(),selection=getSelection()
      range.selectNodeContents(button.closest('.card').querySelector('.address'))
      selection.removeAllRanges();selection.addRange(range)
      try{success=document.execCommand('copy')}catch{}
    }
    button.textContent=success?'Copied!':'Select & copy'
    setTimeout(()=>button.textContent='Copy email',1800)
  }
  function step(n){
    const count=folders[folder].length
    open('player',clip===-1?(n>0?0:count-1):(clip+n+count)%count)
  }
  desktop.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    const d=button.dataset,win=button.closest('.window')
    if(button===start){
      startMenu(menu.hidden)
      if(!menu.hidden&&e.detail===0)menu.querySelector('button').focus()
    }
    else if('desktop'in d)toggleDesktop()
    else if(button.closest('#dock')&&d.app&&top()?.dataset.window===d.app)close(top(),true)
    else if(d.app)open(d.app)
    else if(d.action==='max')maximize(win)
    else if(d.action)close(win,d.action==='minimize')
    else if(d.step)step(Number(d.step))
    else if('clip'in d){folder=win.dataset.window;open('player',Number(d.clip))}
    else if(d.wall){
      get('paper').className=wallpaper=d.wall
      win.querySelectorAll('[data-wall]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    }
    else if('copy'in d)copyEmail(button)
    else if('layout'in d){
      const id=win.dataset.window
      grid[id]=!grid[id];layout(win);restore(win)
    }
    else if('icons'in d){shortcuts.hidden=!shortcuts.hidden;button.textContent=(shortcuts.hidden?'Show':'Hide')+' desktop icons'}
  })
  window.addEventListener('resize',()=>{
    for(const win of stack)if(!win.hidden)restore(win)
  })
  return {
    showAbout(){open('about')},
    showShorts(){open('shorts')},
    showPlugins(index){open('plugins',undefined,index)},
    clear(){startMenu(false);desktopRestore=[];while(stack.length)close(stack.at(-1))},
    closeTop(){
      if(!menu.hidden){startMenu(false);start.focus();return true}
      return close(top())
    },
    keydown(e){
      if(!menu.hidden)return
      if(top()?.showcase)return top().showcase.keydown(e)
      if(top()?.dataset.window!=='player'||e.target.tagName==='VIDEO')return
      if(e.key==='ArrowRight')step(1)
      if(e.key==='ArrowLeft')step(-1)
    }
  }
}
