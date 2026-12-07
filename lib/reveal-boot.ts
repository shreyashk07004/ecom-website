/** Inline, pre-hydration: opt in to reveal styles early to avoid a flash, with a safety net. */
export const revealBootScript = `(function(){try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('js-reveal');setTimeout(function(){if(!window.__revealReady){d.classList.remove('js-reveal');}},4000);}catch(e){}})();`;
