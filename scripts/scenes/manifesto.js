(()=>{
 const root=document.querySelector('#manifesto');
 if(!root)return;
 const menu=root.querySelector('.approach-switch');
 const buttons=[...menu.querySelectorAll('button')];
 const panels=[...root.querySelectorAll('article')];
 let active=0;
 function select(index){
   buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
   panels.forEach((panel,i)=>panel.hidden=i!==index);
   const panel=panels[index];
   if(index!==active && document.documentElement.dataset.motion==='full'){
     gsap.fromTo(panel.querySelector('.focus-art img'),{scale:1.12,rotationY:12,opacity:0},{scale:1,rotationY:0,opacity:1,duration:.72,ease:'power3.out',overwrite:true});
     gsap.fromTo(panel.querySelectorAll('.focus-text > *'),{y:15,opacity:0},{y:0,opacity:1,stagger:.055,duration:.36,overwrite:true});
   }
   active=index;
 }
 let stages;
 buttons.forEach((button, index) => button.addEventListener('click', () => {
   if (stages) {
     const progress = (index + 0.5) / buttons.length;
     window.scrollTo({
       top: stages.start + progress * (stages.end - stages.start),
       behavior: 'instant'
     });
   }
   select(index);
 }));
 menu.hidden=false;
 select(0);
 if(document.documentElement.dataset.motion!=='full')return;
 stages = ScrollTrigger.create({
   trigger: root,
   pin: true,
   start: () => {
     const overflow = Math.max(0, root.offsetHeight - innerHeight);
     const header = document.querySelector('.sx-cinema-nav');
     const space = menu.getBoundingClientRect().top - root.getBoundingClientRect().top
       - (header?.offsetHeight || 0) - 10;
     return 'top top-=' + Math.max(0, Math.min(overflow, space));
   },
   end: () => '+=' + buttons.length * Math.max(340, innerHeight * 0.64),
   onUpdate: self => {
     const index = Math.min(buttons.length - 1, Math.floor(self.progress * buttons.length));
     if (index !== active) select(index);
   }
 });
 gsap.timeline({scrollTrigger:{trigger:root,start:'top 85%',end:'top top',scrub:.25}})
   .from(root.querySelector('h2'),{y:22,duration:.7,ease:'power2.out'},0)
   .from(root.querySelector('.approach-switch'),{opacity:.8,y:10,duration:.45},.25)
   .from(root.querySelectorAll('.focus-art'),{rotationY:-30,scale:.74,xPercent:-8,duration:1},0)
   .fromTo(root.querySelectorAll('.focus-lens'),{rotationZ:26,rotationX:78},{rotationZ:-18,rotationX:66,duration:1},0)
   .from(root.querySelectorAll('.focus-text'),{opacity:.55,y:58,duration:.85},.18);
})();