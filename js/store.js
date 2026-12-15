const KEY='n5dojo.v3';
export const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const def=()=>({xp:0,streak:0,best:0,last:'',goal:20,goals:0,hist:{},srs:{},badges:{},ans:0,ok:0,kana:{},speedBest:0,set:{theme:'dark',vol:.6,mute:false,music:false,tts:true,rate:.9}});
let S=def();
try{const l=JSON.parse(localStorage.getItem(KEY)||'{}');S=Object.assign(def(),l);S.set=Object.assign(def().set,l.set||{})}catch(e){S=def()}
export const state=S;
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const subs=new Set();
export const onChange=f=>subs.add(f);
const emit=()=>subs.forEach(f=>f());
export const bus=(n,d)=>document.dispatchEvent(new CustomEvent('n5:'+n,{detail:d}));
export const level=xp=>{let l=1,need=100,left=xp;while(left>=need){left-=need;l++;need=Math.round(need*1.25)}return{l,left,need}};
export const todayCount=()=>S.hist[dkey()]||0;
export const liveStreak=()=>{const y=dkey(new Date(Date.now()-864e5));return S.last===dkey()||S.last===y?S.streak:0};
export function addXP(n){const b=level(S.xp).l;S.xp+=n;const a=level(S.xp).l;save();emit();if(a>b)bus('levelup',a)}
const mastered=()=>Object.values(S.srs).filter(c=>c.box>=4).length;
export const BADGES=[
['first','🌸','First Step','Answer 1 question',s=>s.ans>=1],
['a50','📚','Scholar','50 answers',s=>s.ans>=50],
['a250','🏯','Dojo Regular','250 answers',s=>s.ans>=250],
['a1000','⛩️','Sensei in Making','1000 answers',s=>s.ans>=1000],
['st3','🔥','3-Day Flame','3 day streak',s=>s.best>=3],
['st7','🔥','Week Warrior','7 day streak',s=>s.best>=7],
['st30','🌕','Moon Keeper','30 day streak',s=>s.best>=30],
['lv5','⭐','Level 5','Reach level 5',s=>level(s.xp).l>=5],
['lv10','🌟','Level 10','Reach level 10',s=>level(s.xp).l>=10],
['k20','あ','Kana Initiate','20 kana answered right',s=>Object.values(s.kana).filter(v=>v.ok>0).length>=20],
['k92','ア','Kana Master','All 92 kana answered right',s=>Object.values(s.kana).filter(v=>v.ok>0).length>=92],
['m50','🎴','50 Mastered','50 cards at box 4+',s=>mastered()>=50],
['spd','⚡','Speed Demon','20+ in a speed round',s=>s.speedBest>=20],
['goal','🎯','Goal Getter','Hit your daily goal',s=>s.goals>=1],
['acc','💎','Sharp Mind','90% accuracy over 100 answers',s=>s.ans>=100&&s.ok/s.ans>=.9],
['mock','📝','Mock Passer','Score 80+ of 180 on a full mock test',s=>(s.mockBest||0)>=80],
['mock2','🏆','Mock Ace','Score 150+ of 180 on a full mock test',s=>(s.mockBest||0)>=150]];
export function checkBadges(){for(const b of BADGES){if(!S.badges[b[0]]&&b[4](S)){S.badges[b[0]]=dkey();bus('badge',b)}}save()}
export function record(ok,item){
 const k=dkey();S.ans++;if(ok)S.ok++;S.hist[k]=(S.hist[k]||0)+1;
 if(S.last!==k){const y=dkey(new Date(Date.now()-864e5));S.streak=S.last===y?S.streak+1:1;S.last=k}
 S.best=Math.max(S.best,S.streak);
 if(item&&item.t==='kana'){const c=S.kana[item.jp]||(S.kana[item.jp]={ok:0,ng:0});ok?c.ok++:c.ng++}
 if(S.hist[k]===S.goal){S.goals++;S.xp+=50;bus('goal')}
 addXP(ok?10:2);checkBadges()}
const INT=[0,1,2,4,8,16];
export function grade(id,q){const c=S.srs[id]||{box:0,n:0};c.n++;c.box=q===0?0:Math.min(5,c.box+(q===2?2:1));const d=new Date();d.setDate(d.getDate()+INT[c.box]);c.due=q===0?dkey():dkey(d);S.srs[id]=c;save()}
export const isDue=id=>{const c=S.srs[id];return c&&c.due<=dkey()};
export function reset(){localStorage.removeItem(KEY);location.reload()}
