/* JLPT N5 mock test item builder. Every item is derived from the site's own content in assets/data.js. */
const D=()=>window.JP_DATA;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const MARKS=1;
export const LANG_N=50,LIS_N=24;
export const TYPES={
 kr:'Mondai 1 · Kanji reading',ort:'Mondai 2 · Orthography',km:'Mondai 3 · Kanji meaning',vm:'Mondai 4 · Word meaning',gp:'Grammar · Sentence grammar',rd:'Reading · Sentence comprehension',
 lw:'Listening Mondai 2 · Key points',lk:'Listening Mondai 3 · Verbal expressions',ls:'Listening Mondai 1 · Task comprehension',lq:'Listening Mondai 4 · Quick response'};
export const VOCAB_TYPES=['kr','ort','km','vm'],GRAMMAR_TYPES=['gp','rd'],LANG_TYPES=['kr','ort','km','vm','gp','rd'],LIS_TYPES=['ls','lw','lk','lq'];
const clean=s=>String(s==null?'':s).trim();
const firstBn=s=>{const t=clean(s).split(/[;；।]/)[0].trim();return t.length>60?t.slice(0,58)+'…':t};
function vocab(){return D().vocabData.map((x,i)=>({id:'w'+i,j:clean(x.j),k:clean(x.k),u:clean(x.u),b:firstBn(x.b),l:x.l})).filter(x=>x.j&&x.b)}
function rules(){const out=[];D().grammarGuideData.forEach(g=>g.rules.forEach((r,i)=>{if(r[3]&&r[5])out.push({id:'r'+g.lesson+'-'+i,lesson:g.lesson,title:r[0],pat:r[1],jp:r[3],rom:r[4],bn:clean(r[5])})}));return out}
let used=new Set();
export function setAvoid(ids){used=new Set(ids||[])}
function take(pool,n,ok){const f=shuf(pool.filter(x=>!used.has(x.id)&&(!ok||ok(x))));const g=shuf(pool.filter(x=>used.has(x.id)&&(!ok||ok(x))));return f.concat(g).slice(0,n)}
function mk(type,o){return Object.assign({type,marks:MARKS},o)}
function finish(q,answerText,distract,n=4){const seen=new Set([answerText]),w=[];for(const d of shuf(distract)){if(d&&!seen.has(d)){seen.add(d);w.push(d);if(w.length>=n-1)break}}if(w.length<n-1)return null;const o=shuf([answerText].concat(w));q.options=o;q.answer=o.indexOf(answerText);return q}
function build(spec,gens){const out=[];for(const [t,n] of spec){const items=gens[t](n+4);out.push(...items.slice(0,n))}return out}
export function buildLanguage(){
 const V=vocab(),VK=V.filter(x=>x.k&&x.k!==x.j),R=rules(),G=D().grammarData,K=D().kanjiMasterData.map((x,i)=>({id:'k'+i,ch:x[1],read:clean(x[2]),bn:firstBn(x[4])})).filter(x=>x.ch&&x.bn);
 const gens={
  kr:n=>take(VK,n).map(w=>finish(mk('kr',{id:w.id,prompt:w.k,label:'Choose the correct reading of this kanji word.',exp:w.k+' is read '+w.j+(w.u?' ('+w.u+')':'')+', meaning '+w.b+'.'}),w.j,VK.filter(x=>x.j!==w.j).map(x=>x.j))).filter(Boolean),
  ort:n=>take(VK,n).map(w=>finish(mk('ort',{id:w.id,prompt:w.j,label:'Choose the correct way to write this word.',exp:w.j+' is written '+w.k+', meaning '+w.b+'.'}),w.k,VK.filter(x=>x.k!==w.k&&x.j!==w.j).map(x=>x.k))).filter(Boolean),
  km:n=>take(K,n).map(k=>finish(mk('km',{id:k.id,prompt:k.ch,label:'What does this kanji mean?',exp:k.ch+' means '+k.bn+(k.read?' (readings: '+k.read+')':'')+'.'}),k.bn,K.filter(x=>x.bn!==k.bn).map(x=>x.bn))).filter(Boolean),
  vm:n=>take(V,n).map(w=>finish(mk('vm',{id:w.id,prompt:w.k&&w.k!==w.j?w.k:w.j,sub:w.k&&w.k!==w.j?w.j:'',label:'Choose the meaning of the word.',exp:w.j+(w.u?' ('+w.u+')':'')+' means '+w.b+'.'}),w.b,V.filter(x=>x.b!==w.b&&x.j!==w.j).map(x=>x.b))).filter(Boolean),
  gp:n=>{const P=G.filter(x=>x.options&&x.options.length>1&&x.j.indexOf('___')>=0).map((x,i)=>Object.assign({id:'g'+i},x));
   return take(P,n).map(x=>{const q=mk('gp',{id:x.id,prompt:x.j,label:'Choose the word that fits the blank.',exp:'Correct: '+x.b+'. '+clean(x.u)});const op=x.options.includes(x.b)?x.options:x.options.concat(x.b);return finish(q,x.b,op.filter(o=>o!==x.b),Math.min(4,op.length))}).filter(Boolean)},
  rd:n=>take(R,n).map(r=>finish(mk('rd',{id:r.id,prompt:r.jp,label:'Read the sentence and choose its meaning.',exp:r.jp+' ('+r.rom+') means "'+r.bn+'". Pattern: '+r.pat+' ('+r.title+', Lesson '+r.lesson+').'}),r.bn,R.filter(x=>x.bn!==r.bn&&x.lesson!==r.lesson).map(x=>x.bn))).filter(Boolean)};
 let qs=build([['kr',7],['ort',6],['km',5],['vm',7],['gp',14],['rd',11]],gens);
 const need=LANG_N-qs.length;if(need>0)qs=qs.concat(gens.vm(need+4).slice(0,need));
 qs.forEach((q,i)=>q.n=i+1);return qs}
