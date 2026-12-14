const book = document.querySelector('#book');
const menu = document.querySelector('#index');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pictures = new Map();
const W = 780, H = 542;
function picture(id) {
  if (!pictures.has(id)) {
    const bitmap = new Image();
    bitmap.src = './art/' + id + '.webp';
    pictures.set(id, bitmap.decode().then(() => bitmap).catch(error => {
      pictures.delete(id);
      throw error;
    }));
  }
  return pictures.get(id);
}

const ingredientAreas = [[68,331,121,157],[192,335,139,151],[332,344,139,143]];
const potWindows = [[140,177,86,81],[226,177,76,81],[302,177,80,81]];
function patch(ctx, image, [x,y,w,h]) {
  const sx = image.width/W, sy = image.height/H;
  ctx.drawImage(image,x*sx,y*sy,w*sx,h*sy,x,y,w,h);
}
function layer(ctx, image, opacity=1) {
  ctx.save(); ctx.globalAlpha = opacity; ctx.drawImage(image,0,0,W,H); ctx.restore();
}
function trace(ctx, points) {
  ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
}
// Silhouettes follow the ink outlines so a moving piece carries its own drawing.
const cutouts = {
  barkIn: {points:[[507,109],[603,105],[630,118],[627,269],[513,270],[497,235]], dx:-333,dy:145},
  strawIn:{points:[[507,128],[540,87],[612,92],[590,173],[605,277],[521,283],[521,207],[534,162]],dx:-332,dy:147},
  barkDry:{points:[[99,273],[141,249],[159,280],[172,294],[181,301],[277,404],[251,433],[217,441],[187,456],[113,339],[96,325],[84,302],[107,295]],dx:354,dy:-99},
  strawDry:{points:[[64,377],[113,315],[299,283],[219,328],[277,349],[257,420],[193,456],[126,462],[77,430]],dx:358,dy:-99},
  spread:{points:[[455,125],[521,80],[645,69],[688,114],[680,179],[541,213],[471,185]],dx:-337,dy:300},
  'ingredient-0':{points:[[76,341],[109,335],[179,420],[148,461],[113,452],[83,387]],dx:107,dy:-183},
  'ingredient-1':{points:[[196,396],[218,364],[279,351],[307,383],[313,426],[279,465],[228,462],[198,438]],dx:10,dy:-191},
  'ingredient-2':{points:[[346,438],[361,395],[369,372],[416,363],[447,387],[437,452],[395,464]],dx:-87,dy:-184}
};
function transfer(ctx,from,to,key,p) {
  const {points,dx,dy} = cutouts[key];
  layer(ctx,from);
  ctx.save(); trace(ctx,points); ctx.clip(); layer(ctx,to,Math.min(1,p*5)); ctx.restore();
  ctx.save();
  ctx.translate(dx*p,dy*p-40*Math.sin(Math.PI*p));
  trace(ctx,points); ctx.clip(); layer(ctx,from,Math.min(1,(1-p)*6)); ctx.restore();
  layer(ctx,to,Math.max(0,(p-.76)/.24));
}


function paintMotion(ctx,from,to,key,p) {
  if (cutouts[key]) return transfer(ctx,from,to,key,p);
  layer(ctx,from);
  if (key==='peel') {
    const edge=165+246*p;
    ctx.save();ctx.beginPath();ctx.rect(73,155,80,edge-155);ctx.clip();layer(ctx,to);ctx.restore();
    // The free end is lifted out of the next drawing. Unroll it from its attachment
    // point while the newly exposed trunk replaces the original bark underneath.
    const strip=[[134,285],[153,292],[167,306],[187,345],[189,361],[177,379],
      [183,386],[202,383],[199,394],[190,404],[173,399],[161,384],[164,355],[149,318],[136,306]];
    ctx.save();
    ctx.translate(138,296);
    ctx.rotate((1-p)*.58);
    ctx.scale(.22+.78*p,.04+.96*p);
    ctx.translate(-138,-296);
    trace(ctx,strip);ctx.clip();layer(ctx,to);ctx.restore();
    layer(ctx,to,Math.max(0,(p-.82)/.18));
  } else if(key==='water') {
    ctx.save(); ctx.beginPath(); ctx.ellipse(222,343,199*p+.1,176*p+.1,0,0,Math.PI*2); ctx.clip(); layer(ctx,to);
    ctx.strokeStyle='rgba(255,250,238,.7)';ctx.lineWidth=4;ctx.stroke();ctx.restore();
    layer(ctx,to,Math.max(0,(p-.8)*5));
  } else if(key==='strip' || key==='bundle') {
    const x=key==='strip'?170:580;
    ctx.save();ctx.beginPath();ctx.rect(x,150,185*p,255);ctx.clip();layer(ctx,to);ctx.restore();
    layer(ctx,to,Math.max(0,(p-.85)/.15));
  } else if(key==='steam') {
    ctx.save();ctx.beginPath();ctx.rect(72,15,390,346);ctx.clip();ctx.translate(0,-12*(1-p));layer(ctx,to,p);ctx.restore();
    layer(ctx,to,p*p);
  } else layer(ctx,to,p);
}
function animate(duration,draw) {
  if(reduced.matches) { draw(1); return Promise.resolve(); }
  return new Promise(resolve => {
    const start=performance.now();
    function tick(time) {
      const t=Math.min(1,(time-start)/duration);
      draw(t*t*(3-2*t));
      if(t<1) requestAnimationFrame(tick); else resolve();
    }
    requestAnimationFrame(tick);
  });
}
function scrollToChapter(hash) {
  const section=document.getElementById(hash.slice(1));
  section.focus({preventScroll:true});
  section.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}
