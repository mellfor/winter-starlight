(() => {
  // Stroke paths in pen order. The baseline is y=16.
  const pen={
    х:[12,'M0 10Q4 4 6 11Q8 21 13 12M12 7Q10 5 6 11Q1 19 0 15'],
    И:[24,'M-2 6Q4 -2 6 0L2 17Q14 9 20 -2Q12 24 24 12'],
    л:[13,'M-2 14Q0 23 8 7Q7 22 14 12'],
    ц:[15,'M0 12L4 7Q-1 27 11 7Q8 19 13 15Q16 14 11 22Q9 23 16 12'],
    ё:[10,'M0 12C8 12 9 5 5 7C-1 10 -1 22 11 12M4 3l.2 .1M9 2l.2 .1'],
    щ:[21,'M0 12L4 7Q0 26 11 7Q7 26 18 7Q14 19 19 15Q22 14 17 22Q15 23 22 12'],
    ',':[6,'M3 15L1 19'],
    Н:[22,'M-3 6Q1 -2 6 0L3 16M0 10Q11 7 19 7M22 -3Q17 4 16 13Q15 20 22 12'],
    А:[21,'M-6 13C-6 20 1 17 6 10L15 -4Q14 23 21 12M1 11L17 8'],
    а:[12,'M9 8C5 3 -2 16 3 16Q6 16 10 7Q6 22 13 12'],
    б:[12,'M12 -1C9 3 4 1 2 9C-2 22 10 16 10 10C10 5 5 7 2 13M10 12Q11 14 13 12'],
    в:[11,'M0 13C11 4 9 -5 5 0C2 4 -1 18 5 16C12 14 10 5 4 10Q7 17 12 12'],
    д:[12,'M10 8C5 3 -2 16 3 16Q6 16 10 7C9 16 7 27 2 24C-2 21 8 18 13 12'],
    е:[10,'M0 12C8 12 9 5 5 7C-1 10 -1 22 11 12'],
    ж:[21,'M0 9Q8 3 6 12Q5 17 1 16M5 12L15 10M12 6L9 16M15 10Q19 3 20 8M15 10Q14 21 22 12'],
    з:[10,'M0 10Q4 5 7 7Q10 10 3 12C15 9 5 28 0 23Q-2 21 11 12'],
    и:[13,'M0 12L4 7Q-1 27 11 7Q7 22 14 12'],
    й:[13,'M0 12L4 7Q-1 27 11 7Q7 22 14 12M6 2Q8 6 12 1'],
    к:[12,'M0 12L4 7L2 16M3 13Q11 3 11 8M5 11Q8 21 13 12'],
    м:[16,'M-1 13Q-1 20 3 14L6 7L8 16L14 7Q11 22 17 12'],
    н:[13,'M0 12L4 7L2 16M3 12L10 11M12 7Q7 22 14 12'],
    о:[11,'M8 7C3 5 -2 16 4 16C10 16 12 5 7 7Q5 12 12 12'],
    п:[13,'M0 12L4 7L2 16Q13 0 10 13Q9 19 14 12'],
    р:[12,'M0 12L5 7L0 24M4 13Q11 2 10 11Q9 17 5 16L13 12'],
    с:[10,'M8 10C11 2 1 8 1 14Q2 20 11 12'],
    т:[19,'M0 12L4 7L2 16Q12 0 8 16Q18 0 16 13Q15 19 20 12'],
    у:[12,'M0 12L4 7Q-1 26 11 7C10 15 6 27 1 24Q-2 21 13 12'],
    ч:[12,'M0 12L4 7Q1 17 10 11M11 7Q7 22 13 12'],
    ш:[19,'M0 12L4 7Q0 26 11 7Q7 26 18 7Q14 22 20 12'],
    ы:[17,'M0 12L4 7Q0 20 8 15Q12 10 4 12M15 7Q11 22 18 12'],
    ь:[11,'M0 12L4 7Q0 21 8 15Q12 10 4 12M9 13L12 12'],
    э:[12,'M1 9C7 3 13 9 7 15Q2 18 0 15M3 11L12 12'],
    ю:[18,'M0 12L4 7L2 16M3 12L8 11C13 1 20 9 13 15Q6 19 8 11M16 11L19 12'],
    я:[12,'M-1 16L6 12C-1 12 4 5 10 7Q6 22 13 12'],
    '.':[6,'M2 15L2.3 15.4'],
    T:[18,'M-7 5C-4 -5 12 3 22 -2M12 0C8 6 9 24 -2 14'],
    h:[13,'M-1 13C11 0 6 -6 4 -1L1 16Q14 0 10 13Q9 19 14 12'],
    e:[10,'M0 12C8 12 9 5 5 7C-1 10 -1 22 11 12'],
    E:[17,'M15 2C17 -6 -2 1 7 7C-6 10 0 22 16 12M4 8L12 6'],
    n:[13,'M0 12L4 7L2 16Q13 0 10 13Q9 19 14 12'],
    d:[16,'M9 8C4 3 -2 16 3 16Q9 16 14 -4Q4 24 18 12']
  };
  const lines=['На этом заканчивается моё письмо.','А наша с тобой история','продолжается.','И впереди у неё ещё столько','прекрасных страниц, которые нам','только предстоит написать вместе.','The End'];
  const svg=document.querySelector('#postscript');
  svg.setAttribute('aria-label',lines.join(' '));
  let delay=0;
  function stroke(path,transform,duration,weight){
    const p=document.createElementNS(svg.namespaceURI,'path');
    p.setAttribute('d',path);p.setAttribute('transform',transform);
    p.setAttribute('pathLength','1');p.setAttribute('stroke-width',weight);
    p.style.setProperty('--delay',delay+'ms');p.style.setProperty('--duration',duration+'ms');
    svg.append(p);delay+=duration;
  }
  lines.forEach((line,i)=>{
    const scale=i===6?2.36:.92;
    let x=-Array.from(line,c=>c===' '?7:pen[c][0]).reduce((a,b)=>a+b)/2;
    for(const c of line){
      if(c===' '){x+=7;delay+=75;continue}
      const [width,d]=pen[c];
      stroke(d,'translate(200 '+[16,56,89,131,164,197,271][i]+') rotate(-2) scale('+scale+') skewX(-11) translate('+x+' '+Math.sin(x*.31)*.42+')',i===6?260:58+width,i===6?1.32:1.62);
      x+=width;
    }
    delay+=i===2?850:245;
  });
  stroke('M119 333Q175 319 267 324Q277 325 254 327L181 334','',640,1.3);
  const copy=document.querySelector('#letter-copy');
  function reveal(){
    if(!svg.hidden && svg.getBoundingClientRect().top<copy.getBoundingClientRect().bottom-40)
      svg.classList.add('writing');
  }
  copy.addEventListener('scroll',reveal,{passive:true});
  window.addEventListener('resize',reveal);
  window.letterEnding=done=>{
    svg.hidden=!done;svg.toggleAttribute('hidden',!done);
    if(done)requestAnimationFrame(reveal);else svg.classList.remove('writing');
  };
})();
