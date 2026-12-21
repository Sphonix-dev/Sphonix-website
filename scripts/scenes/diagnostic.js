(() => {
  const section = document.querySelector('#growth-diagnostic');
  if (!section) return;
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const choices = [...section.querySelectorAll('details')];
  const state = { focus: 2, progress: 0 };
  const stages = [2, 3, 4, 0, 1];

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const phone = width < 768;
    const y = phone ? section.querySelector('.diagnostic-choices').offsetTop - 15 : height * .5;
    const start = width * (phone ? .08 : .485);
    const gap = phone ? width * .21 : height * .14;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(start, phone ? y : y - gap * 2);
    if (!phone) ctx.rotate(Math.PI / 2);
    const light = ctx.createRadialGradient(state.focus * gap, 0, 0, state.focus * gap, 0, gap * 1.7);
    light.addColorStop(0, '#9970ff33');
    light.addColorStop(1, '#825eff00');
    ctx.fillStyle = light;
    ctx.fillRect(-gap * 2, -gap * 2, gap * 8, gap * 4);
    ctx.fillStyle = '#b4a5ff36';
    ctx.fillRect(0, 0, 4 * gap, 1);
    for (let i = 0; i < 5; i++) {
      const intensity = Math.max(0, 1 - Math.abs(state.focus - i));
      ctx.fillStyle = intensity > .5 ? '#f2dcff' : '#796ea8';
      ctx.shadowColor = '#ac7aff';
      ctx.shadowBlur = intensity * 18;
      const radius = 2 + intensity * 3;
      ctx.beginPath();
      ctx.arc(gap * i, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ded9ff';
    ctx.fillRect(state.progress * gap * 4, -1, 3, 3);
    ctx.restore();
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  gsap.to(state, {
    progress: 1, ease: 'none', onUpdate: draw,
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .5 }
  });
  gsap.from(section.querySelectorAll('details'), {
    x: 24, opacity: .55, stagger: .09, duration: .6,
    scrollTrigger: { trigger: section, start: 'top 78%' }
  });
  section.addEventListener('toggle', event => {
    if (event.target.open) {
      gsap.to(state, { focus: stages[choices.indexOf(event.target)], duration: .65, overwrite: "auto", onUpdate: draw });
      gsap.fromTo(event.target.querySelector('p'), { y: 8, opacity: .5 }, { y: 0, opacity: 1, duration: .35 });
    }
    ScrollTrigger.refresh();
  }, true);
})();