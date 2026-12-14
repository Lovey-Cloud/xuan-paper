// Coordinates refer to the original 780 × 542 storyboard.
const paperSamples = [
  {name:'生宣', center:[164,298], radius:[62,51], hand:[282,414], outline:[[35,260],[133,163],[329,321],[195,455]]},
  {name:'半生宣', center:[401.5,272.5], radius:[24,27], hand:[508,383], outline:[[217,225],[358,158],[584,307],[400,414],[328,324]]},
  {name:'熟宣', center:[583,247], radius:[11,10], hand:[717,373], outline:[[429,204],[554,151],[762,315],[622,397],[584,307]]}
];

function paperActions(inked) {
  const choices=[];
  paperSamples.forEach(({name,outline,hand},index)=>{
    const [x,y]=hand;
    const xs=outline.map(point=>point[0]),ys=outline.map(point=>point[1]);
    const left=Math.min(...xs),top=Math.min(...ys);
    choices.push({...action('在'+name+'上滴墨','ink-'+index,
      [left,top,Math.max(...xs)-left,Math.max(...ys)-top]),outline});
    if(inked.has(index)) {
      choices.push(action('查看'+name+'配笔','2-'+(index+1),[x-24,y-24,48,48]));
    }
  });
  return choices;
}

function spreadInk(ctx, original, sample, amount) {
  if(amount<=0) return;
  const [x,y]=sample.center,[rx,ry]=sample.radius;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(amount,amount);
  ctx.translate(-x,-y);
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.clip();
  layer(ctx,original);
  ctx.restore();
}

function paintInkDrop(ctx, base, original, index, progress) {
  layer(ctx,base);
  const sample=paperSamples[index];
  const [x,y]=sample.center;
  const impact=.33;
  if(progress<impact) {
    const t=progress/impact;
    ctx.save();
    ctx.globalAlpha=Math.min(1,t*6);
    ctx.fillStyle='#282327';
    ctx.beginPath();
    ctx.ellipse(x,y-65*(1-t*t),2.6,4+t*2,0,0,2*Math.PI);
    ctx.fill();ctx.restore();
    return;
  }
  const wet=(progress-impact)/(1-impact);
  spreadInk(ctx,original,sample,.07+.93*(1-(1-wet)**2));
}

const handLocations = {
  '2':Object.fromEntries(paperSamples.map((sample,i)=>['2-'+(i+1),[...sample.hand,21]])),
  '3':{'3-1':[290,375,15],'3-2':[663,371,15]},
  '4':{'4-1':[313,253,13],'4-4':[646,332,13]},
  '4-1':{'4-2':[167,242,13]}, '4-2':{'4-3':[196,336,13]},
  '4-4':{'4-5':[549,345,13]}, '6':{'7':[544,173,13]},
  '7':{'7-1':[591,445,13]}, '8':{'9':[225,390,13]},
  '10':{'11':[617,220,13]}, '11':{'12':[615,454,13]},
  '13':{'15':[198,393,13]},
  'IMG_0532':{'ingredient-0':[169,460,13],'ingredient-1':[301,462,13],'ingredient-2':[446,462,13]},
  'IMG_0536':{'IMG_0537':[381,183,13]},
  'IMG_0544':{'摊开皮草':[653,166,13],'铺到山坡':[251,462,13]}
};
function addHandCue(spots,frame,item) {
  const hand=handLocations[frame]?.[item.label] || handLocations[frame]?.[item.target];
  if(!hand)return;
  const [x,y,r]=hand;
  const cue=document.createElement('span');
  cue.className='hand-cue';
  cue.setAttribute('aria-hidden','true');
  Object.assign(cue.style,{left:(x-r)/W*100+'%',top:(y-r)/H*100+'%',width:2*r/W*100+'%',height:2*r/H*100+'%'});
  spots.append(cue);
}
