const book = document.querySelector('#book');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pictures = new Map();
const W = 780, H = 542;
function artPath(id) {
  const versions={'2':'paper-blank','ink-original':'2','3-1':'material-1-center','3-2':'material-2-center'};
  return './art/'+(versions[id] || id)+'.webp';
}
function picture(id) {
  if (!pictures.has(id)) {
    const bitmap = new Image();
    bitmap.src = artPath(id);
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
  book.classList.toggle('opened',hash!=='#cover');
  const section=document.getElementById(hash.slice(1));
  section.focus({preventScroll:true});
  section.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}
function makeChapter([id,title,english,first,wash],index) {
  let followTimer;
  const next=chapters[(index+1)%chapters.length];
  const section=document.createElement('section');
  section.id=id;section.tabIndex=-1;section.setAttribute('aria-label',title);
  if(wash) section.style.setProperty('--paper',wash);
  section.innerHTML=`<div class="stage"><img src="${artPath(first)}" loading="${index?'lazy':'eager'}" alt=""><div class="spots"></div></div>
    <p class="hint sr" aria-live="polite"></p><button class="turn" aria-label="${index===chapters.length-1?'鍥炲埌灏侀潰':'涓嬩竴骞曪細'+next[1]}">${index===chapters.length-1?'鈫?:'鈫?}</button>`;
  book.append(section);
  const find=selector=>section.querySelector(selector);
  const img=find('img'),stage=find('.stage'),spots=find('.spots'),hint=find('.hint');
  const turn=find('.turn');
  turn.onclick=()=>next[0]==='pulp' ? openPulp(2) : scrollToChapter('#'+next[0]);
  const gathered=new Set(),ingredients=new Set(),inked=new Set();
  let current=id==='hillside' && location.hash==='#pulp-start'?'pulp-1':first, busy=false, compositeLayer=null;
  if(current!==first) img.src=artPath(current);
  function render() {
    const scene=scenes[current];
    let choices=current==='2'?paperActions(inked):scene.actions;
    let instruction=scene.hint;
    if(current==='4' && gathered.size) {
      choices=choices.filter((_,i)=>!gathered.has(i?'straw':'bark'));
      instruction=gathered.has('bark')?'鐨枡宸叉敹濂姐€傜偣鍙宠竟鐨勫伐鍖犳敹绋昏崏銆?:'鑽夋枡宸叉敹濂姐€傜偣宸﹁竟鐨勫伐鍖犲彇鏍戠毊銆?;
    }
    if(current==='IMG_0532') {
      choices=choices.filter((_,i)=>!ingredients.has(i));
      if(ingredients.size) instruction='宸叉姇 '+ingredients.size+' 绉嶆潗鏂欙紝缁х画鐐逛綑涓嬬殑鏉愭枡銆?;
    }
    hint.textContent=instruction;img.alt=title+'銆?+instruction;
    section.style.setProperty('--edges','url("./edges/'+current+'.jpg")');
    spots.replaceChildren();
    for(const item of choices) {
      const hot=document.createElement('button');
      const [x,y,w,h]=item.box;
      hot.className='spot';hot.setAttribute('aria-label',item.label);
      Object.assign(hot.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
      if(item.outline) {
        const points=item.outline.map(([px,py])=>(px-x)/w*100+'% '+(py-y)/h*100+'%');
        hot.style.clipPath='polygon('+points.join(',')+')';
      }
      const hideCue = ['7','7-1','7-2','8','9','10','11','12','13','15','IMG_0532','IMG_0536','IMG_0537','IMG_0538','IMG_0544','pulp-1'].includes(current);
      if(!hideCue) addHandCue(spots,current,item);
      hot.onclick=event=>activate(item,event.detail===0);
      spots.append(hot);
    }
    // The drawing supplies its own next button in these frames.
    turn.hidden=choices.some(item=>item.target.startsWith('#'));
  }
  async function activate(item,restoreFocus) {
    if(busy) return;
    if(item.target==='#cover') {location.hash='cover';location.reload();return;}
    if(item.target==='#pulp') {openPulp(2,restoreFocus);return;}
    if(item.target.startsWith('#')) {scrollToChapter(item.target);return;}
    clearTimeout(followTimer);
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
      const dipping=target.startsWith('ink-');
      const sampleIndex=dipping?Number(target.slice(4)):null;
      if(dipping)target='2';
      const from=compositeLayer || await picture(current);
      let to=await picture(target);
      let composite=null;
      let inkSource, dryPaper;
      if(target==='2') {
        inkSource=await picture('ink-original');
        composite=document.createElement('canvas');
        composite.width=to.width;composite.height=to.height;
        const c=composite.getContext('2d');
        c.scale(composite.width/W,composite.height/H);layer(c,to);
        for(const i of inked) {
          if(i!==sampleIndex) spreadInk(c,inkSource,paperSamples[i],1);
        }
        if(dipping) {
          dryPaper=document.createElement('canvas');
          dryPaper.width=composite.width;dryPaper.height=composite.height;
          dryPaper.getContext('2d').drawImage(composite,0,0);
          spreadInk(c,inkSource,paperSamples[sampleIndex],1);
        }
        to=composite;
      }
      if(target==='IMG_0532' && nextParts.size) {
        const filled=await picture('IMG_0536');
        composite=document.createElement('canvas');composite.width=to.width;composite.height=to.height;
        const c=composite.getContext('2d');c.scale(composite.width/W,composite.height/H);layer(c,to);
        const pile = [[150,182,86,52],[162,169,86,52],[174,156,86,52]];
        [...nextParts].forEach((i, order) => { patch(c,filled,ingredientAreas[i]); patch(c,filled,pile[order] || pile[2]); });
        to=composite;
      }
      overlay=document.createElement('canvas');
      overlay.width=Math.min(1560,Math.max(780,Math.ceil(stage.clientWidth*devicePixelRatio)));overlay.height=Math.round(overlay.width*H/W);
      stage.insertBefore(overlay,spots);
      const ctx=overlay.getContext('2d');ctx.scale(overlay.width/W,overlay.height/H);
      if(dipping) {
        await animate(1100,p=>paintInkDrop(ctx,dryPaper,inkSource,sampleIndex,p));
      } else {
        await animate(motion?850:270,p=>paintMotion(ctx,from,to,motion,p));
      }
      img.src=artPath(target);await img.decode();
      compositeLayer?.remove();compositeLayer=composite;
      if(composite)stage.insertBefore(composite,spots);
      if(dipping)inked.add(sampleIndex);
      current=target;
      gathered.clear();nextGathered.forEach(x=>gathered.add(x));
      ingredients.clear();nextParts.forEach(x=>ingredients.add(x));
      render();
      if(restoreFocus) {
        const nextLabel=dipping?'鏌ョ湅'+paperSamples[sampleIndex].name+'閰嶇瑪':null;
        const nextButton=nextLabel?spots.querySelector('[aria-label="'+nextLabel+'"]'):spots.querySelector('button');
        nextButton?.focus({preventScroll:true});
      }
      // Result drawings without a painted next button rest briefly, then progress in place.
      if(['4-3','4-5','7-1'].includes(current)) {
        followTimer=setTimeout(()=>activate(scenes[current].actions[0],false),1800);
      }
    } catch(error) {
      hint.textContent='杩欏紶鐢绘湭鑳借浇鍏ワ紝璇峰啀鐐逛竴娆°€?;console.error(error);
    } finally {overlay?.remove();busy=false;section.removeAttribute('aria-busy');}
  }
  render();
  section.addEventListener('keydown',event=>{
    if(event.key==='Home') {event.preventDefault();scrollToChapter('#cover');}
    if(event.key==='Escape' && current!==first) activate({target:first,reset:true},true);
  });
}
chapters.forEach((chapter, index) => chapter[0] === 'pulp' ? mountPulp() : makeChapter(chapter, index));