export function buildVocab(){return buildLanguage().filter(q=>VOCAB_TYPES.includes(q.type)).slice(0,25).map((q,i)=>({...q,n:i+1}))}
export function buildGrammarReading(){return buildLanguage().filter(q=>GRAMMAR_TYPES.includes(q.type)).slice(0,25).map((q,i)=>({...q,n:i+1}))}
export function buildListening(){
 const V=vocab(),VK=V.filter(x=>x.k&&x.k!==x.j),R=rules();
 const wordQs=take(V,6).map(w=>finish(mk('lw',{id:'listen-word-'+w.id,say:w.j,label:'Listen to the word and choose its meaning.',exp:'You heard '+w.j+' ('+w.u+'), meaning '+w.b+'.'}),w.b,V.filter(x=>x.b!==w.b&&x.j!==w.j).map(x=>x.b))).filter(Boolean);
 const keyQs=take(VK,6).map(w=>finish(mk('lw',{id:'listen-key-'+w.id,say:w.j,label:'Listen carefully and choose the matching written word.',exp:'You heard '+w.j+', written '+w.k+'.'}),w.k,VK.filter(x=>x.k!==w.k&&x.j!==w.j).map(x=>x.k))).filter(Boolean);
 const taskQs=take(R,6).map(r=>finish(mk('ls',{id:'listen-task-'+r.id,say:r.jp,label:'Listen and choose the meaning of the sentence.',exp:r.jp+' ('+r.rom+') means '+r.bn+'.'}),r.bn,R.filter(x=>x.bn!==r.bn&&x.lesson!==r.lesson).map(x=>x.bn))).filter(Boolean);
 const expression=[
  ['あさ、がっこうへ いきます。','🏫','Choose the expression that fits this situation.','いってきます。',['いってきます。','いただきます。','おやすみなさい。','ただいま。']],
  ['ともだちに はじめて あいました。','🤝','Choose the suitable greeting.','はじめまして。',['はじめまして。','ごちそうさまでした。','おかえりなさい。','おやすみなさい。']],
  ['ごはんを たべる まえです。','🍚','Choose what the person should say.','いただきます。',['いただきます。','ごちそうさまでした。','いってらっしゃい。','こんばんは。']],
  ['よる、ねる まえです。','🌙','Choose the suitable expression.','おやすみなさい。',['おやすみなさい。','おはようございます。','いってきます。','ただいま。']],
  ['ひとに みちを ききたいです。','🗺️','Choose the polite way to get someone’s attention.','すみません。',['すみません。','いただきます。','さようなら。','おかえりなさい。']],
  ['ともだちが かえって きました。','🏠','Choose what you say when someone comes home.','おかえりなさい。',['おかえりなさい。','いってきます。','はじめまして。','おやすみなさい。']]
 ];
 const verbalQs=expression.map((x,i)=>finish(mk('lk',{id:'listen-expression-'+i,say:x[0],visual:x[1],label:x[2],exp:'Situation: '+x[0]+' Best expression: '+x[3]}),x[3],x[4].filter(o=>o!==x[3]))).filter(Boolean);
 const quick=[
  ['おなまえは？','わたしは アナ です。',['わたしは アナ です。','きょうは 月曜日です。','はい、そうです。','さようなら。']],
  ['ありがとうございます。','どういたしまして。',['どういたしまして。','いただきます。','おやすみなさい。','いってきます。']],
  ['これは なんですか。','ほんです。',['ほんです。','あそこです。','７じです。','わたしです。']],
  ['なんじですか。','３じです。',['３じです。','がくせいです。','にほんです。','おいしいです。']],
  ['どこへ いきますか。','としょかんへ いきます。',['としょかんへ いきます。','でんしゃです。','きのうです。','せんせいです。']],
  ['コーヒーを のみますか。','いいえ、のみません。',['いいえ、のみません。','はい、あしたです。','９じからです。','えきに います。']]
 ];
 const quickQs=quick.map((x,i)=>finish(mk('lq',{id:'listen-quick-'+i,say:x[0],label:'Choose the most natural response.',exp:'Prompt: '+x[0]+' Natural response: '+x[1]}),x[1],x[2].filter(o=>o!==x[1]))).filter(Boolean);
 const qs=[...taskQs,...wordQs,...verbalQs,...quickQs];
 qs.forEach((q,i)=>q.n=i+1);return qs;
}
