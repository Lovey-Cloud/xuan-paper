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
  page.hidden=true;
  const m=document.createElement('section'); m.id='mix'; m.className='simple-mix';
  m.innerHTML='<div class="mix-stage"><img id="mix-image" src="./art/mix-2.jpg" alt="配浆踏料步骤"><div class="mix-controls"></div></div>';
  book.append(m);
  const mi=m.querySelector('#mix-image'), mc=m.querySelector('.mix-controls');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s=2, a=false, b=false, timer=null;
  const imgs={2:'mix-2',3:'mix-3',4:'mix-4',5:'mix-5',6:'mix-6',7:'mix-7',8:'mix-8',9:'mix-9',10:'mix-10',11:'mix-11',13:'mix-13',12:'mix-12'};
  function btn(cls,rect,fn){const x=document.createElement('button');x.type='button';x.className=cls;if(rect)Object.assign(x.style,{left:rect[0]+'%',top:rect[1]+'%',width:rect[2]+'%',height:rect[3]+'%'});x.onclick=fn;mc.append(x);return x;}
 function swap(n,rise){clearTimeout(timer);s=n;if(reduced){mi.src='./art/'+imgs[s]+'.jpg';render();return;}mi.classList.add('fade');if(rise)mi.classList.add('rise');setTimeout(()=>{mi.src='./art/'+imgs[s]+'.jpg';const d=()=>mi.classList.remove('fade','rise');if(mi.complete&&mi.naturalWidth)d();else mi.onload=d;},200);render();}
 function render(){
   mc.replaceChildren();
   if(s===2){btn('mix-hot',[19,47,12,7],()=>{a=true;swap(3)});btn('mix-hot',[19,78,12,7],()=>{b=true;swap(4)});}
   else if(s===3){if(!b)btn('mix-hot',[19,78,12,7],()=>{b=true;swap(5)});}
   else if(s===4){if(!a)btn('mix-hot',[19,47,12,7],()=>{a=true;swap(5)});}
   else if(s===5){btn('mix-next',[44,76,12,8],()=>swap(6));}
   else if(s===6){btn('mix-next',[56.8,72.9,10.1,8.8],()=>swap(7));}
   else if(s===7){btn('mix-next',[40,72,20,9],()=>swap(8));}
   else if(s===8){mi.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-7%) rotate(-3deg)'},{transform:'translateY(0) rotate(2deg)'},{transform:'translateY(-4%) rotate(0)'},{transform:'translateY(0)'}],{duration:1500,easing:'ease-in-out'});timer=setTimeout(()=>swap(9),1600);}
   else if(s===9){btn('mix-next',[71.2,73.5,13.1,5.8],()=>swap(10));}
   else if(s===10){btn('mix-next',[71.8,74.1,11.7,6.7],()=>swap(11));}
   else if(s===11){btn('mix-next',[71.2,74.4,11.4,6.1],()=>swap(13));}
   else if(s===13){btn('mix-next',[71.8,74.1,11.7,6.7],()=>swap(12));}
   else{btn('mix-next',[71.2,74.4,11.4,6.1],()=>location.reload());}
  }
  render();
 }
 openPulp=(initial=2)=>{step=initial; book.classList.add('opened'); render(); page.focus({preventScroll:true}); page.scrollIntoView({behavior:'smooth'});};
}
if(location.hash==='#pulp'||location.hash==='#zhijiang')requestAnimationFrame(()=>openPulp(2));
