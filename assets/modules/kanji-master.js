(()=>{
 const $=id=>document.getElementById(id);if(!$('kanji-screen'))return;
 const KEY='sirjo_kanji_master_progress_v1';
 const knownKanjiKeys=new Set(kanjiMasterData.map(x=>x.k));let rawSaved={};
 try{const parsed=JSON.parse(localStorage.getItem(KEY)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))rawSaved=parsed}catch(_){}
 let saved={...rawSaved,reviewed:Array.isArray(rawSaved.reviewed)?[...new Set(rawSaved.reviewed.filter(k=>typeof k==='string'&&knownKanjiKeys.has(k)))]:[],best:Math.min(100,Math.max(0,Number.isFinite(Number(rawSaved.best))?Number(rawSaved.best):0))};
 let activeTab='learn',testItems=[],testIndex=0,testScore=0,testWrong=[],testAnswered=false,writeItem=null,writeIndex=0,ink=[],drawing=false,lastPoint=null,ctx=null;
 const lessons=[...new Set(kanjiMasterData.map(x=>x.l))];
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(_){}};
 const listFor=lesson=>kanjiMasterData.filter(x=>lesson==='all'||String(x.l)===String(lesson));
 const kanjiShapeGroups=[
  {id:'lines',title:'রেখা ও সংখ্যা · Simple strokes',chars:'一 二 三 四 五 十 百 千 万 土'.split(' ')},
  {id:'boxes',title:'বক্স / ঘেরা আকৃতি · Enclosed shapes',chars:'口 日 目 田 白 自 早'.split(' ')},
  {id:'wood',title:'木 family · গাছ ও কাঠ',chars:'木 本 休 東'.split(' ')},
  {id:'people',title:'মানুষ ও শরীর · People / body',chars:'人 大 天 私 女 男 子 小 父 母 手 持 友'.split(' ')},
  {id:'direction',title:'দিক ও অবস্থান · Position',chars:'上 下 中 左 右 外 北 南 西 前 後 近'.split(' ')},
  {id:'nature',title:'প্রকৃতি ও উপাদান · Nature',chars:'山 川 火 水 金 月 雨 雪 青 赤 色 元 気'.split(' ')},
  {id:'speech',title:'ভাষা ও লেখা · Speech / writing',chars:'言 語 話 読 書 文 聞 歌 紙'.split(' ')},
  {id:'time',title:'সময় ও দিন · Time / calendar',chars:'時 曜 今 年 毎 午 夜 朝 半 昔 度 分'.split(' ')},
  {id:'action',title:'কাজ ও চলন · Actions / movement',chars:'見 行 食 飲 出 入 帰 来 立 起 働 使 作 売 買 住 道 旅 連 別'.split(' ')},
  {id:'other',title:'অন্যান্য Kanji · Other shapes',chars:[]}
 ];
 const kanjiShapeLookup=new Map();kanjiShapeGroups.forEach(g=>g.chars.forEach(k=>{if(!kanjiShapeLookup.has(k))kanjiShapeLookup.set(k,g.id)}));
 function kanjiShapeGroup(x){return kanjiShapeLookup.get(x.k)||'other'}
 function fillLessons(){['kanji-lesson-filter','kanji-write-lesson'].forEach(id=>{const el=$(id);if(!el)return;lessons.forEach(l=>{const o=document.createElement('option');o.value=l;o.textContent='Lesson '+l;el.append(o)})})}
 function updateStats(){$('kanji-total').textContent=kanjiMasterData.length;$('kanji-learned').textContent=saved.reviewed.length;$('kanji-best').textContent=(saved.best||0)+'%'}
 function makeKanjiCard(x){const b=document.createElement('button');b.type='button';b.className='kanji-card'+(saved.reviewed.includes(x.k)?' reviewed':'');b.innerHTML=`<span class="kanji-card-lesson">L${x.l}</span>${saved.reviewed.includes(x.k)?'<span class="kanji-card-check">✓</span>':''}<div class="kanji-card-glyph"></div><div class="kanji-info-line"><small>HIRAGANA</small><div class="kanji-card-reading"></div></div><div class="kanji-info-line"><small>ROMAJI</small><div class="kanji-card-romaji"></div></div><div class="kanji-info-line"><small>বাংলা অর্থ</small><div class="kanji-card-meaning"></div></div>`;b.querySelector('.kanji-card-glyph').textContent=x.k;b.querySelector('.kanji-card-reading').textContent=x.r;b.querySelector('.kanji-card-romaji').textContent=x.u;b.querySelector('.kanji-card-meaning').textContent=x.b;b.addEventListener('click',()=>{if(!saved.reviewed.includes(x.k))saved.reviewed.push(x.k);save();updateStats();b.classList.add('reviewed');b.querySelector('.kanji-card-check')||(b.insertAdjacentHTML('afterbegin','<span class="kanji-card-check">✓</span>'));$('kanji-write-lesson').value=String(x.l);updateWriteList();selectWriteItem(x);switchTab('write')});return b}
 function renderCards(){
  const lesson=$('kanji-lesson-filter').value,q=$('kanji-search').value.trim().toLocaleLowerCase(),shape=$('kanji-shape-filter')?.value||'grouped';
  let rows=listFor(lesson).filter(x=>!q||[x.k,x.r,x.u,x.b,String(x.l)].some(v=>v.toLocaleLowerCase().includes(q)));
  const root=$('kanji-grid');root.innerHTML='';
  if(shape!=='all'&&shape!=='grouped')rows=rows.filter(x=>kanjiShapeGroup(x)===shape);
  if(!rows.length){root.innerHTML='<div class="kanji-empty">এই Lesson/shape group-এ কোনো Kanji পাওয়া যায়নি।</div>';return}
  if(shape==='all'){rows.forEach(x=>root.append(makeKanjiCard(x)));$('kanji-shape-note').textContent='Ungrouped view · Lesson-এর মূল ক্রমে Kanji দেখানো হচ্ছে।';return;}
  const groups=shape==='grouped'?kanjiShapeGroups.filter(g=>g.id!=='other').concat(kanjiShapeGroups.filter(g=>g.id==='other')):kanjiShapeGroups.filter(g=>g.id===shape);
  let shown=0;
  groups.forEach(g=>{const members=rows.filter(x=>kanjiShapeGroup(x)===g.id);if(!members.length)return;const head=document.createElement('div');head.className='kanji-shape-heading';head.innerHTML=`<strong>${g.title}</strong><span>${members.length} Kanji</span>`;root.append(head);members.forEach(x=>root.append(makeKanjiCard(x)));shown+=members.length});
  $('kanji-shape-note').textContent=shape==='grouped'?`আকৃতির মিল অনুযায়ী ${shown}টি Kanji group করে দেখানো হচ্ছে। কিছু Kanji একাধিক component ভাগ করলেও এখানে একটি প্রধান visual family-তে রাখা হয়েছে।`:`${shown}টি Kanji · নির্বাচিত visual family।`; 
 }
 function switchTab(tab){activeTab=tab;document.querySelectorAll('[data-kanji-tab]').forEach(b=>b.classList.toggle('active',b.dataset.kanjiTab===tab));['learn','test','jlpt','write'].forEach(t=>{$('kanji-'+t+'-panel').hidden=t!==tab});if(tab==='write'){requestAnimationFrame(resizeCanvas)}}
 document.querySelectorAll('[data-kanji-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.kanjiTab)));
 function updateWriteList(){const lesson=$('kanji-write-lesson').value;const rows=listFor(lesson);const sel=$('kanji-write-select');const prior=writeItem?.k;sel.innerHTML='';rows.forEach(x=>{const o=document.createElement('option');o.value=x.k;o.textContent=`${x.k} · ${x.u}`;sel.append(o)});const target=rows.find(x=>x.k===prior)||rows[0];if(target){sel.value=target.k;selectWriteItem(target)}}
 function selectWriteItem(x){writeItem=x;const rows=listFor($('kanji-write-lesson').value);writeIndex=Math.max(0,rows.findIndex(y=>y.k===x.k));$('kanji-write-select').value=x.k;$('kanji-write-guide').textContent=x.k;$('kanji-write-reading').textContent=x.k+' · '+x.r+' · '+x.u;$('kanji-write-meaning').textContent=x.b;$('kanji-write-counter').textContent=(writeIndex+1)+' / '+rows.length;clearInk();$('kanji-write-status').textContent='Ready when you are'}
 function moveWrite(delta){const rows=listFor($('kanji-write-lesson').value);if(!rows.length)return;writeIndex=(writeIndex+delta+rows.length)%rows.length;selectWriteItem(rows[writeIndex])}
 function resizeCanvas(){
  const canvas=$('kanji-write-canvas'),stage=$('kanji-write-stage');if(!canvas||!stage)return;
  const rect=stage.getBoundingClientRect();if(rect.width<2||rect.height<2)return;
  const ratio=Math.max(1,window.devicePixelRatio||1);
  canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
  ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.lineWidth=Math.max(3,Math.min(7,rect.width*.012));ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#62e8d0';ctx.fillStyle='#62e8d0';ctx.shadowColor='rgba(98,232,208,.35)';ctx.shadowBlur=1.5;
  redrawInk();
 }
 function redrawInk(){
  const canvas=$('kanji-write-canvas');if(!ctx||!canvas)return;
  const ratio=Math.max(1,window.devicePixelRatio||1);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ink.forEach(path=>{if(!path.length)return;ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);if(path.length===1){ctx.arc(path[0].x,path[0].y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}else{path.slice(1).forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke()}});
 }
 function clearInk(){ink=[];drawing=false;lastPoint=null;redrawInk();$('kanji-write-strokes').textContent='0 strokes';$('kanji-write-stage').classList.remove('drawing','guide-animate');$('kanji-write-status').textContent='Ready when you are'}
 function point(e){const r=$('kanji-write-canvas').getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 const canvas=$('kanji-write-canvas');
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drawing=true;lastPoint=point(e);ink.push([lastPoint]);$('kanji-write-stage').classList.add('drawing');$('kanji-write-strokes').textContent=ink.length+' strokes';redrawInk()});
 canvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const pt=point(e),path=ink[ink.length-1];path.push(pt);if(ctx&&lastPoint){ctx.beginPath();ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(pt.x,pt.y);ctx.stroke()}lastPoint=pt});
 function finishStroke(){if(!drawing)return;drawing=false;lastPoint=null;$('kanji-write-stage').classList.remove('drawing');$('kanji-write-status').textContent='Nice practice — keep going!'}
 canvas.addEventListener('pointerup',finishStroke);canvas.addEventListener('pointercancel',finishStroke);canvas.addEventListener('lostpointercapture',finishStroke);
 $('kanji-guide-toggle').addEventListener('click',()=>{const st=$('kanji-write-stage'),hide=!st.classList.contains('guide-hidden');st.classList.toggle('guide-hidden',hide);$('kanji-guide-toggle').textContent=hide?'Show guide':'Hide guide'});
 $('kanji-write-clear').addEventListener('click',clearInk);
 $('kanji-write-undo').addEventListener('click',()=>{ink.pop();redrawInk();$('kanji-write-strokes').textContent=ink.length+' strokes';$('kanji-write-status').textContent=ink.length?'Last stroke undone':'Ready when you are'});
 $('kanji-write-prev').addEventListener('click',()=>moveWrite(-1));$('kanji-write-next').addEventListener('click',()=>moveWrite(1));
 $('kanji-write-select').addEventListener('change',()=>{const x=kanjiMasterData.find(x=>x.k===$('kanji-write-select').value);if(x)selectWriteItem(x)});
 $('kanji-write-lesson').addEventListener('change',updateWriteList);
 if('ResizeObserver' in window){const ro=new ResizeObserver(()=>{if(activeTab==='write')resizeCanvas()});ro.observe($('kanji-write-stage'))}

 // Real KanjiVG stroke order: source data is loaded per character from the public KanjiVG dataset.
 let currentKanjiSvg=null,kanjiStrokeCache=new Map(),snapLocked=false,kanjiStrokeRenderToken=0;
 async function loadKanjiStroke(x){
  const hex=x.k.codePointAt(0).toString(16).padStart(5,'0');
  if(kanjiStrokeCache.has(hex))return kanjiStrokeCache.get(hex);
  const promise=(async()=>{const url=`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;const res=await fetch(url,{mode:'cors',cache:'force-cache'});if(!res.ok)throw new Error('Stroke data not found');const raw=await res.text();const doc=new DOMParser().parseFromString(raw,'image/svg+xml');const root=doc.querySelector('svg');if(!root||doc.querySelector('parsererror'))throw new Error('Invalid stroke data');return root.outerHTML})();
  kanjiStrokeCache.set(hex,promise);try{return await promise}catch(e){kanjiStrokeCache.delete(hex);throw e}
 }
 async function renderKanjiStrokes(){
  const view=$('kanji-stroke-view'),count=$('kanji-stroke-count'),requestedItem=writeItem,requestToken=++kanjiStrokeRenderToken;
  if(!requestedItem)return;
  view.innerHTML='<span class="stroke-loading">আসল stroke order load হচ্ছে…</span>';count.textContent='Loading';
  try{
   const raw=await loadKanjiStroke(requestedItem);
   if(requestToken!==kanjiStrokeRenderToken||writeItem?.k!==requestedItem.k)return;
   const doc=new DOMParser().parseFromString(raw,'image/svg+xml'),svg=doc.documentElement;
   svg.removeAttribute('width');svg.removeAttribute('height');svg.setAttribute('viewBox',svg.getAttribute('viewBox')||'0 0 109 109');svg.setAttribute('role','img');svg.setAttribute('aria-label',requestedItem.k+' stroke order');
   const paths=[...svg.querySelectorAll('path')].filter(p=>p.id&&(/-s\d+$/.test(p.id)||p.getAttribute('d'))),strokes=paths.filter(p=>/-s\d+$/.test(p.id));
   paths.forEach(p=>{if(!p.getAttribute('d'))return;p.removeAttribute('style');p.setAttribute('pathLength','1000');p.classList.remove('stroke-animate')});
   const group=svg.querySelector('g[id^="kvg:StrokePaths_"]')||svg.querySelector('g'),n=group?[...group.querySelectorAll('path')].filter(p=>/-s\d+$/.test(p.id)).length:strokes.length;
   view.innerHTML='';view.appendChild(document.importNode(svg,true));currentKanjiSvg=view.querySelector('svg');
   const mini=$('kanji-stroke-mini-view');if(mini){mini.innerHTML='';mini.appendChild(document.importNode(svg,true))}
   count.textContent=n?`${n} strokes · KanjiVG`:'Stroke data';$('kanji-stroke-note').textContent='ক্রম নম্বরসহ আসল stroke path';animateKanjiStrokes();
  }catch(e){
   if(requestToken!==kanjiStrokeRenderToken||writeItem?.k!==requestedItem.k)return;
   view.innerHTML='<span class="stroke-loading">এই অক্ষরের stroke-order data এখন পাওয়া যাচ্ছে না। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করো।</span>';count.textContent='Unavailable';$('kanji-stroke-note').textContent='ভুল stroke pattern দেখানোর বদলে source unavailable দেখানো হয়েছে';currentKanjiSvg=null;
  }
 }
 function animateKanjiStrokes(){const roots=[$('kanji-stroke-view')?.querySelector('svg'),$('kanji-stroke-mini-view')?.querySelector('svg')].filter(Boolean);if(!roots.length)return;roots.forEach(svg=>{const paths=[...svg.querySelectorAll('path[id*="-s"]')];paths.forEach((p,i)=>{p.classList.remove('stroke-animate');p.style.animationDelay=(i*.16)+'s';void p.getBoundingClientRect();p.classList.add('stroke-animate')})})}
 function replayKanjiStrokes(){
  if(!$('kanji-stroke-view')?.querySelector('svg')){renderKanjiStrokes();$('kanji-write-feedback').textContent='Stroke-order data load হচ্ছে। Internet connection থাকলে আবার চেষ্টা করো।';return;}
  animateKanjiStrokes();$('kanji-write-feedback').textContent='আসল stroke pattern একে একে animate হচ্ছে। প্রতিটি stroke-এর ক্রম দেখো।';
 }
 function compareKanjiShape(){
  const source=$('kanji-write-canvas'),stage=$('kanji-write-stage'),target=writeItem?.k;
  if(!source||!target||ink.length<1||snapLocked)return;
  const size=128,outputSize=96,pad=11;
  function normalizedMask(canvas){
   const ctx0=canvas.getContext('2d');if(!ctx0)return null;
   const pixels=ctx0.getImageData(0,0,canvas.width,canvas.height).data;
   let minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;
   for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    if(pixels[(y*canvas.width+x)*4+3]>35){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}
   }
   if(maxX<minX||maxY<minY)return null;
   const bw=maxX-minX+1,bh=maxY-minY+1,scale=Math.min((outputSize-pad*2)/bw,(outputSize-pad*2)/bh);
   const dw=bw*scale,dh=bh*scale,dx=(outputSize-dw)/2,dy=(outputSize-dh)/2;
   const normalized=document.createElement('canvas');normalized.width=normalized.height=outputSize;
   const nctx=normalized.getContext('2d');if(!nctx)return null;
   nctx.drawImage(canvas,minX,minY,bw,bh,dx,dy,dw,dh);
   const data=nctx.getImageData(0,0,outputSize,outputSize).data,mask=new Uint8Array(outputSize*outputSize);let count=0;
   for(let i=0;i<mask.length;i++){mask[i]=data[i*4+3]>35?1:0;count+=mask[i];}
   return count?{mask,count}:null;
  }
  const reference=document.createElement('canvas');reference.width=reference.height=size;
  const refCtx=reference.getContext('2d');if(!refCtx)return;
  refCtx.fillStyle='#fff';refCtx.textAlign='center';refCtx.textBaseline='middle';refCtx.font='600 100px "Noto Sans JP", "Yu Gothic", sans-serif';refCtx.fillText(target,size/2,size/2);
  const userMask=normalizedMask(source),refMask=normalizedMask(reference);if(!userMask||!refMask||userMask.count<6||refMask.count<6)return;
  const near=(mask,x,y)=>{for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++){const nx=x+xx,ny=y+yy;if(nx>=0&&ny>=0&&nx<outputSize&&ny<outputSize&&mask[ny*outputSize+nx])return true;}return false;};
  let userHit=0,refHit=0;
  for(let y=0;y<outputSize;y++)for(let x=0;x<outputSize;x++){
   const i=y*outputSize+x;if(userMask.mask[i]&&near(refMask.mask,x,y))userHit++;
   if(refMask.mask[i]&&near(userMask.mask,x,y))refHit++;
  }
  const userCoverage=userHit/userMask.count,refCoverage=refHit/refMask.count,score=(userCoverage+refCoverage)/2;
  $('kanji-write-status').textContent=`Approx. shape match · ${Math.round(score*100)}%`;
  if(score>=.68&&userCoverage>=.62&&refCoverage>=.58){
   snapLocked=true;stage.classList.remove('snap-success');void stage.offsetWidth;stage.classList.add('snap-success');
   $('kanji-snap-glyph').textContent=target;$('kanji-write-feedback').textContent='ভালো মিল পাওয়া গেছে! এটি আনুমানিক shape comparison — stroke order বা handwriting-এর পূর্ণ মূল্যায়ন নয়।';$('kanji-write-status').textContent='✓ Approx. shape matched';
   setTimeout(()=>{if(writeItem?.k===target)stage.classList.remove('snap-success');snapLocked=false},1700);
  }
 }
 // Replace guide's plain text pulse with an actual KanjiVG stroke animation button.
 $('kanji-guide-replay').addEventListener('click',replayKanjiStrokes);
 $('kanji-stroke-replay').addEventListener('click',replayKanjiStrokes);$('kanji-stroke-mini-replay').addEventListener('click',e=>{e.stopPropagation();replayKanjiStrokes()});
 const originalSelectWriteItem=selectWriteItem;
 selectWriteItem=function(x){originalSelectWriteItem(x);snapLocked=false;$('kanji-snap-glyph').textContent=x.k;renderKanjiStrokes()};
 canvas.addEventListener('pointerup',()=>requestAnimationFrame(compareKanjiShape));canvas.addEventListener('pointercancel',()=>requestAnimationFrame(compareKanjiShape));
 function selectedTestLessons(){
  const sel=$('kanji-test-lessons');
  const vals=[...sel.selectedOptions].map(o=>o.value);
  if(vals.includes('all'))return lessons.slice();
  if(!vals.length)return [];
  return vals.map(Number).filter(n=>lessons.includes(n));
 }
 function updateTestSelectionSummary(){
  const chosen=selectedTestLessons();
  $('kanji-selected-summary').textContent=chosen.length===lessons.length?'সব Lesson নির্বাচিত':chosen.length?chosen.map(n=>'L'+n).join(', ')+' · '+chosen.length+' Lessons':'একটি Lesson নির্বাচন করো';
 }
 function fillTestLessons(){
  const sel=$('kanji-test-lessons');
  lessons.forEach(l=>{const o=document.createElement('option');o.value=String(l);o.textContent='Lesson '+l;sel.append(o)});
  sel.addEventListener('change',()=>{
   const all=sel.querySelector('option[value="all"]');
   if(all&&all.selected&&sel.selectedOptions.length>1)all.selected=false;
   if(![...sel.selectedOptions].length&&all)all.selected=true;
   updateTestSelectionSummary();resetTestView();
  });
  $('kanji-select-all').addEventListener('click',()=>{[...sel.options].forEach(o=>o.selected=o.value!=='all');updateTestSelectionSummary();resetTestView()});
  $('kanji-clear-lessons').addEventListener('click',()=>{[...sel.options].forEach(o=>o.selected=false);updateTestSelectionSummary();resetTestView()});
  updateTestSelectionSummary();
 }
 function resetTestView(){$('kanji-test-start').hidden=false;$('kanji-test-play').hidden=true;$('kanji-test-result').hidden=true}
 function buildQuestion(x,pool,direction){
  const reverse=direction==='jp-kanji',field=reverse?'k':'r',correct=reverse?x.k:x.r;
  const prompt=reverse?'Japanese reading দেখে সঠিক Kanji নির্বাচন করো':'এই Kanji-এর Japanese Hiragana reading নির্বাচন করো';
  const question=reverse?x.r:x.k,candidates=pool.filter(y=>y.k!==x.k&&String(y[field])!==String(correct));
  const unique=[],seen=new Set([String(correct)]);
  for(const y of shuffle(candidates)){const v=String(y[field]);if(!seen.has(v)){seen.add(v);unique.push(v)}if(unique.length===3)break}
  if(unique.length<3){for(const y of shuffle(kanjiMasterData.filter(y=>y.k!==x.k))){const v=String(y[field]);if(!seen.has(v)){seen.add(v);unique.push(v)}if(unique.length===3)break}}
  return {x,kind:reverse?'reverse':'forward',prompt,question,correct,field,options:shuffle([correct,...unique])};
 }
 function startTest(){
  document.querySelector('.kanji-test-review')?.remove();
  const chosen=selectedTestLessons();
  if(!chosen.length){$('kanji-selected-summary').textContent='কমপক্ষে একটি Lesson নির্বাচন করো';return}
  const pool=shuffle(kanjiMasterData.filter(x=>chosen.includes(x.l)));
  const n=$('kanji-test-count').value==='all'?pool.length:Math.min(pool.length,Number($('kanji-test-count').value));
  const direction=$('kanji-test-direction').value;
  testItems=pool.slice(0,n).map(x=>buildQuestion(x,pool,direction));testIndex=0;testScore=0;testWrong=[];
  $('kanji-test-start').hidden=true;$('kanji-test-result').hidden=true;$('kanji-test-play').hidden=false;renderQuestion();
 }
 function renderQuestion(){
  testAnswered=false;const q=testItems[testIndex],x=q.x;
  $('kanji-test-counter').textContent=(testIndex+1)+' / '+testItems.length;
  $('kanji-test-score').textContent='Score '+testScore;
  $('kanji-test-prompt').textContent=q.prompt;
  $('kanji-test-glyph').textContent=q.question;
  const box=$('kanji-test-glyph').parentElement;
  box.classList.toggle('reverse-question',q.kind.startsWith('reverse'));
  $('kanji-test-reading').textContent=q.kind.startsWith('reverse')?'':'　';
  $('kanji-test-feedback').textContent='';
  $('kanji-test-next').disabled=true;
  $('kanji-test-next').textContent=testIndex===testItems.length-1?'See Results':'Next →';
  const root=$('kanji-test-options');root.innerHTML='';
  q.options.forEach(value=>{
   const b=document.createElement('button');b.type='button';b.textContent=value;
   b.addEventListener('click',()=>answer(b,value,q));root.append(b);
  });
 }
 function answer(btn,value,q){
  if(testAnswered)return;testAnswered=true;
  const buttons=[...$('kanji-test-options').children];buttons.forEach(b=>b.disabled=true);
  const correct=String(value)===String(q.correct);
  if(correct){testScore++;btn.classList.add('correct')}
  else{btn.classList.add('wrong');const good=buttons.find(b=>b.textContent===q.correct);good?.classList.add('correct');testWrong.push(q.x)}
  const reveal=document.createElement('div');reveal.className='kanji-answer-reveal';const heading=document.createElement('b');heading.textContent=correct?'✓ সঠিক উত্তর!':'সঠিক উত্তর';const glyph=document.createElement('div');glyph.className='answer-kanji';glyph.textContent=q.x.k;const meta=document.createElement('div');meta.className='answer-meta';meta.textContent='Hiragana: '+q.x.r+' · Romaji: '+q.x.u+' · বাংলা অর্থ: '+q.x.b;reveal.append(heading,glyph,meta);$('kanji-test-feedback').replaceChildren(reveal)
  $('kanji-test-score').textContent='Score '+testScore;$('kanji-test-next').disabled=false;
 }
 function finishTest(){
  const pct=Math.round(testScore/testItems.length*100);saved.best=Math.max(saved.best||0,pct);save();updateStats();
  $('kanji-test-play').hidden=true;$('kanji-test-result').hidden=false;
  $('kanji-test-final').textContent=testScore+' / '+testItems.length;
  const modeName=$('kanji-test-direction').value==='kanji-jp'?'Kanji → Japanese':'Japanese → Kanji';
  $('kanji-test-summary').textContent=modeName+' Mode · Accuracy '+pct+'% · ভুল উত্তর '+testWrong.length+'টি। '+(pct>=90?'Excellent!':pct>=70?'ভালো হয়েছে—ভুল Kanji-গুলো আবার অনুশীলন করো।':'ভুল হওয়া Kanji-গুলো Learn section-এ আবার দেখে চেষ্টা করো।');
  if(testWrong.length){
   const review=document.createElement('div');review.className='kanji-test-review';
   const heading=document.createElement('b');heading.textContent='ভুল হওয়া Kanji — আবার দেখে নাও';review.append(heading);
   [...new Map(testWrong.map(x=>[x.k,x])).values()].forEach(x=>{const row=document.createElement('div');row.textContent=`${x.k} · ${x.r} · ${x.u} · ${x.b} (Lesson ${x.l})`;review.append(row)});
   $('kanji-test-summary').after(review);
  }
 }
 // Separate JLPT-style exam engine, using the supplied Kanji bank only.
 let jlptItems=[],jlptIndex=0,jlptScore=0,jlptWrong=[],jlptAnswered=false;
 function makeJlptQuestion(x,pool,direction){
  const reverse=direction==='jp-kanji'||(direction==='mixed'&&Math.random()<.5),field=reverse?'k':'r',correct=reverse?x.k:x.r;
  const seen=new Set([String(correct)]),options=[];
  for(const y of shuffle(pool.filter(y=>y.k!==x.k))){const v=String(y[field]);if(!seen.has(v)){seen.add(v);options.push(v)}if(options.length===3)break}
  for(const y of shuffle(kanjiMasterData.filter(y=>y.k!==x.k))){const v=String(y[field]);if(!seen.has(v)){seen.add(v);options.push(v)}if(options.length===3)break}
  return {x,correct,question:reverse?x.r:x.k,prompt:reverse?'Japanese reading দেখে সঠিক Kanji নির্বাচন করো':'Kanji দেখে সঠিক Hiragana reading নির্বাচন করো',options:shuffle([correct,...options.slice(0,3)])};
 }
 function startJlpt(){
  const pool=shuffle(kanjiMasterData.slice()),count=$('jlpt-kanji-count').value,n=count==='all'?pool.length:Math.min(pool.length,Number(count));
  jlptItems=pool.slice(0,n).map(x=>makeJlptQuestion(x,pool,$('jlpt-kanji-direction').value));jlptIndex=0;jlptScore=0;jlptWrong=[];
  $('jlpt-kanji-start').hidden=true;$('jlpt-kanji-result').hidden=true;$('jlpt-kanji-play').hidden=false;renderJlpt();
 }
 function renderJlpt(){
  jlptAnswered=false;const q=jlptItems[jlptIndex];$('jlpt-kanji-counter').textContent=(jlptIndex+1)+' / '+jlptItems.length;$('jlpt-kanji-score').textContent='Score '+jlptScore;
  $('jlpt-kanji-prompt').textContent=q.prompt;$('jlpt-kanji-glyph').textContent=q.question;$('jlpt-kanji-reading').textContent='';
  $('jlpt-kanji-feedback').textContent='';$('jlpt-kanji-next').disabled=true;$('jlpt-kanji-next').textContent=jlptIndex===jlptItems.length-1?'See Results':'Next →';
  const root=$('jlpt-kanji-options');root.innerHTML='';q.options.forEach(value=>{const b=document.createElement('button');b.type='button';b.textContent=value;b.addEventListener('click',()=>answerJlpt(b,value,q));root.append(b)});
 }
 function answerJlpt(btn,value,q){
  if(jlptAnswered)return;jlptAnswered=true;const buttons=[...$('jlpt-kanji-options').children];buttons.forEach(b=>b.disabled=true);
  const correct=String(value)===String(q.correct);if(correct){jlptScore++;btn.classList.add('correct')}else{btn.classList.add('wrong');buttons.find(b=>b.textContent===q.correct)?.classList.add('correct');jlptWrong.push(q.x)}
  const reveal=document.createElement('div');reveal.className='kanji-answer-reveal';const h=document.createElement('b');h.textContent=correct?'✓ সঠিক উত্তর!':'সঠিক উত্তর';
  const glyph=document.createElement('div');glyph.className='answer-kanji';glyph.textContent=q.x.k;const meta=document.createElement('div');meta.className='answer-meta';meta.textContent='Hiragana: '+q.x.r+' · Romaji: '+q.x.u+' · বাংলা অর্থ: '+q.x.b;reveal.append(h,glyph,meta);
  $('jlpt-kanji-feedback').replaceChildren(reveal);$('jlpt-kanji-score').textContent='Score '+jlptScore;$('jlpt-kanji-next').disabled=false;
 }
 function finishJlpt(){
  const pct=Math.round(jlptScore/jlptItems.length*100);$('jlpt-kanji-play').hidden=true;$('jlpt-kanji-result').hidden=false;$('jlpt-kanji-final').textContent=jlptScore+' / '+jlptItems.length;
  $('jlpt-kanji-summary').textContent='Accuracy '+pct+'% · ভুল উত্তর '+jlptWrong.length+'টি। '+(pct>=90?'Excellent!':pct>=70?'ভালো হয়েছে!':'ভুল Kanji-গুলো আবার Learn section-এ অনুশীলন করো।');
  document.querySelector('.jlpt-kanji-review')?.remove();
  if(jlptWrong.length){const box=document.createElement('div');box.className='kanji-test-review jlpt-kanji-review';const h=document.createElement('b');h.textContent='ভুল হওয়া Kanji';box.append(h);[...new Map(jlptWrong.map(x=>[x.k,x])).values()].forEach(x=>{const row=document.createElement('div');row.textContent=x.k+' · '+x.r+' · '+x.u+' · '+x.b+' (Lesson '+x.l+')';box.append(row)});$('jlpt-kanji-summary').after(box)}
 }
 $('jlpt-kanji-start-btn').addEventListener('click',startJlpt);
 $('jlpt-kanji-next').addEventListener('click',()=>{if(!jlptAnswered)return;if(jlptIndex<jlptItems.length-1){jlptIndex++;renderJlpt()}else finishJlpt()});
 $('jlpt-kanji-again').addEventListener('click',()=>{document.querySelector('.jlpt-kanji-review')?.remove();$('jlpt-kanji-start').hidden=false;$('jlpt-kanji-play').hidden=true;$('jlpt-kanji-result').hidden=true});
 $('jlpt-kanji-count').addEventListener('change',()=>{$('jlpt-kanji-start').hidden=false;$('jlpt-kanji-play').hidden=true;$('jlpt-kanji-result').hidden=true});
 $('jlpt-kanji-direction').addEventListener('change',()=>{$('jlpt-kanji-start').hidden=false;$('jlpt-kanji-play').hidden=true;$('jlpt-kanji-result').hidden=true});
 $('kanji-start-test').addEventListener('click',startTest);
 $('kanji-test-next').addEventListener('click',()=>{if(!testAnswered)return;if(testIndex<testItems.length-1){testIndex++;renderQuestion()}else finishTest()});
 $('kanji-test-again').addEventListener('click',()=>{document.querySelector('.kanji-test-review')?.remove();resetTestView()});
 $('kanji-test-count').addEventListener('change',resetTestView);$('kanji-test-direction').addEventListener('change',resetTestView);
 $('kanji-lesson-filter').addEventListener('change',renderCards);$('kanji-shape-filter')?.addEventListener('change',renderCards);$('kanji-search').addEventListener('input',renderCards);
 const navigateKanjiScreen=id=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));const target=$(id);if(target)target.classList.add('active');document.body.classList.toggle('login-mode',id==='login-screen');window.scrollTo({top:0,behavior:'auto'});};
 $('open-kanji-master').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();navigateKanjiScreen('kanji-screen');updateStats();renderCards();updateWriteList();switchTab('learn')});
 $('kanji-home').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();navigateKanjiScreen('home-screen')});
 fillLessons();fillTestLessons();updateStats();renderCards();updateWriteList();window.addEventListener('resize',()=>{if(activeTab==='write')resizeCanvas()});
})();
