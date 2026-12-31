(()=>{
  const button=document.querySelector('#start-story');
  const listening=document.querySelector('#listening');
  if(!new URLSearchParams(location.search).get('chapter')){
    listening.hidden=false;
    button.setAttribute('aria-describedby',listening.id);
  }
  const film=document.querySelector('#film');
  const url='assets/lilies.mp3';
  let ctx,ready,playing=false,backup;
  window.keyTap=i=>{
    if(!ctx)return;
    const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*.115),rate),data=b.getChannelData(0);
    const pitch=1+.09*Math.sin(i*37);
    let wood=0;
    for(let j=0;j<data.length;j++){
      const t=j/rate*pitch,n=Math.random()*2-1;
      wood+=.24*(n-wood);
      data[j]=.18*n*Math.exp(-410*t)+(.13*Math.sin(1350*t)+.07*Math.sin(3390*t)+.23*wood)*Math.exp(-66*t)
        +(t>.035?.085*n*Math.exp(-320*(t-.035)):0);
    }
    const key=ctx.createBufferSource();
    key.buffer=b;key.connect(ctx.destination);key.start();
  };
  function resume(){
    if(ctx && ctx.state!=='running')ctx.resume().catch(()=>{});
    if(backup?.paused && !document.hidden)backup.play().catch(()=>{});
  }
  button.addEventListener('click',()=>{
    listening.hidden=true;
    button.removeAttribute('aria-describedby');
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      resume();
      const unlock=ctx.createBufferSource();
      unlock.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      unlock.connect(ctx.destination);
      unlock.start();
    }catch{ctx=null}
  },{once:true,capture:true});
  function prepare(){
    if(ctx)ready??=fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>null);
    return ready;
  }
  film.addEventListener('playing',prepare,{once:true});
  document.addEventListener('pointerdown',resume);
  document.addEventListener('visibilitychange',()=>{
    if(!playing)return;
    if(document.hidden){ctx?.suspend().catch(()=>{});backup?.pause()}
    else resume();
  });
  window.beginMusic=async()=>{
    if(playing)return;
    playing=true;
    resume();
    const buffer=await prepare();
    if(!buffer){
      backup=new Audio(url);
      backup.loop=true;
      backup.volume=0;
      resume();
      const fade=()=>{
        backup.volume=Math.min(1,backup.currentTime/3);
        if(backup.currentTime>=3)backup.removeEventListener('timeupdate',fade);
      };
      backup.addEventListener('timeupdate',fade);
      return;
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;
    source.loop=true;
    source.connect(gain).connect(ctx.destination);
    gain.gain.setValueAtTime(0,ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1,ctx.currentTime+3);
    source.start();
  };
})();
