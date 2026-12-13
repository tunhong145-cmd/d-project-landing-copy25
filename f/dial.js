(() => {
  'use strict';

  let instance = 0;
  // The ten major marks correspond to the ten choices, not a credit score.
  const terms = [24, 36, 60, 84, 120, 144, 180, 240, 300, 360];
  const sweep = 270;
  const radius = 89;
  const length = radius * Math.PI * sweep / 180;

  window.setupDial = function setupDial(element) {
    const prefix = 'term-dial-' + (++instance) + '-';
    const ticks = Array.from({ length: 55 }, (_, i) => {
      const major = i % 6 === 0;
      return `<path transform="rotate(${i * 5 - 135})" d="M0 -78v${major ? 8 : 3.5}"
        stroke="${major ? '#ebfbff' : '#88cef8'}" stroke-opacity="${major ? 1 : 0.76}"
        stroke-width="${major ? 2.8 : 1.5}" stroke-linecap="round" />`;
    }).join('');
    element.setAttribute('aria-hidden', 'true');
    element.innerHTML = `
      <svg width="100%" height="100%" viewBox="-120 -120 240 240" focusable="false"
           style="display:block;overflow:visible">
        <defs>
          <linearGradient id="rim" x1=".26" y1="0" x2=".74" y2="1">
            <stop stop-color="#ecfbff"/><stop offset=".1" stop-color="#78d4ff"/>
            <stop offset=".28" stop-color="#318af7"/><stop offset=".52" stop-color="#092e93"/>
            <stop offset=".65" stop-color="#459cf7"/><stop offset=".78" stop-color="#b2ebff"/>
            <stop offset=".9" stop-color="#367ad8"/><stop offset="1" stop-color="#11439b"/>
          </linearGradient>
          <linearGradient id="cut" x1=".2" y1=".88" x2=".8" y2=".12">
            <stop stop-color="#0649c6"/><stop offset=".23" stop-color="#5caeff"/>
            <stop offset=".44" stop-color="#0a409f"/><stop offset=".66" stop-color="#153890"/>
            <stop offset="1" stop-color="#85daff"/>
          </linearGradient>
          <radialGradient id="glass" cx=".48" cy=".72" r=".73">
            <stop stop-color="#257cfc"/><stop offset=".45" stop-color="#1255c7"/>
            <stop offset=".91" stop-color="#08276f"/><stop offset="1" stop-color="#091e58"/>
          </radialGradient>
          <linearGradient id="light" x1=".27" y1="0" x2=".71" y2=".92">
            <stop stop-color="#e4fdff" stop-opacity=".42"/><stop offset=".39" stop-color="#a6e4ff" stop-opacity=".14"/>
            <stop offset="1" stop-color="#6ebfff" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="aqua" x1="0" y1=".8" x2=".55" y2="0">
            <stop stop-color="#498dff"/><stop offset=".48" stop-color="#24efff"/>
            <stop offset="1" stop-color="#affdff"/>
          </linearGradient>
          <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4"/>
          </filter>
        </defs>
        <circle cy="6" r="106" fill="#001a62" opacity=".55" filter="url(#bloom)"/>
        <circle r="108" fill="url(#rim)" stroke="#99dcff" stroke-opacity=".65" stroke-width="1.5"/>
        <circle r="104.5" fill="url(#cut)" stroke="#022b89" stroke-width="1"/>
        <circle r="99" fill="url(#glass)" stroke="url(#rim)" stroke-width="2"/>
        <path d="M-98 0a98 98 0 0 1 196 0Q17 -25 -92 34A98 98 0 0 1 -98 0" fill="url(#light)"/>
        <g fill="none" stroke-linecap="round">
          <path d="M-100 -37A107 107 0 0 1 -17 -105.6" stroke="#edfeff" stroke-width="2.8"/>
          <path d="M100 37A107 107 0 0 1 75.7 75.7" stroke="#dfffff" stroke-width="2"/>
          <path d="M-40 82Q0 101 40 82" stroke="#9bebff" stroke-opacity=".55" stroke-width="1.5"/>
          <g transform="rotate(135)">
            <circle r="89" stroke="#062460" stroke-width="10" stroke-dasharray="${length} 600"/>
            <circle r="89" stroke="#639fe7" stroke-opacity=".4" stroke-width="6" stroke-dasharray="${length} 600"/>
            <circle data-sweep r="89" stroke="#34dfff" stroke-width="10" filter="url(#bloom)" stroke-dasharray="${length} 600"/>
            <circle data-sweep r="89" stroke="url(#aqua)" stroke-width="7" stroke-dasharray="${length} 600"/>
          </g>
          ${ticks}
        </g>
        <g data-marker style="transform-origin:0 0">
          <circle cy="-89" r="11" fill="#29eeff" filter="url(#bloom)"/>
          <circle cy="-89" r="8" fill="#efffff" stroke="#52edf9" stroke-width="3"/>
        </g>
        <g text-anchor="middle" fill="#fff" style="font-family:Arial,'Microsoft JhengHei',sans-serif">
          <text data-months y="11" font-weight="700" letter-spacing="-1.5"></text>
          <text y="47" font-size="25" font-weight="600" fill="#e0f5ff">期</text>
        </g>
        <path d="M-43 38h20M23 38h20" stroke="#a2e6ff" stroke-opacity=".75" stroke-width="1.6"/>
      </svg>`.replace(/(id="|url\(#)/g, '$1' + prefix);

    const label = element.querySelector('[data-months]');
    const marker = element.querySelector('[data-marker]');
    const arcs = element.querySelectorAll('[data-sweep]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let initialized = false;
    function update(months) {
      const index = terms.indexOf(Number(months));
      if (index === -1) return;
      const ratio = index / (terms.length - 1);
      const easing = initialized && !reduce.matches ? '420ms cubic-bezier(.2,.8,.25,1)' : '0s';
      label.textContent = terms[index];
      label.setAttribute('font-size', months >= 100 ? '59' : '74');
      marker.style.transition = 'transform ' + easing;
      marker.style.transform = 'rotate(' + (sweep * ratio - 135) + 'deg)';
      for (const arc of arcs) {
        arc.style.transition = 'stroke-dashoffset ' + easing;
        arc.style.strokeDashoffset = length * (1 - ratio);
      }
      initialized = true;
    }
    update(60);
    return update;
  };
})();
