/* Navigation state only — no added animation. */
(function(){
 const links=Array.from(document.querySelectorAll('header .section-nav a[href^="#"]'));
 const entries=links.map(link=>({link,section:document.getElementById(link.getAttribute('href').slice(1))})).filter(x=>x.section);
 if(!entries.length)return;
 const header=document.querySelector('header');
 let queued=false;
 function update(){
  queued=false;
  const mark=(header ? header.getBoundingClientRect().bottom : 0)+Math.min(130,(window.innerHeight||700)*.15);
  let selected=null;
  for(const item of entries)if(item.section.getBoundingClientRect().top<=mark)selected=item;
  if(window.scrollY>0 && window.scrollY+(window.innerHeight||0)>=document.documentElement.scrollHeight-20)selected=entries[entries.length-1];
  for(const item of entries){
   if(item===selected)item.link.setAttribute('aria-current','location');
   else item.link.removeAttribute('aria-current');
  }
 }
 function schedule(){
  if(queued)return;queued=true;
  if(window.requestAnimationFrame)window.requestAnimationFrame(update);else setTimeout(update,16);
 }
 window.addEventListener('scroll',schedule,{passive:true});
 document.addEventListener('scroll',schedule,{capture:true,passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('hashchange',schedule);
 window.addEventListener('pageshow',schedule);
 document.addEventListener('change',function(e){if(e.target && e.target.name==='site-language')schedule();});
 if(window.visualViewport)window.visualViewport.addEventListener('resize',schedule,{passive:true});
 document.documentElement.classList.add('js-section-nav');
 update();
})();
