let openPulp;
let openMix;
function mountPulp(){
 const page=document.createElement('section'); page.id='pulp'; page.tabIndex=-1;
 page.innerHTML=`<div class="pulp-composition"><div class="pulp-window"><div class="pulp-sheet"><img class="drawing" src="./art/pulp-2.webp" alt="制浆工艺"><div class="pulp-hotspots"></div></div></div></div><p class="sr" aria-live="polite"></p>`;
 book.append(page); const img=page.querySelector('img'), spots=page.querySelector('.pulp-hotspots'), status=page.querySelector('.sr');
 let step=2;
 const labels={2:'点击黄色小手，开始碓皮',3:'碓皮：石碓反复捶打，把纤维砸散、砸软',4:'切皮：将打好的皮叠起切片',5:'握住刀柄向下拖动，完成切皮',6:'皮料切成薄片了',7:'切好啦！',8:'碓草：泡好的草也要捶碎',9:'配浆：准备皮浆和草浆'};
 function setSpot(cls,label,rect,fn){const b=document.createElement('button'); b.type='button'; b.className='spot '+cls; b.setAttribute('aria-label',label); Object.assign(b.style,{left:rect[0]/20.48+'%',top:rect[1]/14.23+'%',width:rect[2]/20.48+'%',height:rect[3]/14.23+'%'}); b.onclick=fn; spots.append(b); return b;}
 function render(){ spots.replaceChildren(); page.dataset.frame=step; status.textContent=labels[step]||''; img.src=`./art/pulp-${step}.webp`; if(step===2){setSpot('hand-yellow','点击黄色小手开始碓皮',[671,872,207,224],()=>go(3)); return;} if(step===5){const b=setSpot('blade','握住刀柄向下拖动',[1390,445,427,260],()=>go(6)); let y=null; b.onpointerdown=e=>{y=e.clientY;b.setPointerCapture(e.pointerId)}; b.onpointermove=e=>{if(y!==null&&e.clientY-y>24){y=null;go(6)}}; b.onpointerup=()=>y=null;} else if(step===8){setSpot('tool','点击查看碓草',[1240,389,630,337],()=>go(9));} if(step<10){setSpot('paper-next','下一步',[1410,1068,310,132],()=>go(step+1));} if(step===10){setSpot('paper-next finish','进入配浆踏料',[1410,1068,310,132],()=>openMix());}}
 function go(n){if(n>10)return; step=n; render();}
 openMix=function(){
  book.classList.add('opened');
  page.hidden=true;
  const m=document.createElement('section'); m.id='mix'; m.className='simple-mix';
  m.innerHTML='<div class="mix-stage"><img id="mix-image" src="./art/mix-2.jpg" alt="配浆踏料步骤"><div class="mix-controls"></div></div>';
  book.append(m);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  m.scrollIntoView({behavior:reduced?'instant':'smooth'});
  m.focus({preventScroll:true});
  const mi=m.querySelector('#mix-image'), mc=m.querySelector('.mix-controls');
  let s=2, a=false, b=false;
  const imgs={2:'mix-2',3:'mix-3',4:'mix-4',5:'mix-5',6:'mix-6',7:'mix-7',8:'mix-8',9:'mix-9',10:'mix-10',11:'mix-11',12:'mix-12',13:'mix-13',14:'mix-14',15:'mix-15',16:'mix-16',17:'mix-17',18:'mix-18',19:'mix-19',20:'mix-20',21:'mix-21',22:'mix-22',23:'mix-23',24:'mix-24'};
  function btn(cls,rect,fn){const x=document.createElement('button');x.type='button';x.className=cls;if(rect)Object.assign(x.style,{left:rect[0]+'%',top:rect[1]+'%',width:rect[2]+'%',height:rect[3]+'%'});if(fn)x.addEventListener('click',fn);mc.append(x);return x;}
  function blank(fn){return btn('mix-blank',null,fn);}
  function drag(rect,fn){const x=btn('mix-drag',rect,null);let start=null,done=false;
   x.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];done=false;x.setPointerCapture(e.pointerId)});
   x.addEventListener('pointermove',e=>{if(!start||done)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)>28){done=true;fn();}});
   const up=()=>{start=null};x.addEventListener('pointerup',up);x.addEventListener('pointercancel',up);
   return x;}
  function swap(n){s=n;if(reduced){mi.src='./art/'+imgs[s]+'.jpg';render();return;}mi.classList.add('fade');setTimeout(()=>{mi.src='./art/'+imgs[s]+'.jpg';const d=()=>mi.classList.remove('fade');if(mi.complete&&mi.naturalWidth)d();else mi.onload=d;},200);render();}
  function render(){
   mc.replaceChildren();
   if(s===2){btn('mix-hot',[19,47,12,7],()=>{a=true;swap(3)});btn('mix-hot',[19,78,12,7],()=>{b=true;swap(4)});}
   else if(s===3){if(!b)btn('mix-hot',[19,78,12,7],()=>{b=true;swap(5)});}
   else if(s===4){if(!a)btn('mix-hot',[19,47,12,7],()=>{a=true;swap(5)});}
   else if(s===5){btn('mix-next',[42,75,16,7.5],()=>swap(6));}
   else if(s===6){btn('mix-next',[56.5,73.5,14.5,8],()=>swap(7));}
   else if(s===7){blank(()=>swap(8));}
   else if(s===8){blank(()=>swap(9));}
   else if(s===9){btn('mix-next',[70.5,75,16,7.5],()=>swap(10));}
   else if(s===10){btn('mix-next',[70.5,75,16,7.5],()=>swap(11));}
   else if(s===11){btn('mix-next',[70.5,75,16,7.5],()=>swap(12));}
   else if(s===12){btn('mix-next',[70.5,75,16,7.5],()=>swap(13));}
   else if(s===13){btn('mix-next',[70.5,75,16,7.5],()=>swap(14));}
   else if(s===14){drag([76.5,31.9,21.1,21.3],()=>swap(15));}
   else if(s===15){blank(()=>swap(16));}
   else if(s===16){btn('mix-next',[82.5,88.5,13.8,7],()=>swap(17));}
   else if(s===17){blank(()=>swap(18));}
   else if(s===18){blank(()=>swap(19));}
   else if(s===19){drag([9.6,20.8,24.6,25.8],()=>swap(20));}
   else if(s===20){blank(()=>swap(21));}
   else if(s===21){blank(()=>swap(22));}
   else if(s===22){blank(()=>swap(23));}
   else if(s===23){blank(()=>swap(24));}
   else{btn('mix-next',[15.5,63.5,14.5,8],()=>location.reload());}
  }
  render();
 }
 openPulp=(initial=2)=>{step=initial; book.classList.add('opened'); render(); page.focus({preventScroll:true}); page.scrollIntoView({behavior:'smooth'});};
}
if(location.hash==='#pulp'||location.hash==='#zhijiang')requestAnimationFrame(()=>openPulp(2));
