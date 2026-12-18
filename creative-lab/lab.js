(() => {
  'use strict';
  const root = document.getElementById('root');
  const toolbar = document.getElementById('lab-toolbar');
  const ambient = document.getElementById('lab-ambient');
  const explanation = document.getElementById('lab-explanation');
  const dwellMs=new URLSearchParams(location.search).get('dwell')==='700'?700:3000;
  const modes = {
    baseline: 'The approved cinema experience is the comparison baseline.',
    focus: 'Rest your cursor on any film for '+(dwellMs===700?'0.7 seconds':'three seconds')+', or tap the focus icon.'
  };
  // Existing local film stills where available; the remaining films animate their
  // existing poster. Each palette is selected to complement that film's artwork.
  const films = {
    amateur: ['amateur-still.jpg','#3b627c','#151f31','#8ab7d0','65% 50%'],
    fantasticfour: ['fantasticfour-still.jpg','#347684','#152633','#9fd2d8','50% 50%'],
    moana2: ['moana2-still.jpg','#377c87','#30202d','#a5d7cf','50% 50%'],
    lilo: ['lilo-still.jpg','#315f8c','#252032','#91c4ed','35% 50%'],
    insideout2: ['insideout2-still.jpg','#764599','#28203f','#d6a1e8','58% 50%'],
    dune: ['dune-2026-still.jpg','#aa713a','#39251a','#e9bb80','50% 45%'],
    doomsday: ['doomsday-2026-still.jpg','#756121','#292616','#d7c28a','50% 50%'],
    hexed: [null,'#59518d','#27213b','#c0abe9'],
    focker: [null,'#887259','#302523','#e0c8a7'],
    hungergames: [null,'#76613b','#29271f','#d9c599'],
    violentnight: [null,'#973e42','#351e24','#e3a0a0'],
    littlemonsters: [null,'#587d36','#263124','#bad597'],
    spiderman: [null,'#99454c','#2d253e','#e3a1b2']
  };
  const fallback = [null,'#42576d','#191f2b','#a5bcd2'];
  const assetBase = '/perry-street-cinema-prototype/assets/movies/';
  const focusIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/><circle cx="10" cy="10" r="2.3"/></svg>';
  const closeIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg>';
  let mode = new URLSearchParams(location.search).get('mode');
  if(!Object.hasOwn(modes,mode)) mode='focus';
  let active = null, pending = null, dwell = null, observer = null;
  let mousePoint = null;
  // Hybrid laptops can report touch as their primary pointer even while a
  // physical mouse or trackpad is in use. Trust the actual pointer event.
  const isHoverInput = e => e.buttons===0 &&
    (e.pointerType==='mouse'||e.pointerType==='pen'||e.type.startsWith('mouse'));
  const cardFor = target => target instanceof Element ? target.closest('.movie-card') : null;
  const details = card => {
    const title = card.querySelector('h3');
    const poster = card.querySelector('.movie-poster-link .poster-button');
    const img = poster?.querySelector('img');
    if(!title || !img) return null;
    return {title:title.textContent,poster,img,palette:films[title.id.replace('card-title-','')] || fallback};
  };
  function cancelDwell(){
    clearTimeout(dwell);dwell=null;pending=null;
  }
  function changeButton(card,on){
    const button=card.querySelector('.focus-trigger');
    if(!button)return;
    button.innerHTML=on?closeIcon:focusIcon;
    button.setAttribute('aria-label',(on?'Close cinematic focus for ':'Focus on ')+card.querySelector('h3').textContent);
    button.setAttribute('aria-pressed',String(on));
    button.title=on?'Close focus':'Cinematic focus';
  }
  function close(){
    cancelDwell();
    observer?.disconnect();observer=null;
    if(active){
      active.card.classList.remove('focus-active');
      active.card.closest('.movie-grid')?.classList.remove('focus-engaged');
      changeButton(active.card,false);
      active=null;
    }
    document.body.classList.remove('cinematic-focus');
  }
  function prepareArtwork(card){
    const data=details(card);
    if(!data||!data.palette[0]||data.poster.querySelector('.focus-artwork'))return;
    const image=document.createElement('img');
    image.className='focus-artwork';
    image.alt='';
    image.setAttribute('aria-hidden','true');
    image.decoding='async';
    image.style.objectPosition=data.palette[4]||'center';
    image.addEventListener('load',()=>image.classList.add('artwork-ready'),{once:true});
    image.src=assetBase+data.palette[0];
    data.poster.append(image);
    if(image.complete&&image.naturalWidth)image.classList.add('artwork-ready');
  }
  function begin(card,manual){
    const data=details(card);
    if(mode!=='focus'||!data||!card.isConnected)return;
    if(active?.card===card){if(manual)close();return;}
    close();
    prepareArtwork(card);
    const [,light,dark,edge]=data.palette;
    const box=card.getBoundingClientRect();
    ambient.style.setProperty('--focus-light',light);
    ambient.style.setProperty('--focus-dark',dark);
    ambient.style.setProperty('--focus-x',Math.round((box.left+box.width/2)/innerWidth*100)+'%');
    card.style.setProperty('--focus-edge',edge);
    card.style.setProperty('--focus-halo',light+'80');
    active={card,manual};
    card.classList.add('focus-active');
    card.closest('.movie-grid')?.classList.add('focus-engaged');
    changeButton(card,true);
    document.body.classList.add('cinematic-focus');
    observer=new IntersectionObserver(entries=>{
      if(active?.card===card&&entries.some(entry=>!entry.isIntersecting))close();
    });
    observer.observe(card);
  }
  function startDwell(card,e){
    if(!isHoverInput(e))return;
    mousePoint={x:e.clientX,y:e.clientY};
    if(mode!=='focus'||!details(card)||active?.card===card||pending===card)return;
    if(active)close();
    cancelDwell();
    pending=card;
    prepareArtwork(card);
    dwell=setTimeout(()=>{
      const target=pending;
      pending=null;dwell=null;
      // Hit-test the last actual pointer position instead of depending on the
      // browser's :hover or input-capability media queries.
      const hit=mousePoint&&cardFor(document.elementFromPoint(mousePoint.x,mousePoint.y));
      if(target===card&&card.isConnected&&hit===card&&!document.hidden)begin(card,false);
    },dwellMs);
  }
  function syncDetail(){
    const main=root.querySelector('main.detail');
    const [route,id]=location.hash.slice(1).split('/');
    const enabled=mode==='focus'&&main&&(route==='film'||route==='sessions');
    document.body.classList.toggle('lab-detail-focus',!!enabled);
    const message=enabled?'Film discovery · Official trailer and sample showtimes.':modes[mode];
    if(explanation.textContent!==message)explanation.textContent=message;
    if(!main)return;
    main.classList.toggle('lab-film-detail',!!enabled);
    main.classList.toggle('lab-booking-intent',!!enabled&&route==='sessions');
    const button=main.querySelector('.lab-detail-showings');
    const sessions=main.querySelector('.session-panel');
    const heading=sessions?.querySelector('h2');
    if(!enabled){
      button?.remove();
      if(heading?.dataset.originalText){heading.textContent=heading.dataset.originalText;delete heading.dataset.originalText;}
      return;
    }
    const [,light,dark,edge]=films[id]||fallback;
    for(const [prop,value] of [['--detail-light',light],['--detail-dark',dark],['--detail-edge',edge]])main.style.setProperty(prop,value);
    ambient.style.setProperty('--focus-light',light);
    ambient.style.setProperty('--focus-dark',dark);
    ambient.style.setProperty('--focus-x','35%');
    // Keep the existing React date and time buttons; no new booking model.
    if(heading&&sessions.querySelector('.session-dates')){
      if(!heading.dataset.originalText)heading.dataset.originalText=heading.textContent;
      if(heading.textContent!=='Choose a showing')heading.textContent='Choose a showing';
      if(!button&&route==='film'){
        const b=document.createElement('button');
        b.type='button';b.className='primary lab-detail-showings';b.textContent='View showtimes';
        main.querySelector('.detail-meta')?.after(b);
        b.addEventListener('click',()=>{
          const panel=main.querySelector('.session-panel');
          if(!panel)return;
          panel.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
          panel.querySelector('.session-dates [aria-pressed=true]')?.focus({preventScroll:true});
        });
      }else if(route==='sessions')button?.remove();
    }
  }
  function sync(){
    if(active&&!active.card.isConnected)close();
    if(pending&&!pending.isConnected)cancelDwell();
    syncDetail();
    root.querySelectorAll('.movie-card').forEach(card=>{
      if(mode!=='focus'||!details(card)){
        card.querySelector('.focus-trigger')?.remove();
        card.querySelector('.focus-artwork')?.remove();
        delete card.dataset.focusReady;
        return;
      }
      if(!card.querySelector('.focus-trigger')){
        card.dataset.focusReady='true';
        const b=document.createElement('button');
        b.type='button';b.className='focus-trigger';
        card.append(b);changeButton(card,false);
      }
    });
  }
  function setMode(next){
    close();mode=next;root.classList.toggle('focus-enabled',mode==='focus');
    toolbar.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    explanation.textContent=modes[mode];
    const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u);
    sync();
  }
  toolbar.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode);});
  document.getElementById('lab-jump').addEventListener('click',()=>{
    const target=[...root.querySelectorAll('.movie-card')].find(c=>c.querySelector('h3')?.textContent==='The Amateur')||document.getElementById('movies');
    if(!target){location.hash='';return;}
    close();
    const top=target.getBoundingClientRect().top+scrollY-(getComputedStyle(toolbar).position==='sticky'?toolbar.offsetHeight:0)-32;
    scrollTo({top,behavior:'instant'});
  });
  root.addEventListener('click',e=>{
    const button=e.target.closest('.focus-trigger');if(!button)return;
    e.preventDefault();begin(button.closest('.movie-card'),true);
  });
  const pointerEvents='PointerEvent' in window;
  root.addEventListener(pointerEvents?'pointerover':'mouseover',e=>{
    if(!isHoverInput(e))return;
    const card=cardFor(e.target);
    if(card&&!card.contains(e.relatedTarget))startDwell(card,e);
  });
  root.addEventListener(pointerEvents?'pointerout':'mouseout',e=>{
    if(!isHoverInput(e))return;
    const card=cardFor(e.target);
    if(!card||card.contains(e.relatedTarget))return;
    if(pending===card)cancelDwell();
    if(active?.card===card&&!active.manual)close();
  });
  document.addEventListener(pointerEvents?'pointermove':'mousemove',e=>{
    if(!isHoverInput(e))return;
    mousePoint={x:e.clientX,y:e.clientY};
    const card=cardFor(e.target);
    if(active&&card!==active.card&&(!active.manual||card))close();
    if(pending&&pending!==card)cancelDwell();
    if(card&&!active&&!pending)startDwell(card,e);
  },{passive:true});
  if(pointerEvents)document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')cancelDwell();
  },{passive:true});
  // Scrolling cancels a hover, and does not re-arm it until the pointer moves.
  window.addEventListener('scroll',()=>{cancelDwell();if(active&&!active.manual)close();},{passive:true,capture:true});
  window.addEventListener('resize',()=>{cancelDwell();if(active&&!active.manual)close();});
  window.addEventListener('hashchange',()=>{close();queueMicrotask(sync);});
  window.addEventListener('blur',()=>{cancelDwell();if(active&&!active.manual)close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  setMode(mode);
})();
