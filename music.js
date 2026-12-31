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
