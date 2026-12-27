/* JLPT N5 mock test item builder. Every item is derived from the site's own content in assets/data.js. */
const D=()=>window.JP_DATA;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const MARKS=1;
export const LANG_N=60,LIS_N=24;
export const TYPES={
 kr:'Mondai 1 · Kanji reading',ort:'Mondai 2 · Orthography',km:'Mondai 3 · Contextually-defined expressions',vm:'Mondai 4 · Paraphrase',gp:'Grammar Mondai 1 · Sentence grammar',g2:'Grammar Mondai 2 · Sentence composition',g3:'Grammar Mondai 3 · Text grammar',rd:'Reading Mondai 4 · Short passage comprehension',rm:'Reading Mondai 5 · Mid-size passage comprehension',ri:'Reading Mondai 6 · Information retrieval',
 lw:'Listening Mondai 2 · Key points',lk:'Listening Mondai 3 · Verbal expressions',ls:'Listening Mondai 1 · Task comprehension',lq:'Listening Mondai 4 · Quick response'};
export const VOCAB_TYPES=['kr','ort','km','vm'],GRAMMAR_TYPES=['gp','g2','g3','rd','rm','ri'],LANG_TYPES=['kr','ort','km','vm','gp','g2','g3','rd','rm','ri'],LIS_TYPES=['ls','lw','lk','lq'];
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
function buildSections(spec){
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
 const reading=[
  {id:'read1',p:'わたしは マリアです。まいあさ ７じに おきます。８じに がっこうへ いきます。\nマリアさんは なんじに おきますか。',a:'７じ',o:['６じ','７じ','８じ','９じ'],exp:'マリアさんは ７じに おきます。'},
  {id:'read2',p:'わたしの かぞくは ４にんです。ちちと ははと あにと わたしです。\nかぞくは なんにんですか。',a:'４にん',o:['２にん','３にん','４にん','５にん'],exp:'家族は４人です。'},
  {id:'read3',p:'きのう デパートへ いきました。くつを かいました。かばんは かいませんでした。\nなにを かいましたか。',a:'くつ',o:['ぼうし','くつ','かばん','ほん'],exp:'くつを かいました。'},
  {id:'read4',p:'どようびは ともだちと こうえんへ いきます。そこで サッカーを します。\nどようびに なにを しますか。',a:'サッカーを します',o:['えいがを みます','ほんを よみます','サッカーを します','べんきょうします'],exp:'こうえんで サッカーを します。'},
  {id:'read5',p:'としょかんは げつようびから きんようびまで あいています。どようびと にちようびは やすみです。\nとしょかんは いつ やすみですか。',a:'どようびと にちようび',o:['げつようびと かようび','すいようび','きんようび','どようびと にちようび'],exp:'週末は休みです。'},
  {id:'read6',p:'きょうは あめです。わたしは うちで おんがくを ききます。テレビは みません。\nきょう、なにを しますか。',a:'おんがくを ききます',o:['こうえんへ いきます','テレビを みます','おんがくを ききます','かいものを します'],exp:'うちで おんがくを ききます。'},
  {id:'read7',p:'この レストランは １１じに はじまります。ひるごはんは １２じから ２じまでです。\nレストランは なんじに はじまりますか。',a:'１１じ',o:['１０じ','１１じ','１２じ','２じ'],exp:'１１じに はじまります。'},
  {id:'read8',p:'たなかさんの たんじょうびは ５がつ １０にちです。プレゼントに とけいを もらいました。\nたなかさんは なにを もらいましたか。',a:'とけい',o:['ほん','かさ','とけい','くつ'],exp:'とけいを もらいました。'},
  {id:'read9',p:'わたしは まいにち バスで かいしゃへ いきます。きょうは バスが きませんでしたから、タクシーで いきました。\nきょう、なにで かいしゃへ いきましたか。',a:'タクシー',o:['バス','でんしゃ','じてんしゃ','タクシー'],exp:'今日はタクシーで行きました。'}
 ];
 const midReading=[
  {id:'mid1',p:'わたしは まいしゅう にちようびに ともだちの うちへ いきます。ともだちは えきの ちかくに すんでいます。ひるごはんを いっしょに たべて、それから こうえんで さんぽします。きのうは あめでしたから、うちで えいがを みました。\nきのう、どこで えいがを みましたか。',a:'ともだちの うち',o:['こうえん','ともだちの うち','えき','レストラン'],exp:'雨だったので、ともだちの家で映画を見ました。'},
  {id:'mid2',p:'たなかさんは まいあさ バスで かいしゃへ いきます。いつも ８じに うちを でます。でも、きょうは バスが おくれましたから、９じに かいしゃに つきました。あしたは いつもより はやく うちを でます。\nきょう、たなかさんは なんじに かいしゃに つきましたか。',a:'９じ',o:['７じ','８じ','９じ','１０じ'],exp:'今日は９時に会社に着きました。'},
  {id:'mid3',p:'わたしは まいにち としょかんで べんきょうします。としょかんは あさ９じから よる８じまでです。どようびは ５じに しまります。にちようびは やすみです。きょうは どようびですから、５じまで べんきょうします。\nきょう、としょかんは なんじに しまりますか。',a:'５じ',o:['３じ','５じ','８じ','９じ'],exp:'土曜日は５時に閉まります。'}
 ];
 const notices=[
  {id:'notice1',p:'さくら日本語学校のお知らせ\n日本語スピーチ大会：６月１５日（日）\n時間：午前１０時から１２時まで\n場所：３階の教室\n学生は９時５０分までに来てください。\n\nスピーチ大会は なんじに はじまりますか。',a:'午前１０時',o:['午前９時５０分','午前１０時','午前１１時','午後１２時'],exp:'大会は午前１０時に始まります。'},
  {id:'notice2',p:'スーパーさくら\n営業時間：月曜日〜金曜日 ９：００〜２０：００\n土曜日 ９：００〜１８：００\n日曜日：休み\nりんご：１こ１００円\n\n日曜日に スーパーは あいていますか。',a:'いいえ、やすみです',o:['はい、９じからです','はい、２０じまでです','いいえ、やすみです','１８じに あきます'],exp:'日曜日は休みです。'}
 ];
  const paraphrases=[
  ['とても','たいへん'],['すこし','ちょっと'],['たくさん','いっぱい'],['だれ','どなた'],['なんさい','おいくつ'],['きれい','うつくしい'],['ちかく','そば'],['はやく','すぐに'],['よく','じょうずに']
 ].map((x,i)=>({id:'para'+i,word:x[0],answer:x[1]}));
 const composition=[{"id":"comp0","p":"文を正しく並べたものはどれですか。","a":"わたしは まいあさ ７じに おきます。","o":["わたしは まいあさ ７じに おきます。","わたしは まいあさ ７じを おきます。","わたしは まいあさ ７じで おきます。","わたしは まいあさ ７じへ おきます。"]},{"id":"comp1","p":"文を正しく並べたものはどれですか。","a":"ともだちと えいがを みました。","o":["ともだちと えいがを みました。","ともだちに えいがと みました。","ともだちで えいがを みました。","ともだちを えいがに みました。"]},{"id":"comp2","p":"文を正しく並べたものはどれですか。","a":"へやに つくえが あります。","o":["へやに つくえが あります。","へやで つくえを あります。","へやを つくえが あります。","へやへ つくえに あります。"]},{"id":"comp3","p":"文を正しく並べたものはどれですか。","a":"にほんごを はなすことが できます。","o":["にほんごを はなすことが できます。","にほんごが はなすことを できます。","にほんごを はなしますことが できます。","にほんごで はなすことを あります。"]},{"id":"comp4","p":"文を正しく並べたものはどれですか。","a":"あめが ふったら、うちに います。","o":["あめが ふったら、うちに います。","あめが ふるたら、うちを います。","あめを ふったら、うちで あります。","あめが ふってら、うちに います。"]}],textGrammar=[{"id":"tg0","p":"わたしは まいあさ ６じに おきます。____、あさごはんを たべます。","a":"それから","o":["それから","でも","しかし","だから"]},{"id":"tg1","p":"きょうは あめです。____、うちで べんきょうします。","a":"ですから","o":["ですから","それに","それから","それでは"]},{"id":"tg2","p":"この みせは やすいです。____、とても おいしいです。","a":"そして","o":["そして","どうして","いくら","だれ"]}];
 const gens={
  kr:n=>take(VK,n).map(w=>finish(mk('kr',{id:w.id,prompt:w.k,label:'Choose the correct reading of this kanji word.',exp:w.k+' is read '+w.j+(w.u?' ('+w.u+')':'')+', meaning '+w.b+'.'}),w.j,VK.filter(x=>x.j!==w.j).map(x=>x.j))).filter(Boolean),
  ort:n=>take(VK,n).map(w=>finish(mk('ort',{id:w.id,prompt:w.j,label:'Choose the correct way to write this word.',exp:w.j+' is written '+w.k+', meaning '+w.b+'.'}),w.k,VK.filter(x=>x.k!==w.k&&x.j!==w.j).map(x=>x.k))).filter(Boolean),
  km:n=>take(contexts,n).map(x=>finish(mk('km',{id:x.id,prompt:x.j,label:'Choose the word that best completes the sentence.',exp:x.e}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  vm:n=>take(paraphrases,n).map(x=>finish(mk('vm',{id:x.id,prompt:x.word,label:'Choose the closest meaning.',exp:x.word+' is close in meaning to '+x.answer+'.'}),x.answer,paraphrases.filter(y=>y.id!==x.id).map(y=>y.answer))).filter(Boolean),
  gp:n=>{const P=G.filter(x=>x.options&&x.options.length>1&&x.j.indexOf('___')>=0).map((x,i)=>Object.assign({id:'g'+i},x));
   return take(P,n).map(x=>{const q=mk('gp',{id:x.id,prompt:x.j,label:'Choose the word that fits the blank.',exp:'Correct: '+x.b+'. '+clean(x.u)});const op=x.options.includes(x.b)?x.options:x.options.concat(x.b);return finish(q,x.b,op.filter(o=>o!==x.b),Math.min(4,op.length))}).filter(Boolean)},
  g2:n=>take(composition,n).map(x=>finish(mk('g2',{id:x.id,prompt:x.p,label:x.p,exp:'Correct sentence: '+x.a}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  g3:n=>take(textGrammar,n).map(x=>finish(mk('g3',{id:x.id,prompt:x.p,label:'Choose the particle or word that completes the short text.',exp:'Correct answer: '+x.a}),x.a,x.o.filter(o=>o!==x.a))).filter(Boolean),
  rd:n=>take(reading,n).map(r=>finish(mk('rd',{id:r.id,prompt:r.p,label:'Read the short passage and answer the question.',exp:r.exp}),r.a,r.o.filter(o=>o!==r.a))).filter(Boolean),
  rm:n=>take(midReading,n).map(r=>finish(mk('rm',{id:r.id,prompt:r.p,label:'Read the mid-size passage and answer the question.',exp:r.exp}),r.a,r.o.filter(o=>o!==r.a))).filter(Boolean),
  ri:n=>take(notices,n).map(r=>finish(mk('ri',{id:r.id,prompt:r.p,label:'Read the notice and find the required information.',exp:r.exp}),r.a,r.o.filter(o=>o!==r.a))).filter(Boolean)};
 let qs=build(spec,gens);
 qs.forEach((q,i)=>q.n=i+1);return qs}
const VOCAB_SPEC=[['kr',9],['ort',9],['km',8],['vm',9]];
const GRAMMAR_SPEC=[['gp',8],['g2',4],['g3',4],['rd',4],['rm',3],['ri',2]];
export function buildLanguage(){return buildSections([...VOCAB_SPEC,...GRAMMAR_SPEC])}
export function buildVocab(){return buildSections(VOCAB_SPEC).map((q,i)=>({...q,n:i+1}))}
export function buildGrammarReading(){return buildSections(GRAMMAR_SPEC).map((q,i)=>({...q,n:i+1}))}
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
  ['あさ、がっこうへ いきます。','school','Choose the expression that fits this situation.','いってきます。',['いってきます。','いただきます。','おやすみなさい。','ただいま。']],
  ['ともだちに はじめて あいました。','greeting','Choose the suitable greeting.','はじめまして。',['はじめまして。','ごちそうさまでした。','おかえりなさい。','おやすみなさい。']],
  ['ごはんを たべる まえです。','meal','Choose what the person should say.','いただきます。',['いただきます。','ごちそうさまでした。','いってらっしゃい。','こんばんは。']],
  ['よる、ねる まえです。','night','Choose the suitable expression.','おやすみなさい。',['おやすみなさい。','おはようございます。','いってきます。','ただいま。']],
  ['ひとに みちを ききたいです。','map','Choose the polite way to get someone’s attention.','すみません。',['すみません。','いただきます。','さようなら。','おかえりなさい。']],
  ['ともだちが かえって きました。','home','Choose what you say when someone comes home.','おかえりなさい。',['おかえりなさい。','いってきます。','はじめまして。','おやすみなさい。']]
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
