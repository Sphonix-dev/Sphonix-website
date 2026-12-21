(() => {
  const section = document.querySelector('#our-process');
  if (!section) return;
  for (const id of ['manifesto', 'our-process']) {
    const incoming = document.getElementById(id);
    const light = document.createElement('div');
    light.className = 'chapter-wipe';
    light.setAttribute('aria-hidden', 'true');
    incoming.append(light);

    gsap.timeline({
      scrollTrigger: { trigger: incoming, start: 'top 95%', end: 'top 35%', scrub: true }
    })
      .fromTo(light, { opacity: 0, scaleY: 0.45 }, { opacity: 0.8, scaleY: 1, duration: 0.38 })
      .to(light, { opacity: 0, scaleY: 1.35, duration: 0.62 });
  }

  // Keep the chapter readable at every scroll position.
  for (const id of ['manifesto', 'our-process']) {
    const chapter = document.getElementById(id);
    gsap.from(chapter.querySelector('header'), {
      scale: 0.9,
      rotationX: 12,
      transformPerspective: 950,
      transformOrigin: '50% 60%',
      ease: 'power2.out',
      scrollTrigger: { trigger: chapter, start: 'top 90%', end: 'top 32%', scrub: 0.3 }
    });
  }


  const menu = section.querySelector('.process-options');
  const buttons = [...menu.querySelectorAll('button')];
  const panels = [...section.querySelectorAll('article')];
  const light = section.querySelector('.process-light');
  const trails = document.createElement('div');
  trails.className = 'process-trails';
  trails.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 9; i++) {
    const ray = document.createElement('i');
    ray.style.setProperty('--offset', i);
    trails.append(ray);
  }
  section.prepend(trails);
  gsap.fromTo(trails, { yPercent: -12 }, {
    yPercent: 12, ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .6 }
  });
  let active = -1;

  let animation;

  for (const heading of section.querySelectorAll('h3')) {
    const title = heading.textContent;
    heading.setAttribute('aria-label', title);
    heading.replaceChildren();
    for (const word of title.split(' ')) {
      const group = document.createElement('span');
      group.className = 'process-word';
      group.setAttribute('aria-hidden', 'true');
      for (const character of word) {
        const letter = document.createElement('span');
        letter.className = 'process-letter';
        letter.textContent = character;
        group.append(letter);
      }
      heading.append(group, ' ');
    }
  }

  function select(index) {
    if (index === active) return;
    const direction = index > active ? 1 : -1;
    active = index;
    animation?.progress(1).kill();
    panels.forEach((panel, i) => panel.hidden = i !== index);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    gsap.to(trails, {
      rotation: [-18, 12, -8, 20][index],
      xPercent: index * 6,
      duration: 1.15, ease: 'power3.out', overwrite: 'auto'
    });
    gsap.fromTo(trails.children, { backgroundPosition: '130% center' }, {
      backgroundPosition: '-30% center', duration: 2.3, stagger: .07, overwrite: true
    });
    const panel = panels[index];
    animation = gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to(light, { xPercent: index * 14, duration: .85 }, 0)
      .from(panel.querySelector('.process-number'), {
        yPercent: direction * 25, rotationX: direction * 60, transformPerspective: 700,
        opacity: .25, duration: .68
      }, 0)
      .from(panel.querySelectorAll('.process-letter'), {
        yPercent: direction * 65, rotationX: -65 * direction, opacity: .15,
        duration: .45, stagger: .018
      }, .04)
      .from(panel.querySelectorAll('p,.process-output'), {
        y: 12, opacity: .5, stagger: .07, duration: .4
      }, .14);
  }

  menu.hidden = false;
  select(0);
  const stages = ScrollTrigger.create({
    trigger: section,
    pin: true,
    start: () => {
      const overflow = Math.max(0, section.offsetHeight - window.innerHeight);
      const header = document.querySelector('.sx-cinema-nav');
      const room = menu.offsetTop - (header?.offsetHeight || 0) - 8;
      return 'top top-=' + Math.max(0, Math.min(overflow, room));
    },
    end: () => '+=' + buttons.length * Math.max(340, window.innerHeight * 0.64),
    onUpdate: self => {
      const index = Math.floor(self.progress * buttons.length);
      select(Math.min(index, buttons.length - 1));
    }
  });

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const progress = (index + 0.5) / buttons.length;
    window.scrollTo({
      top: stages.start + progress * (stages.end - stages.start),
      behavior: 'instant'
    });
    select(index);
  }));
  ScrollTrigger.create({
    trigger: section, start: 'top 55%',
    onEnter: () => animation.restart()
  });
})();