// Static projective materials from Cycles. Each layer has its own receiving geometry.
// Re-project from the calibrated camera as the visitor moves towards the glass.
const Room = (() => {
  const sub=(a,b)=>a.map((x,i)=>x-b[i])
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
  const unit=a=>a.map(x=>x/Math.hypot(...a))
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
  const clamp=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const camera=window.scene.camera
  const forward=(eye,look,focal,aspect)=>{
    const z=unit(sub(look,eye)),x=unit(cross(z,[0,0,1])),y=cross(x,z)
    return p=>{
      const v=sub(p,eye), depth=dot(v,z)
      return [2*dot(v,x)*focal/aspect,2*dot(v,y)*focal,depth]
    }
  }
  const project=forward(camera.eye,camera.target,camera.focal,2)
  const strip=(x1,x2,...rows)=>{
    const data=[]
    for(let i=1;i<rows.length;i++){
      const a=[x1,...rows[i-1]],b=[x2,...rows[i-1]],c=[x2,...rows[i]],d=[x1,...rows[i]]
      data.push(a,b,c,a,c,d)
    }
    return data
  }
  const surfaces={
    room:strip(-38,38,[4.17,25],[4.17,-18]),
    desk:strip(-12,12,[3.55,9],[3.55,.02],[-4.41,0],[-4.41,-5]),
    lamp:strip(-9,-2,[.58,7],[.58,.15],[-1.42,.15]),
    input:strip(-4.3,4.35,[2,.29],[-3.92,.17]),
    crt:strip(-2.39,2.39,[2.1,4.51],[-.325,4.64],[-.684,.62],[-.684,-.58])
  }
  // Facing return on the right, and the support beneath the screen.
  const side=[[2.39,-.325,4.64],[2.39,2.1,4.51],[2.39,2,.52],[2.39,-.684,.62]]
  surfaces.crt.push(side[0],side[1],side[2],side[0],side[2],side[3])
  function renderer(canvas){
    const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'})
    if(!gl)return null
    const prog=gl.createProgram()
    function compile(type,src){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src);gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(prog,shader)
    }
    compile(gl.VERTEX_SHADER, 'attribute vec3 p; attribute vec3 uvq; varying highp vec3 q; void main(){ q=uvq; gl_Position=vec4(p.xy,0.,p.z); }')
    compile(gl.FRAGMENT_SHADER, [
      'precision highp float; varying vec3 q; uniform sampler2D baked; uniform vec4 crop; uniform bool extend;',
      'void main(){ vec2 st=(q.xy/q.z-crop.xy)/crop.zw;',
      'vec2 edge=max(vec2(0.),abs(st-0.5)-0.5);',
      'if(!extend && max(edge.x,edge.y)>0.)discard;',
      'vec4 col=texture2D(baked,st);',
      'if(extend)col.rgb*=1.-smoothstep(0.,0.17,length(edge));',
      'gl_FragColor=col; }'
    ].join('\n'))
    gl.linkProgram(prog)
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    for(const [name,off] of [['p',0],['uvq',12]]){
      const loc=gl.getAttribLocation(prog,name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,off)
    }
    const crop=gl.getUniformLocation(prog,'crop'),extend=gl.getUniformLocation(prog,'extend')
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    const textures=new WeakMap()
    return (view,layers)=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clearColor(.012,.009,.021,1);gl.clear(gl.COLOR_BUFFER_BIT)
      for(const [key,points] of Object.entries(surfaces)){
        const {box,img}=layers[key]
        if(!textures.has(img)){
          const tex=gl.createTexture()
          textures.set(img,tex)
          gl.bindTexture(gl.TEXTURE_2D,tex)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
        }else gl.bindTexture(gl.TEXTURE_2D,textures.get(img))
        const data=points.flatMap(p=>{
          const [u,v,z]=project(p)
          return [...view(p),(z+u)*.5,(z-v)*.5,z]
        })
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
        gl.uniform4fv(crop,box);gl.uniform1i(extend,key==='room'||key==='desk'?1:0)
        gl.drawArrays(gl.TRIANGLES,0,points.length)
      }
    }
  }

  async function decode(source){
    await Promise.all(Object.values(source.layers).map(async layer=>{
      const img=new Image()
      img.src=layer.src
      await img.decode()
      layer.img=img
    }))
    return source.layers
  }

  // Map CSS pixels to the four corners of the CRT in homogeneous coordinates.
  function transform(coords,w,h){
    const [a,b,,d]=coords
    const [xx,xy,xw]=sub(b,a).map(v=>v/w),[yx,yy,yw]=sub(d,a).map(v=>v/h)
    return 'matrix3d('+[xx,xy,0,xw,yx,yy,0,yw,0,0,1,0,a[0],a[1],0,a[2]].join(',')+')'
  }
  function make({stage,glass,desktop,light,glow,enter,ready}){
    const canvas=stage.querySelector('#view')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
    const paint=Welcome.draw(glass.querySelector('canvas'),touch,reduced)
    let draw=null,lit=true,available=false,day,night,pending,raf=0,dirty=true
    let x=0,y=0,tx=0,ty=0,w=0,h=0,t=0,start=0,last=0,move=0
    const fallback=stage.querySelector('#still')
    const refresh=()=>{
      if(!raf && available && !document.hidden)raf=requestAnimationFrame(frame)
    }
    function flatten(){
      draw=null
      canvas.hidden=true
      fallback.hidden=false
      const layers=lit?day:night
      fallback.replaceChildren(...Object.keys(surfaces).map(k=>{
        const {img,box:[x,y,w,h]}=layers[k]
        img.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+w*100+'%;height:'+h*100+'%'
        return img
      }))
      dirty=true;refresh()
    }
    function resize(){
      w=stage.clientWidth;h=stage.clientHeight
      const scale=Math.min(2,window.devicePixelRatio,2600/w,2100/h)
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
      dirty=true;refresh()
    }
    function redraw(){
      const a=w/h,zoom=smooth(t),base=Math.min(1.038,a/.73)
      const focus=mix(camera.target,[0,-.325,2.758],zoom)
      let view=forward(mix([camera.eye[0]+x*.47,camera.eye[1],camera.eye[2]+y*.26],
        [0,-5.24,3.19],zoom),focus,camera.focal*base*(1-zoom)+zoom*Math.max(1.7,1.255*a),a)
      if(draw)draw(view,lit?day:night)
      else {
        const s=base*(1+zoom*1.9)
        const left=w/2-s*h*(1+zoom*.014),top=h/2-s*h*(.5-zoom*.138)
        fallback.style.cssText='width:'+2*s*h+'px;height:'+s*h+'px;left:'+left+'px;top:'+top+'px'
        view=p=>{
          const [i,j,z]=project(p)
          return [2*((i+z)*h*s+(left-w/2)*z)/w,2*((h/2-top)*z-(z-j)*s*h/2)/h,z]
        }
      }
      const point=p=>{
        const [u,v,z]=view(p)
        return [(u+z)*w/2,(z-v)*h/2,z]
      }
      const coords=camera.corners.map(point)
      const screen=transform(coords,960,720)
      glass.style.transform=screen
      const [cx,cy,cz]=point([-3.87,.13,3.25])
      const [bx,by,bz]=point([-5.41,.7,.25])
      const size=h*base*.25
      glow.style.cssText='left:'+cx/cz+'px;top:'+cy/cz+'px;width:'+size*1.85+'px;opacity:'+(lit?1-zoom:0)
      light.style.cssText='left:'+cx/cz+'px;top:'+cy/cz+'px;width:'+size+'px;--dx:'+(bx/bz-cx/cz)+'px;--dy:'+(by/bz-cy/cz)+'px'
      const reveal=smooth((t-.53)/.41)
      const align=smooth((t-.53)/.47)
      if(t>0){
        const full=[[0,0,1],[w,0,1],[w,h,1],[0,h,1]]
        desktop.style.transform=transform(coords.map(([u,v,z],i)=>mix([u/z,v/z,1],full[i],align)),w,h)
        desktop.style.opacity=reveal
        desktop.style.borderRadius=(1-align)*5+'%'
      }else desktop.style.opacity='0'
      glass.style.filter=t>0?'brightness('+(1+1.6*Math.sin(t*Math.PI)) +')':''
      dirty=false
    }
    
    function frame(stamp){
      raf=0
      if(move){
        t=clamp(move>0?(stamp-start)/(reduced?135:1130):1-(stamp-start)/(reduced?135:830))
        dirty=true
        if(t===1||t===0){
          if(t===1&&move>0||t===0&&move<0) {
            move=0
            redraw()
            if(t===1)desktop.removeAttribute('style')
            ready(t===1)
          }
        }
      }
      if(t===1&&!move)return
      const following=Math.abs(x-tx)+Math.abs(y-ty)>.0005
      if(following){
        const factor=1-Math.exp(-Math.min(stamp-last,50)/153)
        x+=(tx-x)*factor;y+=(ty-y)*factor
      }
      last=stamp
      if(following||dirty)redraw()
      paint(stamp,!!move)
      if(move||following)refresh()
    }
    function travel(inside){
      if(move)return
      start=performance.now();move=inside?1:-1
      if(!inside){tx=ty=0;dirty=true}
      refresh()
    }
    function skipToDesktop(){
      t=1
      desktop.removeAttribute('style')
      ready(true)
    }
    function track(event){
      if(reduced||event.pointerType==='touch'||move||t===1||!draw)return
      tx=(event.clientX/w-.5)*2;ty=(.5-event.clientY/h)*2
      refresh()
    }
    async function toggle(){
      if(!night){
        pending??=new Promise((resolve,reject)=>{
          const script=document.createElement('script')
          script.src='assets/night.js'
          script.onload=()=>resolve(decode(window.night))
          script.onerror=reject;document.head.append(script)
        })
        try{night=await pending}catch{pending=null;return}
      }
      lit=!lit
      light.setAttribute('aria-pressed',String(lit))
      if(!draw)flatten()
      dirty=true;refresh()
    }
    const init=async()=>{
      day=await decode(window.scene)
      try{draw=renderer(canvas)}catch{draw=null}
      available=true
      if(!draw)flatten()
      resize()
      if(t!==1)redraw()
      paint(0)
      stage.classList.add('loaded')
      // The title runs at 14 fps. The 3D scene is only redrawn on movement.
      if(!reduced)setInterval(()=>{
        if(move||document.hidden)return
        const now=performance.now()
        if(t===0)paint(now)
        else {
          const image=desktop.querySelector('.window.active .bear-banner img')
          if(image){
            const {url}=Welcome.face(Math.floor(now/72))
            if(image.src!==url)image.src=url
          }
        }
      },72)
    }
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();flatten()})
    window.addEventListener('resize',resize)
    window.addEventListener('pointermove',track)
    document.addEventListener('visibilitychange',refresh)
    stage.addEventListener('click',event=>{if(!event.target.closest('button'))enter()})
    init().catch(err=>{console.error(err);available=true;enter();refresh()})
    return {travel,toggle,skipToDesktop}
  }
  return {make}
})()
