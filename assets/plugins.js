// Keep both demos in memory until the window closes.
const pluginNames=['Sunduks','Sortovka']
function mountShowcase(content){
  const settings={uk:false,xp:false}
  const choices=document.createElement('nav')
  choices.className='plugin-tabs'
  choices.setAttribute('aria-label','Plugins')
  content.previousElementSibling.querySelector('strong').replaceWith(choices)
  const plugins=pluginNames.map((name,i)=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>{
      select(i)
      if(linkedPlugin()>=0){
        try{history.replaceState(null,'','#'+name.toLowerCase())}catch{}
      }
    }
    choices.append(button)
    const panel=document.createElement('div')
    content.append(panel)
    return {button,panel,mount:[mountSoundMixer,mountSortovka][i]}
  })
  let current
  function select(index){
    const plugin=plugins[index]
    if(plugin===current)return
    current?.demo.pause?.()
    current=plugin
    plugins.forEach(p=>{
      p.panel.hidden=p!==current
      p.button.setAttribute('aria-pressed',String(p===current))
    })
    if(plugin.demo)plugin.demo.refresh()
    else plugin.demo=plugin.mount(plugin.panel,settings)
    content.scrollTop=0
  }
  return {
    select,
    keydown(e){current.demo.keydown?.(e)},
    pause(){current?.demo.pause?.()},
    destroy(){plugins.forEach(p=>p.demo?.destroy?.())}
  }
}

function pluginHero(name,icon,version,settings,info,t){
  const {xp,uk}=settings
  return `<div class="sm-hero">
    <div class="sm-name">${appIcon(icon)}<div><h2>${name}</h2><span><b>Pr</b> Premiere Pro &nbsp; · &nbsp; v${version}</span></div></div>
    <div class="sm-switches">
      <button data-sm="info">${info?t('Demo','Демо'):t('About the plugin','Про плагін')}</button>
      <button data-sm="theme" title="${t('Change theme','Змінити тему')}">${xp?t('Night','Ніч'):'XP'}</button>
      <button data-sm="lang" title="${t('Українська','English')}">${uk?'EN':'UA'}</button>
    </div>
  </div>`
}

function panelPreview(name,xp,alt){
  const sort=name==='Sortovka'
  return `<div class="panel-preview ${sort?'sort-preview':''}">
    <img width="${sort?356:380}" height="${sort?550:660}" src="assets/${sort?'sortovka':'panel'}-${xp?'xp':'night'}.${sort?'webp':'png'}" alt="${alt}">
    <b>${name}</b>
  </div>`
}

// The demo WAVs are stored as PCM in a lazy-loaded script so file:// works too.
let mixerSamples
function loadMixerSamples(){
  if(!mixerSamples)mixerSamples=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='assets/soundbank.js'
    script.onerror=()=>{mixerSamples=null;reject(Error('Sound bank unavailable'))}
    script.onload=()=>{
      const bank=Object.entries(window.mixerPCM).map(([name,pcm])=>{
        const bytes=atob(pcm)
        const samples=new Float32Array(bytes.length/2)
        for(let i=0;i<samples.length;i++){
          const v=bytes.charCodeAt(2*i) | (bytes.charCodeAt(2*i+1)<<8)
          samples[i]=((v<<16)>>16)/32768
        }
        // Derive the pad and clip waveforms from the same samples we play.
        const peaks=Array.from({length:120},(_,i)=>{
          let peak=0
          for(let j=Math.floor(i*samples.length/120);j<(i+1)*samples.length/120;j++)
            peak=Math.max(peak,Math.abs(samples[j]))
          return peak
        })
        const scale=Math.max(...peaks)
        const path=peaks.map((v,i)=>{
          const height=Math.max(.55,Math.sqrt(v/scale)*15)
          return 'M'+(i+.5)+' '+(16-height).toFixed(1)+'V'+(16+height).toFixed(1)
        }).join('')
        return {name,samples,path,length:samples.length/48000}
      })
      delete window.mixerPCM
      resolve(bank)
    }
    document.head.append(script)
  })
  return mixerSamples
}

