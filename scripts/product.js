(() => {
  const section = document.querySelector('#sphonix-cms');
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const anchor=section.previousElementSibling;
  const timeline = gsap.timeline({scrollTrigger:{
    trigger:anchor,start:'top bottom',end:()=>'+='+(innerHeight+section.offsetHeight),scrub:0.65
  }});
  timeline.fromTo(find('.actor'),{scale:.76,y:45},{scale:1,y:0,duration:1},0)
    .to(find('.actor'),{y:-40,scale:1.08,duration:1},1)
    .to(find('em'),{backgroundPosition:'200% center',duration:2},0);

  const closing=document.querySelector('#capabilities .sxv42-final');
  const stage=closing.closest('.sxv42-stage');
  const media=gsap.matchMedia();
  media.add({wide:'(min-width:768px)',small:'(max-width:767px)'},context=>{
    const wide=context.conditions.wide;
    if (!wide) return;
    const travel=()=>wide?innerHeight-85:0;
    const offset=()=>wide?85:80;
    // Keep the two frames aligned while the camera moves between them.
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: anchor,
        start: () => 'top ' + (travel() + offset()) + 'px',
        end: () => 'top ' + offset() + 'px',
        scrub: true,
        invalidateOnRefresh: true
      }
    })
      .to(stage, { y: () => wide ? travel() + offset() : travel() }, 0)
      .fromTo(section, { y: () => -travel() }, { y: 0 }, 0);

    // The outgoing slide must not intercept the chat controls.
    const toggleClosing = () => { closing.inert = reveal.progress() > .1; };
    // Finish the cut even if the wheel stops between the two chapters.
    const reveal = gsap.timeline({ paused: true, onUpdate:toggleClosing, defaults: { ease: 'power2.out' } });
    reveal.to(closing, { scale: 1.035, duration: .32 }, 0)
      .fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: .36 }, 0)
      .from(find('.conversation'), { xPercent: 9, scale: .86, autoAlpha: 0, duration: .68 }, .28)
      .from(find('.pitch').children, { y: 24, autoAlpha: 0, stagger: .045, duration: .5 }, .32);
    ScrollTrigger.create({
      trigger: anchor,
      start: () => 'top ' + (offset() + travel() * .62) + 'px',
      onEnter: () => reveal.play(),
      onLeaveBack: () => reveal.reverse(),
      onRefresh: self => reveal.progress(self.scroll() >= self.start ? 1 : 0).pause()
    });
    return () => { closing.inert = false; };
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const actor = find('.actor img');
    const tilt = gsap.quickTo(actor,'rotationY',{duration:.55});
    const nod = gsap.quickTo(actor,'rotationX',{duration:.55});
    gsap.set(actor,{transformPerspective:800});
    section.addEventListener('pointermove',event=>{
      const box=section.getBoundingClientRect();
      tilt(((event.clientX-box.left)/box.width-.5)*24);
      nod((.5-(event.clientY-box.top)/box.height)*18);
    });
    section.addEventListener('pointerleave',()=>{tilt(0);nod(0)});
  }
})();
