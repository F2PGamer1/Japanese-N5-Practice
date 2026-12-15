(()=>{
 const editable='input,textarea,select,[contenteditable="true"]';
 document.addEventListener('copy',e=>{if(!e.target.closest(editable))e.preventDefault()});
 document.addEventListener('cut',e=>{if(!e.target.closest(editable))e.preventDefault()});
 document.addEventListener('contextmenu',e=>{if(!e.target.closest(editable))e.preventDefault()});
})();
