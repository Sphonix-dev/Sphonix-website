/* Locally served dependencies; no Elementor, jQuery, WordPress or CDN required. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneNames = ['navigation','hero','growth-system','capabilities','manifesto','process','diagnostic','footer'];
  async function load(src) {
    await new Promise((resolve,reject) => {
      const script=document.createElement('script');
      script.src=src; script.async=false;
      script.onload=resolve; script.onerror=()=>reject(new Error(`Could not load ${src}`));
      document.body.append(script);
    });
  }
  async function start() {
    await load('/scripts/scenes/navigation.js');
    if(reduced.matches || navigator.connection?.saveData || new URLSearchParams(location.search).get('motion')==='off') return load('/scripts/scenes/manifesto.js');
    try {
      await load('/vendor/gsap.min.js');
      await load('/vendor/ScrollTrigger.min.js');
      root.dataset.motion='full';
      for(const name of sceneNames.slice(1)) await load(`/scripts/scenes/${name}.js`);
      await load('/scripts/product.js');
      await load('/scripts/chapter-motion.js');
      await load('/scripts/atmosphere.js');
      await document.fonts.ready;
      window.ScrollTrigger?.refresh();
      root.dataset.initialized='true';
      if(['#manifesto','#our-process'].includes(location.hash)) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          window.ScrollTrigger.refresh();
          const chapter = document.querySelector(location.hash);
          if (!chapter) return;
          const box = chapter.parentElement.classList.contains('pin-spacer') ? chapter.parentElement : chapter;
          const offset = 0;
          window.scrollTo({ top: scrollY + box.getBoundingClientRect().top - offset, behavior: 'instant' });
        }));
      }
      if(['#sphonix-cms','#growth-system','#capabilities','#growth-diagnostic','#sx-enquiry','#footer'].includes(location.hash)) {
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          window.ScrollTrigger.refresh();
          (location.hash==='#sphonix-cms'?document.querySelector('.cms-anchor'):document.getElementById(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'});
        }));
      }
    } catch(error) {
      root.dataset.motion='static';
      window.ScrollTrigger?.getAll().forEach(trigger=>trigger.kill(true));
      console.error('Cinematic enhancement unavailable; reading layout retained.',error);
    }
  }
  // Toggle uses a fresh page so the legacy timelines cannot leave stale inline transforms.
  reduced.addEventListener('change',()=>location.reload());
  start();
})();
