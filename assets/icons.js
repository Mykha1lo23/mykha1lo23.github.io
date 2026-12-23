// Shared vector artwork for desktop shortcuts, title bars and the Start menu.
const appIcon=(()=>{
  const colors={
    gold:'ffef89 ffd045 f29a15',front:'fffccb ffe67c f8b332',paper:'ffffff f7faff b4d5fb',
    blue:'77efff 249cf6 114abb',sky:'3885de 74caff e5ffff',lime:'daf955 73bc20 208036',
    red:'ffb158 ff461c c81a05',silver:'ffffff b9c6dc 5b7195',ink:'687794 273c61 0e162a',
    orange:'fff164 ff9c13 e84b05'
  }
  const gradients=Object.entries(colors).map(([id,list])=>
    '<linearGradient id="xp-'+id+'" x1="20%" x2="65%" y2="100%">'+list.split(' ').map((color,i)=>
      '<stop offset="'+i/2+'" stop-color="#'+color+'"/>').join('')+'</linearGradient>').join('')
  const landscape=`<path fill="url(#xp-sky)" d="M9 10h46v31H9z"/>
    <path fill="#fff" d="M31 20q0-3 4-3 4-8 9-1 6-1 6 4z"/>
    <path fill="url(#xp-lime)" d="M9 32Q24 20 55 35v6H9z"/>
    <path fill="#49a329" d="M14 41Q38 28 55 29v12z"/>`
  const play=`<circle cx="42" cy="41" r="19" fill="url(#xp-silver)" stroke="#214778"/>
    <circle cx="42" cy="41" r="16.5" fill="url(#xp-blue)" stroke="#fff"/>
    <path d="M36 29L54 41 36 53Z" fill="url(#xp-orange)" stroke="#fff" stroke-width="1.7"/>
    <ellipse cx="39" cy="32" rx="10" ry="5" fill="#ffffff38"/>`
  const shapes={
    exit:`<rect x="5" y="5" width="54" height="54" rx="10" fill="url(#xp-red)" stroke="#fff" stroke-width="2"/>
      <path d="M32 13v17m-10-11a16 16 0 1 0 20 0" fill="none" stroke="#fff" stroke-width="5"/>
      <path d="M7 23V16Q7 7 17 7H47Q57 7 57 16V23Q33 35 7 23" fill="#ffffff38"/>`,
    flag:`<g transform="skewX(-11) translate(7 0)">
      <path fill="url(#xp-red)" d="M5 8Q18 2 30 9v22Q18 24 5 30z"/>
      <path fill="url(#xp-lime)" d="M33 10q13 7 26 1v22q-13 6-26-1z"/>
      <path fill="url(#xp-blue)" d="M5 33q13-6 25 1v22Q18 49 5 55z"/>
      <path fill="url(#xp-gold)" d="M33 35q13 7 26 1v22q-13 6-26-1z"/></g>`,
    folder:`<path d="M3 13Q3 10 6 10l17-4 7 6 18-3q4-1 4 3l2 35L9 58 3 55z" fill="url(#xp-gold)" stroke="#99550d"/>
      <path fill="#fff7a4" d="M5 13l17-4 4 4-20 5z"/>
      <path d="M8 20l45-8 2 32-44 11z" fill="url(#xp-paper)" stroke="#9e8e57"/>
      <path d="M11 24l46-8-4 29-41 10z" fill="#fff" stroke="#bea15d"/>
      <path d="M9 58l5-27q0-4 4-5l41-7q4 0 3 4l-7 26z" fill="url(#xp-front)" stroke="#b8770b"/>
      <path d="M11 55l5-25q0-2 3-2l40-7" fill="none" stroke="#fffed1" stroke-width="2"/>
      <path d="M11 57l42-10 7-24-5 26z" fill="#e99c26"/>`,
    file:`<g transform="rotate(-7 32 32)"><path d="M10 4h33l11 12v44H10z" fill="url(#xp-paper)" stroke="#32578c" stroke-width="1.5"/>
      <path d="M42 4v13h12" fill="url(#xp-silver)" stroke="#54709c"/>
      <path d="M17 16h18M17 23h29M17 30h29M17 37h29M17 44h20M17 51h13" stroke="#5576a3" stroke-width="2.1"/></g>
      <g transform="rotate(32 46 41)"><path d="M42 17h9v38l-4.5 8-4.5-8z" fill="#ffd7a4" stroke="#723712"/>
      <path d="M42 22h9v33h-9z" fill="#f7990d"/><path d="M44 24v30" stroke="#fff166" stroke-width="2"/>
      <path d="M42 17h9v6h-9z" fill="url(#xp-red)"/><path d="M42 23h9v4h-9z" fill="url(#xp-silver)"/>
      <path d="M44 59h5l-2.5 4z" fill="#18213a"/></g>`,
    contact:`<g transform="rotate(-8 32 32)"><path d="M4 23L32 4l28 19v31H4z" fill="url(#xp-gold)" stroke="#94590e"/>
      <path d="M11 38V10h42v29" fill="url(#xp-paper)" stroke="#45639c"/>
      <path d="M17 17h30M17 23h29M17 29h19" stroke="#6288c0" stroke-width="2"/>
      <path d="M4 23l28 17 28-17v31H4z" fill="url(#xp-gold)" stroke="#b47a2c"/>
      <path d="M4 54l25-18q3-2 6 0l25 18z" fill="url(#xp-front)" stroke="#cf861d"/></g>
      <circle cx="48" cy="45" r="14" fill="url(#xp-blue)" stroke="#fff" stroke-width="1.6"/>
      <path d="M40 45h15m-6-6 6 6-6 6" stroke="white" fill="none" stroke-width="3.5"/>`,
    plugins:`<g transform="skewY(-7) translate(0 4)">
      <rect x="4" y="7" width="56" height="51" rx="5" fill="url(#xp-silver)" stroke="#283752"/>
      <rect x="6" y="6" width="52" height="48" rx="4" fill="url(#xp-ink)" stroke="#e0f6ff"/>
      ${[20,37,26].map((y,i)=>`<g transform="translate(${16+i*16} 0)">
        <path d="M0 13v34" stroke="#020916" stroke-width="6"/><path d="M-5 13v34" stroke="#dde8ff" stroke-dasharray="1 3"/>
        <path d="M0 ${y}V47" stroke="#7cf755" stroke-width="3"/>
        <rect x="-6" y="${y-5}" width="12" height="11" rx="2" fill="url(#xp-${['orange','silver','blue'][i]})" stroke="#152240"/>
        <path d="M-5 ${y}h10" stroke="#fff" stroke-width="1.5"/></g>`).join('')}</g>`,
    work:`<g transform="rotate(-10 30 30)"><path fill="url(#xp-ink)" stroke="#101c36" d="M7 5h46v49H7z"/>
      <path stroke="white" stroke-width="4" stroke-dasharray="4 4" d="M12 8v44M48 8v44"/>
      <path fill="url(#xp-sky)" d="M17 10h26v18H17zM17 32h26v16H17z"/>
      <path fill="url(#xp-lime)" d="M17 21q11-5 26 2v5H17z"/></g>${play}`,
    player:`<circle cx="26" cy="27" r="24" fill="url(#xp-silver)" stroke="#324670"/>
      <circle cx="26" cy="27" r="21" fill="url(#xp-paper)" stroke="#b0bacc"/>
      <path d="M26 27 9 15Q13 8 21 7z" fill="#fff"/><path d="M26 27 41 13Q46 18 47 26z" fill="#9bedea"/>
      <circle cx="26" cy="27" r="6" fill="#677699" stroke="white"/>${play}`,
    photo:`<g transform="translate(0 6) rotate(-10 32 28)"><path d="M4 5h56v44H4z" fill="#fff" stroke="#344c73"/>
      ${landscape}<circle cx="19" cy="19" r="5" fill="#ffef82"/></g>`,
    desktop:`<path d="M22 43h20l2 10 9 2v4H11v-4l9-2z" fill="url(#xp-silver)" stroke="#263755"/>
      <rect x="3" y="4" width="58" height="44" rx="4" fill="url(#xp-silver)" stroke="#344c73"/>
      ${landscape}<path fill="none" stroke="#24304c" stroke-width="2" d="M9 10h46v31H9z"/>
      <circle cx="52" cy="45" r="1.8" fill="#82ff1d"/>`,
    settings:`<g fill="url(#xp-silver)" stroke="#384c6a">
      ${Array.from({length:10},(_,i)=>`<path d="M26 14V3h12v11" transform="rotate(${i*36} 32 32)"/>`).join('')}
      <circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="16" fill="url(#xp-blue)" stroke="#fff" stroke-width="2"/>
      <circle cx="32" cy="32" r="7" fill="url(#xp-ink)"/></g>`
  }
  shapes.ai=shapes.folder+`<g transform="translate(9 9) scale(.88)">${play}</g>
    <path d="M47 3Q48 13 57 14Q48 15 47 25Q46 15 37 14Q46 13 47 3Z" fill="#6efaff" stroke="#2267bc" stroke-width="1.5"/>`
  shapes.shorts=shapes.folder+`<g transform="rotate(8 44 38)">
    <rect x="29" y="16" width="31" height="45" rx="6" fill="url(#xp-ink)" stroke="#fff" stroke-width="1.5"/>
    <rect x="32" y="20" width="25" height="34" rx="3" fill="url(#xp-blue)"/>
    <path d="M40 28l13 9-13 9z" fill="#fff" stroke="#1551a1"/>
    <path d="M41 57h7" stroke="white" stroke-width="2" stroke-linecap="round"/>
    </g><path d="M29 9Q30 19 39 20Q30 21 29 31Q28 21 19 20Q28 19 29 9Z" fill="#6efaff" stroke="#2267bc" stroke-width="1.5"/>`
  document.querySelector('.defs').insertAdjacentHTML('beforeend','<defs>'+gradients+'</defs>'+Object.entries(shapes).map(([id,path])=>'<symbol id="icon-'+id+'" viewBox="0 0 64 64">'+path+'</symbol>').join(''))
  return id=>'<svg class="art" aria-hidden="true"><use href="#icon-'+id+'"/></svg>'
})()
