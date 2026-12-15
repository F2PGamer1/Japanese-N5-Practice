(function(){
  try {
    var mobile = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
    var lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
    if (mobile && lowPower) document.documentElement.classList.add('mobile-performance');
    // Pause non-essential CSS motion while the page is in the background.
    document.addEventListener('visibilitychange', function(){
      document.documentElement.classList.toggle('page-inactive', document.hidden);
    }, {passive:true});
    var style = document.createElement('style');
    style.textContent = '.page-inactive *, .page-inactive *:before, .page-inactive *:after { animation-play-state: paused !important; }';
    document.head.appendChild(style);
  } catch(e) { /* graceful fallback on older mobile browsers */ }
})();
