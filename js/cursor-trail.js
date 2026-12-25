/* A soft glowing trail in the theme color that follows the mouse.
   Only with a mouse (not on touch screens), and off when the device asks for reduced motion. */
(function () {
	if (!window.matchMedia || !window.requestAnimationFrame) return;
	if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var canvas = document.createElement('canvas');
	canvas.id = 'cursor-trail';
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99980';
	var ctx = canvas.getContext('2d');
	if (!ctx) return;
	document.body.appendChild(canvas);

	var w = 0, h = 0, points = [], raf = 0, rgb = '255,189,57', lastColor = 0;

	function size() {
		var d = Math.min(window.devicePixelRatio || 1, 2);
		w = window.innerWidth; h = window.innerHeight;
		canvas.width = w * d; canvas.height = h * d;
		ctx.setTransform(d, 0, 0, d, 0, 0);
	}

	function readColor() {
		var hex = getComputedStyle(document.documentElement).getPropertyValue('--st-accent').trim() || '#ffbd39';
		if (/^#[0-9a-f]{6}$/i.test(hex)) {
			var n = parseInt(hex.slice(1), 16);
			rgb = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
		}
	}

	function frame(t) {
		if (t - lastColor > 1000) { readColor(); lastColor = t; }
		ctx.clearRect(0, 0, w, h);
		for (var i = points.length - 1; i >= 0; i--) {
			var p = points[i];
			p.life -= 0.045;
			if (p.life <= 0) { points.splice(i, 1); continue; }
			ctx.fillStyle = 'rgba(' + rgb + ',' + (p.life * 0.5).toFixed(3) + ')';
			ctx.beginPath();
			ctx.arc(p.x, p.y, 1.5 + p.life * 4.5, 0, Math.PI * 2);
			ctx.fill();
		}
		raf = points.length ? requestAnimationFrame(frame) : 0;
	}

	window.addEventListener('mousemove', function (e) {
		points.push({ x: e.clientX, y: e.clientY, life: 1 });
		if (points.length > 40) points.shift();
		if (!raf) raf = requestAnimationFrame(frame);
	}, { passive: true });
	window.addEventListener('resize', size);
	document.addEventListener('mouseleave', function () { points = []; });
	size();
	readColor();
})();
