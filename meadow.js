(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const panel=byId('meadow'),canvas=byId('meadow-canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const quote=byId('meadow-quote'), replay=byId('meadow-replay'), pickup=byId('letter-open');
  const dialog=byId('letter-dialog'), seal=byId('break-seal');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,abs,min,max,hypot}=Math, tau=2*PI;
  const clamp=(n,a=0,b=1)=>max(a,min(b,n));
  function ease(t){t=clamp(t);return t*t*(3-2*t)}
  function rand(x,z,n=0){
    let a=Math.imul(x+2179,73856093)^Math.imul(z,19349663)^Math.imul(n,83492791);
    a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);
    return ((a^(a>>>16))>>>0)/4294967296;
  }

  // Each flower is a whorl of recurved ribbons. Project the same geometry
  // from several elevations and cache the shading for the mobile renderer.
  const atlas=[];
  function lily(variant,elevation){
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=c.height=480;g.translate(240,240);
    const layers=[],view=(x,y,z)=>[x,z*sin(elevation)-y*cos(elevation)];
    const grey=(v,a=1)=>'rgba('+[v,v,v,a]+')';
    function trace(pts){
      g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);
    }
    function line(pts,w,col){
      trace(pts);g.strokeStyle=col;g.lineWidth=w;g.stroke();
    }
    const phase=variant*1.742;
    for(let k=0;k<4;k++){
      const a=phase+tau*k/3,cr=k===3?0:44,cy=k===3?57:22+rand(k,variant,7)*18;
      const x=cr*cos(a),z=cr*sin(a);
      const base=view(x,cy,z);
      line([[0,0],base],7,grey(155));line([[1,0],base],2.7,grey(242));
      for(let j=0;j<6;j++){
        const b=a+j*tau/6+rand(k,j,variant)*.32;
        const L=80+rand(j,k,variant+3)*30;
        const lift=.48+.68*rand(k,j,variant+2);
        const spin=rand(k,j,variant+5)*2-1;
        const strips=[];
        for(let i=0;i<=36;i++){
          const t=i/36, phi=b+spin*.56*t*t, u=t*PI;
          const radius=L*(.77*sin(u*.87)+.28*t);
          const height=cy+L*(lift*sin(u*1.22)*.69+.14*sin(2.7*u)-.12*t);
          const w=(2.3+23*Math.pow(sin(u),.69))*(1+.1*sin(19*t+b));
          const twist=spin*2.7*t+.33*sin(8*t+b);
          strips.push([-1,-.56,-.11,.12,.58,1].map(s=>{
            const off=s*w*cos(twist);
            return view(x+radius*cos(phi)-off*sin(phi),
              height+s*w*sin(twist)+w*s*s*.4+1.6*s*s*sin(22*t+j),
              z+radius*sin(phi)+off*cos(phi));
          }));
        }
        layers.push([z+sin(b)*39-cy*.25,()=>{
          const path=n=>strips.map(row=>row[n]);
          const p=strips[0][0],q=strips[22][3];
          for(let n=0;n<5;n++){
            const l=g.createLinearGradient(...p,...q);
            const intensity=[.74,.90,.68,.82,.97][n]*(.86+.14*cos(b));
            l.addColorStop(0,grey(66));l.addColorStop(.45,grey(160*intensity|0));l.addColorStop(1,grey(245*intensity|0));
            trace(path(n).concat(path(n+1).reverse()));g.fillStyle=l;g.fill();g.strokeStyle=l;g.lineWidth=1.5;g.stroke();
          }
          line(path(0),2.65,grey(255,.9));line(path(5),2.85,grey(255,.94));
          line(path(2),1.8,grey(242,.75));
        }]);
      }
      for(let j=0;j<4;j++){
        const b=a+(.5-rand(k,j,variant+8))*1.65;
        const len=129+rand(j,k,variant+17)*60;
        const rise=40+rand(k,j,variant+19)*70;
        const pts=[];
        for(let i=0;i<=32;i++){
          const t=i/32,r=len*sin(t*1.42);
          pts.push(view(x+r*cos(b),cy+rise*t**2.95+10*t,z+r*sin(b)));
        }
        layers.push([z+sin(b)*85,()=>{
          line(pts,2.7,grey(255,.92));
          const [px,py]=pts.at(-1);
          g.fillStyle='white';g.beginPath();g.ellipse(px,py,3.1,5.7,b*.42,0,tau);g.fill();
        }]);
      }
    }
    layers.sort((a,b)=>a[0]-b[0]).forEach(layer=>layer[1]());
    const lit=document.createElement('canvas');lit.width=lit.height=480;
    const l=lit.getContext('2d');
    l.filter='blur(15px)';l.globalAlpha=.48;l.drawImage(c,0,0);
    l.filter='none';l.globalAlpha=1;l.drawImage(c,0,0);
    const levels=[lit];
    for(const size of [144,48,16]){
      const tiny=document.createElement('canvas');tiny.width=tiny.height=size;
      const g=tiny.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(levels.at(-1),0,0,size,size);
      levels.push(tiny);
    }
    return levels;
  }
  function prepare(){
    if(atlas.length)return;
    for(let i=0;i<4;i++)atlas.push([.18,.76,1.39].map(a=>lily(i,a)));
  }

  const spacing=.52,far=24,brake=18,cruise=30.6/10.75,stop=cruise*(brake+.75),letterZ=stop+.32;
  let W,H,focal,ratio,eye,cs,sn,travel,camX=0,targetX=0,age=0,last=0;
  let phase='idle',lift=0,returning=0,raf=0,touch=null,drag=null;
  const rows=new Map();
  function resize(){
    W=panel.clientWidth;H=panel.clientHeight;
    ratio=min(devicePixelRatio||1,1.7);
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    focal=min(W*1.15,H*.94);
  }
  function project(x,y,z){
    const depth=(z-travel)*cs+(eye-y)*sn;
    const scale=focal/max(.05,depth);
    return [W/2+(x-camX)*scale,H/2+((eye-y)*cs-(z-travel)*sn)*scale,scale,depth];
  }
  function populate(row){
    const list=[],span=Math.ceil((far*W/(2*min(W*1.13,H*.96))+5)/spacing);
    for(let i=-span;i<=span;i++){
      const x=(i+.05+.90*rand(i,row,1))*spacing,z=(row+.06+.88*rand(i,row,2))*spacing;
      if(hypot(x/.90,(z-letterZ)/.75)<1)continue;
      const u=rand(i,row,3);
      list.push({x,z,u,kind:Math.floor(u*4),size:.73+.23*rand(i,row,4),bend:0,v:0});
    }
    list.sort((a,b)=>b.z-a.z);rows.set(row,list);
    return list;
  }
  function plant(p,dt,speed,tilt){
    const dx=p.x-camX,dz=p.z-travel;
    const pressure=ease((4.0-dz)/3.0)*(1-ease(abs(dx)/1.9))*clamp(speed/3);
    const side=dx<0?-1:1;
    const breeze=reduced.matches?0:.045*sin(1.7*age+.8*p.x+.9*p.z)+.018*sin(3*age+p.u*tau);
    let goal=side*pressure*.96+breeze;
    if(touch){
      const d=p.x-touch.x;
      goal+=Math.sign(d)*touch.strength*(1-ease(hypot(d,p.z-touch.z)/1.38));
    }
    for(let left=dt;left>0;left-=1/60){
      const step=min(1/60,left);
      p.v+=(48*(goal-p.bend)-10*p.v)*step;
      p.bend=clamp(p.bend+p.v*step,-1.24,1.24);
    }
    const x=p.x+.78*sin(p.bend),y=.78*cos(p.bend);
    const [hx,hy,s,d]=project(x,y,p.z);
    const size=p.size*s;
    if(d<.18||hx<-size*.6||hx>W+size*.6||hy>H+size*.7||hy<-size*.7)return;
    const alpha=(.86+.14*p.u)/(1+(max(0,dz-2)/5)**2.4)*(1-ease((dz-16)/8));
    if(alpha<.012)return;
    if(dz<10){
      const root=project(p.x,0,p.z),ctrl=project(p.x+(x-p.x)*.15,.42,p.z);
      ctx.globalAlpha=alpha*.74*(1-ease((dz-6)/4));
      ctx.lineWidth=clamp(s*.012,.82,4.2);const stem=ctx.createLinearGradient(hx,hy,root[0],root[1]);
      stem.addColorStop(0,'#eee');stem.addColorStop(1,'#fff0');ctx.strokeStyle=stem;
      ctx.beginPath();ctx.moveTo(root[0],root[1]);ctx.quadraticCurveTo(ctrl[0],ctrl[1],hx,hy);ctx.stroke();
    }
    if(size*ratio<48 && dz>6 && tilt<.1){
      ctx.globalAlpha=alpha;
      ctx.drawImage(atlas[p.kind][0][size*ratio>19?2:3],hx-size/2,hy-size/2,size,size);
      return;
    }
    const level=size*ratio>170?0:size*ratio>55?1:size*ratio>19?2:3;
    const sprites=atlas[p.kind];
    const elevation=clamp((Math.atan2(eye-y,max(.01,dz))-.18)/.60+tilt*.46,0,2);
    const k=min(1,Math.floor(elevation)),blend=ease((elevation-k-.39)/.22);
    const rot=p.bend*.83*(1-tilt)+p.u*.25-.125;
    const a=cos(rot)*ratio,b=sin(rot)*ratio;
    ctx.setTransform(a,b,-b,a,hx*ratio,hy*ratio);
    if(blend<.99){ctx.globalAlpha=alpha*(1-blend*blend);ctx.drawImage(sprites[k][level],-size/2,-size/2,size,size)}
    if(blend>.01){ctx.globalAlpha=alpha*blend;ctx.drawImage(sprites[k+1][level],-size/2,-size/2,size,size)}
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function render(now){
    const dt=last?min(.12,(now-last)/1000):0;last=now;
    age+=dt;
    // Integrate a constant-speed approach with smooth acceleration and braking.
    const integral=t=>t*t*t*(1-.5*t);
    let speed=cruise*ease(age)*(1-ease((age-brake)/2.5));
    travel=cruise*(age<1?integral(age):min(age,brake+2.5)-.5-2.5*integral(clamp((age-brake)/2.5)));
    let tilt=ease((age-brake)/2.65);
    if(reduced.matches){travel=stop;tilt=1;speed=0}
    if(phase==='reading'){
      lift+=dt;
      const t=max(0,lift-.25);
      if(!reduced.matches){
        tilt=1-ease(t/1.7);speed=1.45*ease(t/1.7);
        travel=stop+1.45*(t<1.7?1.7*integral(t/1.7):t-.85);
      }
    }else if(phase==='return'){
      returning+=dt;
      travel=stop;speed=0;tilt=1;
      if(returning>.45)phase='waiting';
    }else if(age>=brake+2.65||reduced.matches)phase='waiting';
    if(age>brake-1.5)targetX=0;
    camX+=(targetX-camX)*(1-Math.exp(-dt*3));
    if(touch){touch.strength*=Math.exp(-dt*3);if(touch.strength<.015)touch=null}
    eye=2.54-.86*tilt;
    focal=min(W*1.13,H*.96)*(1-tilt)+min(W*.47,H*.55)*tilt;
    const pitch=Math.atan(.185*H/focal)*(1-tilt)+1.38*tilt;
    cs=cos(pitch);sn=sin(pitch);
    ctx.globalAlpha=1;ctx.fillStyle='black';ctx.fillRect(0,0,W,H);
    const start=Math.floor((travel-3)/spacing),end=Math.ceil((travel+far)/spacing);
    for(const n of rows.keys())if(n<start||n>end)rows.delete(n);
    for(let n=end;n>=start;n--){
      const z=n*spacing-travel;
      if(z*cs+eye*sn<-.6 || (z*sn-eye*cs)*focal>(z*cs+eye*sn)*H*.5+focal)continue;
      const span=max(0,(z+.5)*cs+eye*sn)*W/(2*focal)+1.3;
      for(const p of rows.get(n)||populate(n)){
        if(abs(p.x-camX)<span)plant(p,dt,speed,tilt);
      }
    }
    const show=phase!=='reading' && (age>brake+.2||reduced.matches);
    pickup.hidden=!show;
    if(show){
      const [x,y,s]=project(0,.01,letterZ);
      const w=min(s*1.79,W*.51,H*.4);
      pickup.style.width=w+'px';
      pickup.style.left=x+'px';pickup.style.top=y+'px';
      pickup.style.opacity=reduced.matches?1:ease((age-brake-.2)/1.7);
      pickup.style.transform='translate(-50%,-50%) rotate(-7deg) scaleY('+(.3+.70*tilt)+')';
      pickup.disabled=phase!=='waiting';
    }
    quote.style.opacity=(reduced.matches?1:ease((age-.9)/1.15)*(1-ease((age-brake+2)/1.3)))*(phase==='reading'?0:1);
    replay.hidden=phase!=='waiting';
    raf=requestAnimationFrame(render);
  }
  function begin(){
    window.beginMusic();
    cancelAnimationFrame(raf);prepare();
    rows.clear();age=last=camX=targetX=lift=0;touch=drag=null;
    phase='flying';panel.hidden=false;resize();replay.hidden=pickup.hidden=true;
    panel.classList.remove('visible');void panel.offsetWidth;panel.classList.add('visible');
    raf=requestAnimationFrame(render);
  }
  function brush(e){
    const v=(e.clientY-H/2)/focal;
    const dz=(eye-.78)*(cs-v*sn)/max(.04,sn+v*cs);
    touch={x:camX+(e.clientX-W/2)*(dz*cs+(eye-.78)*sn)/focal,z:travel+dz,strength:.86};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(phase==='reading'||drag)return;
    drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);brush(e);
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||phase==='reading')return;
    if(age<brake-1.5&&!reduced.matches)targetX=clamp(targetX-(e.clientX-drag.x)*2.1/W,-1.7,1.7);
    drag.x=e.clientX;brush(e);
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  replay.onclick=begin;
  const envelope=dialog.querySelector('.envelope');
  for(const item of envelope.children){
    if(item.matches('.letter-paper,button'))continue;
    pickup.append(item.cloneNode(true));
  }
  pickup.onclick=()=>{
    if(phase!=='waiting')return;
    const box=pickup.getBoundingClientRect(),width=pickup.offsetWidth;
    phase='reading';lift=0;drag=touch=null;pickup.hidden=replay.hidden=true;
    seal.hidden=false;dialog.showModal();
    const to=envelope.getBoundingClientRect();
    const dx=box.x+box.width/2-to.x-to.width/2,dy=box.y+box.height/2-to.y-to.height/2;
    if(!reduced.matches)dialog.querySelector('.letter-stage').animate([
      {transform:'translate('+dx+'px,'+dy+'px) rotate(-7deg) scale('+width/to.width+')'},
      {transform:'none'}
    ],{duration:860,easing:'cubic-bezier(.22,.74,.2,1)'});
    seal.focus({preventScroll:true});
  };
  // Light the wax from the upper left using the relief of the rim and monogram.
  const wax=envelope.querySelector('.wax'),waxCtx=wax.getContext('2d');
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=300;
  const g=stamp.getContext('2d'),height=new Float32Array(90000);
  g.font='italic 133px Georgia,serif';g.textAlign='center';g.fillText('M',146,193);
  g.filter='blur(2.4px)';g.drawImage(stamp,0,0);g.filter='none';
  const mask=g.getImageData(0,0,300,300),pixels=mask.data;
  for(let i=0;i<height.length;i++){
    const x=i%300-150,y=Math.floor(i/300)-150,r=hypot(x,y),a=Math.atan2(y,x);
    const edge=114+5*sin(5*a)+4*cos(8*a)+2*sin(13*a)+1.4*cos(19*a);
    const rim=ease((edge-r)/11);
    const noise=rand(i,21)*.35+.32*sin(x*.13)*cos(y*.15);
    height[i]=rim*(12+noise+8*ease((r-82)/13)+4*Math.exp(-((r-76)**2)/6)
      +2*Math.exp(-((r-68)**2)/3)+pixels[i*4+3]/40+2*sin(a*7)*ease((r-82)/18));
  }
  for(let i=0;i<height.length;i++){
    const j=i*4;
    if(!height[i]){pixels[j+3]=0;continue}
    const x=(height[i+1]-height[i-1])*.34,y=(height[i+300]-height[i-300])*.34;
    const light=clamp((.55*x+.68*y+.48)/hypot(x,y,1));
    const shine=140*Math.pow(clamp((.27*x+.35*y+.897)/hypot(x,y,1)),28);
    pixels[j]=75+light*148+shine;pixels[j+1]=3+light*27+shine;pixels[j+2]=13+light*28+shine;
    pixels[j+3]=255*clamp(height[i]/2);
  }
  g.putImageData(mask,0,0);
  // The enlarged drawing area leaves room for wax spreading past the stamp.
  const waxWidth=630, waxHeight=480;
  function restoreWax(surface){
    surface.width=waxWidth;surface.height=waxHeight;
    surface.getContext('2d').drawImage(stamp,165,0);
  }
  restoreWax(wax);
  restoreWax(pickup.querySelector('.wax'));
  let meltFrame;
  function melt(start){
    const w=315,h=240,buffer=document.createElement('canvas');
    buffer.width=w;buffer.height=h;
    const paint=buffer.getContext('2d'),image=paint.createImageData(w,h);
    const relief=new Float32Array(w*h),rgba=image.data,solid=new Float32Array(w*h);
    let volume=0;
    for(let y=0;y<150;y++)for(let x=83;x<233;x++){
      volume+=solid[y*w+x]=height[y*600+x*2-165]*.5;
    }
    function draw(now){
      const t=clamp((now-start)/1250);
      const heat=ease(t/.49),flow=ease((t-.09)/.85),fall=ease((t-.32)/.68);
      // Smooth union of the central pool, two advancing edges and three rivulets.
      // Keep a round tip as each rivulet elongates under gravity.
      const radius=56+67*flow,mid=75+flow*19+fall*8;
      let total=0;
      relief.fill(0);rgba.fill(0);
      const join=(a,b,k)=>max(a,b)+max(0,k-abs(a-b))**2/(4*k);
      for(let x=1;x<w-1;x++){
        const dx=x-157.5,u=dx/radius;
        if(abs(u)>1.21)continue;
        const arc=mid-19*flow*u*u+flow*4*sin(9*u);
        for(let y=10;y<222;y++){
          const dy=y-arc;
          let d=(1-Math.sqrt(u*u+(dy/(56-11*flow))**2))*52;
          if(d<-12 && (dy<0||abs(u)>.85))continue;
          d=join(d,flow*34-hypot(dx+flow*76,dy-9*flow),11);
          d=join(d,flow*29-hypot(dx-flow*92,dy+flow*6),12);
          d=join(d,flow*22-hypot(dx-31*flow,dy+flow*35),14);
          if(dy>0){
            d=join(d,15*flow-hypot(dx-13*flow-3*sin(dy*.07),dy-clamp(dy,0,flow*30+fall*51)),20);
            d=join(d,19*flow-hypot(dx+flow*53,dy-clamp(dy,0,flow*30+fall*21)),22);
            d=join(d,12*flow-hypot(dx-flow*78,dy-clamp(dy,0,flow*24+fall*22)),16);
          }
          if(d<=0)continue;
          const bead=1+.38*Math.exp(-((d-6)**2)/24);
          total+=relief[y*w+x]=Math.sqrt(clamp(d/10))*bead*(1+.18*sin(u*11+y*.04)+.09*cos(u*21-y*.08));
        }
      }
      const thickness=volume/total;
      for(let i=w;i<relief.length-w;i++)relief[i]=solid[i]*(1-heat)+relief[i]*heat*thickness;
      for(let i=w;i<relief.length-w;i++){
        const z=relief[i];if(z<=0)continue;
        const x=(relief[i+1]-relief[i-1])*.35,y=(relief[i+w]-relief[i-w])*.35;
        const inv=1/Math.sqrt(1+x*x+y*y);
        const light=clamp((.55*x+.68*y+.48)*inv);
        const gloss=clamp((.27*x+.35*y+.897)*inv);
        const rim=clamp((-.44*x-.32*y+.84)*inv);
        const shine=140*gloss**28+heat*(89*rim**45+66*gloss**100);
        const j=i*4;
        rgba[j]=75+light*148+shine+heat*(39-3*z);
        rgba[j+1]=3+light*22+shine;
        rgba[j+2]=13+light*24+shine;
        rgba[j+3]=255*ease(z/.9);
      }
      paint.putImageData(image,0,0);
      waxCtx.clearRect(0,0,waxWidth,waxHeight);
      waxCtx.drawImage(buffer,0,0,waxWidth,waxHeight);
      if(t<1)meltFrame=requestAnimationFrame(draw);
    }
    meltFrame=requestAnimationFrame(draw);
  }
  function agePaper(){
    const tile=document.createElement('canvas'),p=tile.getContext('2d');
    tile.width=tile.height=256;
    for(let i=0;i<34000;i++){
      p.fillStyle='rgba(102,59,19,'+rand(i,78)*.42+')';
      p.fillRect(rand(i,5)*256,rand(i,11)*256,i%20?1:6,.7);
    }
    letter.style.setProperty('--grain','url('+tile.toDataURL()+')');
    const points=[];
    for(let side=0;side<4;side++)for(let i=0;i<160;i++){
      const n=i*100/160,d=(rand(i,side)*1.6+rand(i,side+20)**12*2.7).toFixed(2)+'px';
      points.push([n+'% '+d,'calc(100% - '+d+') '+n+'%',(100-n)+'% calc(100% - '+d+')',d+' '+(100-n)+'%'][side]);
    }
    letter.style.setProperty('--edge','polygon('+points.join(',')+')');
  }
  const letter=byId('love-letter'),copy=byId('letter-copy'),showAll=byId('show-letter');
  letter.onanimationend=e=>{if(e.animationName==='unfold')letter.classList.add('settled')};
  const blocks=Array.from(copy.querySelectorAll("h2,p"),el=>({el,text:el.textContent}));
  let letterTimer,writer;
  function resetLetter(){
    clearTimeout(letterTimer);cancelAnimationFrame(writer);cancelAnimationFrame(meltFrame);
    letter.classList.remove('settled');window.letterEnding(false);
    restoreWax(wax);
    dialog.classList.remove('reading');letter.hidden=true;
    showAll.disabled=false;showAll.textContent='Показать целиком';
    for(const {el,text} of blocks)el.textContent=text;
  }
  function showComplete(){
    cancelAnimationFrame(writer);
    for(const {el,text} of blocks)el.textContent=text;
    showAll.disabled=true;showAll.textContent='❦';window.letterEnding(true);
  }
  function readLetter(){
    if(!letter.style.getPropertyValue('--grain'))agePaper();
    dialog.classList.add('reading');letter.hidden=false;copy.scrollTop=0;
    copy.focus({preventScroll:true});
    if(reduced.matches){showComplete();return}
    const parts=blocks.map(({el,text})=>{
      const visible=document.createTextNode(''),rest=document.createElement('span');
      rest.style.visibility='hidden';rest.textContent=text;el.replaceChildren(visible,rest);
      return {el,text,visible,rest};
    });
    let next=performance.now()+1280,i=0,pos=0;
    function write(now){
      const p=parts[i];
      if(now>=next){
        const take=min(p.text.length-pos,1+Math.floor((now-next)*.054));
        pos+=take;next+=take/.054;
        p.visible.data=p.text.slice(0,pos);p.rest.textContent=p.text.slice(pos);
        if(pos===p.text.length){
          pos=0;i++;
          if(i===parts.length){showComplete();return}
          next+=parts[i].el.classList.contains('letter-love')?950:240;
        }
      }
      writer=requestAnimationFrame(write);
    }
    writer=requestAnimationFrame(write);
  }
  showAll.onclick=showComplete;
  seal.onclick=()=>{
    dialog.classList.add('unfolded');seal.hidden=true;
    dialog.focus({preventScroll:true});
    if(!reduced.matches)melt(performance.now());
    else waxCtx.clearRect(0,0,waxWidth,waxHeight);
    letterTimer=setTimeout(readLetter,reduced.matches?0:1000);
  };
  dialog.addEventListener('click',e=>{
    if(e.target===dialog)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    resetLetter();dialog.classList.remove('unfolded');phase='return';returning=0;age=max(age,brake+3);
    if(reduced.matches)phase='waiting';
  });
  new ResizeObserver(()=>{if(phase!=='idle'){rows.clear();resize()}}).observe(panel);
  document.addEventListener('visibilitychange',()=>last=0);
  document.querySelector('#film').addEventListener('playing',()=>{
    if(!atlas.length)setTimeout(prepare,500);
  },{once:true});
  window.Meadow={begin};
})();
