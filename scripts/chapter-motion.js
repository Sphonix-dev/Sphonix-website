(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
      navigator.connection?.saveData || new URLSearchParams(location.search).get('motion') === 'off') return;

  const fullMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!document.body.classList.contains('is-home')) fullMotion.addEventListener('change', () => location.reload());
  gsap.registerPlugin(ScrollTrigger);


  const footer = document.getElementById('footer');
  if (footer) {
    const aurora = document.createElement('div');
    aurora.className = 'footer-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    footer.prepend(aurora);
    gsap.fromTo(aurora, { xPercent: -14, scale: 1.15 }, {
      xPercent: 10, scale: 1.35, ease: 'none',
      scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: .6 }
    });
    gsap.from(footer.querySelectorAll('.foot-grid > *'), {
      y: 18, opacity: .6, duration: .55, stagger: .08, ease: 'power2.out',
      scrollTrigger: { trigger: footer, start: 'top 96%', once: true }
    });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const glow = document.createElement('div');
      glow.className = 'footer-glow';
      glow.setAttribute('aria-hidden', 'true');
      footer.prepend(glow);
      gsap.set(glow, { xPercent: -50, yPercent: -50, left: 0, top: 0 });
      const moveX = gsap.quickTo(glow, 'x', { duration: .2, ease: 'power2.out' });
      const moveY = gsap.quickTo(glow, 'y', { duration: .2, ease: 'power2.out' });
      let fBounds = null;
      footer.addEventListener('pointerenter', () => {
        fBounds = footer.getBoundingClientRect();
        gsap.to(glow, { opacity: 1, duration: .2, overwrite: 'auto' });
      }, { passive: true });
      footer.addEventListener('pointermove', event => {
        if (!fBounds) fBounds = footer.getBoundingClientRect();
        moveX(event.clientX - fBounds.left);
        moveY(event.clientY - fBounds.top);
      }, { passive: true });
      footer.addEventListener('pointerleave', () => {
        fBounds = null;
        gsap.to(glow, { opacity: 0, duration: .2, overwrite: 'auto' });
      }, { passive: true });
    }
  }

  // Capabilities, Process and Diagnostic already have their own animated scenery.
  const accents = [
    ['#manifesto', 'focus-halo', { rotation: 65, scale: 1.14 }],
    ['#insights', 'editorial-lines', { yPercent: 12, opacity: 0.6 }],
    ['#sx-enquiry', 'contact-light', { xPercent: -22, scale: 1.25 }],
    ['.content-page', 'page-light', { yPercent: 35 }],

  ];
  for (const [selector, style, motion] of accents) {
    const host = document.querySelector(selector);
    if (!host) continue;
    const accent = document.createElement('div');
    accent.className = 'chapter-accent ' + style;
    accent.setAttribute('aria-hidden', 'true');
    host.classList.add('motion-surface');
    host.append(accent);
    const scrollTrigger = { trigger: host, start: 'top bottom', end: 'bottom top' };
    if (style === 'chat-pulse') {
      scrollTrigger.toggleActions = 'play pause resume pause';
    } else {
      scrollTrigger.scrub = 0.65;
    }
    gsap.to(accent, { ...motion, ease: 'none', scrollTrigger });
  }

  const horizon = document.querySelector('#sx-enquiry .horizon');
  if (horizon) gsap.from(horizon, {
    yPercent: 32, scaleX: 1.35, ease: 'power2.out',
    scrollTrigger: { trigger: '#sx-enquiry', start: 'top 92%', end: 'top 12%', scrub: .55 }
  });

  // Move existing artwork independently of its scroll transforms.
  gsap.matchMedia().add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    function follow(host, nodes, dx, dy) {
      if (!host || !nodes.length) return;
      const x = gsap.quickTo(nodes, 'x', { duration: .26, ease: 'power2.out' });
      const y = gsap.quickTo(nodes, 'y', { duration: .26, ease: 'power2.out' });
      let bounds = null;
      host.addEventListener('pointerenter', () => { bounds = host.getBoundingClientRect(); }, options);
      host.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        if (!bounds) bounds = host.getBoundingClientRect();
        x((e.clientX - bounds.left - bounds.width / 2) / bounds.width * dx);
        y((e.clientY - bounds.top - bounds.height / 2) / bounds.height * dy);
      }, options);
      host.addEventListener('pointerleave', () => { bounds = null; x(0); y(0); }, options);
    }
    const track = (host, art, x, y) => follow(document.querySelector(host), document.querySelectorAll(art), x, y);
    track('#manifesto', '#manifesto .focus-art img', 22, 14);
    track('#our-process', '.process-light', 340, 105);
    track('#sx-enquiry', '#sx-enquiry .contact-light', 430, 120);
    for (const host of document.querySelectorAll('#growth-diagnostic, #footer')) {
      const glow = document.createElement('div');
      glow.className = 'pointer-light';
      glow.setAttribute('aria-hidden', 'true');
      host.append(glow);
      const x = gsap.quickTo(glow, 'x', { duration: .2, ease: 'power2.out' });
      const y = gsap.quickTo(glow, 'y', { duration: .2, ease: 'power2.out' });
      let bounds = null;
      host.addEventListener('pointerenter', () => {
        bounds = host.getBoundingClientRect();
        glow.style.opacity = '1';
      }, options);
      host.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        if (!bounds) bounds = host.getBoundingClientRect();
        x(e.clientX - bounds.left);
        y(e.clientY - bounds.top);
      }, options);
      host.addEventListener('pointerleave', () => { bounds = null; glow.style.opacity = '0'; }, options);
    }
    return () => {
      events.abort();
      document.querySelectorAll('.pointer-light').forEach(el => el.remove());
    };
  });

  // Preserve kerning and gradient paint. Highlight only the letters below the pointer.
  if (document.body.classList.contains('is-home')) {
    gsap.matchMedia().add('(hover:hover) and (pointer:fine)', () => {
      const events = new AbortController();
      const opts = {signal:events.signal, passive:true};
      const headings = document.querySelectorAll('main h1, main h2, main h3, .sxv42-final strong');
      const candidates = new Set();
      const watch = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) candidates.add(target);
          else {
            candidates.delete(target);
            target.classList.remove('pointer-ready');
          }
        }
      });
      let last = 0;
      function enableVisible(time) {
        if (time - last < .1) return;
        last = time;
        for (const h of candidates) {
          let visible = !h.closest('[inert],[hidden]');
          for (let n=h;visible && n && n.tagName !== 'MAIN';n=n.parentElement) {
            if (Number(getComputedStyle(n).opacity) < .75) visible=false;
          }
          h.classList.toggle('pointer-ready', visible);
        }
      }
      gsap.ticker.add(enableVisible);
      // Measure the original line first so the wave never changes its width.
      let active, frame, timer;
      const reset = () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        if (!active) return;
        for (const {copy, node} of active.parts) copy.replaceWith(node);
        active.paints.forEach(el => el.classList.remove('wave-paint'));
        active = null;
      };
      function prepare(heading) {
        reset();
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        const parts = [], glyphs = [], paints = new Set();
        const range = new Range();
        const box = heading.getBoundingClientRect();
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const el = node.parentElement;
          if (!node.data.trim() || el.closest('svg,button,a,.type-glyph')) continue;
          const style = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          let paint = el;
          while (paint && paint !== heading.parentElement) {
            const ink = getComputedStyle(paint);
            if (ink.backgroundClip === 'text' && ink.backgroundImage !== 'none') break;
            paint = paint.parentElement;
          }
          const gradient = paint && paint !== heading.parentElement;
          if (gradient) paints.add(paint);
          const copy = document.createElement('sx-run');
          const before = glyphs.length;
          let word;
          for (let i=0; i<node.length; i++) {
            const char = node.data[i];
            if (/\s/.test(char)) {
              copy.append(char);
              word = null;
              continue;
            }
            if (!word) {
              word = document.createElement('sx-word');
              copy.append(word);
            }
            range.setStart(node,i);
            range.setEnd(node,i+1);
            const r = range.getBoundingClientRect();
            if (!r.width) continue;
            const letter = document.createElement('sx-letter');
            letter.textContent = char;
            letter.style.width = r.width + 'px';
            if (gradient) {
              const t = Math.min(1,Math.max(0,(r.left + r.width/2 - rect.left)/rect.width));
              const palette = el.matches('.sxg11x-word')
                ? ['#fafaff','#e4ecff','#92caff','#a486ff','#ffade2']
                : ['#76bbff','#8c8aff','#c184ff','#ffafe0','#9689ff'];
              const f = t * (palette.length - 1);
              const j = Math.min(palette.length - 2, Math.floor(f));
              letter.style.color = 'color-mix(in srgb,'+palette[j]+','+palette[j+1]+' '+((f-j)*100)+'%)';
              letter.style.webkitTextFillColor = 'currentColor';
            }
            word.append(letter);
            glyphs.push({letter, x:r.left+r.width/2-box.left, y:r.top+r.height/2-box.top, size:parseFloat(style.fontSize)});
          }
          if (glyphs.length>before) parts.push({copy,node});
        }
        for (const {node,copy} of parts) node.replaceWith(copy);
        if (heading.offsetHeight > box.height+8 || heading.scrollWidth > heading.clientWidth+12) {
          for (const {node,copy} of parts) copy.replaceWith(node);
          return;
        }
        paints.forEach(el => el.classList.add('wave-paint'));
        active = {heading,parts,glyphs,paints};
      }
      function release() {
        cancelAnimationFrame(frame);
        if (!active) return;
        for (const {letter} of active.glyphs) letter.removeAttribute('data-hot');
        clearTimeout(timer);
        timer = setTimeout(reset,210);
      }
      for (const heading of headings) {
        watch.observe(heading);
        heading.classList.add('play-title');
        heading.addEventListener('pointermove', e => {
          if (e.pointerType !== 'mouse' || heading.querySelector('.type-glyph')) return;
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            if (active?.heading !== heading) prepare(heading);
            if (!active) return;
            const box = heading.getBoundingClientRect();
            for (const {letter,x,y,size} of active.glyphs) {
              const dx = (box.left+x-e.clientX)/size;
              const dy = (box.top+y-e.clientY)/size;
              const force = Math.max(0,1-Math.hypot(dx/1.55,dy/.86));
              if (!force) {
                if (letter.hasAttribute('data-hot')) letter.removeAttribute('data-hot');
                continue;
              }
              letter.style.setProperty('--wave', 'translate3d('+dx*force*.14+'em,'+(-force*.135)+'em,0) rotate('+dx*force*19+'deg) scale('+(1+force*.095)+')');
              letter.style.setProperty('--ink', 'hsl('+(202+force*102)+' 100% '+(96-force*19)+'%)');
              if (!letter.hasAttribute('data-hot')) letter.setAttribute('data-hot','');
            }
          });
        }, opts);
        heading.addEventListener('pointerleave',release,opts);
      }
      window.addEventListener('resize',reset,opts);
      window.addEventListener('scroll',reset,opts);
      window.addEventListener('blur',reset,opts);
      return () => {
        reset();
        events.abort();
        gsap.ticker.remove(enableVisible);
        watch.disconnect();
        headings.forEach(h=>h.classList.remove('play-title','pointer-ready'));

      };
    });

    // Keep headings readable if scrolling stops in the middle of a cut.
    for (const [selector, target, angle] of [
      ['#sphonix-cms','.stage',-18],
      ['#growth-diagnostic','.diagnostic-copy',12],
      ['#sx-enquiry',null,-8],
      ['#footer',null,8]
    ]) {
      const host = document.querySelector(selector);
      if (!host) continue;
      const light = document.createElement('div');
      light.className = 'scene-light';
      light.setAttribute('aria-hidden','true');
      host.prepend(light);
      gsap.fromTo(light, {xPercent:-26,rotation:angle,opacity:.18}, {
        xPercent:24,rotation:-angle,opacity:.85,ease:'none',
        scrollTrigger:{trigger:host,start:'top bottom',end:'bottom top',scrub:.65}
      });
      if (target && selector !== '#sphonix-cms') gsap.from(host.querySelector(target), {
        y:34,scale:.945,rotationX:8,transformPerspective:1100,ease:'power2.out',
        scrollTrigger:{trigger:host,start:'top 96%',end:'top 32%',scrub:.32}
      });
    }
  }

  // Keep words inline so wrapping, links and text selection stay native.
  const copyInView = new Set();
  const copyPlayed = new WeakSet();
  function prepareCopy(p) {
    if (p.classList.contains('reading-copy')) return;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.data.trim() && !node.parentElement.closest('a,button,code,svg,[aria-hidden=true]')) nodes.push(node);
    }
    const before = p.offsetHeight;
    const changes = [];
    for (const node of nodes) {
      const run = document.createElement('sx-copy');
      for (const token of node.data.split(/(\s+)/)) {
        if (!token.trim()) { run.append(token); continue; }
        const word = document.createElement('sx-token');
        word.textContent = token;
        run.append(word);
      }
      node.replaceWith(run);
      changes.push([run,node]);
    }
    if (p.offsetHeight !== before) {
      for (const [run,node] of changes) run.replaceWith(node);
    }
    p.classList.add('reading-copy');
  }
  function checkCopy() {
    for (const p of copyInView) {
      let opacity = 1;
      for (let el=p; el && el!==document.body; el=el.parentElement) {
        if (el.hidden || el.inert) { opacity=0; break; }
        opacity*=Number(getComputedStyle(el).opacity);
        if (opacity<.1) break;
      }
      if (opacity<.1) copyPlayed.delete(p);
      if (opacity<.55 || copyPlayed.has(p)) continue;
      copyPlayed.add(p);
      prepareCopy(p);
      const words=p.querySelectorAll('sx-token');
      const step=Math.min(22,340/Math.max(1,words.length-1));
      words.forEach((word,i)=>{
        word.animate([
          {opacity:.28,top:'.28em'},
          {opacity:1,top:'0em'}
        ],{duration:320,delay:step*i,fill:'backwards',easing:'cubic-bezier(.2,.7,.25,1)'});
      });
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) copyInView.add(target);
      else { copyInView.delete(target); copyPlayed.delete(target); }
    }
    checkCopy();
  },{rootMargin:'0px 0px -5% 0px'});
  document.querySelectorAll('.sx6-copy,.sxg11x-body,.sxv42-intro-copy,.pitch p,.diagnostic-copy p,#sx-enquiry > p').forEach(p=>observer.observe(p));

  function revealLetters(element) {
      const opening = element.closest('#growth-system, #sphonix-growth');
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      let delay = 0;
      for (const node of nodes) {
        const parent = node.parentElement;
        if (!node.textContent.trim() || parent.closest('a,button,svg,[aria-hidden=true]')) continue;
        const paint = getComputedStyle(parent);
        // Keep gradient glyphs in one paint layer while the scene moves.
        const gradient = paint.backgroundClip === 'text' || paint.webkitTextFillColor === 'rgba(0, 0, 0, 0)';
        if (!opening && gradient) {
          continue;
        }
        const fragment = document.createDocumentFragment();
        const letters = [];
        for (const word of node.textContent.split(/(\s+)/)) {
          if (!word.trim()) {
            fragment.append(word);
            continue;
          }
          const group = document.createElement(opening ? 'sx-word' : 'span');
          group.className = 'type-word';
          for (const char of word) {
            const glyph = document.createElement(opening ? 'sx-glyph' : 'span');
            glyph.className = 'type-glyph';
            glyph.textContent = char;
            group.append(glyph);
            letters.push(glyph);
          }
          fragment.append(group);
        }
        if (opening && gradient) {
          parent.classList.add('letter-paint');
          const stops = parent.matches('.sxg11x-word')
            ? ['#fcfcff','#e4ebff','#91caff','#988aff','#ffafe2']
            : ['#76bbff','#8c8aff','#c184ff','#ffafe0','#9689ff'];
          letters.forEach((glyph,i) => {
            const position = i * 4 / Math.max(1,letters.length-1);
            const j = Math.min(3,Math.floor(position));
            glyph.style.color = 'color-mix(in srgb,'+stops[j]+','+stops[j+1]+' '+((position-j)*100)+'%)';
          });
        }
        const temporary = [...fragment.childNodes];
        node.replaceWith(fragment);
        // Restore the original text for kerning, selection and screen readers.
        setTimeout(() => {
          if (temporary[0]?.parentNode !== parent) return;
          parent.classList.remove('letter-paint');
          temporary[0].replaceWith(node);
          temporary.slice(1).forEach(part => part.remove());
        }, 900);
        for (const glyph of letters) {
          glyph.animate([
            { transform: 'perspective(450px) translateY(.09em) rotateX(-62deg)', opacity: .35 },
            { transform: 'none', opacity: 1 }
          ], { duration: 490, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.22,1)' });
          delay = Math.min(380, delay + 15);
        }
      }
    }

  const visibleHeadings = new Set();
  const played = new WeakSet();
  function checkHeadings() {
    for (const heading of visibleHeadings) {
      if (heading.querySelector('.type-glyph,sx-run')) continue;
      let opacity = 1;
      for (let node = heading; node && node !== document.body; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      if (opacity < .1) played.delete(heading);
      const hero = heading.closest('#sphonix-growth');
      if (hero && hero.dataset.letters === 'waiting') continue;
      if (opacity < (heading.closest('#growth-system') ? .54 : .78) || played.has(heading)) continue;
      played.add(heading);
      revealLetters(heading);
    }
  }
  const headingObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleHeadings.add(entry.target);
      else {
        visibleHeadings.delete(entry.target);
        played.delete(entry.target);
      }
    }
    checkHeadings();
  }, { rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('h1,h2,h3,.sxv42-final strong,.sxf12c-brand small').forEach(heading => {
    if (!heading.closest('.process-track')) headingObserver.observe(heading);
  });
  // Pinned scenes swap opacity while remaining inside the viewport.
  let lastCheck = 0;
  gsap.ticker.add(time => {
    if ((visibleHeadings.size || copyInView.size) && time - lastCheck > .085) {
      lastCheck = time;
      checkCopy();
      checkHeadings();
    }
  });

  // Individual scale and translate compose with the existing scene transforms.
  const subjects = document.querySelectorAll(
    '.sxv42-intro, .sxv42-experience, .process-story header, .diagnostic-copy, .sxnote10-lead, .sxnote10-notes, .enquiry h2, .sxf12c-top, .content-page h1, .content-page h2, .related'
  );
  subjects.forEach(subject => {
    const trigger = subject.closest('#capabilities, #growth-diagnostic') || subject;
    gsap.timeline({scrollTrigger: {
      trigger, start: 'top 98%', end: 'bottom 8%', scrub: .32
    }})
      .fromTo(subject, { '--depth': .86, '--rise': '44px' },
        { '--depth': 1, '--rise': '0px', duration: .32, ease: 'power2.out' })
      .to(subject, { '--depth': 1.035, '--rise': '-16px', duration: .18 }, .82);
    subject.classList.add('camera-subject');
  });
})();