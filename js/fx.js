/* Lightweight interaction helpers for the minimal N5 Dojo UI. */
export function burst(){/* intentionally disabled: no particle effects */}
export function bind(root){
  if(!root)return;
  const items=root.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('in');io.unobserve(entry.target)}
    }),{threshold:.08});
    items.forEach(item=>io.observe(item));
  }else items.forEach(item=>item.classList.add('in'));
}
