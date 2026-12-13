(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.querySelector('.scene-hero');
  const stage = document.querySelector('.hero-stage');
  const heroImage = stage.querySelector('.bg');
  const heroCopy = stage.querySelector('.hero-inner');
  const ghost = stage.querySelector('.hero-ghost');
  const journey = document.querySelector('.forest-journey');
  const chapters = [...document.querySelectorAll('.journey-chapter')];
  const shots = [...document.querySelectorAll('.journey-shot')];
  const chapterButtons = [...document.querySelectorAll('[data-chapter]')];
  const progressBar = document.querySelector('.journey-track i');
  const about = document.querySelector('.about-portrait');
  const contact = document.querySelector('.scene-contact');
  const toggle = document.querySelector('#motion-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer:fine)');
  const lightDevice = matchMedia('(max-width:900px),(pointer:coarse)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  let manualPause = false;
  let enabled = false;
  let frame = 0;
  let activeChapter = -1;
  let mouseX = 0, mouseY = 0;
  let heroOnscreen = true;
  let lastTime = 0;
  const canvas = document.querySelector('#forest-particles');
  const context = canvas.getContext('2d');
  let canvasWidth = 0, canvasHeight = 0;
  const motes = Array.from({length:32}, (_, i) => ({x:((i*37+11)%101)/101,y:((i*19+7)%97)/97,r:.5+(i%4)*.35,speed:.000008+(i%5)*.000003,phase:i*2.3}));
  function progress(element) {
    const rect = element.getBoundingClientRect();
    return clamp(-rect.top / Math.max(1, rect.height - innerHeight));
  }
  function selectChapter(index) {
    if (activeChapter === index) return;
    activeChapter = index;
    chapters.forEach((chapter, i) => {
      chapter.setAttribute('aria-hidden', enabled && i !== index ? 'true' : 'false');
      chapterButtons[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  function render() {
    frame = 0;
    if (!enabled) return;
    const hp = progress(hero);
    const heroBounds = hero.getBoundingClientRect();
    if (heroBounds.bottom > 0 && heroBounds.top < innerHeight) {
      heroImage.style.transform = `translate3d(${mouseX*10}px,${-hp*45+mouseY*7}px,0) scale(${1.08+hp*.25})`;
      heroCopy.style.transform = `translate3d(0,${-hp*110}px,0) scale(${1-hp*.08})`;
      heroCopy.style.opacity = String(1-ease((hp-.2)/.65));
      heroCopy.style.filter = `blur(${ease((hp-.5)/.5)*7}px)`;
      ghost.style.transform = `translate3d(-50%,${-hp*80}px,0) scale(${1+hp*.15})`;
      stage.querySelector('.scroll-cue').style.opacity = String(1-hp*2);
    }
    const jp = progress(journey);
    const jrect = journey.getBoundingClientRect();
    if (jrect.bottom > 0 && jrect.top < innerHeight) {
      // Each shot holds before a circular reveal carries us into the next scale.
      const first = ease((jp-.23)/.14);
      const second = ease((jp-.59)/.14);
      shots[1].style.clipPath = `circle(${first*110}% at 70% 50%)`;
      shots[2].style.clipPath = `circle(${second*110}% at 30% 55%)`;
      shots.forEach((shot,i) => {
        const local = clamp((jp-i*.36)/.36);
        shot.querySelector('img').style.transform = `scale(${1.12+local*.13}) translate3d(${(local-.5)*(i%2?-3:3)}%,${-local*2}%,0)`;
      });
      const weights = [1-ease((jp-.20)/.08),ease((jp-.30)/.08)*(1-ease((jp-.56)/.08)),ease((jp-.66)/.08)];
      weights.forEach((weight,i) => {
        chapters[i].style.opacity = String(weight);
        chapters[i].style.visibility = weight < .005 ? 'hidden' : 'visible';
        chapters[i].style.transform = `translate3d(0,${(1-weight)*(i === 0?-45:45)}px,0)`;
      });
      selectChapter(jp<.30 ? 0 : jp<.66 ? 1 : 2);
      progressBar.style.transform = `scaleX(${jp})`;
    }
    const ar = about.getBoundingClientRect();
    if(ar.bottom>0 && ar.top<innerHeight){
      const ap=clamp((innerHeight-ar.top)/(innerHeight+ar.height));
      about.style.transform=`perspective(1400px) rotateY(${(ap-.5)*-7}deg) translateY(${(ap-.5)*-32}px)`;
    }
    const cr=contact.getBoundingClientRect();
    if(cr.top<innerHeight && cr.bottom>0){contact.querySelector('.bg').style.transform=`translateY(${(cr.top/innerHeight)*60}px) scale(1.08)`;}
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function resizeCanvas(){
    canvasWidth=stage.clientWidth;canvasHeight=stage.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=canvasWidth*dpr;canvas.height=canvasHeight*dpr;
    if(context)context.setTransform(dpr,0,0,dpr,0,0);
  }
  let particleFrame=0;
  function particles(time){
    particleFrame=0;
    if(!enabled||!heroOnscreen||document.hidden||!context||lightDevice.matches)return;
    if(time-lastTime>32){
      context.clearRect(0,0,canvasWidth,canvasHeight);
      motes.forEach(m=>{
        const y=((m.y-time*m.speed)%1+1)%1;
        const x=m.x+Math.sin(time*.00018+m.phase)*.035;
        const alpha=.08+(Math.sin(time*.0006+m.phase)+1)*.13;
        context.fillStyle=`rgba(238,232,190,${alpha})`;
        context.beginPath();context.arc(x*canvasWidth,y*canvasHeight,m.r,0,Math.PI*2);context.fill();
      });
      lastTime=time;
    }
    particleFrame=requestAnimationFrame(particles);
  }
  function startParticles(){if(lightDevice.matches)return;if(!particleFrame && enabled && heroOnscreen && !document.hidden)particleFrame=requestAnimationFrame(particles);}
  function toggleLabels(){
    const tr=root.lang==='tr';
    toggle.setAttribute('aria-pressed',String(!enabled));
    toggle.disabled=reduce.matches;
    toggle.setAttribute('aria-label',enabled?(tr?'Sinematik hareketleri durdur':'Pause cinematic motion'):(tr?'Sinematik hareketleri aç':'Enable cinematic motion'));
    if(reduce.matches)toggle.setAttribute('aria-label',tr?'Sistem ayarında hareket azaltma etkin':'Reduced motion enabled in system settings');
    toggle.innerHTML=enabled?'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2"/></svg>':'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 8 5-8 5Z" fill="currentColor"/></svg>';
  }
  function configure(){
    enabled=!reduce.matches&&!manualPause;
    root.classList.toggle('cinema-enabled',enabled);
    root.classList.toggle('motion-paused',!enabled);
    activeChapter=-1;
    if(!enabled){
      [heroImage,heroCopy,ghost,about,contact.querySelector('.bg'),...chapters,...shots,...shots.map(s=>s.querySelector('img'))].forEach(el=>['transform','opacity','filter','clip-path','visibility'].forEach(property=>el.style.removeProperty(property)));
      chapters.forEach(el=>el.removeAttribute('aria-hidden'));
      document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
      stage.querySelector('.scroll-cue').style.opacity='1';
      if(particleFrame)cancelAnimationFrame(particleFrame);particleFrame=0;
      if(context)context.clearRect(0,0,canvasWidth,canvasHeight);
    }
    toggleLabels();resizeCanvas();schedule();startParticles();
  }
  toggle.addEventListener('click',()=>{manualPause=!manualPause;configure();});
  new MutationObserver(toggleLabels).observe(root,{attributes:true,attributeFilter:['lang']});
  reduce.addEventListener('change',configure);
  chapterButtons.forEach((button,i)=>button.addEventListener('click',()=>{
    const targets=[.08,.46,.84];
    const top=journey.getBoundingClientRect().top+scrollY;
    scrollTo({top:top+(journey.offsetHeight-innerHeight)*targets[i],behavior:enabled?'smooth':'auto'});
  }));
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{resizeCanvas();schedule();},{passive:true});
  stage.addEventListener('pointermove',e=>{
    if(!enabled||!fine.matches)return;
    mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2;schedule();
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{mouseX=0;mouseY=0;schedule();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    heroOnscreen=entries[0].isIntersecting;if(heroOnscreen)startParticles();
  }).observe(stage);
  document.addEventListener('visibilitychange',startParticles);
  configure();
})();
