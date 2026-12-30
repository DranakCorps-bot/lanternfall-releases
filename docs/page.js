'use strict';
const $ = id => document.getElementById(id);
const boards = [
  ['classic','Race for the Crown','Choose a direction after you roll. Cross the river, find a Talisman and make your way to the centre of the Classic board.'],
  ['attackroll','Fight in the arena','Watch the dice fall as the Dwarf faces the Lament of Nine. In psychic combat, Craft takes the place of Strength.'],
  ['markethover','Spend your gold','Buy a weapon for your next battle, save for armour or pick up a Mule to carry more loot.'],
  ['reapervisit','Meet the Reaper','With the Reaper pack in play, your rivals can send a visitor your way. Roll to discover your fate.'],
  ['fanzoom','Read the road ahead','Cards can stay on the board after a visit. Zoom in and check what awaits you before choosing a route.'],
  ['dragontowerinner','Climb the Dragon Tower','In Dragon Tower, fight your way up the inner board to challenge the Dragon King.']
];
const heroes = [
  ['dragonrider','Dragon Rider','Turn a defeated dragon into a companion. Ride farther and keep the better of two attack dice.'],
  ['sorceress','Sorceress','Start with a spell. Beguile a rival for gold or an object, or challenge them to psychic combat.'],
  ['nightwoodsman','The Woodsman','Begin with an Axe and gain +1 in battle in Woods, Forest and the Twisted Woods.'],
  ['warrior','Warrior','Wield two weapons at once. Roll two dice in battle and keep the higher result.'],
  ['monk','Monk','Add your starting Craft to your attack score in battle. Fight without weapons or armour.'],
  ['troll','Troll','Start with 6 Strength and 6 lives. Roll a six for movement and you can rest to regenerate.'],
  ['goatman','Goatman','Start in the Forest with an Axe. From there or the Twisted Woods, move any distance from one space up to your roll.'],
  ['wizard','Wizard','Begin with two spells. Cast your last one and draw its replacement.']
];
const cards = [
  ['drake','Legendary Ramspine Drake','Strength 11. The drake gains +2 attack when alone. Defeat it for 3 gold and an 11-point trophy.'],
  ['stranger','The Other Ava','Roll a die. If the result exceeds your Craft, lose a life. Otherwise, draw a spell if you can. Ava guarantees success.'],
  ['axe','Hammer of Flint','A Battle Axe that adds 3 to your physical attack score and prevents your rival from making an armour save.'],
  ['stag','The Huntsman’s Rival','Strength 6. Defeat this monster to replenish 1 missing fate and gain a 6-point trophy.'],
  ['stone','Stone ear','At the start of your turn, inspect up to three cards at the top of the Dungeon deck. You may put one on the bottom.'],
  ['hound','Bell Hound','Strength 7. Defeat the Bell Hound to replenish 1 missing fate and gain a 7-point trophy.'],
  ['journal','The Journal Box','Once per visit, draw one spell if your Craft allows.'],
  ['head','Ashen Headsman','Strength 5. The Headsman adds 2 to its attack if you are out of fate. Win a 5-point trophy for defeating it.'],
  ['gold','Pilgrim’s Purse','Take 1 gold. If you had none, also heal 1 missing life.'],
  ['whisper','Uncle John’s Voice','Roll a die. If the result is higher than your Craft, lose 1 life.']
];
const film=$('film'),start=$('start'),menu=$('menu'),nav=$('nav');
function setNav(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>setNav(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setNav(false);menu.focus()}});
film.controls=false;
start.hidden=false;
start.onclick=async()=>{
  start.hidden=true;
  film.controls=true;
  try {await film.play();film.focus({preventScroll:true})}
  catch { start.hidden=true;film.controls=true }
};
film.addEventListener('play',()=>{start.hidden=true;film.controls=true});
film.addEventListener('ended',()=>{film.controls=false;start.hidden=false;film.currentTime=0});
function element(tag,cls,txt) {
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(txt)n.textContent=txt;
  return n;
}
const viewer=$('viewer');
let group=[],index=0;
function show(which){
  index=(which+group.length)%group.length;
  const [key,title,description]=group[index];
  $('large').classList.toggle('portrait',group===cards);
  $('large').alt=title+(group===heroes?' character sheet':'');
  $('large').src='media/'+key+'.webp';
  $('caption').textContent=title;
  $('describe').textContent=description;
}
function openGroup(list,i){
  if(!film.paused)film.pause();
  group=list;show(i);viewer.showModal();$('dismiss').focus();
}
$('prev').onclick=()=>show(index-1);
$('next').onclick=()=>show(index+1);
$('dismiss').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{
  if(e.target!==viewer)return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
});
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')show(index-1);
  if(e.key==='ArrowRight')show(index+1);
});
let touch;
$('large').addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
$('large').addEventListener('touchend',e=>{
  if(touch==null||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-touch;
  if(Math.abs(dx)>65)show(index+(dx<0?1:-1));
},{passive:true});
function preview(key,title,fn){
 const button=element('button'),img=element('img');
 img.src='media/'+key+'.webp';img.alt=title;img.loading='lazy';button.append(img);
 button.onclick=fn;
 return button;
}
boards.forEach(([key,title,description],i)=>{
 const a=element('article'),b=preview(key,title,()=>openGroup(boards,i));
 b.className='enlarge';b.setAttribute('aria-label','View screenshot • '+title);
 b.append(document.querySelector('#sheet .expand').cloneNode(true));
 b.firstChild.width=1600;b.firstChild.height=900;
 a.append(b,element('h3','',title),element('p','',description));$('boards').append(a);
});
cards.forEach(([key,title],i)=>{
 const b=preview(key,title,()=>openGroup(cards,i));
 b.setAttribute('aria-label','Read '+title);b.firstChild.width=370;b.firstChild.height=624;
 $('draws').append(b);
});
let selected=0;
function pick(i){
  selected=i;
  const [key,title,power]=heroes[i];
  for(const [j,b] of [...$('portraits').children].entries())b.setAttribute('aria-pressed',String(i===j));
  $('hero-name').textContent=title;
  $('power').textContent=power;
  $('sheet').firstElementChild.src='media/'+key+'.webp';
  $('sheet').firstElementChild.alt=title+' character sheet';
  $('sheet').setAttribute('aria-label','Enlarge character sheet • '+title);
}
heroes.forEach(([key,title],i)=>{
 const b=preview('face-'+key,title,()=>pick(i));
 b.title=title;b.setAttribute('aria-pressed',String(i===0));
 $('portraits').append(b);
});
$('sheet').onclick=()=>openGroup(heroes,selected);
document.querySelectorAll('[data-row]').forEach(box=>{
 const row=$(box.dataset.row);
 const label=row.id==='boards'?'gameplay screenshots':'cards';
 const buttons=[-1,1].map(dir=>{
  const b=element('button');
  b.setAttribute('aria-label',(dir===1?'Next ':'Previous ')+label);
  b.setAttribute('aria-controls',row.id);
  b.append(document.querySelector(dir===1?'#next svg':'#prev svg').cloneNode(true));
  b.onclick=()=>{
    const step=row.children[1].offsetLeft-row.children[0].offsetLeft;
    const count=Math.max(1,Math.floor((row.clientWidth+parseFloat(getComputedStyle(row).gap)+1)/step));
    row.scrollBy({left:dir*step*count,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  box.append(b);return b;
 });
 const sync=()=>{
   buttons[0].disabled=row.scrollLeft<2;
   buttons[1].disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-2;
 };
 row.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(row);sync();
});
