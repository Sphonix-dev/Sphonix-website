(() => {
  const section = document.querySelector('#selected-work');
  if (!section) return;
  gsap.from(section.querySelectorAll('.strategy-grid a'), {
    y: 24,
    stagger: 0.1,
    ease: 'power1.out',
    scrollTrigger: { trigger: section, start: 'top 94%', end: 'top 40%', scrub: 0.35 }
  });
})();