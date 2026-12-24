/*
 * Reading-progress bar along the top edge and a back-to-top button
 * (bottom right, above the AI chat button). Both follow the site theme
 * color (--st-accent from js/site-theme.js).
 */
(function () {
	'use strict';

	var css =
		'#sx-progress{position:fixed;top:0;left:0;height:3px;width:100%;z-index:100000;pointer-events:none;' +
		'background:var(--st-accent,#ffbd39);transform-origin:0 50%;transform:scaleX(0);box-shadow:0 0 8px var(--st-accent,#ffbd39)}' +
		'#sx-top{position:fixed;right:28px;bottom:96px;z-index:99997;width:46px;height:46px;border-radius:50%;cursor:pointer;' +
		'border:1px solid var(--st-accent,#ffbd39);background:rgba(20,20,20,.85);color:var(--st-accent,#ffbd39);' +
		'display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transform:translateY(12px);' +
		'transition:opacity .25s ease,transform .25s ease,visibility .25s,background .2s,color .2s}' +
		'#sx-top.sx-show{opacity:1;visibility:visible;transform:none}' +
		'#sx-top:hover,#sx-top:focus-visible{background:var(--st-accent,#ffbd39);color:#111;outline:none}' +
		'#sx-top svg{width:20px;height:20px}' +
		'@media (max-width:575.98px){#sx-top{right:24px;bottom:92px;width:42px;height:42px}}' +
		'@media (prefers-reduced-motion:reduce){#sx-top{transition:none}}';

	var style = document.createElement('style');
	style.textContent = css;
	document.head.appendChild(style);

	var bar = document.createElement('div');
	bar.id = 'sx-progress';
	bar.setAttribute('aria-hidden', 'true');

	var btn = document.createElement('button');
	btn.id = 'sx-top';
	btn.type = 'button';
	btn.title = 'Back to top';
	btn.setAttribute('aria-label', 'Back to top');
	btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';

	document.body.appendChild(bar);
	document.body.appendChild(btn);

	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	btn.addEventListener('click', function () {
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
	});

	var ticking = false;
	function update() {
		ticking = false;
		var doc = document.documentElement;
		var y = window.pageYOffset || doc.scrollTop;
		var max = doc.scrollHeight - window.innerHeight;
		bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
		btn.classList.toggle('sx-show', y > window.innerHeight * 0.8);
	}
	window.addEventListener('scroll', function () {
		if (!ticking) { ticking = true; requestAnimationFrame(update); }
	}, { passive: true });
	window.addEventListener('resize', update);
	update();
})();
