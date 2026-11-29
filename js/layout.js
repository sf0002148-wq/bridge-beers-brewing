/* Fixed header, scroll offsets and reduced-motion-aware reveal effects. */
(function(){
  const html=document.documentElement;
  const header=document.querySelector('header');
  const motionPreference=window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced=()=>!!(motionPreference && motionPreference.matches);
  const updateOffset=()=>{
    if(!header)return;
    const height=Math.ceil(header.getBoundingClientRect().height);
    html.style.setProperty('--fixed-header-height',height+'px');
    html.style.setProperty('--header-offset',(height+12)+'px');
  };
  if(header){
    updateOffset();
    html.classList.add('js-fixed-header');
    updateOffset();
    window.addEventListener('pageshow',updateOffset,{passive:true});
    window.addEventListener('orientationchange',updateOffset,{passive:true});
    if(window.visualViewport)window.visualViewport.addEventListener('resize',updateOffset,{passive:true});
    if(document.fonts && document.fonts.ready)document.fonts.ready.then(updateOffset);
  }
  if(header && 'ResizeObserver' in window){
    try{new ResizeObserver(updateOffset).observe(header)}catch(_){}
  }
  window.addEventListener('resize',updateOffset,{passive:true});
  const topLink=document.querySelector('.back-to-top');
  if(topLink)topLink.addEventListener('click',event=>{
    event.preventDefault();
    try{window.scrollTo({top:0,behavior:reduced()?'auto':'smooth'})}
    catch(_){window.scrollTo(0,0)}
  });

  const items=Array.from(document.querySelectorAll('[data-reveal]'));
  if(!items.length||reduced())return;
  const remaining=new Set(items);
  const frame=window.requestAnimationFrame ? cb=>window.requestAnimationFrame(cb) : cb=>setTimeout(cb,16);
  let observer=null, queued=false;
  function reveal(el){
    if(!remaining.has(el))return;
    el.classList.add('is-visible');remaining.delete(el);
    if(observer)observer.unobserve(el);
  }
  function check(){
    queued=false;
    if(!remaining.size)return;
    const viewport=window.visualViewport;
    const bottom=viewport ? viewport.offsetTop+viewport.height : (window.innerHeight||html.clientHeight);
    const top=viewport ? viewport.offsetTop : 0;
    // A small intersection is enough, including very tall cards on phones.
    remaining.forEach(el=>{
      const r=el.getBoundingClientRect();
      const threshold=Math.min(22,Math.max(5,r.height*.04));
      if(r.top<bottom-threshold && r.bottom>top+threshold)reveal(el);
      else if(r.bottom<=top)reveal(el); // already passed during a rapid fling or anchor jump
    });
  }
  function schedule(){
    if(!queued&&remaining.size){queued=true;frame(check)}
  }
  function showAll(){
    remaining.forEach(reveal);
    if(observer)observer.disconnect();
    html.classList.remove('js-motion');
  }
  try{
    // Keep the manual viewport check active as a fallback for mobile WebKit/web views.
    window.addEventListener('scroll',schedule,{passive:true});
    document.addEventListener('scroll',schedule,{passive:true,capture:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('orientationchange',schedule,{passive:true});
    window.addEventListener('touchmove',schedule,{passive:true});
    window.addEventListener('touchend',schedule,{passive:true});
    window.addEventListener('hashchange',schedule);
    window.addEventListener('pageshow',schedule);
    if(window.visualViewport){
      window.visualViewport.addEventListener('scroll',schedule,{passive:true});
      window.visualViewport.addEventListener('resize',schedule,{passive:true});
    }
    if('IntersectionObserver' in window){
      try{
        observer=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{if(entry.isIntersecting&&entry.intersectionRatio>0)reveal(entry.target)});
        },{threshold:[0,.035],rootMargin:'0px 0px -8px 0px'});
      }catch(_){observer=null}
    }
    html.classList.add('js-motion');
    // Allow a paint with the hidden styles, then trigger the initial reveals.
    frame(()=>frame(()=>{
      if(observer)remaining.forEach(el=>observer.observe(el));
      check();
    }));
    if(motionPreference){
      const preferenceChanged=()=>{if(reduced())showAll()};
      if(motionPreference.addEventListener)motionPreference.addEventListener('change',preferenceChanged);
      else if(motionPreference.addListener)motionPreference.addListener(preferenceChanged);
    }
  }catch(_){showAll()}
})();
