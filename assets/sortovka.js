// Browser-only sample project. No file handles, CEP bridge or Premiere installation required.
function mountSortovka(root,settings){
  const t=(en,uk)=>settings.uk?uk:en
  const bins=['Video','Sound','Photo','Sequences','Nested Sequences','Graphics','Utility','Dynamic Links','Offline Media','Other']
  const palette=['#688dff','#ffad54','#57b9ff','#27cbd0','#6fd56c','#e15bd3','#dbb978','#f277a6','#b78758','#ffe278','#b698ff','#f66969','#6debc2','#9099aa','#b7d565','#b0e3ff']
  const files=[
    ['Tokyo_01.mp4',0],['Metro.wav',1],['Japan • Final',3],['Logo.png',2],
    ['Map.aep',7],['Subtitles.srt',9],['Tokyo_02.mp4',0],['Intro • Nest',4],
    ['Whoosh.wav',1],['Lower Third',5],['Black Video',6],['B-roll.mov',8]
  ]
  const intake=[['Kyoto_03.mp4',0],['Train.wav',1],['Station.jpg',2],['Titles.srt',3]]
  const initial=()=>({sorted:false,colors:bins.map((_,i)=>i),selected:0,tint:false,open:new Set(),
    filters:[true,true,true,false],linked:false,finished:false,auto:true,rendered:false,revealed:false})
  let state=initial(),mode=0,info=false
  const color=i=>palette[state.colors[i]]
  const folder=ink=>`<i class="sv-folder" style="--label:${ink}"></i>`
  const check=(action,label,value)=>`<label><input type="checkbox" data-sort="${action}" ${value?'checked':''}>${label}</label>`
  const button=(action,label,primary=false,disabled=false)=>`<button data-sort="${action}" class="${primary?'sv-main':''}" ${disabled?'disabled':''}>${label}</button>`
  const bar=(title,note)=>`<div class="sm-bar"><strong>${title}</strong><small>${note}</small></div>`
  function about(){
    return `<div class="sm-about"><div>
      <h3>${t('From camera card to final export','Від карти пам’яті до готового відео')}</h3>
      <p>${t('Sortovka organizes footage in the Premiere Pro project panel on Windows. The source files stay where they are.','Sortovka впорядковує матеріали на панелі проєкту Premiere Pro у Windows. Файли на диску залишаються на місці.')}</p>
      <h4>${t('Find a clip by color','Знайди кліп за кольором')}</h4>
      <p>${t('Sort the project root into ten categories. Choose a color for each bin and optionally give its clips the same label. Undo restores the previous layout.','Розклади вміст проєкту за десятьма категоріями. Вибери колір для кожної папки та її кліпів. Кнопка Undo поверне попередню структуру.')}</p>
      <h4>${t('Keep up with new files','Підхоплюй нові файли')}</h4>
      <p>${t('Link a folder, choose the formats to import and let the panel wait for each copy to finish. After a Media Encoder render, reveal the finished file in Explorer.','Під’єднай папку й вибери формати для імпорту. Панель дочекається завершення копіювання. Після рендеру в Media Encoder готове відео можна показати в Провіднику.')}</p>
      <button data-sm="info">${t('Try the demo','Спробувати демо')} →</button>
      <small>${t('This demo uses sample filenames and a simulated export.','Демо працює з прикладами назв файлів та імітує експорт.')}</small>
    </div>${panelPreview('Sortovka',settings.xp,t('Sortovka project panel','Панель проєкту Sortovka'))}</div>`
  }
  function file(name,i,ink){
    return `<div class="sv-file"><i style="--label:${ink||'#a5b0c1'}"></i>${name}<small>${i===8?t('Offline','Офлайн'):''}</small></div>`
  }
  function order(){
    const groups=bins.map((_,i)=>files.filter(f=>f[1]===i))
    const {sorted,selected,open,tint}=state
    const list=sorted?bins.map((name,i)=>`<button data-sort="bin-${i}" aria-expanded="${open.has(i)}">
      <span>${open.has(i)?'▾':'▸'}</span>${folder(color(i))}${name}<small>${groups[i].length}</small></button>
      ${open.has(i)?groups[i].map(([n])=>file(n,i,tint?color(i):null)).join(''):''}`).join(''):
      files.map(([n,i])=>file(n,i)).join('')
    return `<div class="sm-bank">
      ${bar(t('Categories','Категорії'),t('10 bins','10 папок'))}
      <div class="sv-controls">
        <div class="sv-categories">${bins.map((name,i)=>`<button data-sort="category-${i}" aria-pressed="${selected===i}">${folder(color(i))}${name}</button>`).join('')}</div>
        <strong>${bins[selected]}</strong>
        <div class="sv-palette">${palette.map((ink,i)=>`<button data-sort="color-${i}" style="--label:${ink}" aria-label="${t('Label','Мітка')} ${i+1}" aria-pressed="${state.colors[selected]===i}"></button>`).join('')}</div>
        ${check('tint',t('Color files too','Фарбувати також файли'),tint)}
      </div>
    </div>
    <div class="sm-sequence">
      ${bar('Japan.prproj',sorted?t('10 bins','10 папок'):t('12 items','12 елементів'))}
      <div class="sv-tree ${sorted?'grouped':''}">${list}</div>
      <div class="sv-actions">${button('sort',t('Sort project','Сортувати проєкт'),true,sorted)}${button('undo',t('Undo','Скасувати'),false,!sorted)}</div>
    </div>`
  }
  function sync(){
    const {linked,finished,filters}=state
    const accepted=([,i])=>linked&&filters[i]&&(i!==0||finished)
    const imported=intake.filter(accepted)
    const types=[t('Video','Відео'),t('Audio','Звук'),t('Images','Зображення'),t('Subtitles','Субтитри')]
    return `<div class="sm-bank">${bar(t('Import filter','Фільтр імпорту'),'Windows')}
      <div class="sv-controls">
        ${types.map((label,i)=>check('filter-'+i,label,filters[i])).join('')}
        ${button('link',linked?t('Restart demo','Почати спочатку'):t('Link Kyoto folder','Під’єднати Kyoto'),true)}
      </div></div>
      <div class="sm-sequence">${bar('D:&#92;Shoot&#92;Kyoto',linked?t('Linked','Під’єднано'):t('Not linked','Не під’єднано'))}
      <div class="sv-controls">
        ${intake.map(([name,i])=>`<div class="sv-source">${name}<small>${!linked?'—':!filters[i]?t('Skipped','Пропущено'):accepted([name,i])?t('Imported','Додано'):t('Copying…','Копіюється…')}</small></div>`).join('')}
        ${button('finish',t('Finish copying','Завершити копіювання'),true,!linked||finished)}
      </div>
      ${bar('Japan.prproj',t('Imported','Додано')+' · '+imported.length)}
      <div class="sv-controls sv-imported"><strong>${folder('#ffbd56')} Kyoto</strong>
        ${imported.map(([name,i])=>file(name,i)).join('')}
      </div></div>`
  }
  function output(){
    const {auto,rendered,revealed}=state
    return `<div class="sm-bank">${bar(t('After render','Після рендеру'),'Media Encoder')}
      <div class="sv-controls">
        ${check('auto',t('Show file in Explorer','Показати файл у Провіднику'),auto)}
        ${button('render',t('Simulate render','Імітувати рендер'),true)}
        ${button('reveal',t('Reveal file','Показати файл'),false,!rendered||revealed)}
      </div></div>
      <div class="sm-sequence">${bar(revealed?'D:&#92;Exports':t('Render queue','Черга рендеру'),rendered?t('Complete','Готово'):'H.264')}
        <div class="sv-output">
          ${revealed?appIcon('work'):appIcon('player')}
          <strong>Japan_Final.mp4</strong>
          <span>${revealed?t('Selected in Explorer','Виділено в Провіднику'):rendered?t('Exported','Експортовано'):t('Ready to render','Очікує на рендер')}</span>
        </div></div>`
  }
  function render(){
    root.lang=settings.uk?'uk':'en'
    root.className='mixer sortovka'+(settings.xp?' xp':'')
    const steps=[t('Order','Сортування'),t('Intake','Імпорт'),t('Output','Експорт')]
    const guide=[
      state.sorted?t('Open a bin to see its clips. Pick a category and try a new color.','Відкрий папку, щоб побачити кліпи. Вибери категорію й зміни її колір.'):
        t('Sort the project, then open a bin or undo the change.','Відсортуй проєкт, потім відкрий папку або скасуй дію.'),
      t('Try different filters, link the folder and finish copying the video.','Спробуй різні фільтри, під’єднай папку й заверши копіювання відео.'),
      t('Simulate an export with automatic reveal on or off.','Перевір, що відбудеться після експорту з автоматичним відкриттям папки й без нього.')
    ]
    root.innerHTML=pluginHero('Sortovka','folder','1.7.0',settings,info,t)+(info?about():`
      <div class="sm-inner">
        <p class="sm-intro">${t('Organize a Premiere Pro project, import new footage and find the final cut. Try it with sample files.','Упорядкуй проєкт Premiere Pro, імпортуй матеріали та знайди готове відео на прикладі тестових файлів.')}</p>
        <div class="sm-steps">${steps.map((label,i)=>`<button data-sort="step-${i}" aria-pressed="${i===mode}"><span>${i+1}</span>${label}</button>`).join('')}</div>
        <div class="sm-guide"><span role="status">${guide[mode]}</span><button data-sort="reset" title="${t('Reset demo','Скинути демо')}" aria-label="${t('Reset demo','Скинути демо')}">↻</button></div>
        <div class="sm-editor">${[order,sync,output][mode]()}</div>
      </div>`)
  }
  function handle(e){
    const target=e.target.closest('[data-sort],[data-sm]')
    if(!target)return
    const {sm,sort}=target.dataset
    const [action,id]=(sort||sm).split('-'),i=Number(id)
    const tree=root.querySelector('.sv-tree')
    const scroll=tree?.scrollTop
    switch(action){
      case 'lang':settings.uk=!settings.uk;break
      case 'theme':settings.xp=!settings.xp;break
      case 'info':info=!info;break
      case 'step':mode=i;break
      case 'reset':state=initial();break
      case 'sort':case 'undo':state.sorted=action==='sort';state.open.clear();break
      case 'category':state.selected=i;break
      case 'color':state.colors[state.selected]=i;break
      case 'tint':case 'auto':state[action]=target.checked;break
      case 'bin':if(state.open.has(i))state.open.delete(i);else state.open.add(i);break
      case 'filter':state.filters[i]=target.checked;break
      case 'link':state.linked=!state.linked;state.finished=false;break
      case 'finish':state.finished=true;break
      case 'render':state.rendered=true;state.revealed=state.auto;break
      case 'reveal':state.revealed=true;break
    }
    render()
    if(sm)root.parentElement.scrollTop=0
    const newTree=root.querySelector('.sv-tree')
    if(newTree&&scroll&&!['undo','sort','reset'].includes(action))newTree.scrollTop=scroll
    const next=action==='sort'?'undo':action==='undo'?'sort':sort
    root.querySelector(sm?`[data-sm="${sm}"]`:`[data-sort="${next}"]`)?.focus({preventScroll:true})
  }
  root.addEventListener('click',handle)
  render()
  return {refresh:render,destroy(){root.removeEventListener('click',handle)}}
}