function mixerAudio(bank){
  let context, output, buffers
  const active=new Set()
  function stop(){
    for(const node of active)node.stop()
    active.clear()
  }
  function play(clips,start,volume){
    if(!context){
      context=new AudioContext()
      buffers=bank.map(({samples})=>{
        const buf=context.createBuffer(1,samples.length,48000)
        buf.copyToChannel(samples,0)
        return buf
      })
      const compressor=context.createDynamicsCompressor()
      compressor.threshold.value=-10
      output=context.createGain()
      output.connect(compressor).connect(context.destination)
    }
    if(context.state==='suspended')context.resume()
    output.gain.value=volume
    const base=context.currentTime+.015
    for(const clip of clips){
      if(clip.time+clip.length<=start)continue
      const node=context.createBufferSource(), gain=context.createGain()
      node.buffer=buffers[clip.sound]
      node.playbackRate.value=clip.rate
      gain.gain.value=clip.gain
      node.connect(gain).connect(output)
      active.add(node)
      node.onended=()=>active.delete(node)
      node.start(base+Math.max(0,clip.time-start),Math.max(0,start-clip.time)*clip.rate)
    }
    return ()=>start+Math.max(0,context.currentTime-base)
  }
  return {play, stop,
    volume(level){if(output)output.gain.setTargetAtTime(level,context.currentTime,.01)},
    destroy(){stop();context?.close()}
  }
}

