const nav = document.querySelector('.sx-cinema-nav');
if (nav) {
  const paintHeader = () => nav.classList.toggle('over-content',scrollY > 48);
  paintHeader();
  window.addEventListener('scroll',paintHeader,{passive:true});
}
nav?.querySelectorAll('details').forEach(menu=>{
  function close(event){if(!menu.contains(event.target)) menu.open=false}
  document.addEventListener('pointerdown',close);
  document.addEventListener('focusin',close);
  menu.addEventListener('click',event=>{if(event.target.closest('a'))menu.open=false});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && menu.open){menu.open=false;menu.querySelector('summary').focus()}
  });
});
(()=>{function ready(){
document.querySelectorAll('.sx-cinema-nav a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
const id=a.getAttribute('href');const target=document.querySelector(id==="#sphonix-cms"?".cms-anchor":id);if(!target)return;e.preventDefault();
const candidates=window.ScrollTrigger?window.ScrollTrigger.getAll().filter(t=>t.trigger===target):[];
const pinned=candidates.find(t=>t.vars.pin);
const entry=id==='#capabilities'?.18:.08;
const top=id==='#sphonix-growth'?0:pinned?Math.max(0,pinned.start+(pinned.end-pinned.start)*entry):Math.max(0,target.getBoundingClientRect().top+window.scrollY-(['#manifesto','#growth-system','#capabilities'].includes(id) && innerWidth>=768?0:90));
window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
if(location.hash!==id) history.pushState(null,'',id);
}));
}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready,{once:true}):ready()})();

if(nav && !navigator.connection?.saveData && new URLSearchParams(location.search).get('motion')!=='off'){
 const brand=nav.querySelector('a[aria-label="Sphonix home"]');
 const reveal=()=>{
   brand?.classList.add('brand-motion','enter');
   setTimeout(()=>brand?.classList.remove('enter'),900);
 };
 if(document.querySelector('#opening:not([hidden])')) window.addEventListener('sx:intro-end',reveal,{once:true});
 else reveal();
}
