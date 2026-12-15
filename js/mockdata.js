/* JLPT N5 mock test item builder. Every item is derived from the site's own content in assets/data.js. */
const D=()=>window.JP_DATA;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const MARKS=1;
export const LANG_N=60,LIS_N=24;
export const TYPES={
 kr:'Mondai 1 · Kanji reading',ort:'Mondai 2 · Orthography',km:'Mondai 3 · Contextually-defined expressions',vm:'Mondai 4 · Paraphrase',gp:'Grammar Mondai 1 · Sentence grammar',g2:'Grammar Mondai 2 · Sentence composition',g3:'Grammar Mondai 3 · Text grammar',rd:'Reading · Short passage comprehension',
 lw:'Listening Mondai 2 · Key points',lk:'Listening Mondai 3 · Verbal expressions',ls:'Listening Mondai 1 · Task comprehension',lq:'Listening Mondai 4 · Quick response'};
export const VOCAB_TYPES=['kr','ort','km','vm'],GRAMMAR_TYPES=['gp','g2','g3','rd'],LANG_TYPES=['kr','ort','km','vm','gp','g2','g3','rd'],LIS_TYPES=['ls','lw','lk','lq'];
const clean=s=>String(s==null?'':s).trim();
const firstBn=s=>{const t=clean(s).split(/[;；।]/)[0].trim();return t.length>60?t.slice(0,58)+'…':t};
function vocab(){return D().vocabData.map((x,i)=>({id:'w'+i,j:clean(x.j),k:clean(x.k),u:clean(x.u),b:firstBn(x.b),l:x.l})).filter(x=>x.j&&x.b)}
function rules(){const out=[];D().grammarGuideData.forEach(g=>g.rules.forEach((r,i)=>{if(r[3]&&r[5])out.push({id:'r'+g.lesson+'-'+i,lesson:g.lesson,title:r[0],pat:r[1],jp:r[3],rom:r[4],bn:clean(r[5])})}));return out}
let used=new Set();
export function setAvoid(ids){used=new Set(ids||[])}
function take(pool,n,ok){const f=shuf(pool.filter(x=>!used.has(x.id)&&(!ok||ok(x))));const g=shuf(pool.filter(x=>used.has(x.id)&&(!ok||ok(x))));const chosen=f.concat(g).slice(0,n);chosen.forEach(x=>used.add(x.id));return chosen}
function mk(type,o){return Object.assign({type,marks:MARKS},o)}
function finish(q,answerText,distract,n=4){const seen=new Set([answerText]),w=[];for(const d of shuf(distract)){if(d&&!seen.has(d)){seen.add(d);w.push(d);if(w.length>=n-1)break}}if(w.length<n-1)return null;const o=shuf([answerText].concat(w));q.options=o;q.answer=o.indexOf(answerText);return q}
function build(spec,gens){const out=[];for(const [t,n] of spec){const items=gens[t](n+4);out.push(...items.slice(0,n))}return out}
export function buildLanguage(){
 const V=vocab(),VK=V.filter(x=>x.k&&x.k!==x.j),R=rules(),G=D().grammarData;
 const contexts=[
  {id:'ctx1',j:'まいあさ ７じに ___。',a:'おきます',o:['おきます','ねます','たべます','のみます'],e:'Every morning, I wake up at seven.'},
  {id:'ctx2',j:'のどが かわきました。みずを ___。',a:'のみます',o:['のみます','よみます','ききます','かきます'],e:'When thirsty, you drink water.'},
  {id:'ctx3',j:'としょかんで ほんを ___。',a:'よみます',o:['よみます','のみます','あいます','かいます'],e:'At the library, you read a book.'},
  {id:'ctx4',j:'おんがくを ___。',a:'ききます',o:['ききます','みます','かきます','まちます'],e:'You listen to music.'},
  {id:'ctx5',j:'カメラで しゃしんを ___。',a:'とります',o:['とります','つくります','あけます','およぎます'],e:'You take a photograph with a camera.'},
  {id:'ctx6',j:'えきで ともだちを ___。',a:'まちます',o:['まちます','おきます','ねます','おしえます'],e:'You wait for a friend at the station.'},
  {id:'ctx7',j:'ともだちに ___。',a:'あいます',o:['あいます','かえります','はしります','あらいます'],e:'You meet a friend.'},
  {id:'ctx8',j:'てがみを ___。',a:'かきます',o:['かきます','ききます','のみます','およぎます'],e:'You write a letter.'}
 ];
 const passages=[];
 for(let lesson=1;lesson<=25;lesson++){
  const items=R.filter(x=>x.lesson===lesson);
  if(items.length>=2){const selected=items.slice(0,3);passages.push({id:'passage-'+lesson,jp:selected.map(x=>x.jp).join(' '),bn:selected.map(x=>x.bn).join('。 '),lesson})}
 }
 const composition=[
  {id:'comp1',p:'Choose the sentence with the correct word order.',a:'わたしは きのう ともだちと えいがを みました。',o:['わたしは きのう ともだちと えいがを みました。','わたしは えいがを きのう みました ともだちと。','きのう みました わたしは ともだちと えいがを。','ともだちと わたしは みました きのう えいがを。']},
  {id:'comp2',p:'Choose the sentence with the correct word order.',a:'あした ７じに うちを でます。',o:['あした ７じに うちを でます。','７じに あした でます うちを。','うちを あした でます ７じに。','でます うちを ７じに あした。']},
  {id:'comp3',p:'Choose the sentence with the correct word order.',a:'これは わたしの あたらしい ほんです。',o:['これは わたしの あたらしい ほんです。','わたしの これは ほんです あたらしい。','あたらしい ほんです これは わたしの。','ほんです これは あたらしい わたしの。']},
  {id:'comp4',p:'Choose the sentence with the correct word order.',a:'わたしは まいにち にほんごを べんきょうします。',o:['わたしは まいにち にほんごを べんきょうします。','にほんごを わたしは べんきょうします まいにち。','べんきょうします まいにち わたしは にほんごを。','まいにち にほんごを べんきょうします わたしは。']},
  {id:'comp5',p:'Choose the sentence with the correct word order.',a:'にちようびに かぞくと こうえんへ いきます。',o:['にちようびに かぞくと こうえんへ いきます。','こうえんへ いきます にちようびに かぞくと。','かぞくと にちようびに いきます こうえんへ。','いきます こうえんへ かぞくと にちようびに。']},
  {id:'comp6',p:'Choose the sentence with the correct word order.',a:'きのう こうえんで こどもが あそびました。',o:['きのう こうえんで こどもが あそびました。','こどもが あそびました きのう こうえんで。','あそびました こうえんで きのう こどもが。','こうえんで きのう あそびました こどもが。']}
 ];
 const textGrammar=[
  {id:'tg1',p:'わたしは がくせいです。まいあさ ７じ ___ おきます。８じに がっこうへ いきます。',a:'に',o:['に','で','を','へ']},
  {id:'tg2',p:'きのう ともだち ___ えいがを みました。とても おもしろかったです。',a:'と',o:['と','を','へ','が']},
  {id:'tg3',p:'にちようびは うち ___ ほんを よみます。ときどき おんがくも ききます。',a:'で',o:['で','に','を','へ']},
  {id:'tg4',p:'わたしは コーヒー ___ のみません。おちゃを のみます。',a:'は',o:['は','を','に','で']},
  {id:'tg5',p:'これは わたし ___ かさです。あそこに つくえが あります。',a:'の',o:['の','は','を','へ']},
  {id:'tg6',p:'あした あめ ___、うちに います。テレビを みます。',a:'なら',o:['なら','まで','から','しか']}
 ];
 const paraphrases=[
  ['とても','たいへん'],['すこし','ちょっと'],['たくさん','いっぱい'],['だれ','どなた'],['なんさい','おいくつ'],['きれい','うつくしい'],['ちかく','そば'],['はやく','すぐに'],['よく','じょうずに']
 ].map((x,i)=>({id:'para'+i,word:x[0],answer:x[1]}));
 const gens={
  kr:n=>take(VK,n).map(w=>finish(mk('kr',{id:w.id,prompt:w.k,label:'Choose the correct reading of this kanji word.',exp:w.k+' is read '+w.j+(w.u?' ('+w.u+')':'')+', meaning '+w.b+'.'}),w.j,VK.filter(x=>x.j!==w.j).map(x=>x.j))).filter(Boolean),
  ort:n=>take(VK,n).map(w=>finish(mk('ort',{id:w.id,prompt:w.j,label:'Choose the correct way to write this word.',exp:w.j+' is written '+w.k+', meaning '+w.b+'.'}),w.k,VK.filter(x=>x.k!==w.k&&x.j!==w.j).map(x=>x.k))).filter(Boolean),
  km:n=>take(contexts,n).map(x=>finish(mk('km',{id:x.id,prompt:x.j,label:'Choose the word that best completes the sentence.',exp:x.e}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  vm:n=>take(paraphrases,n).map(x=>finish(mk('vm',{id:x.id,prompt:x.word,label:'Choose the closest meaning.',exp:x.word+' is close in meaning to '+x.answer+'.'}),x.answer,paraphrases.filter(y=>y.id!==x.id).map(y=>y.answer))).filter(Boolean),
  gp:n=>{const P=G.filter(x=>x.options&&x.options.length>1&&x.j.indexOf('___')>=0).map((x,i)=>Object.assign({id:'g'+i},x));
   return take(P,n).map(x=>{const q=mk('gp',{id:x.id,prompt:x.j,label:'Choose the word that fits the blank.',exp:'Correct: '+x.b+'. '+clean(x.u)});const op=x.options.includes(x.b)?x.options:x.options.concat(x.b);return finish(q,x.b,op.filter(o=>o!==x.b),Math.min(4,op.length))}).filter(Boolean)},
  g2:n=>take(composition,n).map(x=>finish(mk('g2',{id:x.id,prompt:x.p,label:x.p,exp:'Correct sentence: '+x.a}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  g3:n=>take(textGrammar,n).map(x=>finish(mk('g3',{id:x.id,prompt:x.p,label:'Choose the particle or word that completes the short text.',exp:'Correct answer: '+x.a}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  rd:n=>take(passages,n).map(r=>finish(mk('rd',{id:r.id,prompt:r.jp,label:'Read the short passage and choose its meaning.',exp:'Passage meaning: '+r.bn+' (Lesson '+r.lesson+').'}),r.bn,passages.filter(x=>x.id!==r.id).map(x=>x.bn))).filter(Boolean)};
 let qs=build([['kr',9],['ort',9],['km',8],['vm',9],['gp',8],['g2',4],['g3',4],['rd',9]],gens);
 const need=LANG_N-qs.length;if(need>0)qs=qs.concat(gens.vm(need+4).slice(0,need));
 qs.forEach((q,i)=>q.n=i+1);return qs}
export function buildVocab(){return buildLanguage().filter(q=>VOCAB_TYPES.includes(q.type)).slice(0,35).map((q,i)=>({...q,n:i+1}))}
export function buildGrammarReading(){return buildLanguage().filter(q=>GRAMMAR_TYPES.includes(q.type)).slice(0,25).map((q,i)=>({...q,n:i+1}))}
export function buildListening(){
 const task=[
  ['あした、スーパーへ いきます。なにを かいますか。','やさい',['やさい','ほん','くつ','かばん']],
  ['きょうは あめです。なにを もって いきますか。','かさ',['かさ','ぼうし','かばん','くつ']],
  ['おなかが すきました。なにを たべますか。','サンドイッチ',['サンドイッチ','みず','コーヒー','しんぶん']],
  ['でんしゃに おくれそうです。どうしますか。','いそぎます',['いそぎます','ねます','やすみます','あそびます']],
  ['あしたは テストです。こんばん なにを しますか。','べんきょうします',['べんきょうします','テレビを みます','こうえんへ いきます','ねます']],
  ['へやが くらいです。なにを つけますか。','でんきを つけます',['でんきを つけます','まどを あけます','みずを のみます','ほんを よみます']]
 ];
 const taskQs=task.map((x,i)=>finish(mk('ls',{id:'listen-task-'+i,say:x[0],label:'Listen and choose what the person should do.',exp:'Best action: '+x[1]}),x[1],x[2].filter(o=>o!==x[1]))).filter(Boolean);
 const key=[
  ['あした なんじに あいますか。１０じに えきで あいましょう。','１０じ',['９じ','１０じ','１１じ','１２じ']],
  ['ひるごはんは どこで たべますか。がっこうの しょくどうです。','がっこうの しょくどう',['うち','レストラン','がっこうの しょくどう','こうえん']],
  ['きょうは なんようびですか。すいようびです。','すいようび',['げつようび','かようび','すいようび','きんようび']],
  ['なんばんせんの でんしゃに のりますか。２ばんせんです。','２ばんせん',['１ばんせん','２ばんせん','３ばんせん','４ばんせん']],
  ['この りんごは いくらですか。５００えんです。','５００えん',['１００えん','３００えん','５００えん','８００えん']],
  ['だれと きょうとへ いきますか。ともだちと いきます。','ともだち',['ひとりで','かぞくと','せんせいと','ともだちと']]
 ];
 const keyQs=key.map((x,i)=>finish(mk('lw',{id:'listen-key-'+i,say:x[0],label:'Listen for the key information and choose the answer.',exp:'Key information: '+x[1]}),x[1],x[2].filter(o=>o!==x[1]))).filter(Boolean);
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
 const qs=[...taskQs,...keyQs,...verbalQs,...quickQs];
 qs.forEach((q,i)=>q.n=i+1);return qs;
}