function makeChapter([id,title,english,first,wash],index) {
  const next=chapters[(index+1)%chapters.length];
  const tag=index===0?'h1':'h2';
  const section=document.createElement('section');
  section.id=id; section.tabIndex=-1;section.setAttribute('aria-labelledby',id+'-title');
  if(wash) section.style.setProperty('--wash',wash);
  section.innerHTML=`<div class="layout"><div class="intro"><span class="leaf">工艺册 · ${String(index+1).padStart(2,'0')} / ${chapters.length}</span>
  <div class="title"><${tag} id="${id}-title">${title}</${tag}><span class="english" lang="en">${english}</span></div>
  <p class="hint" aria-live="polite"></p><div class="actions"></div></div>
  <figure><div class="stage"><img src="./art/${first}.webp" loading="${index?'lazy':'eager'}" alt=""><div class="spots"></div></div>
  <figcaption><span>${title}</span><span class="track" aria-hidden="true"><i style="width:${(index+1)/chapters.length*100}%"></i></span>
  <a href="#${next[0]}">${index===chapters.length-1?'回到封面 ↑':'下页 · '+next[1]+' ↓'}</a></figcaption></figure></div>`;
  book.append(section);
  const find=selector=>section.querySelector(selector);
  const img=find('img'),stage=find('.stage'),spots=find('.spots'),actions=find('.actions'),hint=find('.hint');
  const gathered=new Set(),ingredients=new Set();
  let current=first, busy=false, potLayer=null;
  function render() {
    const scene=scenes[current];
    let choices=scene.actions;
    let instruction=scene.hint;
    if(current==='4' && gathered.size) {
      choices=choices.filter((_,i)=>!gathered.has(i?'straw':'bark'));
      instruction=gathered.has('bark')?'皮料已收好。点右边的工匠收稻草。':'草料已收好。点左边的工匠取树皮。';
    }
    if(current==='IMG_0532') {
      choices=choices.filter((_,i)=>!ingredients.has(i));
      if(ingredients.size) instruction='已投 '+ingredients.size+' 种材料，继续点余下的材料。';
    }
    hint.textContent=instruction;img.alt=title+'。'+instruction;
    actions.replaceChildren();spots.replaceChildren();
    for(const item of choices) {
      const hot=document.createElement('button'), label=document.createElement('button');
      const [x,y,w,h]=item.box;
      hot.className='spot';hot.setAttribute('aria-label',item.label);hot.tabIndex=-1;
      Object.assign(hot.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
      label.textContent=item.label;
      hot.onclick=()=>activate(item,false);
      label.onclick=()=>activate(item,true);
      spots.append(hot);actions.append(label);
    }
    if(current!==first || ingredients.size || gathered.size) {
      const reset=document.createElement('button');reset.textContent='重玩本页';
      reset.onclick=()=>activate({target:first,reset:true},true);actions.append(reset);
    }
  }
  async function activate(item,restoreFocus) {
    if(busy) return;
    if(item.target.startsWith('#')) {scrollToChapter(item.target);return;}
    busy=true;section.setAttribute('aria-busy','true');
    let overlay;
    try {
      let target=item.target, motion=item.motion, nextParts=new Set(ingredients);
      const nextGathered=new Set(gathered);
      if(item.reset) {nextParts.clear();nextGathered.clear();}
      if(target.startsWith('harvest-')) {
        nextGathered.add(target.slice(8));target=nextGathered.size===2?'5':'4';
      }
      if(target.startsWith('ingredient-')) {
        motion=target;nextParts.add(Number(target.slice(-1)));
        target=nextParts.size===3?'IMG_0536':'IMG_0532';
      }
      const from=potLayer || await picture(current);
      let to=await picture(target);
      let composite=null;
      if(target==='IMG_0532' && nextParts.size) {
        const filled=await picture('IMG_0536');
        composite=document.createElement('canvas');composite.width=to.width;composite.height=to.height;
        const c=composite.getContext('2d');c.scale(composite.width/W,composite.height/H);layer(c,to);
        for(const i of nextParts) { patch(c,filled,ingredientAreas[i]);patch(c,filled,potWindows[i]); }
        to=composite;
      }
      overlay=document.createElement('canvas');
      overlay.width=Math.min(1560,Math.max(780,Math.ceil(stage.clientWidth*devicePixelRatio)));overlay.height=Math.round(overlay.width*H/W);
      stage.insertBefore(overlay,spots);
      const ctx=overlay.getContext('2d');ctx.scale(overlay.width/W,overlay.height/H);
      await animate(motion?850:270,p=>paintMotion(ctx,from,to,motion,p));
      img.src='./art/'+target+'.webp';await img.decode();
      potLayer?.remove();potLayer=composite;
      if(composite)stage.insertBefore(composite,spots);
      current=target;
      gathered.clear();nextGathered.forEach(x=>gathered.add(x));
      ingredients.clear();nextParts.forEach(x=>ingredients.add(x));
      render();
      if(restoreFocus)actions.firstElementChild.focus({preventScroll:true});
    } catch(error) {
      hint.textContent='这张画未能载入，请再点一次。';console.error(error);
    } finally {overlay?.remove();busy=false;section.removeAttribute('aria-busy');}
  }
  render();
  const link=document.createElement('a');link.href='#'+id;link.textContent=title;
  const num=document.createElement('small');num.textContent=String(index+1).padStart(2,'0');link.append(num);
  link.onclick=()=>menu.close();menu.querySelector('nav').append(link);
}
chapters.forEach(makeChapter);
document.querySelector('#contents').onclick=()=>menu.showModal();
document.querySelector('#close').onclick=()=>menu.close();
menu.addEventListener('click',event=>{if(event.target===menu)menu.close();});
