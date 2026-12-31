/* A small, dependency-free 3D rose renderer. All geometry is generated locally. */
(() => {
  'use strict';

  const canvas = document.querySelector('#flower');
  const scene = document.querySelector('.scene');
  const startScreen = document.querySelector('#start-screen');
  const startButton = document.querySelector('#start-story');
  const message = document.querySelector('#message');
  const audio = document.querySelector('#audio');
  let ctx = canvas.getContext('2d', { alpha: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const random = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // Source onsets in seconds, adjusted for encoder delay and assembly time.
  const cues = [
    [2.41,'Дуракам'],[3.42,'везёт'],[4.88,'поэтому'],[6.28,'дурак'],[6.93,'я'],
    [7.69,'ведь'],[7.94,'найти'],[8.51,'тебя'],[9.21,'смог'],[10.55,'из'],
    [10.78,'тысяч'],[11.39,'миллиардов'],[13.27,'Судьба'],[13.85,'или'],[14.21,'повезло'],
    [16.04,'это'],[16.43,'уже'],[17.19,'неважно'],[18.53,'Важно'],[18.84,'лишь'],
    [19.04,'не'],[19.22,'потерять'],[20.37,'тебя'],[21.75,'Не'],[22.02,'потерять'],[23.23,'тебя'],
    [24.36,'Эй'],[24.78,'Дуракам'],[25.84,'везёт'],[26.95,'поэтому'],[28.42,'дурак'],[29.41,'я'],
    [30.11,'ведь'],[30.4,'найти'],[30.97,'тебя'],[31.68,'смог'],[32.49,'одну'],[33.25,'из'],
    [33.8,'миллиардов'],[35.65,'Судьба'],[36.31,'или'],[36.68,'повезло'],[38.43,'это'],
    [38.88,'уже'],[39.61,'неважно'],[40.99,'Важно'],[41.38,'лишь'],[41.53,'не'],
    [41.72,'потерять'],[42.83,'тебя'],[44.03,'Не'],[44.4,'потерять'],[45.66,'тебя'],
    [47.52,'Дуракам'],[48.5,'везёт'],[49.38,'может'],[49.66,'и'],[49.91,'не'],[50.06,'всем'],[50.32,'но'],[50.44,'тот'],[50.65,'кто'],[50.89,'ищет'],[51.2,'тот'],[51.41,'найдёт'],
    [52.16,'Вот'],[52.43,'и'],[52.64,'я'],[52.8,'искал'],[53.11,'тебя'],[53.4,'среди'],[53.75,'улиц'],[54.06,'и'],[54.21,'домов'],
    [54.64,'Сквозь'],[54.97,'десяток'],[55.43,'отношений'],[56.02,'без'],[56.28,'намёка'],[56.7,'про'],[57.02,'любовь'],
    [57.43,'Сквозь'],[57.72,'тысячи'],[58.18,'пьяных'],[58.54,'тёлок'],[58.92,'что'],[59.04,'так'],[59.29,'любят'],[59.6,'мудаков'],
    [60.67,'Я'],[61.15,'нашёл'],[61.54,'но'],[61.69,'потерять'],[62.25,'я'],[62.4,'не'],[62.56,'готов'],
    [63.43,'Я'],[63.65,'ненавижу'],[64.8,'песни'],[65.15,'про'],[65.39,'любовь'],[65.97,'одни'],[66.24,'сопли'],
    [66.78,'Но'],[66.9,'все'],[67.1,'эти'],[67.27,'строчки'],[67.6,'будто'],[67.92,'бы'],[68.14,'про'],[68.34,'нас'],[68.59,'не'],[68.87,'поспорить'],
    [69.64,'Любим'],[70.1,'один'],[70.4,'раз'],[70.72,'а'],[70.86,'потом'],[71.12,'ищем'],[71.65,'похожих'],
    [72.38,'Но'],[72.56,'я'],[72.78,'искать'],[73.09,'никого'],[73.61,'не'],[73.78,'хочу'],
    [74.9,'Мы'],[75.42,'учимся'],[75.72,'всю'],[76.1,'жизнь'],[76.29,'но'],[76.46,'допускаем'],[77.22,'ошибки'],
    [78.01,'Ни'],[78.18,'правильных'],[78.78,'ни'],[78.94,'неправильных'],[79.4,'и'],[79.58,'вовсе'],[79.99,'правил'],
    [80.83,'Вся'],[81.04,'наша'],[81.28,'жизнь'],[81.56,'эмоции'],[82.36,'слёзы'],[83.07,'улыбки'],
    [83.65,'Вся'],[83.86,'жизнь'],[84.11,'это'],[84.24,'лишь'],[84.44,'встречи'],[84.8,'мы'],[84.98,'встречаем'],[85.76,'теряем'],
    [86.32,'И'],[86.55,'никто'],[86.78,'нас'],[86.92,'не'],[87.1,'научит'],[87.65,'так'],[87.82,'любить'],[88.29,'чтоб'],[88.5,'бессрочно'],
    [89.21,'Всё'],[89.46,'в'],[89.58,'жизни'],[89.79,'нам'],[89.94,'приходится'],[90.58,'самим'],[91.04,'понимать'],
    [91.97,'По'],[92.19,'факту'],[92.55,'дуракам'],[93.18,'везёт'],[93.43,'лишь'],[93.66,'раз'],[93.96,'это'],[94.29,'точно'],
    [94.89,'Поэтому'],[95.37,'я'],[95.63,'так'],[95.83,'боюсь'],[96.2,'тебя'],[96.54,'потерять']

  ];
  const wordEvents=cues.map(([time,word],i)=>({
    word,start:time+.026-.076,duration:(cues[i+1]?.[0]??97.58)-time
  }));
  const flowerStart=97.53, endingAt=102.88;
  const finalLine='Ты лучшее, что произошло со мной в этом году.';
  const starts=[97.58,97.79,98.49,98.7,99.16,99.31,99.46,99.59,99.73];
  const words=finalLine.split(' ');
  const spans=words.map(word=>{
    const span=document.createElement('span');
    span.textContent=word;
    return span;
  });
  let activeEventIndex=-1;

  const glyphs = ['·', ':', '+', '*', '0', '1', '8', '#'];
  const colors = [
    [42, 8, 24], [67, 10, 34], [91, 13, 45], [117, 17, 58],
    [145, 23, 72], [172, 30, 86], [196, 39, 101], [217, 51, 117],
    [232, 69, 133], [243, 91, 151], [249, 119, 170], [253, 148, 190],
    [255, 177, 208], [255, 203, 222], [255, 226, 236], [255, 245, 249]
  ];
  const rgb = colors.map(c => `rgb(${c.join(',')})`);
  const atlas = document.createElement('canvas');
  const tileW = 16, tileH = 20;
  atlas.width = glyphs.length * tileW; atlas.height = colors.length * tileH;
  const ac = atlas.getContext('2d');
  ac.font = 'bold 15px Consolas, monospace'; ac.textAlign = 'center'; ac.textBaseline = 'middle';
  colors.forEach((_, c) => glyphs.forEach((g, i) => {
    ac.fillStyle = rgb[c]; ac.fillText(g, i * tileW + tileW / 2, c * tileH + tileH / 2 + 1);
  }));

  const leafGlyphs = ['·', '+', '/', '0', '1', '*'];
  const leafColors = [
    [5, 28, 20], [8, 48, 29], [12, 72, 39], [18, 98, 52],
    [27, 128, 69], [42, 153, 85], [69, 177, 108], [97, 197, 129],
    [131, 215, 153], [167, 229, 180], [206, 242, 211]
  ];
  const leafRgb = leafColors.map(c => `rgb(${c.join(',')})`);
  const leafTileW = 14, leafTileH = 18;
  const leafAtlas = document.createElement('canvas');
  leafAtlas.width = leafGlyphs.length * leafTileW; leafAtlas.height = leafColors.length * leafTileH;
  const lac = leafAtlas.getContext('2d');
  lac.font = 'bold 13px Consolas, monospace'; lac.textAlign = 'center'; lac.textBaseline = 'middle';
  leafColors.forEach((_, c) => leafGlyphs.forEach((g, i) => {
    lac.fillStyle = leafRgb[c]; lac.fillText(g, i * leafTileW + leafTileW / 2, c * leafTileH + leafTileH / 2 + 1);
  }));

  // Bake each rose cell once, including its translucent backing.
  const cells=document.createElement('canvas'),cellCtx=cells.getContext('2d');
  cells.width=8*20;cells.height=27*24;
  for(let c=0;c<27;c++){
    const leaf=c>=16,w=leaf?14:16,h=leaf?18:20;
    for(let i=0;i<(leaf?6:8);i++){
      cellCtx.globalAlpha=.33;
      cellCtx.fillStyle=leaf?leafRgb[c-16]:rgb[c];
      cellCtx.fillRect(i*20+5,c*24+7,11,11);
      cellCtx.globalAlpha=1;
      cellCtx.drawImage(leaf?leafAtlas:atlas,i*w,c%16*h,w,h,i*20,c*24,20,24);
    }
  }
  let width = 0, height = 0, dpr = 1, step = 4.6, cols = 0, rows = 0;
  let depth, shades, marks;
  function resize() {
    const rect = scene.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    dpr = Math.min(devicePixelRatio || 1, width<900?2:2.5, Math.sqrt(33177600/(width*height)));
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    step = Math.max(1.7, Math.min(width*.29,height*.214)/49);
    cols = Math.ceil(width / step); rows = Math.ceil(height / step);
    depth = new Float32Array(cols * rows);
    shades = new Uint8Array(cols * rows); marks = new Uint8Array(cols * rows);

  }

  const wordMask = document.createElement('canvas');
  const wordMaskCtx = wordMask.getContext('2d', { willReadFrequently: true });
  const wordShapeCache = new Map();
  function makeCodeShape(lines, centerY, maxFont, maxWidth) {
    const key = `${Math.round(width)}:${Math.round(height)}:${lines.join('|')}:${centerY}:${maxFont}:${maxWidth}`;
    if (wordShapeCache.has(key)) return wordShapeCache.get(key);
    if(wordMask.width!==Math.round(width))wordMask.width = Math.max(1, Math.round(width));
    if(wordMask.height!==Math.round(height))wordMask.height = Math.max(1, Math.round(height));
    wordMaskCtx.clearRect(0, 0, wordMask.width, wordMask.height);
    let fontSize = Math.max(18, maxFont);
    const font = size => `600 ${size}px Georgia, 'Times New Roman', serif`;
    wordMaskCtx.font = font(fontSize);
    const maxMeasured = Math.max(...lines.map(line => wordMaskCtx.measureText(line).width));
    if (maxMeasured > maxWidth) fontSize *= maxWidth / maxMeasured;
    wordMaskCtx.font = font(fontSize);
    wordMaskCtx.fillStyle = '#fff'; wordMaskCtx.textAlign = 'center'; wordMaskCtx.textBaseline = 'middle';
    const lineHeight = fontSize * 1.15;
    lines.forEach((line, i) => wordMaskCtx.fillText(line, width * .5,
      centerY + (i - (lines.length - 1) * .5) * lineHeight, maxWidth));
    const top=Math.max(0,Math.floor(centerY-lineHeight));
    const bottom=Math.min(wordMask.height,Math.ceil(centerY+lineHeight));
    const image = wordMaskCtx.getImageData(0, top, wordMask.width, bottom-top).data;
    const sampleStep = clamp(fontSize/32,1.65,5.6);
    const points = [];
    for (let y = top; y < bottom; y += sampleStep) for (let x = 0; x < wordMask.width; x += sampleStep) {
      if (image[((Math.floor(y)-top) * wordMask.width + Math.floor(x)) * 4 + 3] < 48) continue;
      const seed = points.length + lines.join('').length * 79;
      points.push({ x, y, seed, mark: Math.floor(random(seed + 11) * glyphs.length),
        shade: Math.floor((.34 + .65 * random(seed + 29)) * (colors.length - 1)) });
    }
    const shape = { points, sampleStep };
    wordShapeCache.set(key, shape);
    if (wordShapeCache.size > 18) wordShapeCache.delete(wordShapeCache.keys().next().value);
    return shape;
  }

  function drawCodeShape(lines, options) {
    const shape = makeCodeShape(lines, options.centerY, options.maxFont, options.maxWidth);
    const form = smooth(options.form);
    const dissolve = clamp(options.dissolve || 0, 0, 1);
    const t = options.time || 0;
    const seedBase = options.seed || 0;
    const glyphW = shape.sampleStep * 1.95;
    const glyphH = glyphW * 1.22;
    ctx.save();
    for (const point of shape.points) {
      const seed = point.seed + seedBase * 819;
      const fromX = point.x + (random(seed + 1) - .5) * width * .06;
      const fromY = point.y + (random(seed + 2) - .5) * height * .06;
      const drift = Math.sin(t * .7 + seed) * (1 - form) * 9;
      const angle = random(seed + 3) * TAU;
      const scatter = dissolve*dissolve * (14 + random(seed + 4) * 48);
      const x = fromX + (point.x - fromX) * form + drift + Math.cos(angle) * scatter;
      const y = fromY + (point.y - fromY) * form + drift * .55 + Math.sin(angle) * scatter;
      const alpha = clamp(options.alpha * (.25 + .75 * form) * (1 - dissolve), 0, 1);
      if (alpha < .015 || x < -glyphW || x > width + glyphW || y < -glyphH || y > height + glyphH) continue;
      ctx.globalAlpha = alpha;
      ctx.drawImage(atlas, point.mark * tileW, point.shade * tileH, tileW, tileH,
        x - glyphW * .5, y - glyphH * .5, glyphW, glyphH);
    }
    ctx.restore();
  }

  let elapsed = 0, last = 0, frame = 0;
  let started = false, trackRunning = false, forcedTime = null;
  const timeline = () => forcedTime !== null ? forcedTime : trackRunning ? audio.currentTime : elapsed;
  const storyTime = () => Math.max(0, timeline());

  const chapter=new URLSearchParams(location.search).get('chapter'); const previewStart=chapter==='portrait'?122:chapter==='solar'?177:chapter==='winter'?97.4:0;
  let introSeen=false;
  async function prologue(){
    introSeen=true;
    startScreen.hidden=true;
    // Prime the media element inside the original tap for mobile browsers.
    audio.muted=true;
    audio.play().catch(()=>{});
    audio.pause();
    const line=document.createElement('p');
    line.id='prologue';
    const phrase='Помнишь, я говорил тебе, что я дурак?';
    line.setAttribute('aria-label',phrase);
    const typed=document.createElement('span'),rest=document.createElement('span');
    rest.style.visibility='hidden';
    const wrap=document.createElement('div');wrap.append(typed,rest);line.append(wrap);
    document.querySelector('.card').append(line);
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const taps=[0, 0.086, 0.193, 0.278, 0.39, 0.516, 0.626, 0.756, 1.166, 1.256, 1.394, 1.484, 1.566, 1.707, 1.831, 1.935, 2.083, 2.196, 2.327, 2.417, 2.531, 2.632, 2.711, 2.808, 3.218, 3.308, 3.394, 3.502, 3.618, 3.708, 3.84, 3.93, 4.034, 4.179, 4.258, 4.37, 4.468];
    const typing=new Audio('assets/typing.wav');
    let silent=false;
    const began=performance.now();
    typing.play().catch(()=>silent=true);
    for(let i=0;i<phrase.length;i++){
      while((silent?(performance.now()-began)/1000:typing.currentTime)<taps[i]){
        if(typing.error||typing.ended||performance.now()-began>7000)silent=true;
        await new Promise(requestAnimationFrame);
      }
      typed.textContent=phrase.slice(0,i+1);
      rest.textContent=phrase.slice(i+1);
    }
    await wait(1250);
    line.style.opacity=0;
    await wait(640);
    line.remove();
    audio.currentTime=0;
    audio.muted=false;
    startStory();
  }
  function startStory(playAudio = true) {
    if (started) return;
    started = true;
    startScreen.hidden = true;
    scene.hidden = false;
    resize();
    last = 0;
    if (playAudio) {

      trackRunning = true;
      const resume=audio.paused && audio.currentTime>previewStart && !audio.ended;
      if(!resume){try {audio.currentTime=previewStart;} catch {}}
      if(audio.error)audio.load();
      audio.play().catch(retryPlayback);
    }

    render();
  }
  function retryPlayback(){
    if(!started||forcedTime!==null||audio.ended)return;
    started=trackRunning=false;
    startScreen.hidden=false;
    scene.hidden=true;
    startButton.lastElementChild.textContent=audio.error?'Попробовать ещё раз':'Продолжить историю';
  }
  audio.addEventListener('error',retryPlayback);
  audio.addEventListener('pause',retryPlayback);
  const film=document.querySelector('#film');
  let inFilm=false;
  function prepareFilm(){
    if(!film.src){
      film.preload='auto';
      film.src='assets/mellfor-fade.mp4';
    }
  }
  function showFilmAction(){
    if(!inFilm||film.ended)return;
    startButton.lastElementChild.textContent=film.ended?'Посмотреть финал ещё раз':
      film.error?'Попробовать ещё раз':'Продолжить историю';
    startScreen.hidden=false;
  }
  // Match the spiral to the moving galaxy in the film. The audio starts at frame zero.
  const spiral=new Image();
  spiral.src='assets/spiral.webp';
  let approach=0,bridgeFrame;
  function spiralAt(x,y,size,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const w=spiral.naturalWidth,h=spiral.naturalHeight;
    ctx.drawImage(spiral,0,h*.15,w,h*.55,-size*.49,-size*.49,size,size*h*.55/w);
    ctx.restore();
  }
  function revealPhone(){
    if(!spiral.naturalWidth||film.currentTime>=2.83){
      film.style.transition='none';
      film.classList.add('visible');
      return;
    }
    const t=film.currentTime;
    const w=Math.min(width,height*9/16),h=w*16/9;
    const p=ease(.48,2.7,t),mixIn=ease(2.32,2.62,t);
    ctx.save();
    ctx.fillStyle='black';ctx.fillRect(0,0,width,height);
    const initial=Math.min(width,height*1.09)*.49;
    const size=mix(initial,w*.99,ease(.38,2.14,t))-w*.88*Math.max(0,t-2.15);
    ctx.globalCompositeOperation='screen';
    spiralAt(width*.5-w*.018*p,mix(height*.555,height*.5-h*.086,p),size,-.12*(1-p));
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=mixIn;
    ctx.drawImage(film,(width-w)/2,(height-h)/2,w,h);
    ctx.restore();
    bridgeFrame=requestAnimationFrame(revealPhone);
  }

  function playFilm(){
    inFilm=true;
    prepareFilm();
    startScreen.hidden=true;
    film.hidden=false;
    if(film.error)film.load();
    if(film.ended)film.currentTime=0;
    film.play().catch(showFilmAction);
  }
  film.addEventListener('playing',()=>{
    startScreen.hidden=true;
    cancelAnimationFrame(bridgeFrame);
    revealPhone();
  });
  film.addEventListener('click',()=>film.paused?playFilm():film.pause());
  film.addEventListener('pause',showFilmAction);
  film.addEventListener('ended',()=>{
    document.querySelector('#start-screen').hidden=true;
    film.hidden=true;
    window.Meadow.begin();
  });
  film.addEventListener('error',showFilmAction);
  const meadowPreview=new URLSearchParams(location.search).get('chapter')==='field';
  if(meadowPreview)startButton.lastElementChild.textContent='Открыть цветочное поле';
  startButton.addEventListener('click', () => meadowPreview?(
    startScreen.hidden=true,window.Meadow.begin()
  ):inFilm?playFilm():!chapter&&!introSeen?prologue():startStory(true));
  const closing = document.querySelector('#closing');
  let yaw = 0, pitch = .94, spin = 0, idle = 3, pointer = null, px, py, stamp;
  const radius = () => Math.min(width * .29, height * .214);
  scene.addEventListener('pointerdown', e => {
    if (approach>0 || pointer !== null || !canTurn(storyTime()) || e.button !== 0) return;
    tapX=e.clientX;tapY=e.clientY;pointer = e.pointerId; px=e.clientX; py=e.clientY; stamp=e.timeStamp;
    spin=idle=0;
    scene.setPointerCapture(pointer);
  });
  scene.addEventListener('pointermove', e => {
    if (pointer !== e.pointerId) return;
    const dx=(e.clientX-px)/radius();
    yaw+=dx;
    pitch=clamp(pitch+(e.clientY-py)/radius(), .09, 1.55);
    spin=clamp(.45*spin+.55*dx*1000/Math.max(9,e.timeStamp-stamp),-3,3);
    px=e.clientX; py=e.clientY; stamp=e.timeStamp;
    if(forcedTime!==null)render();
  });
  function release(e) {
    if(pointer!==e.pointerId) return;
    if(e.type==='pointerup'&&storyTime()>=189&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<8)pickWorld(e.clientX,e.clientY);
    pointer=null;
    if(e.timeStamp-stamp>75 || e.type==='pointercancel') spin=0;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) scene.addEventListener(name,release);

  // Store a closed and an open position for every sample of the curved surfaces.
  const cloud=[];
  const {sin,cos,PI}=Math;
  function layer(count, R, H, spread, phase, green=false) {
    for(let j=0;j<count;j++){
      const a=phase+TAU*j/count, size=R*(.95+.1*random(a+7));
      const N=Math.ceil(77*R+12), M=Math.ceil(42*R*spread+5);
      for(let i=1;i<=N;i++) for(let k=-M;k<=M;k++){
        const v=i/N,u=k/M,q=Math.abs(u), seed=cloud.length, grain=random(seed);
        let b,r,z,light;
        if(green){
          const w=Math.pow(sin(PI*v),.73);
          b=a+Math.atan2(spread*w*u,v)+.15*v;
          r=size*Math.hypot(v,spread*w*u);
          z=-.52+H*v+.13*w*q*q+.05*sin(3*a+5*v)*v+.06*v**6;
          const vein=q<.045 || Math.abs(sin(PI*(v-.24*q)*7))<.12;
          light=1+2.6*v+1.5*u+grain*1.3+(vein?2:0)+(q>.96?1:0);
        }else{
          b=a+spread*u*(.64+.36*sin(v*2))+.48*v;
          r=size*(.1+.9*v**1.55)*(1-.29*u*u)+.07*v**7;
          z=-.49+(H+.49)*sin(1.86*v)-.17*q*q*v+.12*u*v+.035*sin(6*u+a)*v**4-.07*v**9;
          light=1+3*v+1.6*u+grain*2+8*v**13-2*q*q;
        }
        const closed=green?.11*r:(.08+.26*sin(v*2.7))*Math.min(1,R*2.5);
        cloud.push([cos(b),sin(b),closed,r-closed,green?-.52:-.49+v,z,light,green,Math.floor(random(seed+33)*(green?6:8)),v**3,j+phase]);
      }
    }
  }
  layer(8,1.51,.06,.31,.16,true);
  layer(7,1.23,.32,.31,.59,true);
  layer(6,1,.22,.85,.25);
  layer(5,.79,.43,.98,.85);
  layer(5,.59,.56,.97,.18);
  layer(4,.41,.64,1.14,.86);
  layer(3,.25,.68,1.49,.22);
  layer(3,.12,.7,1.5,.87);
  const mesh=new Float32Array(cloud.length*11);
  for(let i=0;i<cloud.length;i++)mesh.set(cloud[i],i*11);
  const pointCount=cloud.length;
  cloud.length=0;
  // Render the visible grid into one bitmap instead of issuing thousands
  // of small draw calls per frame on software and mobile GPUs.
  const roseBuffer=document.createElement('canvas'),roseCtx=roseBuffer.getContext('2d');
  const pixelTiles=[];
  const tex=document.createElement('canvas');tex.width=tex.height=8;
  const tc=tex.getContext('2d',{willReadFrequently:true});
  for(let n=0;n<27*8;n++){
    tc.clearRect(0,0,8,8);
    tc.drawImage(cells,n%8*20+5,Math.floor(n/8)*24+7,10,10,0,0,8,8);
    pixelTiles.push(new Uint32Array(tc.getImageData(0,0,8,8).data.buffer));
  }
  let bitmap,pixels;
  function paintGrid(cx,cy,R){
    const x0=Math.max(0,Math.floor((cx-R*1.72)/step)),y0=Math.max(0,Math.floor((cy-R*1.85)/step));
    const x1=Math.min(cols,Math.ceil((cx+R*1.72)/step)),y1=Math.min(rows,Math.ceil((cy+R*1.85)/step));
    const w=8*(x1-x0),h=8*(y1-y0);
    if(w<1||h<1)return;
    if(!bitmap||bitmap.width!==w||bitmap.height!==h){
      roseBuffer.width=w;roseBuffer.height=h;
      bitmap=roseCtx.createImageData(w,h);
      pixels=new Uint32Array(bitmap.data.buffer);
    }
    pixels.fill(0);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const k=y*cols+x;
      if(depth[k]===-20)continue;
      const src=pixelTiles[8*shades[k]+marks[k]];
      let a=((y-y0)*w+x-x0)*8;
      for(let j=0;j<64;j+=8,a+=w){
        pixels[a]=src[j];pixels[a+1]=src[j+1];pixels[a+2]=src[j+2];pixels[a+3]=src[j+3];
        pixels[a+4]=src[j+4];pixels[a+5]=src[j+5];pixels[a+6]=src[j+6];pixels[a+7]=src[j+7];
      }
    }
    roseCtx.putImageData(bitmap,0,0);
    ctx.drawImage(roseBuffer,x0*step,y0*step,w*step/8,h*step/8);
  }
  function drawFlower(t,bloom){
    const R=radius(), cx=width/2, cy=height*.54, sy=sin(yaw),cyaw=cos(yaw),sp=sin(pitch),cp=cos(pitch);
    const leaves=smooth((t-flowerStart)/1.8);
    const scale=R*(.16+.84*smooth((t-flowerStart)/2.15));
    const frost=ease(104,114,t)*(1-ease(119,121.5,t));
    const flex=[];
    if(frost)for(let k=0;k<8;k++)flex.push(frost*(.034*sin(2.1*t+k)+.02*sin(3.47*t+1.6*k)-.026));
    const landed=[];
    depth.fill(-20);
    for(let i=0;i<pointCount;i++){
      const g=mesh[i*11+7], f=g?leaves:bloom;
      const r=(mesh[i*11+2]+f*mesh[i*11+3])*scale, h=(mesh[i*11+4]+f*(mesh[i*11+5]-mesh[i*11+4]))*scale;
      const shift=frost?mesh[i*11+9]*scale*flex[Math.floor(mesh[i*11+10])]:0;
      const x=(mesh[i*11+0]*cyaw-mesh[i*11+1]*sy), y=(mesh[i*11+0]*sy+mesh[i*11+1]*cyaw);
      const ix=Math.floor((cx+x*r)/step),iy=Math.floor((cy+y*r*sp-h*cp-shift)/step);
      const d=(y*r*cp+h*sp)/R, k=iy*cols+ix;
      if(t>102&&t<121.5&&!g&&mesh[i*11+9]>.53&&i%47===0){
        const hit=105.2+Math.sqrt(random(i+70))*14;
        if(t>hit-4.3)landed.push([k,d,hit,i]);
      }
      if(d<=depth[k]) continue;
      depth[k]=d;
      shades[k]=clamp(Math.round(mesh[i*11+6]-x*1.7-y*.75),0,g?10:15)+(g?16:0);
      marks[k]=mesh[i*11+8];
    }
    ctx.save();
    const fade=smooth((t-flowerStart)/.65)*(1-ease(117.2,120.8,t)+ease(185.82,188.4,t));
    ctx.globalAlpha=fade;
    const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,1.65*scale);
    halo.addColorStop(0,'#a3004945'); halo.addColorStop(1,'#72002600');
    ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
    paintGrid(cx,cy,R);
    for(const [k,d,hit,i] of landed){
      const a=t-hit,fall=Math.max(0,-a);
      if(a>=0&&depth[k]>d+.08)continue;
      const x=(k%cols+.5)*step+Math.sin(2*fall+i)*11*fall;
      const y=(Math.floor(k/cols)+.5)*step-fall*height*.22;
      ctx.globalAlpha=fade*ease(-4.3,-3,a)*(.57+.36*random(i));
      ctx.fillStyle='#f1f7ff';ctx.beginPath();
      ctx.arc(x,y,(1.05+random(i+1)*1.23)*(1+.45*Math.exp(-a*a*85)),0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  // Illustrations use a shared 400-unit stage. Sample the curves once for the moving glyphs.
  const paths=new Map();
  function trace(d,progress,color,weight=1) {
    if(!paths.has(d)){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      const len=path.getTotalLength(), samples=[];
      for(let i=0;i<len;i+=4) samples.push(path.getPointAtLength(i));
      paths.set(d,{len,samples,line:new Path2D(d)});
    }
    const {len,samples,line}=paths.get(d);
    ctx.save();
    ctx.strokeStyle=color;ctx.lineWidth=weight;
    ctx.setLineDash([len*progress,len+1]);
    ctx.stroke(line);
    for(let i=0;i<samples.length*progress;i++){
      const {x,y}=samples[i];
      ctx.drawImage(atlas,i%8*16,(9+i%7)*20,16,20,x-3,y-4,6,8);
    }
    ctx.restore();
  }
  function shine(x,y,r,color){
    const glow=ctx.createRadialGradient(x,y,0,x,y,r*3);
    glow.addColorStop(0,color);glow.addColorStop(.24,color+'55');glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;ctx.fillRect(x-3*r,y-3*r,6*r,6*r);
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    ctx.fillStyle='#fffaed';
    ctx.fill(new Path2D('M0 -1 Q.04 -.05 .76 0 Q.04 .05 0 1 Q-.04 .05 -.76 0 Q-.04 -.05 0 -1'));
    ctx.restore();
  }
  function thread(point,color,progress=1,density=1){
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.lineCap="round";ctx.lineJoin="round";
    if(density>.35){ctx.shadowColor=color;ctx.shadowBlur=6;}
    ctx.beginPath();
    for(let i=0;i<=180*progress;i++) ctx.lineTo(...point(i/180));
    ctx.stroke();ctx.restore();
    ctx.save();ctx.globalAlpha*=density;
    for(let i=0;i<100*progress;i+=density<.2?3:1){
      const [x,y]=point(i/100);
      ctx.drawImage(atlas,i%8*16,(7+i%8)*20,16,20,x-4,y-5,8,10);
    }
    ctx.restore();
  }
  const dust=Array.from({length:520},(_,i)=>[random(3*i),random(3*i+1),random(3*i+2)]);
  const mix=(a,b,f)=>a+(b-a)*f;
  const ease=(a,b,t)=>smooth((t-a)/(b-a));
  function opacity(f,draw){
    if(f<=0)return;
    ctx.save();ctx.globalAlpha*=Math.min(1,f);draw();ctx.restore();
  }
  function haze(x,y,rx,ry,col){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function line(d,color,w=1){
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.stroke(typeof d==='string'?new Path2D(d):d);
  }
  // Fade a continuous ribbon along the actual history of a moving point.
  function ribbon(position,time,life,color,thickness=1){
    const points=[],N=90;
    for(let i=0;i<=N;i++)points.push(position(time-life*(1-i/N)));
    function band(size,alpha){
      const shape=new Path2D(),right=[];
      for(let i=0;i<=N;i++){
        const a=points[Math.max(0,i-1)],b=points[Math.min(N,i+1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],f=size*(i/N)**1.5/Math.max(.00001,Math.hypot(dx,dy));
        const [x,y]=points[i];
        shape.lineTo(x-dy*f,y+dx*f);right.push([x+dy*f,y-dx*f]);
      }
      for(let i=N;i>=0;i--)shape.lineTo(...right[i]);
      shape.closePath();ctx.fillStyle=color+alpha;ctx.fill(shape);
    }
    band(thickness*4,'13');band(thickness*1.9,'37');band(thickness*.68,'ef');
  }
  function opening(u){
    const arrive=ease(.03,2.77,u),leave=ease(5.47,7.88,u);
    const flight=s=>{
      const a=ease(-.35,2.77,s),b=ease(5.47,7.88,s);
      return [-224*(1-a)+132*b, -156*(1-a)+45*sin(PI*a)-32*b+23*sin(PI*b)];
    };
    const [x,y]=flight(u);
    haze(x,y,182,132,'#ff93491e');
    ribbon(flight,u,1.96,gold,2.25);
    for(let j=0;j<320&&u<6.85;j++){
      const [a,b,c]=dust[j],age=a*2.15,[px,py]=flight(u-age);
      const f=1-ease(2.4,4.7,u-age);
      ctx.fillStyle=j%3?'#ffcfa5':'#ffd7fa';
      opacity((1-a)*f,()=>{
        ctx.fillRect(px+(b-.5)*a*107,py+(c-.5)*a*77+age*9,1.8-1.3*a,1.8-1.3*a);
      });
    }
    const grow=ease(1.48,3.35,u)*(1-leave);
    at(x,y,-.13+.56*(1-arrive)+.14*sin(u*1.25),.04+.96*grow,()=>{
      const tilt=.26*sin(1.58*u)+.58*(1-arrive);
      const ring=(v,r)=>[r*cos(TAU*v),.34*r*sin(TAU*v)];
      for(let i=0;i<2;i++)at(0,0,i?.46:-.46,1,()=>{
        const r=139-i*17;
        ctx.beginPath();ctx.ellipse(0,0,r,r*.34,0,0,TAU);
        ctx.strokeStyle=i?'#ffa98966':'#ffce9888';ctx.lineWidth=.68;ctx.stroke();
        for(let k=0;k<65;k++){
          const [sx,sy]=ring(k/65+.024*u,r);
          ctx.fillStyle='#ffce9d94';ctx.fillRect(sx,sy,1,1);
        }
        shine(...ring((i?-.112:.144)*u+i*.46,r),6,i?rose:gold);
      });
      const verts=Array.from({length:10},(_,i)=>{
        const a=i*PI/5-PI/2,r=i%2?46:107;
        return [r*cos(a)*cos(tilt),r*sin(a)];
      });
      const apex=[31*sin(tilt),5*cos(1.7*u)];
      for(let i=0;i<10;i++){
        const a=verts[i],b=verts[(i+1)%10],val=.5+.5*cos(.7*i+1.5*u);
        const triangle=new Path2D();
        triangle.moveTo(...apex);triangle.lineTo(...a);triangle.lineTo(...b);triangle.closePath();
        const g=ctx.createLinearGradient(...apex,...a);
        g.addColorStop(0,i%2?'#ff8b38ae':'#fff7bcd0');
        g.addColorStop(.58,i%2?'#9333494f':'#e4823962');
        g.addColorStop(1,i%2?'#fd955062':'#fffabdd9');
        ctx.fillStyle=g;ctx.fill(triangle);line(triangle,'#ffdb9cba',.72);
        ctx.save();ctx.clip(triangle);
        ctx.fillStyle=i%2?'#ffb896':'#ffe6ae';ctx.globalAlpha*=.61+.32*val;
        ctx.drawImage(goldCode,-112,-112,224,224);ctx.restore();
      }
      for(let i=0;i<10;i+=2)shine(...verts[i],4+4*(1+sin(u*3+i)),gold);
      shine(...apex,15,'#ffd688');
    });
    shine(x,y,13*(1-grow)+5+15*Math.exp(-((u-2.42)**2)*9),gold);
    for(let i=0;i<190;i++){
      const [a,b,c]=dust[i],p=ease(2.15+.45*c,5.6+1.4*c,u),r=p*(80+a*125);
      if(!p||p===1)continue;
      opacity(sin(PI*p)*.84,()=>{
        ctx.drawImage(atlas,i%8*16,(7+i%9)*20,16,20,r*cos(b*TAU),r*sin(b*TAU)*.73,5,7);
      });
    }
  }
  const goldCode=document.createElement('canvas');
  goldCode.width=goldCode.height=672;
  {
    const c=goldCode.getContext('2d');c.font='bold 11px Consolas, monospace';
    for(let j=0;j<672;j+=11)for(let i=0;i<672;i+=8){
      const v=random(i+691*j);c.fillStyle=v>.73?'#fffbd9':v>.4?'#ffce81':'#ff905f';
      c.fillText('010#8*+.'[Math.floor(v*8)],i,j);
    }
  }
  // Render the code mesh once per silhouette. Screen-space transforms stay subpixel accurate.
  const textiles=new Map();
  const fabrics=new Map();
  function fabric(tint,seed){
    const key=tint+seed;
    if(fabrics.has(key))return fabrics.get(key);
    const tile=document.createElement('canvas');
    tile.width=384;tile.height=384;
    const c=tile.getContext('2d');
    c.font='bold 11px Consolas, monospace';
    for(let y=10;y<=384;y+=12)for(let x=0;x<384;x+=8){
      const n=random(y*415+x+seed);
      c.globalAlpha=.22+.65*(.45*n+.55*(.5+.5*cos(.021*x+.016*y+seed+sin(y*.02))));
      c.fillStyle=n>.89?'#fff5de':tint;c.fillText('01+8*:.#'[Math.floor(n*8)],x,y);
    }
    fabrics.set(key,tile);return tile;
  }
  function silk(d,tint,seed=1){
    const key=d+tint+seed;
    if(!textiles.has(key)){
      const tile=document.createElement('canvas'),s=3;
      tile.width=360*s;tile.height=280*s;
      const c=tile.getContext('2d'),path=new Path2D(d);
      c.scale(s,s);c.translate(180,140);
      c.save();c.clip(path);
      const grad=c.createLinearGradient(-70,-92,80,87);
      grad.addColorStop(0,tint+'67');grad.addColorStop(.47,tint+'11');grad.addColorStop(1,tint+'44');
      c.fillStyle=grad;c.fillRect(-180,-140,360,280);
      c.setTransform(1,0,0,1,0,0);
      c.fillStyle=c.createPattern(fabric(tint,seed),'repeat');
      c.fillRect(0,0,tile.width,tile.height);
      c.restore();c.lineWidth=.85;c.strokeStyle=tint;c.stroke(path);
      textiles.set(key,tile);
    }
    ctx.drawImage(textiles.get(key),-180,-140,360,280);
  }
  const gold='#ffcb86',rose='#ff709e',ice='#89dbff',lilac='#bd9aff';
  // Spread the raster work over idle frames before the first cue.
  const queue=[[ice,3],[lilac,1],[gold,1],[ice,1],[rose,1],['#ff99bd',1],['#ffacbd',3]];
  function prepare(){
    const next=queue.shift();
    if(next)fabric(...next);
    if(queue.length)requestAnimationFrame(prepare);
  }
  requestAnimationFrame(prepare);
  function at(x,y,r,z,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(z,z);draw();ctx.restore();
  }
  function sparks(path,p,color,r=10){
    for(let i=22;i>=0;i--){
      const v=Math.max(0,p-i*.008),[x,y]=path(v);
      if(i===0)shine(x,y,r,color);
      else {
        ctx.fillStyle=color;ctx.save();ctx.globalAlpha*=1-i/23;
        ctx.fillRect(x-1,y-1,2,2);ctx.restore();
      }
    }
  }
  function butterfly(u){
    const open=ease(0,1.98,u),depart=ease(4.05,6.91,u);
    function flight(s){
      const f=ease(4.05,6.91,s),a=ease(0,1.98,s);
      return [14.8*f+sin(PI*f)*103+(1-f)*a*12*sin(s*1.6),
              96.5*f-87*sin(PI*f)+(1-f)*a*9*cos(s*2.15)];
    }
    const [x,y]=flight(u),z=(.025+.97*open)*(1-.98*depart);
    const beat=4.3*u+.38*sin(2.4*u)+5.5*depart;
    if(depart>0)opacity(sin(PI*depart),()=>ribbon(flight,u,1.15,ice,1.36));
    at(x,y,.115*sin(u*1.44)+.44*sin(TAU*depart),z,()=>{
      haze(0,0,160,119,'#644b9d36');
      for(const side of [-1,1]){
        ctx.save();
        const flap=1.07-.94*open+.39*(1-cos(beat-.8))+.057*side*sin(beat);
        ctx.transform(side*cos(flap),-.13*sin(flap),0,1,0,0);
        ctx.save();ctx.rotate(.09*sin(beat-.62));
        silk('M3 9 C33 1 101 -12 95 33 C91 62 68 66 64 92 L57 78 Q9 86 3 9Z',lilac);
        trace('M9 10 Q51 17 89 47 M9 10 Q34 43 58 76 M9 10 Q36 39 73 59',open,'#eed0ff',.4);
        for(let i=0;i<5;i++){
          line('M'+(42+i*5)+' 39 q8 -17 14 2 q-7 12 -14 -2','#ffcef74a',.6);
        }
        shine(57,41,7,rose);ctx.restore();
        silk('M4 10 C8 -34 55 -88 137 -99 Q152 -99 124 -51 Q119 -28 107 -17 Q99 15 4 10Z',ice,3);
        for(const [i,d] of ['M4 8 Q57 -44 133 -94','M8 6 Q76 -24 117 -41','M12 7 Q51 3 105 -15','M57 -41 Q75 -64 78 -81','M75 -29 Q86 -50 107 -68'].entries())trace(d,open,i%2?ice:'#fff1d599',.46);
        for(let i=0;i<9;i++)shine(117-i*10,-71+12*i-.49*i*i,1.6+i%3,'#b3dcff');
        ctx.restore();
        ctx.save();ctx.scale(side,1);trace('M4 -16 Q11 -40 28 -43',open,gold,.6);ctx.restore();
      }
      silk('M0 -21 Q8 -15 0 46 Q-8 -15 0 -21Z',gold);
    });
    shine(x,y,5+7*(1-open+depart),gold);
  }

  // The same grain leaves the top bed, falls through the neck, and lands in the lower bed.
  const grains=[];
  for(let row=0;row<34;row++){
    const y=6+row*2.32,w=3+46*ease(5,64,y);
    for(let i=-Math.floor(w/2.95);i<=Math.floor(w/2.95);i++){
      const n=grains.length;
      grains.push({x:i*2.95+random(n)*.65,y:y+random(n*11),n});
    }
  }
  grains.sort((a,b)=>a.y-b.y);
  const bed=grains.map(g=>({...g})).sort((a,b)=>(b.y-.57*Math.abs(b.x))-(a.y-.57*Math.abs(a.x)));
  grains.forEach((g,i)=>{g.target=bed[i];g.start=1.4+3.46*i/grains.length;});
  function hourglass(u){
    const born=ease(0,1.65,u),release=ease(5.23,6.95,u);
    const r=-.25*(1-born)+.085*sin(PI*born);
    at(0,0,r,.63+.45*born,()=>{
      haze(0,-29,115,133,'#a0653525');
      opacity(born*(1-release),()=>{
        for(const sign of [-1,1]){
          ctx.save();ctx.scale(1,sign);
          const vessel='M-53 -83 C-53 -20 -6 -22 -4 0 L4 0 C6 -22 53 -20 53 -83Z';
          const glass=ctx.createLinearGradient(-53,0,53,0);
          ['#91d5fb75','#6381ad17','#ffcaa213','#adbbff06','#bbdef745'].forEach((v,i)=>glass.addColorStop(i/4,v));
          ctx.fillStyle=glass;ctx.fill(new Path2D(vessel));
          line(vessel,'#ffe7c0bc',.82);
          line('M-46 -76 Q-43 -38 -24 -26 M46 -67 Q43 -50 38 -44','#fff7deae',1.45);
          line('M-67 -89 H67 M-61 -85 H61 M-61 -94 H61',gold,1.3);
          line('M-68 -89 Q0 -98 68 -89 Q0 -80 -68 -89Z','#ffde997a',.72);
          for(let i=-13;i<=13;i++)ctx.drawImage(atlas,Math.abs(i)%8*16,13*20,16,20,i*4.5-3,-93,6,8);
          line('M-61 -84 V0 M61 -84 V0','#fecf9179',.8);
          for(const s of [-1,1]){
            ctx.fillStyle=gold;ctx.fillRect(s*61-1.6,-85,3.2,7);
            shine(s*61,-87,4,gold);
          }
          ctx.restore();
        }
      });
      const pour=ease(1.38,4.92,u);
      for(const g of grains){
        const {x,y,n,target}=g;
        const drop=clamp((u-g.start)/.48,0,1);
        // Keep the remaining bed against the neck as the free surface falls.
        const level=clamp((g.start-Math.max(1.4,u))/3.46,0,1);
        const pos=level*(grains.length-1),lo=Math.floor(pos);
        const high=Math.min(y,mix(grains[lo].y,grains[Math.min(grains.length-1,lo+1)].y,pos-lo));
        const wall=3+46*ease(5,64,high);
        const neck=ease(0,.026,level);
        const q=ease(.05+.35*random(n),1.35,u);
        const a=n*2.4,dist=38+random(n+1)*29;
        let gx=mix(dist*cos(a),x*wall/(3+46*ease(5,64,y))*neck+target.x*drop**3,q);
        let gy=mix(dist*sin(a),-mix(4,high,neck)+(target.y+4)*drop**2,q);
        const f=ease(5.14+.48*random(n),6.49,u);
        gx*=1-f;gy=mix(gy,-31,f);
        ctx.drawImage(goldCode,(n*8)%640,Math.floor(n/5)*11%638,9,13,gx-1.45,gy-1.85,3.1,4.2);
      }
      shine(0,-4,3+6*sin(PI*pour),gold);
    });
  }
  // Light from the folded letter rises above the same river as the city.
  function lantern(x,y,z,lean,u){
    at(x,y,lean,z,()=>{
      const flame=1+.045*sin(u*8.4)+.036*sin(u*15.3);
      haze(0,0,124*flame,138*flame,'#ff713742');
      const body=new Path2D('M-34 74 C-43 47 -69 -18 -54 -76 Q-51 -91 0 -94 Q51 -91 54 -76 C69 -18 43 47 34 74 Q0 84 -34 74Z');
      ctx.save();ctx.clip(body);
      const paper=ctx.createRadialGradient(0,54,4,0,18,119);
      for(const [p,c] of [[0,'#fffbc1'],[.25,'#ffc056'],[.48,'#ec6126'],[.74,'#b42525'],[1,'#44132c']])paper.addColorStop(p,c);
      ctx.fillStyle=paper;ctx.fillRect(-65,-100,130,185);
      ctx.globalCompositeOperation='source-over';
      for(let j=-4;j<4;j++){
        const side=j<0?-1:1;
        const shade=ctx.createLinearGradient(j*14,0,j*14+14,0);
        shade.addColorStop(0,side<0?'#41062665':'#fff79f26');
        shade.addColorStop(1,side<0?'#fff79f26':'#41062665');
        ctx.fillStyle=shade;ctx.fillRect(j*14,-94,14,174);
      }
      opacity(.58,()=>ctx.drawImage(goldCode,-93,-94,186,186));
      for(let j=-3;j<=3;j++){
        const a=j/3;
        const p=new Path2D();p.moveTo(a*49,-93);
        p.bezierCurveTo(a*72,-45,a*45,52,a*32,77);
        line(p,'#ffca7277',.77);
      }
      for(let i=0;i<11;i++){
        const h=-81+i*14;
        line('M-66 '+h+' q66 '+(-13+i*2.35)+' 132 0','#fff39b50',.58);
      }
      ctx.globalCompositeOperation='lighter';
      haze(0,42,51*flame,75,'#ff93388a');
      ctx.restore();
      line(body,'#ffbf6e',1);
      const base=new Path2D();base.ellipse(0,74,34,6.8,0,0,TAU);
      ctx.fillStyle='#8c2918';ctx.fill(base);line(base,'#ffde87',1.7);
      line('M-33 74 Q0 94 33 74 M0 74 L0 88','#ffba62',.85);
      shine(0,75,7*flame,gold);
      if(z>.32){
        const lift=ease(.66,2.4,u);
        opacity(lift,()=>{
          for(let j=0;j<7;j++){
            const a=j*TAU/7;
            shine(23*cos(a),-19+23*sin(a),2.3,'#ffcca9');
          }
          shine(0,-19,17,'#ffe370');
        });
      }
    });
  }
  function lanternFlight(u){
    const rise=ease(.48,2.32,u),far=ease(2.94,6.33,u);
    const x=-64*(1-rise)+130*far+9*sin(1.7*u)*rise*(1-far);
    const y=5-30*(1-rise)-69*far+5*sin(2.22*u)*rise*(1-far);
    for(let i=1;i<=12;i++){
      const [a,b,c]=dust[i+100],v=ease(.91+b*1.52,6.9,u);
      const px=(i%2?1:-1)*(91+a*103)+14*sin(u*.8+i);
      opacity(.75*v,()=>lantern(px,128-v*(168+124*c),.048+.073*b,.12*sin(i+u),u+i));
    }
    const size=(.06+.96*rise)*(1-.968*far);
    lantern(x,y,size,.1*sin(1.63*u)-.18*(1-rise),u);
    for(let j=0;j<38;j++){
      const [a,b,c]=dust[30+j],age=(u*.46+a)%1;
      opacity(size*sin(PI*age)*.84,()=>{
        ctx.fillStyle=gold;
        ctx.fillRect(x+size*(b-.5)*(28+120*age),y+size*(74+age*(46+c*36)),1.54,1.56);
      });
    }
  }

  // A single horizon is shared by the tear, the sunrise and the swans.
  const lakeCanvas=document.createElement('canvas');
  function lake(u){
    const unit=Math.min(width/410,height/545),half=width/(2*unit)+16;
    const px=Math.min(2.25,4096/(2*half)),W=Math.ceil(half*2*px),H=Math.ceil(210*px);
    if(lakeCanvas.width!==W||lakeCanvas.height!==H){lakeCanvas.width=W;lakeCanvas.height=H;}
    const c=lakeCanvas.getContext('2d'),dawn=ease(1.89,3.45,u),night=ease(5.62,11.38,u);
    const light=dawn*(1-night*.9),horizon=21;
    c.setTransform(px,0,0,px,W/2,H);c.clearRect(-half-2,-212,half*2+4,216);
    const sky=c.createLinearGradient(0,-210,0,0);
    for(const [k,v] of [[0,'#15133700'],[.25,'#27174f53'],[.6,'#482769cd'],[1,'#ac6096']])sky.addColorStop(k,v);
    c.fillStyle=sky;c.fillRect(-half,-210,2*half,210);
    const glow=c.createRadialGradient(0,-12,1,0,-12,208);
    glow.addColorStop(0,'#fff2ad');glow.addColorStop(.26,'#ff9b65');glow.addColorStop(.62,'#fe6c7669');glow.addColorStop(1,'#fd689000');
    c.globalAlpha=light;c.fillStyle=glow;c.fillRect(-half,-210,2*half,210);
    const sunY=39-89*ease(1.78,3.62,u)+27*ease(10.24,11.86,u);
    c.globalAlpha=1;
    const sun=c.createLinearGradient(0,sunY-36,0,sunY+35);
    sun.addColorStop(0,'#fffcdc');sun.addColorStop(.65,'#ffca74');sun.addColorStop(1,'#ff8752');
    c.save();c.beginPath();c.arc(0,sunY,36,0,TAU);c.clip();c.fillStyle=sun;c.fillRect(-36,sunY-37,72,74);
    c.globalAlpha=.5;c.drawImage(goldCode,-36,sunY-36,72,72);c.restore();
    for(let i=0;i<41;i++){
      const [a,b,h]=dust[i+80];
      const x=(a-.5)*650+u*(1+h*1.4),y=-b*122;
      c.fillStyle='#ffddb43b';c.fillRect(x,y,h*61,.37+h*.87);
    }
    for(let l=0;l<3;l++){
      c.beginPath();c.moveTo(-half,0);
      const drift=(l+1)*u*1.45;
      const ridge=x=>{
        const w=x+drift-l*11;
        return -4-(.23+.77*ease(15,159,Math.abs(w)))*(1-.27*l)*
          (92+25*sin(w*.041+2*l)+12*cos(w*.097)+5*sin(w*.235-l)+2*sin(w*.58));
      };
      for(let i=Math.floor(-half);i<=half+1;i+=2)c.lineTo(i,ridge(i));
      c.lineTo(half,1);c.closePath();
      const rock=c.createLinearGradient(0,-122,0,0);
      rock.addColorStop(0,['#543865','#352549','#161937'][l]);
      rock.addColorStop(1,['#ae6782','#54365f','#241c3d'][l]);
      c.fillStyle=rock;c.fill();
      if(l===2){
        c.fillStyle='#16152f';
        for(let i=Math.floor((-half+drift)/4);i<=(half+drift)/4;i++){
          const x=i*4-drift,y=ridge(x),h=(3+random(i)*15)*ease(34,156,Math.abs(x));
          c.beginPath();c.moveTo(x,y-h);c.lineTo(x-3,y+3);c.lineTo(x+3,y+3);c.fill();
        }
      }
    }
    c.fillStyle='#ffd99470';c.fillRect(-half,-1,half*2,1);
    ctx.save();ctx.globalCompositeOperation='source-over';
    ctx.drawImage(lakeCanvas,-half,horizon-210,half*2,210);
    const water=ctx.createLinearGradient(0,horizon,0,136);
    water.addColorStop(0,'#342349');water.addColorStop(.7,'#19152eb3');water.addColorStop(1,'#15112600');
    ctx.fillStyle=water;ctx.fillRect(-half,horizon,half*2,115);
    const a=ctx.globalAlpha;
    for(let j=0;j<123;j++){
      const wobble=(sin(j*3.13+u*3)+cos(j*.74+u*1.9))*(1+j*.052);
      ctx.globalAlpha=a*(1-j/123)*(.61+.23*sin(j*2.3+u*1.5));
      ctx.drawImage(lakeCanvas,0,H-(1.4+j*1.15)*px,W,1.35*px,-half+wobble,horizon+j*.91,2*half,1.07);
    }
    ctx.restore();
    opacity(dawn,()=>{
      for(let j=0;j<180;j++){
        const [a,b,v]=dust[j],x=(a-.5)*(38+98*b),y=horizon+85*b;
        opacity((1-b)*(.42+.39*sin(2*u+j)),()=>{
          ctx.fillStyle=gold;ctx.fillRect(x,y,1+v*9,.52+v*.63);
        });
      }
    });
    const fall=ease(.42,2.02,u),y=-42+93*fall**2;
    opacity(1-ease(1.79,2.12,u),()=>{
      at(0,y,0,.26+.36*sin(PI*fall)+.18*ease(.08,1.1,u),()=>{
        silk('M0 -72 C-8 -42 -47 -10 -38 21 A39 39 0 0 0 38 21 C47 -10 8 -42 0 -72Z',ice);
        line('M-26 20 Q-32 10 -16 -25','#fff7ff',1.9);shine(-18,24,7,ice);
      });
    });
    const splash=ease(1.87,3.32,u);
    if(splash>0&&splash<1)for(let j=0;j<34;j++){
      const [a,b]=dust[j];
      opacity(1-splash,()=>shine((a-.5)*172*splash,56-4*splash*(1-splash)*(17+50*b),2+2*b,gold));
    }
    for(let j=0;j<5;j++){
      const f=ease(1.87+j*.28,5.06+j*.35,u);
      if(f>0&&f<1)opacity((1-f)**.7,()=>{
        ctx.beginPath();ctx.ellipse(0,56,163*f,26*f,0,0,TAU);
        ctx.strokeStyle='#ffdfad';ctx.lineWidth=1.3*(1-f)+.3;ctx.stroke();
        shine(163*f,56,4,gold);
      });
    }
  }
  // Neighbouring blocks are addressed in world space. Only the viewport limits the skyline.
  const blocks=new Map(), blockWidth=420,shore=57;
  function cityBlock(layer,block){
    const key=layer+':'+block;
    if(blocks.has(key))return blocks.get(key);
    const tile=document.createElement('canvas'),s=2;
    tile.width=blockWidth*s;tile.height=204*s;
    const c=tile.getContext('2d');c.scale(s,s);c.translate(0,204);
    const count=[24,16,11][layer],pitch=blockWidth/count;
    const ink=['#302745','#201b3e','#110f23'][layer];
    c.fillStyle=ink;c.fillRect(0,-10,blockWidth,10);
    for(let i=0;i<count;i++){
      const n=(block*count+i)*31+layer*867;
      const w=pitch-.75,x=i*pitch,h=([49,32,14][layer]+random(n+2)**1.55*[77,97,62][layer]);
      const tower=random(n+9)>.8,roof=-h,facade=w*(.69+.22*random(n+5));
      const g=c.createLinearGradient(0,roof,0,0);
      g.addColorStop(0,['#504469','#38325d','#292041'][layer]);g.addColorStop(1,ink);
      c.fillStyle=g;c.fillRect(x,roof,w,h);
      c.fillStyle='#07092788';c.fillRect(x+facade,roof,w-facade,h);
      c.fillStyle='#e99ecd70';c.fillRect(x,roof,facade,.68);
      c.fillStyle=ink;c.fillRect(x+2,roof-3,w*.42,3);
      if(tower){
        c.fillRect(x+w*.28,roof-9,w*.34,9);
        c.fillRect(x+w*.45,roof-24,.8,20);
        c.fillStyle='#ff777e';c.fillRect(x+w*.45,roof-25,1.3,1.5);
      }
      const dx=layer===0?3:4.25,dy=layer===0?4.3:5.7;
      for(let row=0;row*dy<h-5;row++){
        const warm=random(n+row*151);
        for(let col=0;col*dx<facade-dx;col++){
          const v=random(n+row*241+col*992);
          if(v<.38)continue;
          c.fillStyle=v>.86?(warm>.43?'#ffd397':'#ffaea1'):v>.7?'#b8b2ed9c':'#7973b254';
          c.fillRect(x+1.6+col*dx,roof+3+row*dy,dx*.49,dy*.54);
        }
      }
      if(layer===2){
        c.fillStyle='#090c1a';c.fillRect(x,-7,pitch+.2,7);
        c.fillStyle='#ffd185';c.fillRect(x+3,-5,1.6,1.5);
        const light=c.createRadialGradient(x+4,-4,0,x+4,-4,7);
        light.addColorStop(0,'#ffb7678f');light.addColorStop(1,'#ff955500');
        c.fillStyle=light;c.fillRect(x-3,-11,14,14);
      }
    }
    blocks.set(key,tile);
    if(blocks.size>40)blocks.delete(blocks.keys().next().value);
    return tile;
  }
  const skyline=document.createElement('canvas');
  function nightCity(u){
    const S=Math.min(width/410,height/545);
    const half=width/(2*S)+10;
    const res=Math.min(2,4096/(half*2));
    const W=Math.ceil(2*half*res),H=Math.ceil(230*res);
    if(skyline.width!==W||skyline.height!==H){skyline.width=W;skyline.height=H;}
    const c=skyline.getContext('2d');
    c.setTransform(res,0,0,res,W/2,H);c.clearRect(-half-2,-232,half*2+4,234);
    const twilight=c.createLinearGradient(0,-225,0,-12);
    twilight.addColorStop(0,'#10194b00');twilight.addColorStop(.4,'#42376e8f');
    twilight.addColorStop(.74,'#b45f99ba');twilight.addColorStop(1,'#ff935fa9');
    c.fillStyle=twilight;c.fillRect(-half,-225,half*2,225);
    const mx=67-u*4.8,my=-145-13*ease(0,4,u);
    const halo=c.createRadialGradient(mx,my,0,mx,my,88);
    halo.addColorStop(0,'#ffedb9bb');halo.addColorStop(.42,'#ffc5862a');halo.addColorStop(1,'#ff838300');
    c.fillStyle=halo;c.fillRect(mx-88,my-88,176,176);
    c.save();c.translate(mx,my);
    c.beginPath();c.arc(0,0,30,0,TAU);c.clip();c.fillStyle='#ffddbc';c.fillRect(-31,-31,62,62);
    c.globalAlpha=.37;c.drawImage(goldCode,-30,-30,60,60);c.restore();
    for(let layer=0;layer<3;layer++){
      const travel=[6,17,36][layer]*u,offset=travel+layer*105;
      const first=Math.floor((offset-half)/blockWidth);
      const last=Math.floor((offset+half)/blockWidth);
      c.globalAlpha=[.71,.89,1][layer];
      for(let j=first;j<=last;j++){
        c.drawImage(cityBlock(layer,j),j*blockWidth-offset,-204,blockWidth+.24,204);
      }
    }
    ctx.save();ctx.globalCompositeOperation='source-over';
    ctx.drawImage(skyline,-half,shore-230,half*2,230);
    const water=ctx.createLinearGradient(0,shore,0,shore+78);
    water.addColorStop(0,'#19132b');water.addColorStop(1,'#170c2000');ctx.fillStyle=water;
    ctx.fillRect(-half,shore,half*2,78);
    const alpha=ctx.globalAlpha;
    for(let j=0;j<82;j++){
      const y=j*.92,wobble=(sin(j*3.71+u*2.7)+sin(j*1.35-u*1.8))*(.36+j*.07);
      ctx.globalAlpha=alpha*(1-j/82)**1.6*(.45+.32*cos(j*2.9+u*2.3));
      ctx.drawImage(skyline,0,H-(1.4+j*1.7)*res,W,1.7*res,-half+wobble,shore+y,2*half,1.05);
    }
    ctx.restore();
    for(let i=0;i<165;i++){
      const [a,b,c0]=dust[i],x=mx+(a-.5)*(28+b*132),y=shore+b*71;
      opacity((1-b)*(.22+.22*sin(u*3+i)),()=>{
        ctx.fillStyle=gold;ctx.fillRect(x,y,1+c0*8,.85);
      });
    }
    // A window on the near bank is the destination of the last light.
    const dest=s=>[100-36*(s-9.5),12];
    const path=s=>{
      const p=ease(1.47,9.5,s),dock=ease(7.7,9.5,s);
      return [mix(130-234*sin(PI*p)+34*sin(TAU*p),dest(s)[0],dock),
              mix(-64-33*sin(PI*p)+84*p+25*sin(p*TAU),12,dock)];
    };
    const f=ease(9.85,12.05,u);
    function signal(s){
      const g=ease(9.85,12.05,s);
      const [x,y]=path(s);
      return [mix(x,-140,g),mix(y,0,g)-54*sin(PI*g)];
    }
    ribbon(signal,u,2.1,gold,1.45);
    opacity(ease(1.15,1.68,u),()=>shine(...signal(u),8+ease(8,9.6,u)*(1-f)*10,gold));
  }
  function later(act,t){
    act(23.37,30.94,butterfly);
    act(29.76,36.11,u=>{
      const stars=[[0,89],[-106,1],[-105,-45],[-68,-76],[-28,-68],[0,-39],[35,-71],[78,-74],[107,-32],[94,10],[0,89]];
      const p=smooth((u-.48)/4.03);
      const path=v=>{
        const q=Math.min(9.9999,v*10),i=Math.floor(q);
        return stars[i].map((x,k)=>x+(stars[i+1][k]-x)*(q-i));
      };
      at(0,0,-.17+.24*p,(1.1-.12*p)*(1-.95*ease(5.05,6.08,u)),()=>{
        thread(path,'#ffc5869c',p);sparks(path,p,gold,14);
        stars.slice(0,10).forEach(([x,y],i)=>shine(x,y,2+ease(i/10-.06,i/10+.04,p)*(4+sin(t+i)),ice));
        const select=smooth((u-2.2)/1.3);
        shine(0,0,3+19*select,rose);
        for(let j=0;j<90;j++){
          const a=j*2.4,r=(1-select)*139+random(j)*31;
          ctx.drawImage(atlas,j%8*16,(4+j%9)*20,16,20,r*cos(a),r*sin(a),6,8);
        }
      });
    });
    act(35.12,41.72,u=>{
      const p=smooth((u-2.08)/3.13);
      at(0,0,u*.68,(.06+.94*ease(.24,1.49,u))*(1-.88*p),()=>{
        for(let i=0;i<48;i++){
          const a=i*TAU/48;
          ctx.fillStyle=i%6?'#ebbf8877':'#ffdfaf';ctx.save();ctx.rotate(a);
          ctx.fillRect(-.65,98,1.3,i%6?4:11);ctx.restore();
        }
        silk('M0 -91 L11 -12 L75 0 L11 12 L0 91 L-11 12 L-75 0 L-11 -12Z',gold);
        shine(0,0,12,rose);
      });
    });
    act(40.54,47.87,u=>{
      const close=smooth(u/3.6),lift=ease(4.93,6.32,u),seal=ease(5.72,6.48,u);
      ctx.save();ctx.globalAlpha*=1-ease(5.38,6.72,u);
      for(const side of [-1,1]){
        const curve=v=>{
          const a=v*PI;
          return [side*(92*sin(a)**3+75*(1-close)), -5.7*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+10];
        };
        const p=smooth(u/3.36);
        thread(curve,side>0?rose:gold,p);
        sparks(curve,p,side>0?rose:gold,10);
      }
      ctx.restore();
      at(-64*lift,6-31*lift,-.13*lift,(1-.98*seal)*(.1+smooth((u-2)/2)*.94),()=>{
        silk('M-34 -21 H34 V22 H-34Z','#ff99bd');
        trace('M-34 -21 L0 4 L34 -21 M-34 22 L-9 -3 M34 22 L9 -3',1,gold,.75);
        shine(0,4,8,gold);
      });
    });
    act(51.24,64.04,nightCity);
    act(46.41,53.52,lanternFlight);
    act(62.98,69.97,u=>{
      const p=smooth(u/4.3);
      for(let i=-2;i<=2;i++)thread(v=>[280*v-140,18*sin(v*6+u*.55)+i*10],'#ba89e795',smooth(u/1.4),.15);
      for(let i=0;i<6;i++){
        const finish=ease(4.4+i*.15,6.39,u);
        at((-114+i*45)*(1-finish),mix(17*sin(i*1.2+u*.55)+11*cos(i*4),0,finish)-54*sin(PI*finish),.15,(1-.96*finish)*(.05+.85*smooth((u-i*.42)/.55)),()=>{
        silk('M0 0 V-46 Q32 -44 18 -15 Q19 -33 3 -32 V4 C-3 20 -30 16 -18 3 Q-10 -4 0 0Z',i%2?rose:gold);
      });
      }
      sparks(v=>[280*v-140,18*sin(v*6+u*.55)],p,gold);
    });
    act(69.19,75.63,u=>{
      const p=smooth((u-2)/2.7);
      const dissolve=ease(4.92,6.43,u);ctx.scale(1-.54*dissolve,1-.54*dissolve);
      for(let i=-3;i<=3;i++){
        ctx.save();if(i)ctx.globalAlpha*=.44*(1-p);
        at(i*48,20*sin(i+u)*(1-p),i*.25,i?.38:.5+.72*p,()=>{
          silk('M0 65 C-9 50 -75 5 -61 -33 Q-42 -76 0 -35 Q45 -76 62 -32 C77 7 11 49 0 65Z',i?lilac:rose);
        });ctx.restore();
      }
      shine(0,0,9+p*9,gold);
    });
    act(74.37,81.29,hourglass);
    act(80.55,92.63,lake);
    act(85.67,92.09,u=>{
      const p=smooth(u/3.7),part=ease(5.19,6.42,u);
      ctx.translate(0,7);
      for(const s of [-1,1]){
        ctx.save();ctx.scale(s,1);ctx.translate(132*(1-p)+part*185,1.25*sin(2.4*u+s));
        const d='M10 -44 Q16 -60 34 -52 C68 -39 46 -2 39 13 C60 -14 93 9 111 19 Q124 26 144 17 C126 64 69 70 35 50 C-6 28 56 -15 34 -36 Q24 -41 18 -37Z';
        silk('M0 -36 L12 -45 L19 -37Z',gold);
        ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#14152e';ctx.fill(new Path2D(d));ctx.restore();
        silk(d,s===1?ice:'#ffacbd',3);
        trace('M43 21 Q80 39 124 39 Q75 6 57 16 M47 28 Q80 53 109 45',smooth(u/2),gold,.52);
        shine(23,-46,2,gold);ctx.restore();
      }
      // A single path for each wake avoids seven full-screen blur passes.
      for(const side of [-1,1]){
        ctx.save();ctx.translate(side*(132*(1-p)+part*185+78),0);
        const wake=new Path2D();
        for(let i=0;i<7;i++){
          const r=62-i*6;
          for(let j=0;j<=32;j++){
            const x=r*(j/16-1),y=62+i*4+sin(.095*x+u*1.72+i)*1.24;
            if(!j)wake.moveTo(x,y);else wake.lineTo(x,y);
          }
        }
        line(wake,'#a5e1ff65',.68);ctx.restore();
      }
      opacity(ease(3.2,4.2,u),()=>shine(0,-29+22*part,4+12*part,gold));
    });
    act(91.78,98.18,u=>{
      const p=smooth((u-2.4)/3.26);
      at(0,0,.25-.37*p,(.14+.86*ease(.18,1.21,u))*(1-.94*p),()=>{
        silk('M-62 -85 Q-94 -96 -82 -46 L-64 44 Q-47 98 0 99 Q47 98 64 44 L82 -46 Q94 -96 62 -85 L43 -70 L45 -49 C94 102 -94 102 -45 -49 L-43 -70Z',gold);
        for(const s of [-1,1])for(let i=0;i<5;i++)shine(s*(65-i*i*1.98),-53+i*29,4,'#ffdaa0');
        shine(0,0,15+25*p,rose);
      });
    });
  }

  function illustrations(t){
    if(t>flowerStart+1.6) return;
    const scale=Math.min(width/410,height/545);
    const motion=reduced.matches?0:t;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const fade=smooth(t/.48)*(1-smooth((t-flowerStart)/1.6));
    for(let i=0;i<dust.length;i++){
      const [a,b,c]=dust[i],x=a*width+10*sin(motion*.3+i),y=(b*height+height-motion*(2+c*5)%height)%height;
      ctx.globalAlpha=fade*(.26+.2*cos(i+motion*1.6));
      if(i%53===1)shine(x,y,3+c*4,'#ffb485');
      else ctx.drawImage(atlas,i%8*16,(6+i%10)*20,16,20,x,y,3+5*c,4+6*c);
    }
    const transfer=smooth((t-flowerStart+1.24)/1.82);
    ctx.translate(width*.5,height*(.34+.20*transfer));
    ctx.scale(scale,scale);

    function act(from,to,draw,local=t-1.94){
      const strength=ease(from,from+.83,local)*(1-ease(to-.89,to,local));
      if(!strength)return;
      ctx.save();ctx.globalAlpha=fade*strength;
      const beat=wordEvents.find(e=>t>=e.start && t<e.start+e.duration);
      const pulse=beat&&!reduced.matches&&draw!==nightCity&&draw!==lanternFlight&&draw!==lake?1+.007*sin(PI*clamp((t-beat.start)/.31,0,1))**2:1;
      ctx.scale(pulse,pulse);draw(local-from);ctx.restore();
    }
    later((a,b,fn)=>act(a,b,fn,t),t);
    act(-1.94,6.43,opening);
    act(5.3,11.5,u=>{
      const found=smooth((u-1)/2.8),collect=smooth((u-4.1)/1.75);
      ctx.scale(1-.8*collect,1-.8*collect);
      ctx.rotate(-.26);
      for(let i=0;i<dust.length;i++){
        const [a,b,c]=dust[i],r=14+a*164,angle=r*.034+i%3*TAU/3+.36*motion+b*.62;
        const x=cos(angle)*r,y=sin(angle)*r*.55+(c-.5)*24;
        ctx.drawImage(atlas,i%8*16,(5+i%11)*20,16,20,x,y,4+4*b,6+4*b);
      }
      const orbit=v=>{const a=TAU*(v-.09);return [135*cos(a),74*sin(a)]};
      const p=.09+.91*smooth(u/3.3);
      thread(orbit,'#ffb88093',p);
      shine(...orbit(p),9+found*11,'#ffbe74');
      shine(...orbit(1),11+found*10,'#ffc18a');
      shine(0,0,13,'#ff80bd');
    });
    act(10.73,17.55,u=>{
      const phase=ease(.08,6.45,u),x=245*(1-2*phase);
      const total= Math.exp(-x*x/580);
      const r=88+u*1.6;
      ctx.save();
      ctx.rotate(-.27);
      for(let i=0;i<470;i++){
        const a=i*TAU/470,d=r+random(i)*7;
        const l=(2+random(i+47)**5*48)*(1+total*.64);
        ctx.strokeStyle=i%3?'#ffc48742':'#ff848858';
        ctx.beginPath();ctx.moveTo(d*cos(a),d*sin(a));
        ctx.lineTo((d+l)*cos(a+.022*sin(u+i)),(d+l)*sin(a+.022*sin(u+i)));ctx.stroke();
      }
      const corona=ctx.createRadialGradient(0,0,r*.83,0,0,r*1.68);
      corona.addColorStop(0,'#ffb44d00');corona.addColorStop(.26,'#ffbe7390');corona.addColorStop(1,'#ff853500');
      ctx.fillStyle=corona;ctx.fillRect(-180,-180,360,360);
      ctx.globalCompositeOperation='source-over';
      const sun=ctx.createLinearGradient(-r,-r,r,r);
      sun.addColorStop(0,'#fff8df');sun.addColorStop(.45,'#ffc079');sun.addColorStop(1,'#db406b');
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=sun;ctx.fill();
      ctx.save();ctx.clip();
      ctx.beginPath();ctx.arc(x,0,r-2,0,TAU);ctx.fillStyle='#100914';ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation='lighter';
      const a=Math.acos(clamp(x/(2*r),-1,1));
      shine(r*cos(a),-r*sin(a),8+total*24,gold);
      ctx.restore();
    });

    act(16.24,22.72,u=>{
      const join=smooth((u-.4)/1.8),heart=smooth((u-2.2)/1.86);
      const fold=ease(5,6.42,u);
      const gap=66-58*join+8*sin(u*2.35)**2+heart*77;
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,side);ctx.translate(gap+fold*210,0);
        ctx.globalAlpha*=1-fold;
        ctx.rotate(.06*sin(motion));
        const reach=Math.max(250,width/(2*scale)+30);
        const outline=`M${reach} 45 C190 48 165 27 140 7 C120 -10 103 -20 83 -18 L46 -17 Q34 -16 25 -11 L4 -3 C-5 1 4 9 14 7 L42 0 L66 4 Q57 9 51 18 L28 34 Q20 42 32 44 Q46 43 62 32 L82 26 L64 44 Q60 51 70 53 L94 47 Q86 60 101 61 L130 56 Q158 56 194 83 L${reach} 108`;
        trace(outline,smooth(u/.86),'#ffb3c2',1.2);
        for(const line of ['M66 4 Q75 1 91 4 L114 13','M82 26 Q94 15 109 22','M94 47 L109 37 L123 36','M48 -16 Q53 -10 49 -3','M10 -4 L20 -6 Q16 0 7 1','M133 11 Q151 35 179 40']) trace(line,smooth((u-.35)/.8),'#fb8fb090',.7);
        ctx.restore();
      }
      ctx.scale(1-.96*fold,1-.96*fold);
      // Split the strand into two arcs with their ends fixed at the fingertips.
      for(const sign of [-1,1]){
        ctx.save();
        if(sign===1)ctx.globalAlpha*=heart;
        thread(v=>{
          const a=sign*PI*v-PI/2;
          const x=(2*v-1)*(1-heart)+sin(a)**3*heart;
          const y=-5*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)-4);
          return [x*gap,sin(PI*v)*(17+10*cos(motion*2))*(1-heart)+y*heart];
        },'#ff295f');
        ctx.restore();
      }
      for(const side of [-1,1])shine(side*gap,0,9,'#ff677e');
      shine(0,0,3+join*(1-heart)*14+fold*50,'#ffbb96');
    });
    ctx.restore();
  }

  // Winter epilogue. All positions, including falling snow, follow the soundtrack clock.
  const winterText=document.querySelector('#winter-text');
  const waitText=document.querySelector('#waiting');
  // Local time in the second recording, measured from its first sample.
  const secondCues=[
    [20.2,'Потерял'],[20.65,'весь'],[20.78,'мир'],[20.94,'забыл'],[21.26,'себя'],[21.56,'я'],[21.71,'тону'],[21.99,'в'],[22.09,'омуте'],
    [22.5,'Глаза'],[22.92,'как'],[23.04,'у'],[23.16,'ребёнка'],[23.64,'я'],[23.85,'забываю'],[24.52,'голос'],[24.88,'твой'],
    [25.1,'Как'],[25.31,'февральским'],[25.83,'утром'],[26.18,'я'],[26.38,'весь'],[26.65,'покрыт'],[27.1,'холодом'],
    [27.65,'Мой'],[27.81,'разум'],[28.07,'помутнел'],[28.91,'я'],[29.03,'вновь'],[29.24,'теряю'],[29.57,'голову'],
    [29.98,'Посмотри'],[30.37,'в'],[30.47,'мои'],[30.68,'глаза'],[31.32,'а'],[31.43,'сколько'],[31.74,'видишь'],[32.13,'боли'],[32.38,'в'],[32.5,'них'],
    [32.63,'Со'],[32.81,'мной'],[32.98,'и'],[33.19,'небеса'],[33.6,'твой'],[33.77,'взор'],[33.98,'убил'],[34.27,'меня'],[34.52,'и'],[34.64,'я'],[34.76,'вновь'],[34.91,'поник'],
    [35.15,'Я'],[35.35,'рад'],[35.48,'был'],[35.68,'умереть'],[36.12,'запомнить'],[36.55,'твой'],[36.7,'чудесный'],[37.11,'лик'],
    [37.34,'Если'],[37.72,'я'],[37.97,'умру'],[38.35,'ещё'],[38.58,'раз'],[38.84,'я'],[39.01,'умру'],[39.27,'за'],[39.4,'нас'],[39.56,'двоих'],
    [40.21,'И'],[40.4,'если'],[40.64,'ты'],[40.81,'растаешь'],[41.43,'я'],[41.54,'зажгу'],[41.76,'снова'],[42.05,'пожар'],
    [42.52,'Случайно'],[43.19,'потеряешь'],[43.89,'я'],[44.01,'обойду'],[44.32,'весь'],[44.47,'земной'],[44.78,'шар'],
    [45,'Внезапно'],[45.42,'если'],[45.72,'будет'],[46.02,'больно'],[46.4,'я'],[46.52,'приму'],[46.86,'любой'],[47.13,'удар'],
    [47.42,'Всегда'],[47.72,'держать'],[48.12,'тебя'],[48.34,'за'],[48.54,'руку'],[48.86,'выживу'],[49.22,'в'],[49.37,'любой'],[49.68,'кошмар'],
    [50.12,'С'],[50.32,'тобой'],[50.59,'снова'],[50.86,'живой'],[51.46,'и'],[51.57,'в'],[51.68,'груди'],[51.88,'горят'],[52.18,'огни'],
    [52.61,'И'],[52.88,'звёзды'],[53.32,'нам'],[53.5,'напомнят'],[53.98,'почему'],[54.27,'мы'],[54.53,'не'],[54.73,'одни'],
    [55.06,'Мы'],[55.2,'как'],[55.39,'бушующее'],[55.99,'море'],[56.39,'в'],[56.51,'нём'],[56.64,'с'],[56.77,'тобой'],[56.97,'мы'],[57.16,'корабли'],
    [57.59,'И'],[57.75,'даже'],[57.92,'в'],[58.03,'самой'],[58.29,'худшей'],[58.58,'ссоре'],[58.97,'умоляю'],[59.57,'не'],[59.77,'уйди'],
    [60.12,'Не'],[60.34,'уходи'],[60.84,'прошу'],[61.08,'останься'],[61.63,'подари'],[62.01,'немного'],[62.28,'времени'],
    [62.83,'Весь'],[63.14,'год'],[63.33,'мне'],[63.52,'так'],[63.76,'холодно'],[64.17,'но'],[64.31,'я'],[64.51,'согрею'],
    [64.97,'Верь'],[65.15,'в'],[65.26,'меня'],[65.56,'прости'],[65.79,'за'],[65.91,'всё'],[66.07,'что'],[66.21,'сказано'],[66.67,'и'],[66.82,'вправду'],[67.17,'без'],[67.38,'сомнения'],
    [67.99,'Свети'],[68.26,'всё'],[68.43,'так'],[68.63,'же'],[68.82,'ярко'],[69.15,'моё'],[69.35,'солнце']
  ];

  const secondEvents=secondCues.map(([onset,word],i)=>({
    start:116+onset-.05,word,duration:(secondCues[i+1]?.[0]??69.83)-onset
  }));
  const declaration='Я люблю тебя.';
  // Snow collects just before each onset. Only loose crystals survive the next word.
  function frost(word,t,start,duration,cy,size){
    const age=t-start,left=duration-age;
    if(age<-.16||left<-(word===declaration?1:.24))return;
    const {points,sampleStep:s}=makeCodeShape([word],cy,size,width*.89);
    const ending=word===declaration;
    const wind=sin(start*.7);
    ctx.save();
    const span=Math.min(width,height);
    const enter=ending?.64:Math.min(.13,duration*.38);
    const exit=ending?.63:Math.min(.1,duration*.29);
    for(let i=0;i<points.length;i++){
      const p=points[i],a=p.mark/glyphs.length,b=(p.seed*73%137)/137;
      const loose=i%11===0;
      const wave=p.x/width*.64+.36*b;
      const rise=1-ease(-enter*(1.12-.63*wave),enter*(.14+.48*wave),age);
      const melt=1-ease(-exit*(.45+.7*wave),exit*(.86-.65*wave),left);
      const lift=loose?1-ease(-.16,.025,age):rise;
      const drift=loose?1-ease(-.24,.02,left):melt;
      const opacity=(1-lift)*(1-drift);
      if(opacity<.012)continue;
      const reach=span*(loose?.12:ending?.075:.013);
      const x=p.x+(a-.45)*s*.68+reach*(lift*(.3+a)*wind+drift*(.4+b));
      const y=p.y+(b-.5)*s*.68-reach*(lift*(.3+b)+drift*(.18+a));
      const gleam=sin(t*5+i*19);
      ctx.globalAlpha=opacity*(.84+.16*gleam);

      ctx.fillStyle=b<.23?'#9cc9e8':a<.45?'#d8f3ff':'#fff';
      const r=s*(.43+.4*b);
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
      if(i%53===0&&gleam>.45){
        ctx.globalAlpha*=gleam;
        ctx.fillStyle='#fff';
        ctx.fillRect(x-3*r,y-.45,r*6,.9);ctx.fillRect(x-.45,y-4*r,.9,r*8);
      }
    }
    ctx.restore();
  }
  function secondVocal(t){
    if(t>=190.58)return '';
    if(t>=185.78){
      frost(declaration,t,185.78,2.95,height*.225,Math.min(width*.12,height*.11));
      return declaration;
    }
    let label='';
    for(const e of secondEvents){
      if(t<e.start-.16)break;
      if(t>=e.start+e.duration+.24)continue;
      frost(e.word,t,e.start,e.duration,height*.776,height*.156);
      if(t>=e.start&&t<e.start+e.duration)label=e.word;
    }
    return label;
  }
  function canTurn(t){return t>=flowerStart && (t<119.6 || t>=188.7);}
  function waitForSnow(t){
    const cycle=t<108.55?104.5:t<112.4?108.55:112.4;
    const age=t-cycle;
    const label=cycle===112.4?'Почти готово':'Жди';
    waitText.firstElementChild.textContent=label;
    for(let i=1;i<4;i++)waitText.children[i].style.opacity=ease(.4+i*.56,.75+i*.56,age);
    waitText.style.opacity=ease(0,.52,age)*(1-ease(3.08,cycle===104.5?4.05:3.6,age));
  }
  function snow(t){
    const density=ease(101.85,116.65,t),wind=ease(136,144,t)*(1-ease(150,156,t));
    const intensity=(1-ease(118.4,122,t)*.62)*(1-ease(155,162,t)*.58)*(1-ease(180,188,t));
    ctx.save();ctx.fillStyle='#deefff';
    for(let i=0;i<dust.length;i++){
      const [a,b,c]=dust[i],age=t-(102.15+Math.sqrt(i)*.56);
      if(age<0)break;
      const travel=age*(.091+.089*c),progress=travel%1;
      const x=(((a+.026*sin(t*1.05+i)+.5*wind*sin(age*.6)+2)%1)*width);
      const y=progress*(height+14)-7;
      ctx.globalAlpha=(.36+.6*b)*intensity*(.46+.54*density)*ease(0,.5,age)*(.7+.3*sin(i+t));
      const size=.47+1.6*c*c;
      ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  const portrait=new Image();portrait.decoding='async';portrait.fetchPriority='low';
  portrait.src='assets/profile-winter.webp';
  let graphiteLayers;
  function preparePortrait(){
    // The wrist moves independently. Hair, jaw, neck and clothing share one texture.
    const arm='M291 0H410V410H296L310 354L291 242Z';
    const [body,hand]=['M0 0H410V410H0Z '+arm,arm].map(mask=>{
      const layer=document.createElement('canvas');
      layer.width=layer.height=1230;
      const c=layer.getContext('2d');
      c.scale(3,3);c.clip(new Path2D(mask),'evenodd');
      c.drawImage(portrait,0,0,410,410);
      c.globalCompositeOperation='source-atop';
      c.fillStyle='#06112736';c.fillRect(0,0,410,410);
      c.font='4.4px monospace';
      for(let y=2;y<410;y+=5)for(let x=0;x<410;x+=3.4){
        const a=random(x+y*151);
        if(a<.26)continue;
        c.fillStyle='rgba(195,215,255,'+(.03+a*a*.15)+')';
        c.fillText('01+·:<>*'[Math.floor(8*a)],x,y);
      }
      c.globalCompositeOperation='destination-in';
      const bottom=c.createLinearGradient(0,294,0,404);
      bottom.addColorStop(0,'black');bottom.addColorStop(1,'transparent');
      c.fillStyle=bottom;c.fillRect(0,0,410,410);
      const edge=c.createLinearGradient(0,0,56,0);
      edge.addColorStop(0,'transparent');edge.addColorStop(1,'black');
      c.fillStyle=edge;c.fillRect(0,0,410,410);
      return layer;
    });
    const pose=document.createElement('canvas');
    pose.width=pose.height=820;
    return {body,hand,pose,paint:pose.getContext('2d')};
  }

  function posePortrait(layers,u,lift,send){
    const {body,paint:c,pose}=layers;
    const nod=.104-.121*lift+.006*sin(u*1.5)-.103*sin(send*PI)+.134*send;
    const shoulder=.012*sin(u*1.23-.45)+.06*nod;
    // Inverse skinning in destination space. Each pixel belongs to exactly one
    // integer-aligned span, even at fractional screen scales and device ratios.
    // The full face rotates rigidly. The cervical joints share the remaining bend.
    c.clearRect(0,0,820,820);
    function band(y,h,angle){
      c.save();
      c.beginPath();c.rect(0,y,820,h);c.clip();
      c.translate(300,474);c.rotate(angle);
      c.drawImage(body,-300,-474,820,820);
      c.restore();
    }
    band(0,412,nod);
    for(let y=412;y<554;y++){
      const t=(y+.5-412)/142;
      const weight=t*t*t*(10+t*(6*t-15));
      band(y,1,mix(nod,shoulder,weight));
    }
    band(554,266,shoulder);
    return pose;
  }
  function gesture(v){
    const lift=ease(.1,3.45,v),send=ease(5.64,6.91,v);
    const turn=.065-.082*lift+.014*sin(v*1.56)+.075*send;
    const k=.86+.077*ease(.4,6,v)-.11*ease(7,11,v);
    return {turn,k,dy:66*(1-lift)-16*send+2*sin(1.6*v)};
  }
  function sparkPath(v){
    const {turn,k,dy}=gesture(v),f=ease(6.23,10.28,v);
    const x=(132-21*cos(turn)+236*sin(turn))*k;
    const y=(182+dy-21*sin(turn)-236*cos(turn))*k;
    return [mix(x,-18,f)+42*sin(f*PI),mix(y,116,f)-126*sin(f*PI)];
  }
  function silhouette(u){
    if(!portrait.naturalWidth)return;
    if(!graphiteLayers)graphiteLayers=preparePortrait();
    const {turn,k,dy}=gesture(u),lift=ease(0,4,u),send=ease(6.2,10.25,u);
    const [x,y]=sparkPath(u);
    haze(-30,-16,247,237,'#a4bced49');
    haze(x,y,152,152,'#88bdff63');
    ctx.save();ctx.scale(k,k);ctx.translate(-208,-202);
    ctx.drawImage(posePortrait(graphiteLayers,u,lift,send),0,0,410,410);
    at(340,384+dy,turn,1,()=>ctx.drawImage(graphiteLayers.hand,-340,-384,410,410));
    ctx.restore();
    haze(x,y,80,74,'#b3dcff46');
    opacity(ease(1.3,1.76,u)*(1-ease(9.92,10.73,u)),()=>{
      ribbon(sparkPath,u,1.4,ice,1.32);
      prop(0,x,y,37+4*lift-32*send,.24*(u+8.92)-.85);
      shine(x,y,7+2*sin(3*u),ice);
      for(let i=0;i<46;i++){
        const a=i*2.4+u,b=21+random(i)*34;
        ctx.fillStyle='#dcf7ff94';ctx.fillRect(x+b*sin(a),y+b*.64*cos(a),1,1);
      }
    });
  }

  const props=new Image();props.decoding='async';props.fetchPriority='low';
  props.src='assets/winter.webp';
  const frames=[
    [28,2,448,470],[483,0,554,470],[1040,0,476,472],
    [5,486,480,500],[490,483,581,477],[1074,488,438,476]
  ];
  function prop(id,x,y,w,rotation=0,mirror=1){
    if(!props.naturalWidth||w<=0)return;
    const [sx,sy,sw,sh]=frames[id],h=w*sh/sw;
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(mirror,1);
    ctx.drawImage(props,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();
  }
  function crystal(u){
    const growth=ease(0,5.5,u),arrival=ease(6.25,10.45,u);
    const [tx,ty]=sparkPath(Math.max(0,u-8.92));
    const x=tx*arrival-39*sin(PI*arrival),y=mix(13,ty,arrival)-62*sin(PI*arrival);
    const size=mix(23+238*growth,37,arrival);
    haze(x,y,size*.9,size*.9,'#7cbfff52');
    prop(0,x,y,size,.24*u-.85);
    for(let i=0;i<6;i++){
      const a=i*PI/3+.24*u-.85;
      shine(x+sin(a)*size*.48,y-cos(a)*size*.48,(3+2*sin(2*u+i))*(1-arrival),ice);
    }
    shine(x,y,5+8*growth,ice);
  }
  function grove(u){
    const born=ease(0,4.6,u),wind=ease(4.5,10.6,u),leave=ease(9,13,u);
    const w=74+229*born+52*leave,x=-18+12*born-65*leave,y=116-w*.39;
    haze(37,-60,224,210,'#a8c9ff5b');
    haze(x,121,186,22,'#95c9ed56');
    // Far layers of mist slide past the roots and extend beyond both screen edges.
    for(let j=0;j<17;j++){
      const [a,b,c]=dust[j];
      haze((a-.5)*760+(u-5)*(4+9*c),97+b*54,134,11+14*c,'#a0c6ef18');
    }
    prop(1,x,y,w,.018*sin(u*.8)*wind);
    for(let i=0;i<238;i++){
      const [a,b,c]=dust[i],angle=TAU*a,r=Math.sqrt(b);
      const age=Math.max(0,u-(4.8+3.9*c+1.5*a));
      const life=2.1+3.3*random(i+930),f=Math.min(1,age/life);
      const speed=34+90*random(i+618),sweep=age*age*speed*.27;
      const X=x+w*.425*r*cos(angle)+sweep+17*f*sin(age*3+i);
      const Y=y+w*(.273*r*sin(angle)-.125)-age*(12+35*b)+24*f*cos(.95*age+i)+age*age*6*(a-.6);
      const light=ease(1.7,4.3,u-c)*(1-ease(.34,1,f));
      if(!light)continue;
      opacity(light,()=>{
        if(i%11===0)shine(X,Y,1.9+1.2*sin(i+u),ice);
        else{
          ctx.translate(X,Y);ctx.rotate(i+age*(1+c*4));
          ctx.fillStyle=i%4?'#b9dfffbe':'#ffeddebd';
          ctx.beginPath();ctx.ellipse(0,0,.7+f*3*c,.33+f*Math.abs(sin(age*3+i)),0,0,TAU);ctx.fill();
        }
      });
    }
  }
  function clockFace(u){
    const sweep=ease(0,4,u),exit=ease(6.45,10.4,u);
    const size=183+64*sweep+134*exit;
    haze(0,0,182,193,'#728acc4d');
    orrery(u);
    at(0,0,-.55*(1-sweep)+.28*exit,size/248,()=>{
      prop(2,0,0,248);
      for(const dir of [-1,1]){
        const a=dir*(1.9-.19*u-.63*exit),len=dir>0?86:61;
        at(0,0,a,1,()=>{
          ctx.fillStyle='#ffdaa0';
          ctx.fill(new Path2D('M0 -'+len+' L3 -17 L1 12 L-1 12 L-3 -17Z'));
          line('M-3 -17 L0 -'+len+' L3 -17','#fff5cd',.8);
        });
      }
      shine(0,0,6+17*exit,gold);
    });
  }
  function dawn(u){
    const rise=ease(.45,3.8,u),pull=ease(2,7,u),horizon=ease(8.7,13.55,u);
    const d=280-66*pull+797*horizon;
    const x=-12+18*pull,y=6+horizon*(d*.45+63);
    const angle=-.23+.36*pull-.8*horizon;
    const sx=x+d*.476*sin(.68+angle),sy=y-d*.476*cos(.68+angle);
    haze(x,y,d*.77,d*.73,'#47669358');
    haze(sx,sy,174,157,'#ff934965');
    prop(3,x,y,d,angle);
    opacity(rise,()=>{
      haze(sx,sy,117,6,'#ffe5aa98');shine(sx,sy,15+8*sin(u*.93),gold);
      for(let j=0;j<5;j++)haze(sx*(1-j*.48),sy*(1-j*.48),4+j*4,4+j*4,'#e9975624');
    });
    // Two satellites swing behind the night side and reappear at sunrise.
    for(const dir of [-1,1]){
      const route=v=>{
        const q=dir*(.86*v+.62);
        return [x+d*(.62*sin(q)+.085*cos(q)),y+d*(.21*cos(q)-.205*sin(q))];
      };
      opacity(ease(1,2.4,u)*(1-horizon),()=>{
        const visible=v=>{
          const [a,b]=route(v);
          return cos(.86*v+.62)>0||Math.hypot(a-x,b-y)>d*.47;
        };
        for(let j=1;j<=65;j++){
          const v=u-1.6*(1-j/65);
          if(!visible(v))continue;
          const [a,b]=route(v);
          ctx.fillStyle=dir>0?'#ffe9b8':'#bbdcff';ctx.fillRect(a,b,j*.022,j*.022);
        }
        if(visible(u))shine(...route(u),7,dir>0?gold:ice);
      });
    }
  }
  function sail(u){
    const approach=ease(.55,8.7,u),depart=ease(8.1,12.6,u);
    const sea=(x,k)=>55+6*k+sin(.029*x-u*1.52+k*.24)*(10-4*approach)+3*sin(.07*x+.94*u);
    const span=Math.max(225,width/Math.min(width/410,height/660)*.53);
    haze(0,55,242,80,'#529bc548');
    haze(0,44,124,44,'#ffa96449');
    const depthFade=ctx.createLinearGradient(0,40,0,222);
    depthFade.addColorStop(0,'#071529d9');
    depthFade.addColorStop(.42,'#07152958');
    depthFade.addColorStop(.8,'#07152908');
    depthFade.addColorStop(1,'#07152900');
    for(let k=0;k<24;k++){
      const p=new Path2D();
      for(let x=-span;x<=span+8;x+=7)p.lineTo(x,sea(x,k));
      const crest=new Path2D(p);p.lineTo(span+8,236);p.lineTo(-span,236);p.closePath();
      opacity((1-k/24)*.62,()=>{ctx.fillStyle=depthFade;ctx.fill(p);line(crest,'#7abdf836',.63);});
    }
    for(let i=0;i<460;i++){
      const [a,b,c]=dust[i],x=(a-.5)*span*2+8*sin(i+u),k=b*18,y=sea(x,k);
      ctx.fillStyle=Math.abs(x)<12+k*3?'#ffc579b7':'#9ed0ff75';
      const len=(1+6*c)*(1-b)*(.6+.4*sin(3*u+i));
      ctx.fillRect(x,y,len,.83);
    }
    for(const dir of [-1,1]){
      const x=dir*(167-105*approach+13*depart),y=sea(x,0);
      const w=(dir>0?128:151)-32*depart;
      const pitch=.079*cos(x*.029-u*1.52);
      prop(4,x,y-w*.39,w,pitch,-dir);
      haze(x+dir*w*.36,y-14,22,17,'#ffb4664f');
      for(let j=0;j<22;j++){
        const a=(j/22+u*.44)%1;
        ctx.fillStyle='#d2e8ff99';ctx.fillRect(x+dir*(a-.5)*w,y+sin(j+u)*2,2.1,1);
      }
    }
    opacity(ease(7.5,10.6,u),()=>{shine(0,32-20*depart,9,gold);});
  }
  function skyLight(u){
    const fly=ease(0,6,u),dissolve=ease(4.65,6.93,u);
    const x=19*sin(fly*PI),y=mix(17,-4,fly),w=14+144*fly;
    for(let i=0;i<13;i++){
      const [a,b,c]=dust[i+205],xx=(a-.5)*515,yy=110-b*143-u*(8+13*c);
      opacity(.35*(1-dissolve),()=>{haze(xx,yy,26,26,'#ff944870');prop(5,xx,yy,8+c*18,.1*sin(u+i));});
    }
    haze(x,y,w*1.4,w*1.32,'#ff873655');
    opacity(1-dissolve,()=>prop(5,x,y,w,.09*sin(1.3*u)));
    shine(x,y+(1-dissolve)*w*.36,6+21*dissolve,gold);
  }

  // Radii and periods are composed for the screen, not to astronomical scale.
  const worlds=[
    [0,31,'#ffb35b','#fff5b4',0,0],
    [47,4,'#655758','#ded2ba',.44,.8],
    [64,7,'#b45d2b','#ffe4aa',.32,3.8],
    [85,8,'#114478','#65c6ea',.24,2.1],
    [106,5.7,'#8e2921','#ff9965',.19,5.3],
    [148,17,'#a55a3e','#ffe0ac',.125,.17],
    [189,13,'#c39663','#fff1cc',.091,3.34],
    [222,10,'#329196','#b2f3f6',.074,1.58],
    [252,10,'#23368f','#75aaff',.057,4.69]
  ];
  const skins=[];
  function skin(i){
    if(skins[i])return skins[i];
    const tile=document.createElement('canvas'),n=i?180:256;
    tile.width=tile.height=n;
    const c=tile.getContext('2d'),im=c.createImageData(n,n);
    const rgb=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16));
    const lo=rgb(worlds[i][2]),hi=rgb(worlds[i][3]);
    const grid=Float32Array.from({length:16384},(_,j)=>random(j+i*800));
    function noise(x,y){
      const a=Math.floor(x),b=Math.floor(y),p=smooth(x-a),q=smooth(y-b);
      const h=(dx,dy)=>grid[((a+dx)&127)+128*((b+dy)&127)];
      return mix(mix(h(0,0),h(1,0),p),mix(h(0,1),h(1,1),p),q);
    }
    for(let k=0;k<n*n;k++){
      const x=2*(k%n+.5)/n-1,y=2*(Math.floor(k/n)+.5)/n-1,z2=1-x*x-y*y;
      if(z2<0)continue;
      const z=Math.sqrt(z2),u=Math.atan2(x,z),v=Math.asin(y);
      let h=0;
      for(let f=4;f<=128;f*=2)h+=noise(u*f,v*f)*Math.pow(4/f,.62);
      const belt=v*12+.46*h+.24*sin(u*3+v*5);
      let a=clamp(h-.47,0,1),col;
      if(i>=5||i===2)a=.53+.21*sin(belt*2)+.13*sin(7*belt)+.1*sin(17*belt)+.15*(h-1);
      if(i===5&&Math.hypot((x-.32)*4,(y-.29)*10)<1) a*=.28;
      col=lo.map((l,j)=>mix(l,hi[j],a));
      if(i===3){
        if(h>1.17)col=[95,156,109];
        const cloud=ease(.61,.91,noise(u*8,v*16+h)+.09*h);
        col=col.map(l=>mix(l,242,Math.max(cloud,ease(.79,.94,Math.abs(y)))));
      }
      const light=i?.69+.31*z:.87+.17*z+.12*sin(23*h);
      for(let j=0;j<3;j++)im.data[4*k+j]=col[j]*light;
      im.data[4*k+3]=255;
    }
    c.putImageData(im,0,0);return skins[i]=tile;
  }
  let focus=-1,zoom=0,afterMusic=0,solarEpoch=null,tapX,tapY;
  const targets=[];
  function pickWorld(x,y){
    const now=storyTime()+afterMusic;
    if(focus>=0){focus=-1;return;}
    if(distance>.005||flight){manualCamera=true;travel(0,now);return;}
    let best=Infinity;
    for(const o of targets){
      const d=Math.hypot(x-o.x,y-o.y);
      if(d<Math.max(22,o.r)&&d<best){best=d;focus=o.i;}
    }
    if(focus>=0)manualCamera=true;
    else if(now>192){manualCamera=true;travel(1,now);}
    idle=spin=0;
  }
  // Light in view space, rotating the terminator independently of surface detail.
  const lightMaps=new Map();
  function lightMap(air){
    if(lightMaps.has(air))return lightMaps.get(air);
    const map=document.createElement('canvas'),n=448;
    map.width=map.height=n;
    const c=map.getContext('2d'),im=c.createImageData(n,n),d=im.data;
    for(let i=0;i<n*n;i++){
      const x=(i%n+.5)*2/n-1,y=(Math.floor(i/n)+.5)*2/n-1;
      const z=Math.sqrt(Math.max(0,1-x*x-y*y));
      const mu=-x*.96+z*.28;
      const light=Math.pow(Math.max(0,mu),.52);
      const rim=(1-z)**4*ease(-.18,.7,mu);
      const haze=rim*(air?.93:.22),shade=.97*(1-light);
      const alpha=shade*(1-haze)+haze+.001;
      const k=4*i;
      d[k]=(shade*2+haze*(air?95:255))/alpha;
      d[k+1]=(shade*6+haze*(air?185:221))/alpha;
      d[k+2]=(shade*14+haze*(air?255:174))/alpha;
      d[k+3]=255*alpha;
    }
    c.putImageData(im,0,0);lightMaps.set(air,map);
    return map;
  }

  function globe(i,x,y,r,t){
    const tint=worlds[i][3];
    ctx.save();ctx.translate(x,y);
    function rings(start){
      for(let j=0;j<33;j++){
        if(j===19||j===20)continue;
        ctx.beginPath();ctx.ellipse(0,0,r*(1.21+j*.036),r*(.32+j*.01),-.39,start,start+PI);
        ctx.strokeStyle=j%4?'#ffe9c390':'#dfa8737d';ctx.lineWidth=r*.032;ctx.stroke();
      }
    }
    if(i===6)rings(PI);
    if(!i){
      haze(0,0,3.8*r,3.8*r,'#ff522841');haze(0,0,1.7*r,1.7*r,'#ffb333ac');
      haze(0,0,6*r,.13*r,'#ffcc7b72');
      for(let j=0;j<148;j++){
        const a=j*2.4+t*.04,L=r*(1.012+random(j)**5*(.08+.05*sin(j+2*t)));
        const path=new Path2D();path.moveTo(.88*r*cos(a),.88*r*sin(a));
        path.quadraticCurveTo(L*cos(a+.07),L*sin(a+.07),.97*r*cos(a+.17),.97*r*sin(a+.17));
        line(path,j%3?'#ff8b414b':'#ffe6a169',.22+r*.002);
      }
    }else haze(0,0,r*1.21,r*1.21,tint+'42');
    ctx.save();ctx.rotate(i?-.18:t*.048);
    if(planets.naturalWidth){
      const [x0,y0,R]=disks[i];ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();
      ctx.drawImage(planets,x0-R,y0-R,R*2,R*2,-r,-r,r*2,r*2);
    }else ctx.drawImage(skin(i),-r,-r,r*2,r*2);
    ctx.restore();
    if(i){
      ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();
      ctx.rotate(Math.atan2(y,x));
      ctx.drawImage(lightMap(i===3||i===7||i===8),-r,-r,2*r,2*r);
      ctx.restore();
    }
    if(i===6)rings(0);
    if(i===3||i===5){
      for(let m=0;m<(i===3?1:3);m++){
        const a=t*(.67-.12*m)+m*3;
        ctx.save();
        ctx.translate(r*(1.8+m*.36)*cos(a),r*1.36*sin(a));
        const radius=r*(i===3?.16:.076);
        ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.clip();
        if(planets.naturalWidth)ctx.drawImage(planets,439,22,368,368,-radius,-radius,2*radius,2*radius);
        ctx.rotate(Math.atan2(y,x));
        ctx.drawImage(lightMap(false),-radius,-radius,radius*2,radius*2);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  const milkyWay=new Image(),planets=new Image(),deepField=new Image();for(const img of [deepField,planets,milkyWay]){img.fetchPriority='low';img.decoding='async';}deepField.src='assets/deep-field.webp';
  milkyWay.src='assets/galaxy.webp';planets.src='assets/planets.webp';
  const disks=[[208,207,185],[623,206,184],[1041,206,185],[206,618,190],[622,617,185],[1040,616,191],[206,1036,186],[621,1035,187],[1038,1036,190]];
  const field=Array.from({length:4400},(_,i)=>[random(7000+i),random(12000+i),random(17000+i),random(22000+i)]);
  let distance=0,flight=null;
  function travel(to,time){
    flight={from:distance,to,start:time,duration:to>distance?12:5.2};
  }
  function ignition(t){
    if(t<181||t>189)return;
    const age=t-185.72,charge=ease(-4.65,-.3,age),pulse=ease(-.32,0,age)*(1-ease(0,1.67,age));
    const s=Math.min(width/420,height/670),y=height*mix(.379,.555,ease(-4.25,-.28,age));
    ctx.save();ctx.translate(width/2,y);ctx.scale(s,s);ctx.globalCompositeOperation='lighter';
    opacity((1-ease(.05,1.7,age))*ease(-4.66,-3.95,age),()=>{
      const k=1+charge*2+pulse*5;
      haze(0,0,28*k,28*k,'#ec651f6b');
      haze(0,0,63*k,1.1*k,'#ffb35ea4');
      shine(0,0,k*5.6,'#ffd7a3');
      for(let j=0;j<52;j++){
        const [a,b,c]=dust[j],q=a*TAU,L=(5+49*b**5)*k;
        ctx.save();ctx.rotate(q+.06*t);ctx.fillStyle='#ffcb7c44';
        ctx.beginPath();ctx.moveTo(0,-c*k*.35);ctx.lineTo(L,0);ctx.lineTo(0,c*k*.35);ctx.fill();ctx.restore();
      }
    });
    const limit=Math.hypot(width,height)/s;
    opacity(ease(-.04,.1,age)*(1-ease(.07,2.93,age)),()=>{
      const R=(1-Math.exp(-1.6*age))*limit*.58;
      haze(0,0,limit*.49,limit*.4,"#ffe7c450");
      haze(0,0,limit*.58,4+12*pulse,"#b2dcff80");
      if(R<=0)return;
      const wave=ctx.createRadialGradient(0,0,0,0,0,R);
      for(const [p,c] of [[0,'#ffce87ad'],[.32,'#ff6c1417'],[.89,'#ffbb7111'],[.95,'#ffd98944'],[1,'#ffbd7800']])wave.addColorStop(p,c);
      ctx.fillStyle=wave;ctx.fillRect(-R,-R,2*R,2*R);
      for(let i=0;i<1400;i++){
        const [a,b,c,d]=field[i],q=TAU*a,r=(.12+b*b*1.52)*R*(.75+age*.26);
        ctx.strokeStyle=i%4?'#ffe3bdab':'#b4d7ff92';ctx.lineWidth=.2+c*.95;
        const x=r*cos(q),y=r*sin(q),l=1-d*.23*Math.exp(-age*2.08);
        ctx.beginPath();ctx.moveTo(x*l,y*l);ctx.lineTo(x,y);ctx.stroke();
      }
    });
    ctx.restore();
  }
  function universe(t){
    if(distance<=0||!milkyWay.naturalWidth)return;
    const d=distance,wide=ease(.64,1,d);
    const span=Math.min(width,height*1.09),x=width*.5,y=height*.555;
    const pitchFactor=.32+.5*pitch/1.55,angle=(yaw-solarEpoch)*.27+t*.004;
    const diameter=span*1.18*Math.exp(3.35*(1-ease(.04,.64,d))-.88*wide);
    // Track the local arm before centering on the galactic bulge.
    const offset=.265*diameter*(1-ease(.23,.66,d));
    const roll=width<height?-.96:-.42;
    const X=x-offset*cos(roll),Y=y-offset*sin(roll);
    ctx.save();ctx.globalCompositeOperation='screen';
    opacity(ease(.01,.25,d),()=>{
      for(let i=0;i<field.length;i++){
        const [a,b,c,w]=field[i],depth=.18+1.6*c+d*3.1;
        const xx=(a-.5)*width*5/depth,yy=(b-.5)*height*5/depth;
        const size=(.26+1.55*w**7)*Math.max(1,span/1210);
        ctx.fillStyle=i%4?'#b3cafa8d':'#ffd9a8b2';
        ctx.fillRect(x+xx,y+yy,size,size);
      }
    });
    opacity(.78*wide,()=>{
      if(!deepField.naturalWidth)return;
      const size=Math.hypot(width,height)*(1.08+.83*(1-wide));
      ctx.save();ctx.translate(x,y);ctx.rotate(.072*yaw+.37);
      ctx.drawImage(deepField,-size/2,-size/2,size,size);ctx.restore();
      for(let i=0;i<78;i++){
        const [a,b,c,w]=field[i],q=TAU*a+angle*.26;
        const r=span*(.384+2.13*b*b)/(wide+.04),z=1+.22*cos(q)*w;
        const xx=x+r*cos(q)*z,yy=y+r*sin(q)*z;
        const size=span*(.03+.179*c**5)*z;
        if(xx<-size||xx>width+size||yy<-size||yy>height+size)continue;
        ctx.save();ctx.translate(xx,yy);ctx.rotate(i*2.4+angle*.4);
        ctx.globalAlpha*=.44+.56*random(i+1);
        const [gx,gy,l]=[[187,1081,320],[1049,729,167],[1103,923,280],[221,148,220],[114,433,165],[1026,159,257],[1146,394,195],[138,861,100]][i%8];
        ctx.drawImage(deepField,gx-l/2,gy-l/2,l,l,-size/2,-size/2,size,size);ctx.restore();
      }
    });
    opacity(ease(.08,.47,d)*(spiral.naturalWidth?1-ease(.69,1,d):1),()=>{
      ctx.translate(X,Y);ctx.rotate(roll);
      ctx.save();ctx.scale(1,pitchFactor);ctx.rotate(angle);
      ctx.drawImage(milkyWay,-diameter*.5,-diameter*.5,diameter,diameter);
      ctx.restore();
      // Individual stars have height above the disk and parallax on tilt.
      const size=Math.max(.6,span/760);
      for(let i=0;i<field.length;i++){
        const [a,b,c,w]=field[i],r=.44*Math.sqrt(a),q=angle+i%4*PI/2+5.9*r+.37*(b-.5);
        const xx=r*diameter*cos(q),yy=diameter*(r*sin(q)*pitchFactor+(c-.5)*.064*(1-pitchFactor));
        const k=size*(.35+1.17*w**6);
        ctx.fillStyle=i%4?'#d1e6ff94':'#ffb5a680';ctx.fillRect(xx,yy,k,k);
        if(i%141===0)shine(xx,yy,k*2,ice);
      }
      haze(0,0,diameter*.084,diameter*.048,'#ffdaa05c');
    });
    opacity(ease(.18,.35,d)*(1-ease(.5,.71,d)),()=>shine(x,y,span*.014,gold));
    ctx.restore();
  }
  function finale(t){
    ignition(t);
    if(t<185.72)return;
    if(solarEpoch===null)solarEpoch=yaw;
    if(flight){
      distance=mix(flight.from,flight.to,ease(0,flight.duration,t-flight.start));
      if(t>=flight.start+flight.duration)flight=null;
    }else if(!manualCamera)distance=smooth((t-195)/15);
    const lock=spiral.naturalWidth?ease(.69,1,distance):0;
    universe(t);
    if(lock){
      const quiet=ease(0,2.6,approach);
      ctx.save();ctx.globalAlpha=quiet;ctx.fillStyle="black";ctx.fillRect(0,0,width,height);
      ctx.globalAlpha=lock;ctx.globalCompositeOperation="screen";
      const size=Math.min(width,height*1.09)*.49;
      spiralAt(width*.5,height*.555,mix(size*1.92,size,lock),-.12-.45*(1-lock));
      ctx.restore();
    }
    opacity(1-ease(.21,.43,distance),()=>solar(t));
  }
  let manualCamera=false;

  function solar(time){
    const t=time-185.72, born=ease(0,1.39,t),unfold=ease(1.05,6.65,t);
    if(!born)return;
    if(solarEpoch===null)solarEpoch=yaw;
    const roll=width<height? -1.12:-.26;
    const tilt=.31+.55*(pitch/1.55);
    const s=Math.min(width/(width<height?Math.max(405,540*Math.hypot(cos(roll),tilt*sin(roll))):603),height/(width<height?810:Math.max(555,800*Math.hypot(sin(roll),tilt*cos(roll)))));
    const X=width*.5,Y=height*(.555-.063*sin(PI*ease(0,5,t)));
    const project=(r,a)=>[r*(cos(a)*cos(roll)-sin(a)*tilt*sin(roll)),r*(cos(a)*sin(roll)+sin(a)*tilt*cos(roll)),r*sin(a)];
    const items=worlds.map(([R,r,,,w,a],i)=>{
      const p=i?ease(.92+.26*i,3.1+.44*i,t):born;
      const angle=a+w*(t-7)+yaw-solarEpoch+1.6*(1-p);
      const [x,y,z]=project(R*p,angle);
      return {i,x,y,z,r:r*p,angle,p};
    });
    const target=items[focus>=0?focus:lastFocus]||items[0];
    const fly=reduced.matches?0:ease(1.02,3.55,t)*(1-ease(4.24,8.35,t))*(1-zoom);
    const scale=s*mix(1,Math.min(15,92/worlds[target.i][1]),zoom)*Math.exp(-12*distance)*(1+fly*10);
    const earth=items[3];
    const cx=X-scale*(target.x*zoom+earth.x*fly),cy=Y-scale*(target.y*zoom+earth.y*fly);
    ctx.save();ctx.globalAlpha*=born;ctx.translate(cx,cy);ctx.scale(scale,scale);
    targets.length=0;
    for(const o of items.slice(1)){
      opacity(o.p*(1-zoom*.7)*(1-fly)*.54,()=>{
        ctx.beginPath();ctx.ellipse(0,0,worlds[o.i][0]*o.p,worlds[o.i][0]*o.p*tilt,roll,0,TAU);
        ctx.strokeStyle=worlds[o.i][3]+'58';ctx.lineWidth=.8/Math.sqrt(scale);ctx.stroke();
        ribbon(v=>project(worlds[o.i][0]*o.p,o.angle+v),0,.68,worlds[o.i][3],.78);
      });
    }
    opacity(unfold*(1-zoom*.92)*(1-fly),()=>{
      for(let j=0;j<430;j++){
        const [a,b,c]=dust[j],[x,y]=project(118+b*13,a*TAU+t*.15+yaw-solarEpoch);
        ctx.fillStyle=j%4?'#d8b79c84':'#ffe1c1';ctx.fillRect(x,y,.4+c,.4+c);
      }
    });
    for(const o of items.sort((a,b)=>a.z-b.z)){
      if(o.p<.01)continue;
      targets.push({x:cx+scale*o.x,y:cy+scale*o.y,i:o.i,r:scale*o.r});
      opacity(o.p*(o.i===target.i?1:1-ease(.38,.95,zoom)),()=>globe(o.i,o.x,o.y,o.r,t));
    }
    ctx.restore();
  }
  let lastFocus=0;

  // One continuous cloud: each spark keeps its identity across the chapter.
  function constellation(u){
    const glow=ease(37,44,u);
    const phases=[1,7,12,16,20,25,32,36,41,46,51,55,61,65,69,75];
    let j=0;
    while(j<phases.length-2&&u>phases[j+1])j++;
    const [handX,handY]=sparkPath(u-9.92);
    function pos(k,i,a,b,c){
      const q=TAU*a,s=i%2?1:-1,r=107+22*b;
      switch(k){
        case 0:return [420*(a-.5),420*(b-.5)];
        case 1:return [r*sin(q+u*.16),r*cos(q+u*.16)];
        case 2:return [handX+27*b*sin(q),handY+29*b*cos(q)];
        case 3:return [handX+50*b*sin(q+u),handY+42*b*cos(q+u)];
        case 4:return [-18+20*sin(q)*b,116-18*c];
        case 5:return [170*Math.sqrt(c)*cos(q),134*Math.sqrt(c)*sin(q)-24];
        case 6:return [r*cos(q),r*sin(q)];
        case 7:return [(70+68*b)*cos(q-u*.5),(.26+.21*b)*r*sin(q-u*.5)+57*cos(q-u*.5)];
        case 8:return [s*15*b,58-104*a];
        case 9:return [r*cos(q+u),r*.45*sin(q+u)-53*cos(q+u)];
        case 10:return [107*sin(q)**3,-6.7*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q))];
        case 11:return [225*Math.sqrt(c)*cos(q),90*Math.sqrt(c)*sin(q)-116];
        case 12:return [s*(42+18*b*sin(q)), -53+20*b*cos(q)];
        case 13:return [r*sin(q+u*.48)*.55,-4+90*cos(q+u*.48)];
        case 14:return [16*b*sin(q),-31+16*b*cos(q)];
        default:return [(a-.5)*720,(b-.5)*850];
      }
    }
    opacity(.6*ease(1,4,u)*(1-ease(64,66,u))*(1-.83*ease(29,32,u)*(1-ease(49,52,u))),()=>{
      for(let i=0;i<355;i++){
        const [a,b,c]=dust[i],p=ease(phases[j]+.61*c,phases[j+1]-.34*b,u);
        const [x,y]=pos(j,i,a,b,c),[X,Y]=pos(j+1,i,a,b,c);
        const arc=sin(p*PI)*(13+54*c);
        const xx=mix(x,X,p)+arc*sin(a*7+u*.68),yy=mix(y,Y,p)+arc*cos(a*7+u*.68);
        const size=2.2+4*c;
        if(i%29===0)shine(xx,yy,1.6+c,glow>.5?gold:ice);
        else if(i%4===0)ctx.drawImage(atlas,i%8*16,(glow>.5?9:2)*20,16,20,xx,yy,size,size*1.25);
        else {ctx.fillStyle=glow>.5?'#ffbf90ad':'#cfebffac';ctx.fillRect(xx,yy,.6+c,.6+c);}
      }
    });
  }
  function night(t){
    const p=ease(116,122,t),warm=ease(152,165,t),space=ease(179,190,t);
    if(!p)return;
    opacity(p,()=>{
      haze(width*.38,height*.35,width*.66,height*.59,'#162a4f62');
      opacity(warm,()=>haze(width*.74,height*.51,width*.54,height*.54,'#93254645'));
      for(let i=0;i<520;i++){
        const [a,b,c]=dust[i],x=width*((a+t*.0015*c)%1),y=height*b;
        if(i%31===0)shine(x,y,(1.6+sin(t+i))*(.6+space),i%2?gold:ice);
        else{
          ctx.fillStyle=i%3?'#98c2f785':'#ffe6c997';
          const r=.22+c*c*(.68+space*.62);
          ctx.fillRect(x,y,r,r);
        }
      }
      opacity(space,()=>{
        ctx.save();ctx.translate(width/2,height*.53);ctx.rotate(-.8);
        const span=Math.hypot(width,height);
        for(let i=0;i<520;i++){
          const [a,b,c]=dust[i],x=(a-.5)*span,y=(b-.5)*span*.27*c+24*sin(a*12+t*.07);
          if(i%13===0)haze(x,y,span*.13,span*.055,i%2?'#7047bd19':'#4980cb20');
          ctx.fillStyle=i%3?'#dcefff9c':'#fca8dc96';ctx.fillRect(x,y,.4+b,.4+b);
        }
        ctx.restore();
        ctx.fillStyle='#fff9eb';
        for(let i=0;i<105;i++){
          const [a,b,c]=dust[i];
          ctx.beginPath();ctx.arc(width*a+15*sin(i+t*.48),((b+t*(.018+.046*c))%1)*(height+10)-5,.45+1.4*c*c,0,TAU);ctx.fill();
        }
      });
    });
  }
  function orrery(u){
    const open=ease(0,3,u)*(1-ease(6,10,u));
    opacity(open,()=>{
      for(let j=0;j<4;j++){
        ctx.save();ctx.rotate((j%2?1:-1)*u*.2+j);
        const path=new Path2D();path.ellipse(0,0,130+j*7,48+26*sin(.4*u+j),0,0,TAU);
        line(path,j%2?'#e7be956e':'#8cb9f992',.7);
        const phase=u*.66+j;
        shine((130+j*7)*cos(phase),(48+26*sin(.4*u+j))*sin(phase),4,j%2?ice:gold);
        ctx.restore();
      }
      for(let j=0;j<12;j++){
        const q=j*PI/6;
        at(82*sin(q),-82*cos(q),q,1,()=>line('M0 -4 L3 0 L0 4 L-3 0Z','#fbd5a9b5',1));
      }
    });
  }

  function winter(t){
    const u=t-116;
    if(t<116.15)waitForSnow(t);else waitText.style.opacity=0;
    if(u<1||u>75)return;
    const scale=Math.min(width/410,height/660);
    ctx.save();ctx.translate(width/2,height*(.48-.101*ease(134.74,137.52,t)+.101*ease(184.87,186.81,t)));ctx.scale(scale,scale);
    function sceneAt(a,b,draw,fadeIn=1.62,fadeOut=1.65){
      if(u>a&&u<b)opacity(ease(a,a+fadeIn,u)*(1-ease(b-fadeOut,b,u)),()=> {
        const p=(u-a)/(b-a),dir=a<20?1:-1;
        if(!reduced.matches){
          const push=1+.092*(a===9.92||a===51.24?1-p:p);
          ctx.translate(dir*11*sin(PI*p),8*(.5-p));
          ctx.scale(push,push);
        }
        draw(u-a);
      });
    }
    constellation(u);
    sceneAt(1,11.72,crystal);
    sceneAt(9.92,20.72,silhouette);
    sceneAt(19.15,32.27,grove);
    sceneAt(30.1,41.87,v=>clockFace(v-.77),2.42,2.1);
    sceneAt(39.72,53.42,v=>dawn(v-.22),2.07,2.28);
    sceneAt(51.24,63.88,sail,2.18,2.2);
    sceneAt(61.68,65.95,v=>skyLight(v*1.64));
    ctx.restore();
  }
  function render() {
    if (!started || width < 2 || height < 2) return;
    const t = storyTime();
    ctx.clearRect(0, 0, width, height);
    illustrations(t);
    if(t>=181){ctx.fillStyle='rgba(2,3,7,'+ease(181,184,t)+')';ctx.fillRect(0,0,width,height);}
    if(t>116)opacity(1-.94*ease(181.3,184,t)+.53*ease(186,191,t),()=>night(t+afterMusic));
    if(t>181)finale(t+afterMusic);
    const eventIndex = wordEvents.findIndex(event => t >= event.start && t < event.start + event.duration);
    const event = eventIndex >= 0 ? wordEvents[eventIndex] : null;
    const bloom = smooth((t - flowerStart) / (endingAt - flowerStart));
    closing.style.opacity=1-ease(103.84,105.6,t);
    if(t>=103.84)winter(t);else {winterText.style.opacity=0;waitText.style.opacity=0;}
    if(t>=flowerStart && t<120.8)drawFlower(t,bloom);
    if(t>102&&t<188)snow(t);
    if(t>=105.6){
      closing.hidden=true;
      const label=secondVocal(t);

      if(message.textContent!==label)message.textContent=label;
      scene.style.cursor=canTurn(t)?(pointer===null?'grab':'grabbing'):'default';
      return;
    }

    if (event) {
      if (activeEventIndex !== eventIndex) {
        activeEventIndex = eventIndex;
        message.textContent = event.word;
      }
      closing.hidden=true;
      const local = t - event.start;
      const formDuration = event.duration<.24?.006:Math.min(.13,event.duration*.20);
      const dissolveStart = event.duration - (event.duration<.24?.008:Math.min(.16,event.duration*.2));
      drawCodeShape([event.word], {
        centerY: height * .705,
        maxFont: height * .198,
        maxWidth: width * .90,
        form: clamp(local / formDuration, 0, 1),
        dissolve: smooth((local - dissolveStart) / (event.duration-dissolveStart)),
        alpha: 1,
        time: t,
        seed: eventIndex + 1
      });
    } else {
      activeEventIndex = -1;
      closing.hidden=t<flowerStart;
      if(t>=flowerStart){
        const n=starts.filter(start=>t>=start).length;
        if(closing.childElementCount===0){
          spans.forEach((span,i)=>{
            if(i) closing.append(i===1||i===5||i===7?'\u00a0':' ');
            closing.append(span);
          });
        }
        spans.forEach((span,i)=>{
          const progress=smooth((t-starts[i]+.04)/.28);
          span.style.opacity=progress;
          span.style.transform='translateY('+((1-progress)*8)+'px)';
        });
        const line=words.slice(0,n).join(' ');
        if(message.textContent!==line) message.textContent=line;
      }else message.textContent='';
    }
    scene.style.cursor = t >= flowerStart ? (pointer===null?'grab':'grabbing') : 'default';
  }

  function tick(now) {
    if(inFilm)return;
    if(started && forcedTime===null && storyTime()>=170)prepareFilm();
    if (!last) last = now;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (started && forcedTime === null && !trackRunning && !document.hidden) elapsed += dt;
    if(started && storyTime()>=184){
      if(audio.ended && forcedTime===null && !document.hidden){
        afterMusic+=dt;
        const t=storyTime()+afterMusic;
        if(t>=210 && pointer===null && idle>6 && !flight){
          if(distance<.999){
            focus=-1;
            travel(1,t);
          }else if((approach+=dt)>=2.6){
            playFilm();
            return;
          }
        }
      }
      if(focus>=0)lastFocus=focus;
      zoom=mix(zoom,focus>=0?1:0,1-Math.exp(-dt*5));
    }
    if (pointer===null && started && forcedTime===null && canTurn(storyTime())) {
      idle+=dt;
      yaw+=dt*(spin+(reduced.matches?0:.18*smooth((idle-1)/1.4)));
      spin*=Math.exp(-4*dt);
    }
    if (forcedTime===null && (frame++ % (reduced.matches ? 3 : 1)) === 0 && started) render();
    requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{resize();if(started && forcedTime!==null)render();}).observe(scene);
  resize();
  if (new URLSearchParams(location.search).get('test') === '1') {
    window.__postcardTest = Object.freeze({
      seek(seconds) {
        forcedTime = Math.max(0, Number(seconds) || 0);
        if (!started) startStory(false); else render();
      },
      duration: 191.03,
      wordEvents,secondEvents,
      flowerStart,
      get view(){return [yaw,pitch]},get artReady(){return portrait.naturalWidth>0 && props.naturalWidth===1536 && planets.naturalWidth>0 && milkyWay.naturalWidth>0 && deepField.naturalWidth>0},get solar(){return {targets,focus,zoom,distance}}
    });
  }
  requestAnimationFrame(tick);
})();
