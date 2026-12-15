/* Nihongo × Bangla Firefly Field — canvas-based, low-cost ambient motion */
(()=>{
  if(window.matchMedia('(forced-colors: active)').matches)return;
  const canvas=document.createElement('canvas');
  canvas.id='firefly-field';canvas.setAttribute('aria-hidden','true');
  document.body.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const words=['日本語','こんにちは','ありがとう','さくら','ゆめ','ひかり','まなぶ','ことば','স্বপ্ন','আলো','ভাষা','বন্ধুত্ব','শেখা','জ্ঞান','সাহস','আনন্দ','বৃষ্টি','আকাশ','心','希望','সুন্দর'];
  const colors=['255,218,126','255,164,198','145,231,231','205,181,255'];
  let w=0,h=0,dpr=1,scrollY=window.scrollY||0,last=0,raf=0,visible=true;
  const pointer={x:-9999,y:-9999,active:false};
  const motes=[],bursts=[];
  const count=()=>Math.min(reduce?12:(innerWidth<700?19:34),words.length+10);
  const rand=(a,b)=>a+Math.random()*(b-a);
  function resize(){
    dpr=Math.min(devicePixelRatio||1,1.6);w=innerWidth;h=innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.width=w+'px';canvas.style.height=h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    while(motes.length<count())motes.push(make(true));
    if(motes.length>count())motes.length=count();
  }
  function make(initial=false){
    return {x:rand(0,w||innerWidth),y:initial?rand(0,h||innerHeight):rand(-40,(h||innerHeight)+40),
      word:Math.random()<.72?words[Math.floor(Math.random()*words.length)]:'',
      size:rand(11,19),vx:rand(-.16,.16),vy:rand(-.2,-.055),phase:rand(0,Math.PI*2),
      speed:rand(.45,1.15),color:colors[Math.floor(Math.random()*colors.length)],
      depth:rand(.35,1),rot:rand(-.09,.09),twinkle:rand(.6,1.4)};
  }
  function pointerMove(e){pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true}
  function click(e){
    bursts.push({x:e.clientX,y:e.clientY,r:2,life:1,color:colors[Math.floor(Math.random()*colors.length)]});
    for(let i=0;i<5;i++){const m=make();m.x=e.clientX+rand(-24,24);m.y=e.clientY+rand(-24,24);m.vx=rand(-1.4,1.4);m.vy=rand(-1.5,1.1);m.word=Math.random()<.5?words[Math.floor(Math.random()*words.length)]:'';motes.push(m)}
    while(motes.length>count()+8)motes.shift();
  }
  function draw(t){
    if(!visible){raf=0;return}
    const dt=Math.min((t-last||16)/16,2);last=t;
    ctx.clearRect(0,0,w,h);
    const scrollDelta=(window.scrollY||0)-scrollY;scrollY=window.scrollY||0;
    for(const m of motes){
      m.phase+=.012*m.speed*dt;
      m.x+=m.vx*dt;m.y+=(m.vy-scrollDelta*.0008*m.depth)*dt;
      if(pointer.active){
        const dx=m.x-pointer.x,dy=m.y-pointer.y,dist=Math.hypot(dx,dy);
        if(dist<145&&dist>1){const force=(1-dist/145)*.018*dt;m.x+=dx/dist*force*38;m.y+=dy/dist*force*38}
      }
      if(m.x<-45)m.x=w+35;if(m.x>w+45)m.x=-35;
      if(m.y<-40){m.y=h+35;m.x=rand(0,w)}
      if(m.y>h+45){m.y=-30;m.x=rand(0,w)}
      const blink=Math.pow(Math.max(0,(Math.sin(m.phase)+1)/2),3);
      const alpha=(.13+blink*.52)*m.twinkle;
      const glow=7+blink*15;
      if(m.word){
        ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.rot);
        ctx.font='500 '+m.size+'px '+(/^[\u0E00-\u0E7F]/.test(m.word)?'"Noto Sans Bengali",sans-serif':'"Noto Sans JP",serif');
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.shadowColor='rgba('+m.color+','+alpha+')';ctx.shadowBlur=glow;
        ctx.fillStyle='rgba('+m.color+','+alpha+')';ctx.fillText(m.word,0,0);
        ctx.restore();
      }else{
        ctx.beginPath();ctx.arc(m.x,m.y,1+blink*1.5,0,Math.PI*2);
        ctx.shadowColor='rgba('+m.color+','+alpha+')';ctx.shadowBlur=glow;
        ctx.fillStyle='rgba('+m.color+','+alpha+')';ctx.fill();
      }
    }
    ctx.shadowBlur=0;
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i];b.r+=2.8*dt;b.life-=.035*dt;
      ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
      ctx.strokeStyle='rgba('+b.color+','+Math.max(0,b.life*.55)+')';ctx.lineWidth=1.2;ctx.stroke();
      if(b.life<=0)bursts.splice(i,1);
    }
    raf=requestAnimationFrame(draw);
  }
  function start(){if(!raf&&visible)raf=requestAnimationFrame(draw)}
  document.addEventListener('pointermove',pointerMove,{passive:true});
  document.addEventListener('pointerleave',()=>{pointer.active=false},{passive:true});
  document.addEventListener('click',click,{passive:true});
  addEventListener('resize',resize,{passive:true});
  addEventListener('scroll',()=>{},{passive:true});
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0}});
  resize();start();
})();
