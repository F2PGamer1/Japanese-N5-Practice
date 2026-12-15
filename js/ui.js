export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const sample=(a,n)=>shuffle(a).slice(0,n);
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const keys={fn:null};
export function toast(msg,icon){const t=document.createElement('div');t.className='toast';t.textContent=(icon||'✦')+' '+msg;document.getElementById('toasts').appendChild(t);setTimeout(()=>t.remove(),3800)}
export function modal(html){const m=document.createElement('div');m.className='mask';m.innerHTML='<div class="dlg" role="dialog" aria-modal="true"><button class="btn sm x" aria-label="Close">✕</button>'+html+'</div>';const prev=document.activeElement;const close=()=>{m.remove();document.removeEventListener('keydown',kd);prev&&prev.focus&&prev.focus()};const kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd);m.addEventListener('click',e=>{if(e.target===m)close()});m.querySelector('.x').onclick=close;document.body.appendChild(m);m.querySelector('.x').focus();return{el:m.firstChild,close}}
export const ring=(pct,size=64,txt='')=>{const c=2*Math.PI*26;return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 64 64" role="img" aria-label="'+Math.round(pct*100)+'% of daily goal"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--verm)" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+Math.min(1,pct)*c+' '+c+'" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" fill="currentColor">'+txt+'</text></svg>'};