function mountSoundMixer(root,settings){
  const colors=['#b69aff','#ff79ae','#70b8ff','#ffc161','#f3d577','#6ae5cb']
  const names=['Impact','Whoosh','Click','Riser','Cycle','Stack']
  const lessons=[
    ['Insert','Вставка','Pick a spot on the timeline. Tap a pad to add its sound to the first free track.','Вибери місце на таймлайні. Натисни пед, щоб додати звук на першу вільну доріжку.'],
    ['Hit point','Точка удару','The cut is at 3s. Align the start or the hit of the riser with that cut.','Склейка на 3-й секунді. Сумісти з нею початок Riser або його удар.'],
    ['Cycle','Цикл','Tap Cycle several times. One pad plays the next sound in the set on each press.','Натисни «Цикл» кілька разів. Кожне натискання додає наступний звук із набору.'],
    ['Layers','Шари','Tap pad 6 (Stack) to layer Whoosh, Impact and Click with their original timing.','Натисни пед 6 «Шари». Він додасть Whoosh, Impact і Click зі збереженням пауз між ними.'],
    ['Diversify','Варіації','Play the four whooshes. Try Diversify to vary their speed and volume.','Послухай чотири Whoosh. Зміни їхню швидкість і гучність одним кліком.']
  ]
  const duration=6, trackCount=4, cycle=[1,2,0]
  let {uk,xp}=settings
  let info=false,mode=0,level=.62,bank,audio,disposed=false,raf=0,playing=false,preview=false
  const t=(en,ua)=>uk?ua:en
  const $=s=>root.querySelector(s)
  const padName=i=>i===4?t('Cycle','Цикл'):i===5?t('Stack','Шари'):names[i]
  const percent=n=>100*n/duration+'%'
  const pad2=n=>String(n).padStart(2,'0')
  const timecode=s=>'00:00:'+pad2(Math.floor(s))+':'+pad2(Math.floor((s%1)*30+.00001))
  function sound(index,time,track,rate=1,gain=1){
    return {sound:index,time,track,rate,gain,length:bank[index].length/rate,hit:index===3}
  }
  function initial(i){
    const state={head:[3,3,.4,3,0][i],clips:[],next:0,align:true,history:[],resume:null}
    if(i===0)state.clips=[sound(1,.38,0),sound(0,1.15,1),sound(1,4.62,0)]
    if(i===1)state.clips=[sound(3,.75,0)]
    if(i===4)state.clips=[0,1,2,3].map(n=>sound(1,.28+n*1.4,0))
    return state
  }
  let scenes,state
  function history(){
    const {head,clips,next,align}=state
    state.history.push({head,clips,next,align})
    if(state.history.length>36)state.history.shift()
  }
  function wave(index){
    return '<svg class="sm-wave" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><path d="'+bank[index].path+'"/></svg>'
  }
  function padArt(i){
    if(i===4)return cycle.map((index,j)=>'<i class="'+(j===state.next?'next':'')+'" style="color:'+colors[index]+'">'+wave(index)+'</i>').join('')
    if(i===5)return [1,0,2].map((index,j)=>'<i style="color:'+colors[index]+';margin-left:'+[0,30,39][j]+'%;width:'+[44,69,14][j]+'%">'+wave(index)+'</i>').join('')
    return wave(i)+(i===3&&state.align?'<i class="hit-mark"></i>':'')
  }
  const glyph=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
  const rewind=glyph('M5 5v14M19 5 8 12l11 7z')
  const undo=glyph('M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2')
  const refresh=glyph('M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7')
  function about(){
    return `<div class="sm-about">
      <div>
        <h3>${t('From one cut to the next','Від склейки до склейки')}</h3>
        <p>${t('I made Sunduks for Premiere Pro on Windows. When I find a combination of sounds that works, I can save the timing and reuse it on another cut.','Я створив Sunduks для Premiere Pro на Windows. Коли знаходжу вдале поєднання звуків, зберігаю їхню розстановку й використовую її на інших склейках.')}</p>
        <h4>${t('Build a sound palette','Збери звукову палітру')}</h4>
        <p>${t('Drop audio files onto the panel or select clips on your timeline and save them to a pad. Use Cycle to alternate takes or Layers to keep the whole arrangement.','Перетягни аудіофайли на панель або виділи кліпи на таймлайні й збережи їх на пед. «Цикл» чергує варіанти звуку, а «Шари» вставляють усю розстановку.')}</p>
        <h4>${t('Land the hit on the cut','Синхронізуй удар зі склейкою')}</h4>
        <p>${t('Mark the hit on the waveform. Move the playhead to the cut and press the pad. Sunduks places the build-up before the edit so the hit lands right on it.','Познач удар на звуковій хвилі. Постав курсор на склейку й натисни пед. Панель розмістить наростання перед склейкою, а удар прозвучить у мить зміни кадру.')}</p>
        <button data-sm="info">${t('Try the demo','Спробувати демо')} →</button>
        <small>${t('The browser demo uses four built-in sounds and a six-second timeline. Your Premiere project stays untouched.','Демо в браузері має чотири звуки й шестисекундний таймлайн. Воно не змінює твій проєкт у Premiere.')}</small>
      </div>
      ${panelPreview('Sunduks',xp,t('Sunduks panel with 12 sound pads','Панель Sunduks із 12 звуковими педами'))}
    </div>`
  }
  function render(){
    root.lang=uk?'uk':'en'
    root.className='mixer'+(xp?' xp':'')
    const steps=lessons.map((row,i)=>`<button data-lesson="${i}" aria-label="${i+1} ${row[uk?1:0]}" aria-pressed="${mode===i}"><span>${i+1}</span>${row[uk?1:0]}</button>`).join('')
    const pads=names.map((_,i)=>`<button class="sm-pad p${i}" data-pad="${i}" style="--ink:${colors[i]}" aria-keyshortcuts="${i+1}" aria-label="${padName(i)}">
      <small>${i+1}</small><div class="sm-art">${padArt(i)}</div><b>${padName(i)}</b>
    </button>`).join('')
    root.innerHTML=pluginHero('Sunduks','plugins','1.15.0',settings,info,t)+(info?about():`
      <div class="sm-inner">
        <p class="sm-intro">${t('I built this panel to layer sound effects and sync them to cuts in Premiere Pro. Try it here.','Моя панель для Premiere Pro додає звукові ефекти шарами й синхронізує їх зі склейками.')}</p>
        <div class="sm-steps">${steps}</div>
        <div class="sm-guide">
          <span>${lessons[mode][uk?3:2]}</span>
          ${mode===1?`<button data-sm="align"></button>`:mode===4?`<button data-sm="vary">${t('Diversify','Змінити')}</button>`:''}
        </div>
        <div class="sm-editor">
          <div class="sm-bank">
            <div class="sm-bar"><strong>${t('Sound pads','Педи')}</strong><button data-sm="preview" aria-pressed="${preview}">${t('Preview only','Прослухати')}</button></div>
            <div class="sm-pads">${pads}</div>
            <label class="sm-level"><svg aria-hidden="true"><use href="#volume"/></svg><input aria-label="${t('Demo volume','Гучність демо')}" type="range" min="0" max="100" value="${Math.round(level*100)}"><output>${Math.round(level*100)}%</output></label>
          </div>
          <div class="sm-sequence">
            <div class="sm-bar">
              <strong>${t('Timeline','Таймлайн')}</strong>
              <time></time>
              <button data-sm="undo" aria-label="${t('Undo','Скасувати')}" title="${t('Undo','Скасувати')}">${undo}</button>
              <button data-sm="reset" title="${t('Reset example','Спочатку')}" aria-label="${t('Reset example','Спочатку')}">${refresh}</button>
            </div>
            <div class="sm-tracks">
              <div class="sm-labels"><span>30</span><span>V1</span>${Array.from({length:trackCount},(_,i)=>'<span>A'+(i+1)+'</span>').join('')}</div>
              <div class="sm-board" tabindex="0" role="slider" aria-label="${t('Playhead','Курсор')}" aria-valuemin="0" aria-valuemax="6">
                <div class="sm-scale">${Array.from({length:7},(_,i)=>'<span>'+i+'s</span>').join('')}</div>
                <div class="sm-film"><i></i><i></i></div>
                <div class="sm-rows"></div><div class="sm-head"></div>
              </div>
            </div>
            <div class="sm-transport">
              <button data-sm="rewind" aria-label="${t('Rewind','На початок')}" title="${t('Rewind','На початок')}">${rewind}</button>
              <button data-sm="play"></button>
              <span class="sm-result" role="status"></span>
            </div>
          </div>
        </div>
      </div>`)
    if(info)return
    const board=$('.sm-board')
    board.onpointerdown=e=>{
      if(e.button!==0)return
      board.setPointerCapture(e.pointerId)
      moveHead(e)
    }
    board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))moveHead(e)}
    function moveHead(e){
      const rect=board.getBoundingClientRect()
      seek((e.clientX-rect.left)*duration/rect.width)
    }
    $('.sm-level input').oninput=e=>{
      level=e.target.value/100
      $('.sm-level output').textContent=e.target.value+'%'
      audio.volume(level)
    }
    update()
  }
  function position(s){
    $('.sm-head').style.left=percent(s)
    $('.sm-sequence time').textContent=timecode(s)
    $('.sm-board').setAttribute('aria-valuenow',s.toFixed(2))
  }
  function status(msg){
    $('.sm-result').textContent=msg
  }
  function update(msg){
    $('.sm-rows').innerHTML=Array.from({length:trackCount},(_,i)=>{
      const row=state.clips.filter(c=>c.track===i).map(c=>{
        const title=names[c.sound]+(c.rate===1?'':' '+Math.round(c.rate*100)+'%')
        return `<div class="sm-clip" style="--ink:${colors[c.sound]};left:${percent(c.time)};width:${percent(c.length)}" title="${title}">
          <span>${title}</span>${wave(c.sound)}${c.hit?'<i class="hit-mark"></i>':''}</div>`
      }).join('')
      return '<div>'+row+'</div>'
    }).join('')
    $('[data-sm="undo"]').disabled=!state.history.length
    $('.p4 .sm-art').innerHTML=padArt(4)
    $('.p3 .sm-art').innerHTML=padArt(3)
    if(mode===1)$('[data-sm="align"]').textContent=state.align?t('Align start','До початку'):t('Align hit','До удару')
    root.querySelectorAll('.sm-pad').forEach((el,i)=>el.classList.toggle('suggested',i===[-1,3,4,5,-1][mode]&&!preview))
    position(state.head)
    transport()
    status(msg||t('Audio clips','Аудіокліпи')+' · '+state.clips.length)
  }
  function transport(){
    $('[data-sm="play"]').textContent=playing?t('Ⅱ  Pause','Ⅱ  Пауза'):t('▶  Play','▶  Слухати')
    $('[data-sm="play"]').disabled=!state.clips.length
  }
  function pause(){
    cancelAnimationFrame(raf)
    audio?.stop()
    if(playing){
      playing=false
      state.resume=state.head
      transport()
    }
  }
  function seek(value){
    pause()
    state.resume=state.head=Math.round(Math.max(0,Math.min(duration,value))*30)/30
    position(state.head)
  }
  function play(clips,offset=0){
    try{return audio.play(clips,offset,level)}
    catch{status(t('Audio unavailable','Звук недоступний'))}
  }
  function playMix(){
    if(playing){pause();return}
    if(!state.clips.length)return
    pause()
    const end=Math.max(...state.clips.map(c=>c.time+c.length))
    const cue=Math.max(0,Math.min(...state.clips.map(c=>c.time))-.12)
    const now=play(state.clips,state.resume==null||state.resume>=end?cue:state.resume)
    if(!now)return
    const origin=state.head
    playing=true
    transport()
    function tick(){
      const time=now()
      if(time>=end+.06){
        pause();state.resume=null;state.head=origin;position(origin)
        return
      }
      state.head=Math.min(duration,time)
      position(state.head)
      raf=requestAnimationFrame(tick)
    }
    tick()
  }
  function audition(clips){
    const base=Math.min(...clips.map(c=>c.time))
    play(clips.map(c=>({...c,time:c.time-base})))
  }
  function place(group,existing){
    const placed=[]
    for(const c of group){
      while([...existing,...placed].some(a=>a.track===c.track&&a.time<c.time+c.length-.00001&&c.time<a.time+a.length-.00001))c.track++
      if(c.track===trackCount){
        status(t('No free track. Move the playhead.','Немає місця. Пересунь курсор.'))
        return false
      }
      placed.push(c)
    }
    return true
  }
  function insert(i){
    pause()
    const index=i===4?cycle[state.next]:i
    const parts=i===5?[[1,-.51],[0,0],[2,.14]]:[[index,index===3&&state.align?-bank[3].length*.9:0]]
    const group=parts.map(([soundId,offset])=>sound(soundId,state.head+offset,0))
    if(index===3)group[0].hit=state.align
    const pad=$('.p'+i)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      pad.animate([{background:colors[i],transform:'scale(.96)'},{transform:'scale(1)'}],{duration:270})
    if(preview){
      status(t('Preview','Прослуховування')+' · '+padName(i))
      audition(group)
      return
    }
    if(group.some(c=>c.time<0||c.time+c.length>duration)){
      status(t('Move the playhead closer to 3s.','Пересунь курсор ближче до 3 с.'))
      return
    }
    if(!place(group,state.clips))return
    history()
    const report=group.map(c=>'A'+(c.track+1)).join(' + ')
    state.clips=state.clips.concat(group)
    state.resume=null
    if(i===4){
      state.next=(state.next+1)%cycle.length
      if(mode===2)state.head=Math.min(5.5,state.head+1.6)
    }
    update((i===4?names[index]:padName(i))+' → '+report)
    audition(group)
  }
  function act(action){
    if(action==='play'){playMix();return}
    pause()
    if(action==='lang'||action==='theme'||action==='info'){
      if(action==='lang')settings.uk=uk=!uk
      if(action==='theme')settings.xp=xp=!xp
      if(action==='info')info=!info
      render()
      root.parentElement.scrollTop=0
      root.querySelector('[data-sm="'+action+'"]').focus({preventScroll:true})
      return
    }
    if(action==='rewind'){seek(0);return}
    if(action==='preview'){
      preview=!preview
      $('[data-sm="preview"]').setAttribute('aria-pressed',String(preview))
      update(preview?t('Listen without inserting','Лише прослуховування'):t('Insert mode','Режим вставки'))
      return
    }
    if(action==='undo'&&state.history.length)Object.assign(state,state.history.pop())
    if(action==='reset'){
      state=scenes[mode]=initial(mode)
      preview=false
      $('[data-sm="preview"]').setAttribute('aria-pressed','false')
    }
    if(action==='align'){
      const others=state.clips.slice(1)
      const riser=sound(3,state.align ? 3 : 3-bank[3].length*.9,0)
      riser.hit=!state.align
      if(!place([riser],others))return
      history()
      state.align=!state.align
      state.head=3
      state.clips=[riser,...others]
    }
    if(action==='vary'){
      history()
      state.clips=state.clips.map((c,i,all)=>{
        const next=all.filter(n=>n.track===c.track&&n.time>c.time).sort((a,b)=>a.time-b.time)[0]
        const minRate=bank[c.sound].length/((next?.time??duration)-c.time)
        const rate=Math.max(minRate,.77+Math.random()*.46)
        return sound(c.sound,c.time,c.track,rate,.42+Math.random()*.58)
      })
    }
    state.resume=null
    update()
    if(action==='vary'||action==='align')playMix()
  }
  function handle(e){
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if('lesson'in d){
      pause()
      mode=Number(d.lesson);preview=false
      state=scenes[mode]
      render()
      $('[data-lesson="'+mode+'"]').focus({preventScroll:true})
    }
    if('pad'in d)insert(Number(d.pad))
    if(d.sm)act(d.sm)
  }
  root.className='mixer'
  root.textContent='Loading Sunduks…'
  loadMixerSamples().then(data=>{
    if(disposed)return
    uk=settings.uk;xp=settings.xp
    bank=data
    audio=mixerAudio(bank)
    scenes=lessons.map((_,i)=>initial(i))
    state=scenes[0]
    render()
    root.addEventListener('click',handle)
  }).catch(error=>{
    if(disposed)return
    console.error(error)
    root.textContent='Sunduks could not load. Reopen Plugins to try again.'
  })
  function onHide(){if(document.hidden)pause()}
  document.addEventListener('visibilitychange',onHide)
  return {pause,
    refresh(){uk=settings.uk;xp=settings.xp;if(bank)render()},
    destroy(){
      disposed=true
      pause();audio?.destroy()
      root.removeEventListener('click',handle)
      document.removeEventListener('visibilitychange',onHide)
    },
    keydown(e){
      if(!bank||info)return
      if(e.target.classList.contains('sm-board')&&['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault();seek(state.head+(e.key==='ArrowRight'?1:-1)/30)
      }else if(/^[1-6]$/.test(e.key)){
        e.preventDefault();insert(Number(e.key)-1)
      }else if(e.key===' '&&!e.target.closest('button,input,select')){
        e.preventDefault();playMix()
      }else if(e.key==='Backspace'&&state.history.length){
        e.preventDefault();act('undo')
      }
    }
  }
}
