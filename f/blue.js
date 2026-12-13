(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const minimal = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
 mark: '<path fill="currentColor" stroke="none" d="M1 18 7 6h5l-6 12zm8 0 6-12h5l-6 12zM17 18l4-8 2 4-2 4z"/>',
 wallet: '<path d="M20 8V6.5H5a2 2 0 0 1-.4-4L16 1v5M3 5v13a3 3 0 0 0 3 3h14v-4m1-6h-5a3 3 0 1 0 0 6h5z"/><path d="M16 14h.2"/>',
 date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 15l3 3 6-5"/>',
 purpose: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 down: '<path d="m5 9 7 7 7-7"/>',
 right: '<path d="m9 5 7 7-7 7"/>',
 signal:'<path d="M2 13h5l3-8 4 14 3-8 2 2h3"/>',
 arrow:'<path d="M2 12h19M14 5l7 7-7 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
for(const node of $$('[data-icon]')){
 node.setAttribute('aria-hidden','true');
 node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[node.dataset.icon]+'</svg>';
}

// The site's existing calculator is the only source of prices and amount bands.
const dial = window.setupDial($('#dial'));
const slider = $('#amount');
function currency(node) {
  const number = node.textContent.replace(/^NT\$\s*/, '');
  const unit = document.createElement('small');
  unit.textContent = 'NT$';
  node.replaceChildren(unit, ' '+number);
}
let tick, settle, displayed;
function rollPayment() {
  const payment=$('#payment');
  const target=Number(payment.textContent.replace(/[^0-9]/g,''));
  cancelAnimationFrame(tick);
  clearTimeout(settle);
  currency(payment);
  const digits=payment.lastChild;
  const show=v=>{
    displayed=v;
    digits.nodeValue=' '+Math.round(v).toLocaleString('zh-TW');
  };
  if(minimal.matches || displayed==null || displayed===target) return show(target);
  const start=displayed, time=performance.now();
  function step(now) {
    const p=Math.max(0,Math.min(1,(now-time)/240));
    show(start+(target-start)*(1-(1-p)**3));
    if(p<1) tick=requestAnimationFrame(step);
    else clearTimeout(settle);
  }
  step(time);
  // Keep the exact quote even if animation frames stop in a background tab.
  settle=setTimeout(()=>{cancelAnimationFrame(tick);show(target)},300);
}
function paint() {
  const months = $('[data-term][aria-pressed="true"]').dataset.term;
  const progress = (slider.valueAsNumber - slider.min) / (slider.max - slider.min);
  slider.style.setProperty('--progress',progress * 100 + '%');
  slider.setAttribute('aria-valuetext', $('#amount-value').textContent);
  $('#selection').textContent = '試算總還款 '+$('#total').textContent;
  $('#due').textContent = $('#payment').textContent;
  $('#principal').textContent = $('#amount-value').textContent;
  $('#period').textContent = months+' 期';
  $('#annual').textContent = $('#rate').textContent;
  currency($('#amount-value'));
  rollPayment();
  dial(Number(months));
}
slider.addEventListener('input',paint);
for(const key of $$('[data-term]')) key.addEventListener('click',()=>{
  paint();
  if(!minimal.matches && key.animate)
    key.animate([{transform:'scale(.95)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:230});
});
paint();
for(const [id,trigger] of [['#uses','#purpose'],['#costs','#detail']]){
  const panel=$(id);
  $(trigger).onclick=()=>panel.showModal();
  panel.querySelector('.dialog-head button').onclick=()=>panel.close();
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) panel.close();
  });
}
for(const key of $$('.purposes button'))key.addEventListener('click',()=>{
 $('#purpose-value').textContent=key.textContent;
 $('#uses').close();
});
})();
