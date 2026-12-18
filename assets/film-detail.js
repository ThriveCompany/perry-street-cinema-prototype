/* Approved film decision page for the public prototype. No discovery-card experiments. */
(() => {
  'use strict';
  const root = document.getElementById('root');
  if(!root)return;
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

  function sync(){
    const main=root.querySelector('main.detail');
    const [route,id]=location.hash.slice(1).split('/');
    const enabled=!!main&&(route==='film'||route==='sessions');
    document.body.classList.toggle('film-detail-active',enabled);
    if(!main)return;
    main.classList.toggle('film-decision-page',enabled);
    main.classList.toggle('booking-intent',enabled&&route==='sessions');
    const button=main.querySelector('.detail-showings-shortcut');
    const sessions=main.querySelector('.session-panel');
    const heading=sessions?.querySelector('h2');
    if(!enabled){
      button?.remove();
      if(heading?.dataset.originalText){
        heading.textContent=heading.dataset.originalText;
        delete heading.dataset.originalText;
      }
      return;
    }
    const [,light,dark,edge]=films[id]||fallback;
    for(const [prop,value] of [['--detail-light',light],['--detail-dark',dark],['--detail-edge',edge]])main.style.setProperty(prop,value);
    document.body.style.setProperty('--film-light',light);
    document.body.style.setProperty('--film-dark',dark);
    if(!heading||!sessions.querySelector('.session-dates')){button?.remove();return;}
    if(!heading.dataset.originalText)heading.dataset.originalText=heading.textContent;
    if(heading.textContent!=='Choose a showing')heading.textContent='Choose a showing';
    if(!button&&route==='film'){
      const b=document.createElement('button');
      b.type='button';b.className='primary detail-showings-shortcut';b.textContent='View showtimes';
      main.querySelector('.detail-meta')?.after(b);
      b.addEventListener('click',()=>{
        const panel=main.querySelector('.session-panel');
        if(!panel)return;
        panel.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        panel.querySelector('.session-dates [aria-pressed=true]')?.focus({preventScroll:true});
      });
    }else if(route==='sessions')button?.remove();
  }
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  window.addEventListener('hashchange',()=>queueMicrotask(sync));
  sync();
})();
