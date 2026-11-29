/* Native muted autoplay + viewport control for mobile browsers. */
(function () {
  const v = document.querySelector('.taproom-film-video');
  if (!v) return;
  const motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  v.defaultMuted = true;
  v.muted = true;
  v.playsInline = true;
  v.loop = false;
  // Hysteresis avoids repeated play/pause near the viewport edge.
  const START_RATIO = .20, STOP_RATIO = .10;
  let ended = false, manualPause = false, internalPause = false;
  let inZone = false, pending = false, attempts = 0, queued = false, retryId = 0;

  function fraction() {
    const r = v.getBoundingClientRect();
    const vp = window.visualViewport;
    const header = document.querySelector("header");
    const top = Math.max(vp ? vp.offsetTop : 0, header ? header.getBoundingClientRect().bottom : 0);
    const bottom = vp ? vp.offsetTop + vp.height : (window.innerHeight || document.documentElement.clientHeight);
    const w = window.innerWidth || document.documentElement.clientWidth;
    if (!r.height || r.right <= 0 || r.left >= w) return 0;
    return Math.max(0, Math.min(r.bottom,bottom)-Math.max(r.top,top)) / r.height;
  }
  function stop() {
    if (!v.paused) {
      internalPause = true;
      v.pause();
    }
  }
  function permitted() {
    return inZone && !document.hidden && !motion.matches && !ended && !manualPause;
  }
  function start() {
    if (!permitted() || !v.paused || pending || attempts >= 3) return;
    v.muted = true;
    attempts += 1;
    pending = true;
    function failed() {
      pending=false;
      if (permitted() && attempts < 3) {
        window.clearTimeout(retryId);
        retryId=window.setTimeout(start,400);
      }
    }
    try {
      Promise.resolve(v.play()).then(function () {
        pending=false;
        if (document.hidden || motion.matches || fraction() < STOP_RATIO) stop();
      },failed);
    } catch (_) { failed(); }
  }
  function update() {
    queued=false;
    const ratio=fraction();
    const next = ratio >= START_RATIO && !document.hidden;
    if (next && !inZone) attempts=0;
    inZone=next;
    if (document.hidden || ratio < STOP_RATIO) {
      window.clearTimeout(retryId);
      stop();
    } else if (inZone) start();
  }
  function schedule() {
    if (queued) return;
    queued=true;
    (window.requestAnimationFrame || function (fn) {window.setTimeout(fn,16);})(update);
  }
  v.addEventListener('pause',function () {
    if (internalPause) {internalPause=false; return;}
    // iOS can pause natively as media scrolls away; this is not a manual pause.
    if (!v.ended && fraction() >= START_RATIO && !document.hidden && !motion.matches && v.currentTime > 0) {
      manualPause=true;
      v.removeAttribute('autoplay');
    }
  });
  v.addEventListener('play',function () {
    // Desktop native autoplay may fire before the video is scrolled into view.
    if (document.hidden || fraction() < STOP_RATIO) stop();
  });
  v.addEventListener('ended',function () {
    ended=true;
    v.removeAttribute('autoplay');
    window.clearTimeout(retryId);
  });
  v.addEventListener('error',function () {
    pending=false;
    attempts=3;
    window.clearTimeout(retryId);
  });
  v.addEventListener('loadedmetadata',schedule);
  v.addEventListener('canplay',schedule);
  if ('IntersectionObserver' in window) {
    try {
      const observer=new IntersectionObserver(schedule,{threshold:[0,STOP_RATIO,START_RATIO,.5,1]});
      observer.observe(v);
    } catch (_) { /* Scroll/resize listeners remain active. */ }
  }
  window.addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('scroll',schedule,{capture:true,passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize',schedule,{passive:true});
    window.visualViewport.addEventListener('scroll',schedule,{passive:true});
  }
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('change',function(e){if(e.target && e.target.name==='site-language')schedule();});
  function motionChanged() {
    if (motion.matches) {v.removeAttribute('autoplay');stop();}
    else schedule();
  }
  if (motion.addEventListener) motion.addEventListener('change',motionChanged);
  else if (motion.addListener) motion.addListener(motionChanged);
  if (motion.matches) v.removeAttribute('autoplay');
  update();
})();
