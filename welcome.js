// Artwork for the startup ROM. The polar bear and type are drawn on pixel grids.
const Welcome = (() => {
  const fonts = {
    m:"000000000/000000000/000000000/110110110/111111111/110110011/110110011/110110011/110110011/110110011",
    i:"11/11/00/11/11/11/11/11/11/11",
    a:"000000/000000/000000/011110/000011/011111/110011/110011/110011/011111",
    r:"00000/00000/00000/11011/11111/11100/11000/11000/11000/11000",
    k:"1100000/1100000/1100000/1100110/1101100/1111000/1111100/1101110/1100110/1100011",
    t:"00000/01100/01100/11111/11111/01100/01100/01100/01111/00111",
    o:"000000/000000/000000/011110/111111/110011/110011/110011/111111/011110",
    s:"000000/000000/000000/011111/110000/111100/011110/000011/000011/111110",
    P:"11110/10001/10001/11110/10000/10000/10000",
    R:"11110/10001/10001/11110/10100/10010/10001",
    E:"11111/10000/10000/11110/10000/10000/11111",
    S:"01111/10000/10000/01110/00001/00001/11110",
    A:"01110/10001/10001/11111/10001/10001/10001",
    N:"10001/10001/11001/10101/10011/10001/10001",
    Y:"10001/10001/01010/00100/00100/00100/00100",
    K:"10001/10010/10100/11000/10100/10010/10001",
    T:"11111/00100/00100/00100/00100/00100/00100",
    O:"01110/10001/10001/10001/10001/10001/01110",
    L:"10000/10000/10000/10000/10000/10000/11111",
    " ":"000"
  }
  function type(ctx,str,y,unit,gap,color,thickness=0) {
    const data=[...str].map(c=>fonts[c].split('/'))
    let x=(320-data.reduce((w,rows)=>w+rows[0].length*unit+gap,-gap))/2
    ctx.fillStyle=color
    for(const rows of data) {
      rows.forEach((s,j)=>[...s].forEach((v,i)=>{
        if(v==='1')ctx.fillRect(x+unit*i,y+unit*j,unit+thickness,unit+thickness)
      }))
      x+=rows[0].length*unit+gap
    }
    return x
  }

  // Hand-drawn polar bear. The muzzle stays still while the lower jaw moves.
  const fur={'#':'#141827',W:'#fffef2',s:'#d6e5f5',c:'#9eb7d7',b:'#58668b',g:'#424958',t:'#a34f59'}
  const head=[
    '                                  #####',
    '       #####        ############ #WWWWW#',
    '     ##WWWWW##  ####WWWWWWWWWWWW#WWsssss#',
    '    #WWWWWWWWW##WWWWWWWWWWWWWWWWWWscccss#',
    '   #WWWWssssWWWWWWWWWWWWWWWWWWWWWWscbbcs#',
    '   #WWscbbccsWWWWWWWWWWWWWWWWWWWWWWscccs#',
    '   #WWscbbbcsWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    '   #WWsccccsWWWWWWWWWWWWWWWWWWWWWWWWWss#',
    '    #WWsscsWWWWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    '    #WWWssWWWWWWWWWWWWWWWWWWWWWWWWWWWWssc#',
    '    #WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    '   #WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    '   #WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWss#',
    '  #WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    '  #WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWsc#',
    ' #WWWWWWWWWWWWWWWWWWWWWWWWssssssssWWWWWWWssc#',
    ' #WWWWWWWWWWWWWWWWWWWWWWssWWWWWWWWssWWWWWWsc#',
    ' #WWWWWWWWWWWWWWWWWWWWWsWWWWWWWWWWWWsWWWWWsc#',
    '#WWWWWWWWWWWWWWWWWWWWWsWWWWWWWWWWWWWWsWWWWsc#',
    '#WWWWWWWWWWWWWWWWWWWWsWWWWWWWWWWWWWWWWsWWWsc#',
    '#WWWWWWWWWWWWWWWWWWWWsWWWWWWWWWWWWWWWWsWWWsc#',
    '#WWWWWWWsWWWWWWWWWWWsWWWWWWWWWWWWWWWWWWsWssc#',
    '#WWWWWWWsWWWWWWWWWWWsWWWWWWWWWWWWWWWWWWsWssc#',
    '#sWWWWWWWssWWWWWWWWWsWWWWWWWWWWWWWWWWWWsssc#',
    ' #sWWWWWWWWssWWWWWWWWsWWWWWWWWWWWWWWWWssssc#',
    ' #ssWWWWWWWWWssWWWWWWWssssssssssssssssssssc#',
    '  #ssWWWWWWWWWWsssWWWWWWWWWWWWWWWWWWWWWssc#',
    '   #cssWWWWWWWWWWWssssWWWWWWWWWWWWWWWsscc#',
    '    ##csssWWWWWWWWWWWWsssssssssssssssccc#',
    '      ##ccssssWWWWWWWWWWWWWWWWWWsssscc##',
    '        ###cccssssssssWWWWWWssssccc###',
    '           ####cccccccccccccccc####',
    '               ################'
  ]
  function portrait(jaw,look){
    const c=document.createElement('canvas')
    c.width=Math.max(...head.map(row=>row.length))
    c.height=head.length+4
    const ctx=c.getContext('2d')
    function row(line,x,y){
      for(const pixel of line){
        if(pixel!==' '){
          ctx.fillStyle=fur[pixel]
          ctx.fillRect(x,y,1,1)
        }
        x++
      }
    }
    head.forEach((line,y)=>row(line,0,y>24?y+jaw:y))
    for(let i=1;i<=jaw;i++)row(head[24],0,24+i)

    // One eyebrow goes up during the long pause.
    row(' cbbbbc',14,look==='side'?8:10)
    row('cbbbb',34,10)
    for(const x of [15,33]){
      row('scccccs',x,12)
      row('b#####b',x,13)
      if(look!=='blink'){
        row(look==='side'?'s###WWs':'sWW###s',x,14)
        row(look==='side'?' c##cc ':' cc##c ',x,15)
      }
    }
    row('  #######',25,16)
    row(' #gggg####',25,17)
    row('###########',25,18)
    row('###########',25,19)
    row(' #########',25,20)
    row('   #####',25,21)
    row('##',29,22)
    row('##',29,23)
    row('b#############b',22,24)
    if(jaw){
      for(let i=1;i<=jaw;i++){
        const inset=(i===jaw?2:0)+(jaw===2?2:0)
        row('#'.repeat(13-2*inset),23+inset,24+i)
      }
      if(jaw>=3)row('tttttt',27,24+jaw)
    }
    return c
  }

  // Short syllables followed by a silent sideways glance, at the CRT's 14 fps.
  const speech='000001342001210012442100000000012101231001421000000000000000'
  const faces=new Map()
  function face(tick){
    const i=tick%speech.length
    const jaw=Number(speech[i])
    const look=i===25||i===26||i===54?'blink':i>=46&&i<54?'side':'ahead'
    const key=look+jaw
    if(!faces.has(key)){
      const sprite=portrait(jaw,look)
      faces.set(key,{sprite,url:sprite.toDataURL()})
    }
    return faces.get(key)
  }
  const avatar=face(0).url
  function draw(canvas, touch, reduced){
    const ctx=canvas.getContext('2d')
    canvas.width=960;canvas.height=720
    ctx.scale(3,3)
    ctx.imageSmoothingEnabled=false
    let seed=71
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const points=Array.from({length:86},()=>[rand()*320|0,rand()*240|0,rand()*6.28,rand()>.72?1.5:1])
    const sky=ctx.createRadialGradient(161,136,9,161,120,190)
    sky.addColorStop(0,'#1b59c4');sky.addColorStop(.6,'#153e9c');sky.addColorStop(1,'#071e5d')
    const sparkle=(x,y,n,color,t)=>{
      ctx.fillStyle=color
      ctx.globalAlpha=.72+.27*Math.sin(t*2+x)
      ctx.fillRect(x-n,y,n*2+1,1);ctx.fillRect(x,y-n,1,n*2+1)
      if(n>3)ctx.fillRect(x-1,y-1,3,3)
      ctx.globalAlpha=1
    }
    let previous=-1,interactive=false
    return (ts,boot=false)=>{
      const tick=reduced?0:Math.floor(ts/72)
      if(tick===previous&&interactive===boot)return
      previous=tick;interactive=boot
      const t=tick*.072
      ctx.fillStyle=sky;ctx.fillRect(0,0,320,240)
      for(const [x,y,a,w] of points){
        if(y>96&&y<201&&x>31&&x<289)continue
        ctx.globalAlpha=.37+.31*Math.cos(t*1.5+a)
        ctx.fillStyle='#b9e8ff';ctx.fillRect(x,y,w,w)
      }
      ctx.globalAlpha=1
      sparkle(68,79,4,'#ffe898',t);sparkle(87,54,2,'#fff',t)
      sparkle(244,49,5,'#ffec93',t);sparkle(261,83,2,'#f8feff',t)
      sparkle(42,164,2,'#94d4ff',t);sparkle(268,208,3,'#94d4ff',t)
      const bob=Math.round(Math.sin(t*2.35)*1.6)
      const {sprite}=face(tick)
      ctx.drawImage(sprite,160-sprite.width,25+bob,sprite.width*2,sprite.height*2)
      const title='miarktos'
      type(ctx,title,115,4.4,6,'#081448',1.8)
      type(ctx,title,112,4.4,6,'#4e9fff',.8)
      type(ctx,title,108,4.4,6,'#fffef3',.25)
      const prompt=touch?'TAP TO ENTER':'PRESS ANY KEY'
      const edge=type(ctx,prompt,184,1.51,2.1,'#ffe190',.4)
      if(reduced||boot||t%.99<.7){
        ctx.fillStyle='#ffe190'
        for(let i=0;i<5;i++)ctx.fillRect(Math.floor(320-edge)-15+i*1.6,184+i*1.16,1.75,11-2.32*i)
      }
    }
  }
  return {draw,avatar,face}
})()
