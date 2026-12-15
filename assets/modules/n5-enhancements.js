(function(){
 'use strict';
 const $id=id=>document.getElementById(id);
 const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Home overview: local device clock, grammar counts, compact launcher grid and collapsed advanced controls.
 function initHomePolish(){
  const data=typeof grammarGuideData!=='undefined'?grammarGuideData:[];
  const total=data.reduce((n,l)=>n+(Array.isArray(l.rules)?l.rules.length:0),0);
  const core=data.filter(l=>Number(l.lesson)<=10).reduce((n,l)=>n+(Array.isArray(l.rules)?l.rules.length:0),0);
  if($id('home-grammar-count'))$id('home-grammar-count').textContent=total;
  if($id('home-n5-core-count'))$id('home-n5-core-count').textContent=core;
  if($id('home-grammar-lessons'))$id('home-grammar-lessons').textContent=data.length;
  const updateClock=()=>{
   const now=new Date();
   if($id('home-local-time'))$id('home-local-time').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(now);
   if($id('home-local-date'))$id('home-local-date').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(now);
  };
  updateClock();if(!window.__sirjoHomeClock)window.__sirjoHomeClock=setInterval(updateClock,1000);
  const home=$id('home-screen');
  if(home&&!home.querySelector('.home-feature-grid')){
   const layout=home.querySelector('.layout');
   const cards=['.jlpt-mock-launch','.grammar-guide-launch','.verb-forms-launch','.vocabulary-reading-launch','.kanji-launch','.kaiwa-launch'].map(sel=>home.querySelector(sel)).filter(Boolean);
   if(layout&&cards.length){const grid=document.createElement('div');grid.className='home-feature-grid';layout.parentNode.insertBefore(grid,layout);cards.forEach(card=>grid.appendChild(card));}
   if(layout){const details=document.createElement('details');details.className='home-practice-details';const summary=document.createElement('summary');summary.innerHTML='<span>⚙️ Practice options & progress</span><small>Vocabulary · Kana · Grammar Test · Lesson progress</small>';layout.parentNode.insertBefore(details,layout);details.append(summary,layout);}
  }
  const grammarCard=home?.querySelector('.grammar-guide-launch');if(grammarCard){const desc=grammarCard.querySelector('.grammar-guide-launch-desc');if(desc)desc.textContent='172টি Rule · 25 Lessons · N5 Core 77 Rules। চাইলে শুধু Pattern দেখো, অথবা Full Guide-এ ব্যাখ্যা ও উদাহরণ পড়ো।';}
 }
 // Rules-only reference: title + pattern only. No descriptions, sample sentences or examples are rendered.
 function renderRulesOnly(){
  const data=typeof grammarGuideData!=='undefined'?grammarGuideData:[];
  const filter=$id('rules-only-filter')?.value||'all';
  const query=String($id('rules-only-search')?.value||'').trim().toLocaleLowerCase();
  const selected=data.filter(l=>filter==='all'||(filter==='core'&&Number(l.lesson)<=10)||(filter==='extra'&&Number(l.lesson)>10)||String(l.lesson)===filter);
  const rows=selected.map(lesson=>({...lesson,rules:(lesson.rules||[]).filter(r=>!query||String(r[0]||'').toLocaleLowerCase().includes(query)||String(r[1]||'').toLocaleLowerCase().includes(query))})).filter(l=>l.rules.length);
  const total=data.reduce((n,l)=>n+(l.rules||[]).length,0),core=data.filter(l=>Number(l.lesson)<=10).reduce((n,l)=>n+(l.rules||[]).length,0);
  if($id('rules-only-total'))$id('rules-only-total').textContent=total;
  if($id('rules-only-core'))$id('rules-only-core').textContent=core;
  if($id('rules-only-lessons'))$id('rules-only-lessons').textContent=data.length;
  const root=$id('rules-only-list');if(!root)return;
  root.innerHTML=rows.length?rows.map(l=>`<section class="panel rules-only-lesson"><div class="rules-only-lesson-head"><span class="rules-only-lesson-no">L${l.lesson}</span><strong>Lesson ${l.lesson} · ${safe(l.title)}</strong><span class="rules-only-tag ${Number(l.lesson)<=10?'core':'extra'}">${Number(l.lesson)<=10?'N5 CORE':'EXTENDED'}</span><span class="rules-only-number">${l.rules.length} rules</span></div><div class="rules-only-patterns">${l.rules.map((r,i)=>`<article class="rules-only-rule"><span class="rules-only-index">${String(i+1).padStart(2,'0')}</span><div class="rules-only-rule-content"><strong>${safe(r[0])}</strong><code>${safe(r[1])}</code></div></article>`).join('')}</div></section>`).join(''):'<div class="panel rules-only-empty">এই search-এ কোনো Rule পাওয়া যায়নি।</div>';
 }
 function openRules(){renderRulesOnly();if(typeof showScreen==='function')showScreen('grammar-rules-only-screen');else{$id('grammar-rules-only-screen')?.classList.add('active');}}
 $id('open-grammar-rules')?.addEventListener('click',openRules);
 $id('grammar-rules-home')?.addEventListener('click',()=>typeof goHome==='function'?goHome():showScreen('home-screen'));
 $id('grammar-rules-bottom-home')?.addEventListener('click',()=>typeof goHome==='function'?goHome():showScreen('home-screen'));
 $id('rules-only-filter')?.addEventListener('change',renderRulesOnly);
 $id('rules-only-search')?.addEventListener('input',renderRulesOnly);
 // Keep the full guide button unchanged; the rules-only button is a separate destination.
 initHomePolish();

 const kaiwaTopics=[
  {topic:'Train Station · 駅',context:'স্টেশনে টিকিট, ট্রেনের সময় ও গন্তব্য জিজ্ঞেস করা',lines:[
   ['A','すみません、とうきょうえきへ いきたいです。','Sumimasen, Toukyou eki e ikitai desu.','মাফ করবেন, টোকিও স্টেশনে যেতে চাই।'],
   ['B','この でんしゃで いけますよ。','Kono densha de ikemasu yo.','এই ট্রেনে যেতে পারবেন।'],
   ['A','なんじに でますか。','Nanji ni demasu ka.','কয়টায় ছাড়বে?'],
   ['B','９じ１５ふんに でます。','Ku-ji juugo-fun ni demasu.','৯টা ১৫ মিনিটে ছাড়বে।'],
   ['A','きっぷは どこで かいますか。','Kippu wa doko de kaimasu ka.','টিকিট কোথায় কিনব?'],
   ['B','あの きっぷうりばで かってください。','Ano kippu-uriba de katte kudasai.','ওই টিকিট কাউন্টারে কিনুন।'],
   ['A','ありがとうございます。なんばんせんですか。','Arigatou gozaimasu. Nan-bansen desu ka.','ধন্যবাদ। কত নম্বর প্ল্যাটফর্ম?'],
   ['B','３ばんせんです。','San-bansen desu.','৩ নম্বর প্ল্যাটফর্ম।']
  ]},
  {topic:'Supermarket · スーパー',context:'দোকানে প্রয়োজনীয় জিনিস, পরিমাণ ও দাম জানতে চাওয়া',lines:[
   ['A','すみません、たまごは どこに ありますか。','Sumimasen, tamago wa doko ni arimasu ka.','মাফ করবেন, ডিম কোথায় আছে?'],
   ['B','やさいの となりに あります。','Yasai no tonari ni arimasu.','সবজির পাশে আছে।'],
   ['A','この たまごは いくらですか。','Kono tamago wa ikura desu ka.','এই ডিমের দাম কত?'],
   ['B','ひとパック ２５０えんです。','Hitopakku nihyaku-gojuu en desu.','এক প্যাকেট ২৫০ ইয়েন।'],
   ['A','りんごも ふたつ ください。','Ringo mo futatsu kudasai.','দুটি আপেলও দিন।'],
   ['B','はい。ほかに なにか いりますか。','Hai. Hoka ni nanika irimasu ka.','জি। আর কিছু লাগবে?'],
   ['A','いいえ、これだけです。','Iie, kore dake desu.','না, এইটুকুই।'],
   ['B','ぜんぶで ５００えんです。','Zenbu de gohyaku en desu.','সব মিলিয়ে ৫০০ ইয়েন।']
  ]},
  {topic:'Restaurant · レストラン',context:'রেস্টুরেন্টে খাবার অর্ডার, পানীয় ও বিল',lines:[
   ['A','すみません、メニューを おねがいします。','Sumimasen, menyuu o onegaishimasu.','মাফ করবেন, মেনুটি দিন।'],
   ['B','はい、どうぞ。','Hai, douzo.','জি, নিন।'],
   ['A','この カレーは からいですか。','Kono karee wa karai desu ka.','এই কারি কি ঝাল?'],
   ['B','いいえ、あまり からくないです。','Iie, amari karakunai desu.','না, খুব একটা ঝাল নয়।'],
   ['A','じゃ、カレーと みずを ください。','Ja, karee to mizu o kudasai.','তাহলে কারি ও পানি দিন।'],
   ['B','はい、わかりました。','Hai, wakarimashita.','জি, বুঝেছি।'],
   ['A','すみません、おかいけいを おねがいします。','Sumimasen, okaikei o onegaishimasu.','মাফ করবেন, বিল দিন।'],
   ['B','ぜんぶで ８００えんです。','Zenbu de happyaku en desu.','সব মিলিয়ে ৮০০ ইয়েন।']
  ]},
  {topic:'Classroom · 教室',context:'ক্লাস, হোমওয়ার্ক, পরীক্ষার সময় ও বই ধার নেওয়া',lines:[
   ['A','あしたの テストは なんじからですか。','Ashita no tesuto wa nanji kara desu ka.','আগামীকালের পরীক্ষা কয়টা থেকে?'],
   ['B','あさ ９じからです。','Asa ku-ji kara desu.','সকাল ৯টা থেকে।'],
   ['A','どの ほんを べんきょうしますか。','Dono hon o benkyou shimasu ka.','কোন বইটি পড়ব?'],
   ['B','この ほんの １かと ２かを べんきょうしてください。','Kono hon no ikka to ni-ka o benkyou shite kudasai.','এই বইয়ের ১ ও ২ নম্বর অধ্যায় পড়ো।'],
   ['A','ノートを かして ください。','Nooto o kashite kudasai.','নোটবুকটি ধার দাও।'],
   ['B','いいですよ。どうぞ。','Ii desu yo. Douzo.','অবশ্যই। নাও।'],
   ['A','ありがとうございます。あとで かえします。','Arigatou gozaimasu. Ato de kaeshimasu.','ধন্যবাদ। পরে ফেরত দেব।'],
   ['B','はい。がんばってください。','Hai. Ganbatte kudasai.','ঠিক আছে। চেষ্টা করো।']
  ]},
  {topic:'Clinic · 病院',context:'ক্লিনিকে শরীর খারাপের কথা বলা ও সময় জিজ্ঞেস',lines:[
   ['A','きょうは どうしましたか。','Kyou wa dou shimashita ka.','আজ কী সমস্যা হয়েছে?'],
   ['B','あたまが いたいです。','Atama ga itai desu.','আমার মাথা ব্যথা করছে।'],
   ['A','いつから いたいですか。','Itsu kara itai desu ka.','কখন থেকে ব্যথা?'],
   ['B','きのうの よるからです。','Kinou no yoru kara desu.','গত রাত থেকে।'],
   ['A','きょうは はやく かえって、よく やすんでください。','Kyou wa hayaku kaette, yoku yasunde kudasai.','আজ তাড়াতাড়ি বাড়ি ফিরে ভালোভাবে বিশ্রাম নিন।'],
   ['B','くすりを のみますか。','Kusuri o nomimasu ka.','ওষুধ খাব?'],
   ['A','はい。この くすりを あさと ばんに のんでください。','Hai. Kono kusuri o asa to ban ni nonde kudasai.','হ্যাঁ। এই ওষুধ সকাল ও রাতে খাবেন।'],
   ['B','わかりました。ありがとうございます。','Wakarimashita. Arigatou gozaimasu.','বুঝেছি। ধন্যবাদ।']
  ]},
  {topic:'Weekend Plan · 週末',context:'বন্ধুর সঙ্গে ছুটির দিনের পরিকল্পনা ও সময় ঠিক করা',lines:[
   ['A','どようびに なにを しますか。','Doyoubi ni nani o shimasu ka.','শনিবার কী করবে?'],
   ['B','まだ なにも しません。','Mada nani mo shimasen.','এখনো কিছু করার কথা নেই।'],
   ['A','いっしょに こうえんへ いきませんか。','Issho ni kouen e ikimasen ka.','একসঙ্গে পার্কে যাবে?'],
   ['B','いいですね。なんじに あいますか。','Ii desu ne. Nanji ni aimasu ka.','ভালো হবে। কয়টায় দেখা করব?'],
   ['A','あさ １０じに えきで あいましょう。','Asa juu-ji ni eki de aimashou.','সকাল ১০টায় স্টেশনে দেখা করি।'],
   ['B','こうえんまで どうやって いきますか。','Kouen made douyatte ikimasu ka.','পার্কে কীভাবে যাব?'],
   ['A','バスで いきます。','Basu de ikimasu.','বাসে যাব।'],
   ['B','わかりました。たのしみです。','Wakarimashita. Tanoshimi desu.','বুঝেছি। অপেক্ষায় আছি।']
  ]},
  {topic:'Clothing Shop · 服',context:'দোকানে জামার রং, সাইজ ও দাম জানতে চাওয়া',lines:[
   ['A','この シャツを みせてください。','Kono shatsu o misete kudasai.','এই শার্টটি দেখান।'],
   ['B','はい。こちらです。','Hai. Kochira desu.','জি। এই যে।'],
   ['A','ほかの いろも ありますか。','Hoka no iro mo arimasu ka.','অন্য রংও আছে?'],
   ['B','あおと しろが あります。','Ao to shiro ga arimasu.','নীল ও সাদা আছে।'],
   ['A','あおい シャツは いくらですか。','Aoi shatsu wa ikura desu ka.','নীল শার্টটির দাম কত?'],
   ['B','３０００えんです。','Sanzen en desu.','৩০০০ ইয়েন।'],
   ['A','ちょっと たかいですね。','Chotto takai desu ne.','একটু দামি, তাই না?'],
   ['B','こちらは ２０００えんですよ。','Kochira wa nisen en desu yo.','এটির দাম ২০০০ ইয়েন।']
  ]},
  {topic:'Post Office · 郵便局',context:'চিঠি বা ছোট পার্সেল পাঠানো ও ঠিকানা জিজ্ঞেস',lines:[
   ['A','この にもつを おくりたいです。','Kono nimotsu o okuritai desu.','এই পার্সেলটি পাঠাতে চাই।'],
   ['B','どこへ おくりますか。','Doko e okurimasu ka.','কোথায় পাঠাবেন?'],
   ['A','おおさかの ともだちの うちです。','Oosaka no tomodachi no uchi desu.','ওসাকায় বন্ধুর বাড়িতে।'],
   ['B','なまえと じゅうしょを かいてください。','Namae to juusho o kaite kudasai.','নাম ও ঠিকানা লিখুন।'],
   ['A','ここに なまえと じゅうしょを かきますか。','Koko ni namae to juusho o kakimasu ka.','এখানে নাম ও ঠিকানা লিখব?'],
   ['B','はい。ここに かいてください。','Hai. Koko ni kaite kudasai.','জি, এখানে লিখুন।'],
   ['A','なんにちぐらい かかりますか。','Nannichi gurai kakarimasu ka.','প্রায় কত দিন লাগবে?'],
   ['B','３にちぐらいです。','Mikka gurai desu.','প্রায় তিন দিন।']
  ]},
  {topic:'Library · 図書館',context:'লাইব্রেরিতে বই খোঁজা ও ধার নেওয়ার সময়সীমা',lines:[
   ['A','すみません、にほんごの ほんは どこですか。','Sumimasen, nihongo no hon wa doko desu ka.','মাফ করবেন, জাপানি ভাষার বই কোথায়?'],
   ['B','２かいの みぎに あります。','Nikai no migi ni arimasu.','দ্বিতীয় তলার ডান দিকে।'],
   ['A','この ほんを かりたいです。','Kono hon o karitai desu.','এই বইটি ধার নিতে চাই।'],
   ['B','カードを みせてください。','Kaado o misete kudasai.','কার্ডটি দেখান।'],
   ['A','なんにち かりることが できますか。','Nannichi kariru koto ga dekimasu ka.','কত দিনের জন্য ধার নিতে পারি?'],
   ['B','２しゅうかんです。','Nishuukan desu.','দুই সপ্তাহ।'],
   ['A','２さつ かりても いいですか。','Nisatsu karite mo ii desu ka.','দুটি বই ধার নিতে পারি?'],
   ['B','はい、だいじょうぶです。','Hai, daijoubu desu.','হ্যাঁ, সমস্যা নেই।']
  ]},
  {topic:'Weather · 天気',context:'আবহাওয়ার কথা বলে কোথাও যাওয়ার পরিকল্পনা বদলানো',lines:[
   ['A','きょうは あめが ふっていますね。','Kyou wa ame ga futte imasu ne.','আজ বৃষ্টি হচ্ছে, তাই না?'],
   ['B','そうですね。かぜも つよいです。','Sou desu ne. Kaze mo tsuyoi desu.','হ্যাঁ। বাতাসও জোরে।'],
   ['A','きょう、こうえんへ いきますか。','Kyou, kouen e ikimasu ka.','আজ কি পার্কে যাব?'],
   ['B','いいえ、あめですから、えいがを みませんか。','Iie, ame desu kara, eiga o mimasen ka.','না, বৃষ্টি হচ্ছে, তাই সিনেমা দেখবে?'],
   ['A','いいですね。なんじの えいがですか。','Ii desu ne. Nanji no eiga desu ka.','ভালো। কয়টার সিনেমা?'],
   ['B','ごご ３じからです。','Gogo san-ji kara desu.','বিকেল ৩টা থেকে।'],
   ['A','じゃ、２じはんに あいましょう。','Ja, ni-ji han ni aimashou.','তাহলে আড়াইটায় দেখা করি।'],
   ['B','はい。えきの まえで あいましょう。','Hai. Eki no mae de aimashou.','ঠিক আছে। স্টেশনের সামনে দেখা করি।']
  ]},
  {topic:'Part-time Work · アルバイト',context:'কাজের সময়সূচি ও কোন দিন কাজ করা যাবে তা বলা',lines:[
   ['A','らいしゅうの しごとは いつですか。','Raishuu no shigoto wa itsu desu ka.','আগামী সপ্তাহে কাজ কবে?'],
   ['B','げつようびと すいようびです。','Getsuyoubi to suiyoubi desu.','সোমবার ও বুধবার।'],
   ['A','なんじから なんじまでですか。','Nanji kara nanji made desu ka.','কয়টা থেকে কয়টা পর্যন্ত?'],
   ['B','ごご ５じから ９じまでです。','Gogo go-ji kara ku-ji made desu.','বিকেল ৫টা থেকে রাত ৯টা পর্যন্ত।'],
   ['A','すみません、すいようびは がっこうが あります。','Sumimasen, suiyoubi wa gakkou ga arimasu.','দুঃখিত, বুধবার আমার ক্লাস আছে।'],
   ['B','じゃ、かようびは どうですか。','Ja, kayoubi wa dou desu ka.','তাহলে মঙ্গলবার কেমন?'],
   ['A','かようびは だいじょうぶです。','Kayoubi wa daijoubu desu.','মঙ্গলবার আমার হবে।'],
   ['B','わかりました。ありがとうございます。','Wakarimashita. Arigatou gozaimasu.','বুঝেছি। ধন্যবাদ।']
  ]},
  {topic:'Phone Call · 電話',context:'ফোনে কারও সঙ্গে কথা বলা এবং পরে দেখা করার সময় ঠিক করা',lines:[
   ['A','もしもし、たなかさんは いますか。','Moshi moshi, Tanaka-san wa imasu ka.','হ্যালো, তানাকা-সান আছেন?'],
   ['B','はい、わたしです。','Hai, watashi desu.','জি, আমি বলছি।'],
   ['A','あした いっしょに ひるごはんを たべませんか。','Ashita issho ni hirugohan o tabemasen ka.','আগামীকাল একসঙ্গে দুপুরের খাবার খাবেন?'],
   ['B','いいですね。なんじに しますか。','Ii desu ne. Nanji ni shimasu ka.','ভালো হবে। কয়টায় ঠিক করব?'],
   ['A','１２じに えきで あいましょう。','Juu-ni ji ni eki de aimashou.','১২টায় স্টেশনে দেখা করি।'],
   ['B','すみません、１２じは ちょっと…。','Sumimasen, juu-ni ji wa chotto...','দুঃখিত, ১২টা একটু অসুবিধা…'],
   ['A','では、１じは どうですか。','Dewa, ichi-ji wa dou desu ka.','তাহলে ১টা কেমন?'],
   ['B','はい、１じなら だいじょうぶです。','Hai, ichi-ji nara daijoubu desu.','জি, ১টা হলে পারব।']
  ]}
 ];
 let currentTopic=null,lastTopicIndex=-1,kaiwaLineIndex=0,kaiwaRole='A',kaiwaRec=null,kaiwaSession=false,kaiwaFinalHandled=false;
 const commonJapaneseReadings=[['有り難うございます','ありがとうございます'],['有難うございます','ありがとうございます'],['有り難う','ありがとう'],['有難う','ありがとう'],['東京','とうきょう'],['大阪','おおさか'],['図書館','としょかん'],['郵便局','ゆうびんきょく'],['土曜日','どようび'],['日曜日','にちようび'],['月曜日','げつようび'],['水曜日','すいようび'],['火曜日','かようび'],['週末','しゅうまつ'],['日本語','にほんご'],['友達','ともだち'],['家族','かぞく'],['学校','がっこう'],['教室','きょうしつ'],['先生','せんせい'],['電車','でんしゃ'],['切符','きっぷ'],['駅','えき'],['何時','なんじ'],['何日','なんにち'],['今日','きょう'],['明日','あした'],['昨日','きのう'],['午後','ごご'],['午前','ごぜん'],['仕事','しごと'],['名前','なまえ'],['住所','じゅうしょ'],['荷物','にもつ'],['全部','ぜんぶ'],['野菜','やさい'],['卵','たまご'],['隣','となり'],['何か','なにか'],['本','ほん'],['頭','あたま'],['痛い','いたい'],['薬','くすり'],['飲み','のみ'],['飲ん','のん'],['帰り','かえり'],['帰って','かえって'],['帰る','かえる'],['公園','こうえん'],['映画','えいが'],['天気','てんき'],['雨','あめ'],['風','かぜ'],['色','いろ'],['青','あお'],['白','しろ'],['赤','あか'],['黒','くろ'],['高い','たかい'],['安い','やすい'],['名前','なまえ'],['会計','かいけい'],['買い','かい'],['買う','かう'],['買って','かって'],['書いて','かいて'],['書く','かく'],['見せて','みせて'],['見ます','みます'],['借り','かり'],['借りる','かりる'],['週','しゅう'],['時','じ'],['分','ふん'],['円','えん']];
 const normJapanese=t=>{let x=String(t||'').normalize('NFKC').toLowerCase();for(const [kanji,kana] of commonJapaneseReadings)x=x.split(kanji).join(kana);return x.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s\u3000、。，．！？!?・「」『』（）()…ー]/g,'');};
 function editDistanceScore(a,b){if(!a||!b)return 0;const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=0;i<=a.length;i++)dp[i][0]=i;for(let j=0;j<=b.length;j++)dp[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return Math.max(0,Math.round((1-dp[a.length][b.length]/Math.max(a.length,b.length))*100));}
 function kaiwaSpeak(text,done){if(!('speechSynthesis'in window)){done?.();return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text));u.lang='ja-JP';u.rate=.88;u.pitch=1;const vs=speechSynthesis.getVoices();u.voice=vs.find(v=>/^ja(-|_)/i.test(v.lang))||null;u.onend=()=>done?.();u.onerror=()=>done?.();speechSynthesis.speak(u);}
 function stopKaiwaRecognition(){if(kaiwaRec){const r=kaiwaRec;kaiwaRec=null;try{r.onresult=null;r.onerror=null;r.onend=null;r.stop();}catch(_){}}}
 function renderKaiwaLines(){const root=$id('kaiwa-pro-lines');if(!root||!currentTopic)return;root.innerHTML=currentTopic.lines.map((l,i)=>`<article class="kaiwa-pro-line ${i===kaiwaLineIndex&&kaiwaSession?'active':''} ${l[0]===kaiwaRole?'user-role':'partner-role'}" data-kline="${i}"><span class="kaiwa-line-speaker">${l[0]==='A'?'A':'B'} · ${l[0]===kaiwaRole?'YOU':'PARTNER'}</span><div class="kaiwa-line-jp">${safe(l[1])}</div><div class="kaiwa-line-romaji">${safe(l[2])}</div><div class="kaiwa-line-bn">${safe(l[3])}</div></article>`).join('');}
 function showKaiwaTarget(){
  if(!currentTopic||!kaiwaSession)return;
  if(kaiwaLineIndex>=currentTopic.lines.length){finishKaiwa();return;}
  const line=currentTopic.lines[kaiwaLineIndex];
  if(line[0]!==kaiwaRole){
   $id('kaiwa-pro-active').hidden=true;
   const root=$id('kaiwa-pro-lines');const card=root?.querySelector(`[data-kline="${kaiwaLineIndex}"]`);card?.classList.add('speaking');
   $id('kaiwa-pro-context').textContent=`Partner ${line[0]} বলছে… মনোযোগ দিয়ে শোনো।`;
   kaiwaSpeak(line[1],()=>{if(!kaiwaSession)return;kaiwaLineIndex++;renderKaiwaLines();showKaiwaTarget();});
   return;
  }
  $id('kaiwa-pro-active').hidden=false;
  $id('kaiwa-pro-turn-label').textContent=`YOUR TURN · CHARACTER ${kaiwaRole}`;
  $id('kaiwa-pro-progress').textContent=`${kaiwaLineIndex+1} / ${currentTopic.lines.length}`;
  $id('kaiwa-pro-target').textContent=line[1];$id('kaiwa-pro-romaji').textContent=line[2];$id('kaiwa-pro-bn').textContent=line[3];
  $id('kaiwa-pro-transcript').textContent='Live transcript এখানে দেখা যাবে।';
  $id('kaiwa-pro-feedback').textContent='86% বা তার বেশি text match হলে পরের speaker চলবে।';
  $id('kaiwa-pro-mic').textContent='🎙 Start Mic';$id('kaiwa-pro-manual').value='';
  $id('kaiwa-pro-context').textContent=`তোমার পালা · ${kaiwaLineIndex+1} নম্বর line বলো। ভুল হলে একই line আবার চেষ্টা করতে পারবে।`;
  renderKaiwaLines();
 }
 function acceptKaiwaLine(score,heard){
  const line=currentTopic?.lines[kaiwaLineIndex];if(!line||line[0]!==kaiwaRole)return;
  if(score<86){$id('kaiwa-pro-feedback').textContent=`✕ ${score}% match · target-এর সঙ্গে আরও মিলিয়ে আবার বলো। পরের speaker এখনো শুরু হবে না।`;$id('kaiwa-pro-feedback').className='kaiwa-pro-feedback retry';$id('kaiwa-pro-mic').textContent='🎙 Try Again';return;}
  $id('kaiwa-pro-feedback').textContent=`✓ ${score}% match · line accepted. よくできました！`;$id('kaiwa-pro-feedback').className='kaiwa-pro-feedback accepted';
  $id('kaiwa-pro-transcript').textContent=heard;
  kaiwaLineIndex++;
  setTimeout(()=>{if(kaiwaSession){renderKaiwaLines();showKaiwaTarget();}},550);
 }
 function processKaiwaText(heard){const line=currentTopic?.lines[kaiwaLineIndex];if(!line||line[0]!==kaiwaRole)return;const score=editDistanceScore(normJapanese(heard),normJapanese(line[1]));acceptKaiwaLine(score,heard);}
 function startKaiwaMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$id('kaiwa-manual-fallback').open=true;$id('kaiwa-pro-feedback').textContent='এই browser-এ live speech recognition নেই। নিচের text matching ব্যবহার করো অথবা Chrome/Edge-এ HTTPS/localhost দিয়ে খোলো।';return;}
  stopKaiwaRecognition();kaiwaFinalHandled=false;
  const rec=new SR();kaiwaRec=rec;rec.lang='ja-JP';rec.continuous=false;rec.interimResults=true;rec.maxAlternatives=3;
  $id('kaiwa-pro-mic').textContent='■ Listening…';$id('kaiwa-pro-transcript').textContent='Listening…';$id('kaiwa-pro-feedback').textContent='তোমার Japanese line বলা শুরু করো।';
  rec.onresult=e=>{
   if(!kaiwaSession)return;let interim='',final='';
   for(let i=e.resultIndex;i<e.results.length;i++){const result=e.results[i];const transcript=result[0]?.transcript||'';if(result.isFinal){const target=currentTopic?.lines[kaiwaLineIndex]?.[1]||'';const alternatives=Array.from({length:result.length},(_,n)=>result[n]?.transcript||'').filter(Boolean);const best=alternatives.sort((a,b)=>editDistanceScore(normJapanese(b),normJapanese(target))-editDistanceScore(normJapanese(a),normJapanese(target)))[0]||transcript;final+=best;}else interim+=transcript;}
   const heard=final||interim;if(heard)$id('kaiwa-pro-transcript').textContent=heard;
   if(final.trim()&&!kaiwaFinalHandled){kaiwaFinalHandled=true;const score=editDistanceScore(normJapanese(final),normJapanese(currentTopic.lines[kaiwaLineIndex][1]));$id('kaiwa-pro-feedback').textContent=`Analyzed · ${score}% text match`;stopKaiwaRecognition();processKaiwaText(final);}
  };
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')$id('kaiwa-pro-feedback').textContent='Microphone permission দেওয়া হয়নি। Browser settings থেকে permission চালু করো।';else if(e.error==='audio-capture')$id('kaiwa-pro-feedback').textContent='Microphone পাওয়া যাচ্ছে না। Device microphone পরীক্ষা করো।';else if(e.error!=='no-speech'&&e.error!=='aborted')$id('kaiwa-pro-feedback').textContent='Voice recognition error. আবার চেষ্টা করো।';$id('kaiwa-pro-mic').textContent='🎙 Try Again';};
  rec.onend=()=>{if(kaiwaRec===rec)kaiwaRec=null;if(!kaiwaFinalHandled&&kaiwaSession){$id('kaiwa-pro-mic').textContent='🎙 Try Again';if(!$id('kaiwa-pro-transcript').textContent||$id('kaiwa-pro-transcript').textContent==='Listening…')$id('kaiwa-pro-feedback').textContent='কথা ধরা যায়নি। আবার বলো।';}};
  try{rec.start();}catch(_){kaiwaRec=null;$id('kaiwa-pro-feedback').textContent='Microphone শুরু করা যায়নি। আবার চেষ্টা করো।';}
 }
 function finishKaiwa(){kaiwaSession=false;stopKaiwaRecognition();if('speechSynthesis'in window)speechSynthesis.cancel();$id('kaiwa-pro-active').hidden=true;$id('kaiwa-pro-context').textContent='সম্পূর্ণ dialogue শেষ! よくできました！';$id('kaiwa-pro-lines').querySelectorAll('.kaiwa-pro-line').forEach(x=>x.classList.add('completed'));$id('kaiwa-pro-feedback').textContent='সবগুলো speaker turn সম্পন্ন হয়েছে। অন্য topic বেছে আবার practice করো।';$id('kaiwa-pro-start').textContent='↻ আবার শুরু';}
 function chooseKaiwaTopic(){stopKaiwaRecognition();if('speechSynthesis'in window)speechSynthesis.cancel();let next=Math.floor(Math.random()*kaiwaTopics.length);if(kaiwaTopics.length>1&&next===lastTopicIndex)next=(next+1+Math.floor(Math.random()*(kaiwaTopics.length-1)))%kaiwaTopics.length;lastTopicIndex=next;currentTopic=kaiwaTopics[next];kaiwaSession=false;kaiwaLineIndex=0;$id('kaiwa-pro-topic').textContent=currentTopic.topic;$id('kaiwa-pro-context').textContent=currentTopic.context;$id('kaiwa-pro-active').hidden=true;$id('kaiwa-pro-start').textContent='▶ Start Role-play';renderKaiwaLines();}
 function startKaiwaSession(){if(!currentTopic)chooseKaiwaTopic();stopKaiwaRecognition();if('speechSynthesis'in window)speechSynthesis.cancel();kaiwaRole=$id('kaiwa-pro-role').value;kaiwaLineIndex=0;kaiwaSession=true;$id('kaiwa-pro-start').textContent='↻ Restart';renderKaiwaLines();showKaiwaTarget();}
 $id('kaiwa-pro-random')?.addEventListener('click',chooseKaiwaTopic);
 $id('kaiwa-pro-start')?.addEventListener('click',startKaiwaSession);
 $id('kaiwa-pro-mic')?.addEventListener('click',startKaiwaMic);
 $id('kaiwa-pro-replay')?.addEventListener('click',()=>{const line=currentTopic?.lines[kaiwaLineIndex];if(line)kaiwaSpeak(line[1]);});
 $id('kaiwa-pro-stop')?.addEventListener('click',()=>{kaiwaSession=false;stopKaiwaRecognition();if('speechSynthesis'in window)speechSynthesis.cancel();$id('kaiwa-pro-active').hidden=true;$id('kaiwa-pro-context').textContent='Practice থামানো হয়েছে। আবার শুরু করতে Start চাপো।';});
 $id('kaiwa-pro-manual-check')?.addEventListener('click',()=>{const value=$id('kaiwa-pro-manual').value.trim();if(!value){$id('kaiwa-pro-feedback').textContent='আগে Japanese text লেখো।';return;}processKaiwaText(value);});
 // Start with a distinct topic; the random action remains beside the section heading.
 chooseKaiwaTopic();
 // Hide redundant older controls only; original datasets/scripts remain available for legacy content.
 document.querySelectorAll('#kaiwa-studio-screen > .kaiwa-shell > .kaiwa-controls,#kaiwa-studio-screen #kaiwa-content,#kaiwa-studio-screen .kaiwa-actions,#kaiwa-studio-screen .kaiwa-practice,#kaiwa-studio-screen .kaiwa-footnote').forEach(el=>el.hidden=true);
})();
