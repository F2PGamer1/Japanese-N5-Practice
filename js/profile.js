import {state,save,level,todayCount,liveStreak,dkey,BADGES,reset} from './store.js';
import {$,$$,esc,ring,modal} from './ui.js';
import {words,verbs,kanji,hira,kata} from './items.js';
import {setMute} from './audio.js';
export function render(root){
 const l=level(state.xp),acc=state.ans?Math.round(state.ok/state.ans*100):0;
 const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push([dkey(d),state.hist[dkey(d)]||0,d.getDate()])}
 const mx=Math.max(1,...days.map(d=>d[1]));
 const srs=Object.values(state.srs),started=srs.length,mast=srs.filter(c=>c.box>=4).length;
 const total=words.length+verbs.length+kanji.length+hira.length+kata.length;
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u6211 \u00b7 Progress</p><h2>Your dojo</h2>'+
 '<div class="grid g3"><div class="card row" data-tilt><b style="font-size:2.6rem;font-family:var(--serif);color:var(--gold)">'+l.l+'</b><div><div>Level</div><div class="muted">'+l.left+' / '+l.need+' XP</div><div class="pbar" style="width:140px;margin-top:6px"><i style="width:'+(l.left/l.need*100)+'%"></i></div></div></div>'+
 '<div class="card row" data-tilt>'+ring(todayCount()/state.goal,70,todayCount()+'')+'<div><div>Daily goal</div><div class="muted">'+state.goal+' answers</div></div></div>'+
 '<div class="card stat" data-tilt><b>\ud83d\udd25 '+liveStreak()+'</b><span>Day streak (best '+state.best+')</span></div>'+
 '<div class="card stat" data-tilt><b>'+state.ans+'</b><span>Answers \u00b7 '+acc+'% right</span></div>'+
 '<div class="card stat" data-tilt><b>'+started+'</b><span>Cards started of '+total+'</span></div>'+
 '<div class="card stat" data-tilt><b>'+mast+'</b><span>Mastered cards</span></div></div>'+
 '<h3 style="margin-top:2rem">Last 14 days</h3><div class="card"><div class="bars">'+days.map(d=>'<i style="height:'+Math.max(3,d[1]/mx*100)+'%" title="'+d[0]+': '+d[1]+'"></i>').join('')+'</div></div>'+
 '<h3 style="margin-top:2rem">Badges ('+Object.keys(state.badges).length+'/'+BADGES.length+')</h3><div class="grid g4">'+BADGES.map(b=>'<div class="card bdg '+(state.badges[b[0]]?'got':'')+'" title="'+esc(b[3])+'"><b>'+b[1]+'</b>'+esc(b[2])+'<div class="muted" style="font-size:.75rem">'+esc(b[3])+'</div></div>').join('')+'</div>'+
 '<h3 style="margin-top:2rem">Settings</h3><div class="card row"><label>Daily goal <select id="gl">'+[10,20,40,80].map(n=>'<option'+(n===state.goal?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Speech <select id="tts"><option value="1"'+(state.set.tts?' selected':'')+'>On</option><option value="0"'+(!state.set.tts?' selected':'')+'>Off</option></select></label><label>Speech speed <select id="rt">'+[[.7,'Slow'],[.9,'Normal'],[1.1,'Fast']].map(r=>'<option value="'+r[0]+'"'+(state.set.rate===r[0]?' selected':'')+'>'+r[1]+'</option>').join('')+'</select></label><button class="btn sm" id="bx">Export backup</button><label class="btn sm" for="bi" style="cursor:pointer">Import backup</label><input id="bi" type="file" accept="application/json" class="sr" aria-label="Import backup file"><button class="btn sm" id="rs">Reset progress</button></div><p class="muted">Progress is stored only in this browser.</p></section>';
 $('#gl',root).onchange=e=>{state.goal=+e.target.value;save()};
 $('#tts',root).onchange=e=>{state.set.tts=e.target.value==='1';save()};
 $('#rt',root).onchange=e=>{state.set.rate=+e.target.value;save()};
 $('#bx',root).onclick=()=>{const d={site:'n5dojo',v:1,main:localStorage.getItem('n5dojo.v3'),mock:localStorage.getItem('n5dojo.mock')};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='n5-dojo-backup-'+dkey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 $('#bi',root).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const d=JSON.parse(t);if(d.site!=='n5dojo'||!d.main)throw 0;localStorage.setItem('n5dojo.v3',d.main);if(d.mock)localStorage.setItem('n5dojo.mock',d.mock);location.reload()}).catch(()=>{const m=modal('<h3>Could not import</h3><p>That file is not an N5 Dojo backup.</p>');m.el.querySelector('.x').focus()})};
 $('#rs',root).onclick=()=>{const m=modal('<h3>Reset everything?</h3><p>This erases XP, streak, badges and card progress in this browser.</p><div class="row"><button class="btn pri" id="y">Yes, reset</button><button class="btn" id="n">Cancel</button></div>');$('#y',m.el).onclick=reset;$('#n',m.el).onclick=m.close};
}
