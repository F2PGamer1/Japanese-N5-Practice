/* Lightweight interaction helpers for Kotoba Studio. */
export function burst(){/* decorative particle effects intentionally omitted */}
export function countUp(el,target){
  if(!el)return;
  el.textContent=String(Number(target)||0);
}
export function bind(root){
  if(!root)return;
  root.querySelectorAll('.rv').forEach(item=>item.classList.add('in'));
}
