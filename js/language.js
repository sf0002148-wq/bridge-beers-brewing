/* Native radio buttons remain usable with CSS-only language switching. */
(function(){
 const ja=document.getElementById('language-ja'), en=document.getElementById('language-en');
 if(!ja||!en)return;
 function update(){
  const english=en.checked;
  document.documentElement.classList.toggle('show-en',english);
  document.documentElement.lang=english?'en':'ja';
  document.title=english?'BRIDGE BEERS BREWING | Akashi Craft Beer – Unofficial Web Design Project':'BRIDGE BEERS BREWING | 明石のクラフトビール（非公式Webデザイン作品）';
  document.querySelectorAll('[data-ja-alt],[data-ja-aria-label],[data-ja-title]').forEach(function(el){
   ['alt','aria-label','title'].forEach(function(attr){
    const val=el.getAttribute('data-'+(english?'en':'ja')+'-'+attr);
    if(val!==null)el.setAttribute(attr,val);
   });
  });
 }
 ja.addEventListener('change',update);en.addEventListener('change',update);
 window.addEventListener('pageshow',update);update();
})();
