// Move only the brushwork inside the note. No fonts or external libraries are needed.
async function pulpMotion(c, from, to, prev, art, plain, alive, showTool) {
  const pi=Math.PI;
  const clamp=u=>Math.max(0,Math.min(1,u));
  const ramp=(a,b,t)=>clamp((t-a)/(b-a));
  const ease=t=>t*t*(3-2*t);
  function draw(source,opacity=1) {
    if(opacity<=0)return;
    c.save();c.globalAlpha*=clamp(opacity);c.drawImage(source,0,0,2048,1423);c.restore();
  }
  function area(source,x,y,w,h,opacity=1) {
    if(opacity<=0)return;
    c.save();c.globalAlpha*=clamp(opacity);c.drawImage(source,x,y,w,h,x,y,w,h);c.restore();
  }
  function piece(shape,fn) {
    c.save();c.clip(new Path2D(shape));fn();c.restore();
  }
  function swing(x,y,angle,dx,dy,scale,fn) {
    c.save();c.translate(x+dx,y+dy);c.rotate(angle);c.scale(scale,scale);c.translate(-x,-y);fn();c.restore();
  }
  function run(ms,fn) {
    if(!alive())return Promise.resolve();
    return new Promise(resolve=>{
      const start=performance.now();
      function tick(time) {
        if(!alive())return resolve();
        const t=clamp((time-start)/ms);fn(t);
        if(t===1)resolve();else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  function samePaper(t) {
    draw(prev);
    area(art,1158,126,854,1070,t);
  }
  // With the pestle lifted, continue the wash behind the wood from the adjacent
  // blank part of the same paper. Keep the crushed fibres in front of the tip.
  function pound(straw,t) {
    const path=straw
      ?'M1725 544 Q1734 511 1795 426 Q1807 415 1822 431 Q1831 441 1822 452 L1770 552 Q1744 580 1725 544Z'
      :'M1432 374 Q1435 343 1462 344 Q1487 345 1499 374 L1545 494 Q1536 514 1488 507Z';
    const x=straw?1745:1515,y=straw?552:503;
    draw(art);
    const lift=Math.pow(Math.sin(pi*t),1.72);
    c.save();c.lineWidth=6;
    const mask=new Path2D(path);
    if(straw){
      c.clip(mask);
      c.drawImage(art,1630,396,84,165,1707,397,146,165);
      c.restore();
    }else{
      c.clip(mask);
      c.drawImage(art,1320,333,65,170,1419,333,146,170);
      c.restore();
    }
    swing(x,y,(straw?.055:-.07)*lift,(straw?22:-19)*lift,-(straw?62:78)*lift,1,()=>{
      piece(path,()=>draw(art));
    });
    if(!straw)area(art,1465,504,118,49);
    const bounce=Math.sin(pi*ramp(.79,1,t));
    if(bounce>.01) {
      c.save();c.strokeStyle='#a54a50';c.lineWidth=3;c.lineCap='round';c.globalAlpha=bounce*.62;
      for(let i=0;i<7;i++) {
        let sign=i%2===0?-1:1,offset=sign*(26+i*5+16*bounce);
        let ay=y-(i%3*8+15)*bounce;
        c.beginPath();c.moveTo(x+offset,ay);c.lineTo(x+offset+sign*6,ay-8);c.stroke();
      }
      c.restore();
    }
  }
  if(to===3 || to===8) {
    if(from!==to)await run(to===3?440:330,t=>{
      draw(prev);const a=ease(t);
      if(to===3){
        swing(1690,225,-.04*(1-a),25*(1-a),-30*(1-a),.965+.035*a,()=>{
          area(art,1160,110,852,1111,a);
        });
        area(art,733,650,436,290,ease(ramp(.13,1,t)));
      } else samePaper(a);
      if(t>=1)draw(art);
    });
    if(!alive())return;
    showTool();
    const count=to===3?3:2;
    await run(count*460,t=>pound(to===8,t===1?1:(t*count)%1));
    if(alive())draw(art);return;
  }
  if(to===5) {
    const blade='M1442 504 Q1440 488 1459 476 L1508 500 Q1590 469 1714 586 L1753 606 L1755 630 L1725 628 L1698 608 L1488 526Z';
    await run(510,t=>{
      const a=ease(t);draw(prev);
      area(art,1460,601,115,150,a);
      area(art,1400,425,187,178,a);
      area(art,1602,342,263,202,a);
      swing(1740,618,.21*(1-a),44*(1-a),-78*(1-a),1,()=>piece(blade,()=>draw(art,a)));
      if(t>.84)draw(art,ramp(.84,1,t));
    });
    return;
  }
  if(to===6) {
    // Make the two handles rock as a single piece, from the raised pose to
    // the opposite diagonal. The uncut stack is the original fourth drawing.
    const blade='M1444 504 Q1442 488 1459 477 L1506 499 C1571 476 1666 533 1712 585 Q1759 605 1754 627 L1728 628 L1698 605 L1487 525Z';
    await run(800,t=>{
      draw(plain);
      area(prev,1460,610,104,124);
      const a=1-ramp(0,.2,t);
      area(prev,1585,335,282,213,a);area(prev,1399,432,182,175,a);
      const u=ramp(.12,.87,t),v=u*u*(2.3-1.3*u);
      const chop=ramp(.61,.9,t);
      piece('M1503 736 L1511 684 L1564 613 L1837 600 L1841 798 L1503 798 Z',()=>{
        area(art,1497,623,341,178,chop);
      });
      const hit=Math.sin(pi*ramp(.75,1,t));
      swing(1599,562,-.815*v,53*v,65*v-8*Math.sin(pi*u)+5*hit,1,()=>{
        piece(blade,()=>draw(prev,1-ramp(.83,.97,t)));
      });
      draw(art,ramp(.82,.99,t));
    });
    return;
  }
  if(to===7) {
    await run(670,t=>{
      draw(prev);
      area(art,1220,456,655,377,ease(ramp(0,.67,t)));
      for(let i=0;i<7;i++) {
        const u=ramp(i*.065,.55+i*.065,t),v=Math.sin(u*pi);
        const x=1402+(i*117)%308,y=610+(i*37)%76;
        swing(x,y,(i%2?1:-1)*.78*v,(1-u)*(1650-x),-110*v+(1-u)*(685-y),.82+.18*u,()=>{
          area(art,x,y,54,25,v);
        });
      }
      area(art,1220,779,668,244,ease(ramp(.48,.93,t)));
      draw(art,ramp(.86,1,t));
    });return;
  }
  if(to===9){
    await run(510,t=>{
      draw(prev);area(art,1219,234,669,787,ease(ramp(0,.61,t)));
      for(const [x,y,w,h,d] of [[1231,430,318,349,0],[1558,480,268,304,.21]]){
        const a=ramp(d,.93,t);
        swing(x+w/2,y+h,0,0,-26*Math.sin(pi*a),.92+.08*a,()=>area(art,x,y,w,h,a));
      }
      draw(art,ramp(.87,1,t));
    });return;
  }
  if(to===10 && from===9){
    await run(410,t=>{
      draw(prev);area(art,1212,772,681,248,ease(t));
      area(art,600,798,282,288,ease(t));
      draw(art,ramp(.66,1,t));
    });return;
  }
  await run(340,t=>{draw(prev);draw(art,ease(t));});
}

