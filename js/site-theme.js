/*
 * Site themes and animated backgrounds for the portfolio.
 *
 * Adds a small round button in the bottom-left corner. Visitors pick:
 *   - a color theme: Classic (the original black and yellow look), Ocean, Forest, Purple, Sunset
 *   - a background animation: Off, Particles, Data Rain, Retro Grid, Hex Grid
 * Choices are remembered in the visitor's browser. "Classic" changes nothing, so with it
 * the site looks exactly as designed. The AI chat window follows the theme color.
 */
(function () {
	'use strict';

	var THEMES = [
		{ id: 'classic', name: 'Classic', accent: '#ffbd39', bg: '#000000', surface: '#191919', surface2: '#1a1a1a' },
		{ id: 'ocean', name: 'Ocean', accent: '#38bdf8', bg: '#050f1a', surface: '#0b1e30', surface2: '#12304a' },
		{ id: 'forest', name: 'Forest', accent: '#4ade80', bg: '#04110a', surface: '#0b2216', surface2: '#123321' },
		{ id: 'purple', name: 'Purple', accent: '#c084fc', bg: '#0c0717', surface: '#1a1030', surface2: '#281a48' },
		{ id: 'sunset', name: 'Sunset', accent: '#fb923c', bg: '#140806', surface: '#2a120c', surface2: '#3d1c12' }
	];
	var ANIMS = [
		{ id: 'off', name: 'Off' },
		{ id: 'particles', name: 'Particles' },
		{ id: 'rain', name: 'Data Rain' },
		{ id: 'grid', name: 'Retro Grid' },
		{ id: 'hex', name: 'Hex Grid' }
	];
	var THEME_KEY = 'site-theme';
	var ANIM_KEY = 'site-anim';

	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function load(key) {
		try { return localStorage.getItem(key); } catch (e) { return null; }
	}
	function save(key, value) {
		try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: choice lasts for this visit */ }
	}
	function find(list, id) {
		for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
		return list[0];
	}

	/* ---------------------------------------------------------------
	 * Theme CSS. Every rule sits under :where(html[data-site-theme]),
	 * which adds no specificity, so each one replaces exactly the
	 * original rule it mirrors. Without the attribute (Classic) none apply.
	 * ------------------------------------------------------------- */
	var T = ':where(html[data-site-theme]) ';
	function rules(selectors, body) {
		return selectors.split('|').map(function (s) { return T + s.trim(); }).join(',') + '{' + body + '}';
	}
	var A = 'var(--st-accent)';

	var THEME_CSS = [
		/* Backgrounds */
		rules('body', 'background:var(--st-bg)'),
		rules('.bg-dark|.ftco-counter .block-18', 'background:var(--st-surface)'),
		rules('.progress', 'background:var(--st-surface2)'),
		rules('.ftco-footer', 'background:var(--st-bg)'),
		rules('.ftco-navbar-light.scrolled', 'background:var(--st-bg)!important'),
		'@media (max-width:991.98px){' + rules('.ftco-navbar-light', 'background:var(--st-bg)!important') + '}',

		/* Accent text */
		rules('a|a:hover|a:focus|.ftco-navbar-light .navbar-nav > .nav-item .nav-link.active|.ftco-navbar-light .navbar-nav > .nav-item.active > a|' +
			'.ftco-navbar-light .navbar-toggler:hover|.ftco-navbar-light .navbar-toggler:focus|' +
			'.owl-carousel.home-slider .slider-item .slider-text .subheading|.owl-carousel.home-slider .slider-item .slider-text h1 span|' +
			'.owl-carousel.home-slider .owl-nav .owl-prev:hover span:before|.owl-carousel.home-slider .owl-nav .owl-next:hover span:before|' +
			'.slider-text .breadcrumbs span a:hover|.slider-text .breadcrumbs span a:hover i|' +
			'.ftco-about .counter-wrap .text p span.number|.resume-wrap .date|.services-1 .icon i|.services-1 .desc span|' +
			'.ftco-hireme h2 span|.footer-small-nav > li a:hover|.footer-small-nav > li a:focus|.media .ftco-icon span|' +
			'.ftco-counter .text strong.number|.ftco-counter .ftco-number|.blog-entry .meta span|.blog-entry .meta a|' +
			'.contact-section .box .icon span|.categories li a:hover|.sidelink li a:hover', 'color:' + A),
		rules('.text-primary|.ftco-navbar-light.scrolled .nav-item.active > a|.ftco-navbar-light.scrolled .nav-link.active|' +
			'.btn.btn-primary.btn-outline-primary', 'color:' + A + '!important'),

		/* Accent backgrounds */
		rules('.ftco-navbar-light .navbar-nav > .nav-item > .nav-link span:before|.ftco-navbar-light .navbar-nav > .nav-item.cta > a|' +
			'.ftco-navbar-light .navbar-nav > .nav-item.cta > a:hover|.ftco-navbar-light.scrolled .nav-item.cta > a|' +
			'.bg-primary|.btn.btn-primary|.btn.btn-white.btn-outline-white:hover|.services-1 .desc h3:after|.services-1:hover|' +
			'.progress-bar|.progress-bar:after|.ftco-hireme|.project .overlay', 'background:' + A),
		rules('.bg-primary|.btn.btn-primary:hover|.btn.btn-primary.btn-outline-primary:hover', 'background:' + A + '!important'),
		rules('.skill-mf .progress .progress-bar', 'background-color:' + A),

		/* Accent borders */
		rules('.ftco-navbar-light .navbar-nav > .nav-item.cta > a|.ftco-navbar-light .navbar-nav > .nav-item.cta > a:hover|' +
			'.owl-carousel.home-slider .slider-item .slider-text .btn-custom', 'border-color:' + A),
		rules('.ftco-navbar-light.scrolled .nav-item.cta.cta-colored span', 'border-color:' + A),
		rules('.btn.btn-primary|.btn.btn-primary:hover|.btn.btn-primary.btn-outline-primary', 'border-color:' + A + '!important'),
		rules('::selection', 'background:' + A + ';color:#000')
	].join('');

	/* Switcher button, panel, and the animated backgrounds */
	var UI_CSS = [
		'.st-root,.st-root *{box-sizing:border-box;font-family:Poppins,Arial,sans-serif}',
		'.st-btn{position:fixed;left:22px;bottom:22px;z-index:99990;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;background:var(--st-accent,#ffbd39);color:#111;box-shadow:0 8px 24px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;transition:transform .2s}',
		'.st-btn:hover{transform:scale(1.08) rotate(-12deg)}',
		'.st-btn svg{width:24px;height:24px}',
		'.st-root button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
		'.st-panel{position:fixed;left:22px;bottom:82px;z-index:99991;width:272px;max-width:calc(100vw - 24px);background:#141414;border:1px solid #2e2e2e;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.6);padding:16px;display:none;color:#ddd}',
		'.st-panel.st-open{display:block;animation:st-in .2s ease-out}',
		'@keyframes st-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
		'.st-h{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#9a9a9a}',
		
		'.st-themes{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:16px}',
		'.st-theme{background:transparent;border:0;padding:0;cursor:pointer;color:#bbb;font-size:10.5px;display:flex;flex-direction:column;align-items:center;gap:5px}',
		'.st-dot{width:38px;height:38px;border-radius:50%;border:2px solid #333;display:block;position:relative;overflow:hidden}',
		'.st-dot i{position:absolute;right:0;bottom:0;width:50%;height:50%;border-top-left-radius:100%}',
		'.st-theme[aria-pressed="true"]{color:#fff}',
		'.st-theme[aria-pressed="true"] .st-dot{border-color:#fff;box-shadow:0 0 0 2px var(--st-accent,#ffbd39)}',
		'.st-anims{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
		'.st-anim{background:#242424;border:1px solid #3a3a3a;color:#ddd;font-size:12.5px;padding:8px 6px;border-radius:10px;cursor:pointer}',
		'.st-anim[aria-pressed="true"]{background:var(--st-accent,#ffbd39);border-color:var(--st-accent,#ffbd39);color:#111;font-weight:600}',
		'#st-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}',
		'@media (max-width:480px){.st-btn{left:14px;bottom:14px;width:44px;height:44px}.st-panel{left:12px;bottom:70px}}',
		'@media (prefers-reduced-motion:reduce){.st-panel.st-open{animation:none}.st-btn{transition:none}}'
	].join('');

	var ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 000 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0022 9.8C22 5.5 17.5 2 12 2zM6.5 12a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3-4a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm5 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm3 4a1.5 1.5 0 110-3 1.5 1.5 0 010 3z"/></svg>';

	/* ---------------------------------------------------------------
	 * Apply a theme: Classic removes the attribute, so the original CSS rules alone.
	 * ------------------------------------------------------------- */
	var root = document.documentElement;
	var theme = find(THEMES, load(THEME_KEY));
	var savedAnim = load(ANIM_KEY);
	if (savedAnim === 'glow') savedAnim = 'particles'; // Glow was removed
	var anim = find(ANIMS, savedAnim || (reduceMotion ? 'off' : 'particles'));

	function applyTheme(t) {
		theme = t;
		root.style.setProperty('--st-accent', t.accent);
		root.style.setProperty('--st-bg', t.bg);
		root.style.setProperty('--st-surface', t.surface);
		root.style.setProperty('--st-surface2', t.surface2);
		if (t.id === 'classic') root.removeAttribute('data-site-theme');
		else root.setAttribute('data-site-theme', t.id);
		if (particles) particles.recolor();
	}

	// Theme CSS goes in now (in <head>), so a saved theme shows without a flash of the default.
	var themeStyle = document.createElement('style');
	themeStyle.textContent = THEME_CSS + UI_CSS;
	(document.head || root).appendChild(themeStyle);
	var particles = null;
	applyTheme(theme);

	/* ---------------------------------------------------------------
	 * Particles: drifting dots in the theme color, joined by faint lines.
	 * ------------------------------------------------------------- */
	/* Also draws the other canvas backgrounds: mode is 'particles', 'rain' (falling 0s and 1s),
	   'grid' (retro grid floor scrolling to a horizon) or 'hex' (honeycomb cells lighting up). */
	function Particles(mode) {
		var canvas = document.createElement('canvas');
		canvas.id = 'st-canvas';
		canvas.setAttribute('aria-hidden', 'true');
		document.body.insertBefore(canvas, document.body.firstChild);
		var ctx = canvas.getContext('2d');
		var dots = [], w = 0, h = 0, raf = 0, rgb = '255,189,57';
		var LINK = 130;
		var drops = [], lastRain = 0, RAIN = 16;
		var cells = [], HEX = 26;

		function c(a) { return 'rgba(' + rgb + ',' + a + ')'; }

		function setup() {
			var i, x, y, r;
			if (mode === 'rain') {
				var cols = Math.ceil(w / RAIN);
				while (drops.length < cols) drops.push(Math.random() * -50);
				drops.length = cols;
			} else if (mode === 'hex') {
				cells = [];
				var dx = HEX * Math.sqrt(3), dy = HEX * 1.5;
				for (y = 0, r = 0; y < h + HEX; y += dy, r++) {
					for (x = (r % 2) * dx / 2; x < w + HEX; x += dx) cells.push({ x: x, y: y, a: 0 });
				}
			}
		}

		function drawRain(t) {
			if (t - lastRain < 60) return;
			lastRain = t;
			ctx.globalCompositeOperation = 'destination-out';
			ctx.fillStyle = 'rgba(0,0,0,0.16)';
			ctx.fillRect(0, 0, w, h);
			ctx.globalCompositeOperation = 'source-over';
			ctx.font = '14px monospace';
			for (var i = 0; i < drops.length; i++) {
				var y = drops[i] * RAIN;
				ctx.fillStyle = c(Math.random() < 0.08 ? 0.75 : 0.32);
				ctx.fillText(Math.random() < 0.5 ? '0' : '1', i * RAIN, y);
				if (y > h && Math.random() > 0.975) drops[i] = 0; else drops[i]++;
			}
		}

		function drawGrid(t) {
			ctx.clearRect(0, 0, w, h);
			var hz = h * 0.5, k = (t / 1800) % 1, i, z, y;
			var g = ctx.createLinearGradient(0, hz - 80, 0, hz + 10);
			g.addColorStop(0, c(0)); g.addColorStop(1, c(0.16));
			ctx.fillStyle = g; ctx.fillRect(0, hz - 80, w, 90);
			ctx.lineWidth = 1;
			for (i = 0; i < 16; i++) {
				z = (i + k) / 16; y = hz + (h - hz) * z * z;
				ctx.strokeStyle = c((0.05 + 0.3 * z).toFixed(3));
				ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
			}
			ctx.strokeStyle = c(0.18);
			for (i = -14; i <= 14; i++) {
				ctx.beginPath(); ctx.moveTo(w / 2 + i * 10, hz); ctx.lineTo(w / 2 + i * w / 8, h); ctx.stroke();
			}
		}

		function drawHex() {
			ctx.clearRect(0, 0, w, h);
			if (Math.random() < 0.3 && cells.length) cells[Math.floor(Math.random() * cells.length)].a = 1;
			ctx.lineWidth = 1;
			for (var n = 0; n < cells.length; n++) {
				var o = cells[n];
				ctx.beginPath();
				for (var i = 0; i < 6; i++) {
					var an = Math.PI / 3 * i + Math.PI / 6;
					var x = o.x + (HEX - 2) * Math.cos(an), y = o.y + (HEX - 2) * Math.sin(an);
					if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
				}
				ctx.closePath();
				if (o.a > 0.01) { ctx.fillStyle = c((o.a * 0.22).toFixed(3)); ctx.fill(); o.a *= 0.975; }
				ctx.strokeStyle = c((0.06 + o.a * 0.4).toFixed(3));
				ctx.stroke();
			}
		}

		function hexToRgb(hex) {
			var n = parseInt(hex.slice(1), 16);
			return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
		}

		function size() {
			var dpr = Math.min(window.devicePixelRatio || 1, 2);
			w = window.innerWidth;
			h = window.innerHeight;
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			var count = Math.max(24, Math.min(80, Math.round(w * h / 16000)));
			while (dots.length < count) {
				dots.push({
					x: Math.random() * w, y: Math.random() * h,
					vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
					r: Math.random() * 1.6 + 0.8
				});
			}
			dots.length = count;
			setup();
		}

		function frame(t) {
			if (mode !== 'particles') {
				if (mode === 'rain') drawRain(t || 0);
				else if (mode === 'grid') drawGrid(t || 0);
				else drawHex();
				raf = requestAnimationFrame(frame);
				return;
			}
			ctx.clearRect(0, 0, w, h);
			for (var i = 0; i < dots.length; i++) {
				var d = dots[i];
				d.x += d.vx; d.y += d.vy;
				if (d.x < -10) d.x = w + 10; else if (d.x > w + 10) d.x = -10;
				if (d.y < -10) d.y = h + 10; else if (d.y > h + 10) d.y = -10;
				for (var j = i + 1; j < dots.length; j++) {
					var e = dots[j], dx = d.x - e.x, dy = d.y - e.y, dist = dx * dx + dy * dy;
					if (dist < LINK * LINK) {
						ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.22 * (1 - Math.sqrt(dist) / LINK)).toFixed(3) + ')';
						ctx.lineWidth = 1;
						ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke();
					}
				}
				ctx.fillStyle = 'rgba(' + rgb + ',0.75)';
				ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
			}
			raf = requestAnimationFrame(frame);
		}

		function onVisibility() {
			cancelAnimationFrame(raf);
			if (!document.hidden) raf = requestAnimationFrame(frame);
		}

		this.recolor = function () { rgb = hexToRgb(theme.accent); };
		this.destroy = function () {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', size);
			document.removeEventListener('visibilitychange', onVisibility);
			canvas.parentNode.removeChild(canvas);
		};

		this.recolor();
		size();
		window.addEventListener('resize', size);
		document.addEventListener('visibilitychange', onVisibility);
		raf = requestAnimationFrame(frame);
	}

	function applyAnim(a) {
		anim = a;
		if (particles) { particles.destroy(); particles = null; }
		if (a.id !== 'off' && window.requestAnimationFrame && document.createElement('canvas').getContext) {
			particles = new Particles(a.id);
		}
	}

	/* ---------------------------------------------------------------
	 * Switcher button and panel
	 * ------------------------------------------------------------- */
	function initUI() {
		var wrap = document.createElement('div');
		wrap.className = 'st-root';

		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'st-btn';
		btn.innerHTML = ICON;
		btn.title = 'Change theme';
		btn.setAttribute('aria-label', 'Change theme and background');
		btn.setAttribute('aria-expanded', 'false');

		var panel = document.createElement('div');
		panel.className = 'st-panel';
		panel.setAttribute('role', 'dialog');
		panel.setAttribute('aria-label', 'Theme and background');

		var html = '<p class="st-h">Theme</p><div class="st-themes">';
		THEMES.forEach(function (t) {
			html += '<button type="button" class="st-theme" data-theme="' + t.id + '" aria-pressed="false">' +
				'<span class="st-dot" style="background:' + t.surface + '"><i style="background:' + t.accent + '"></i></span>' + t.name + '</button>';
		});
		html += '</div><p class="st-h">Background animation</p><div class="st-anims">';
		ANIMS.forEach(function (a) {
			html += '<button type="button" class="st-anim" data-anim="' + a.id + '" aria-pressed="false">' + a.name + '</button>';
		});
		panel.innerHTML = html + '</div>';

		function mark() {
			var i, b = panel.querySelectorAll('[data-theme]');
			for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].getAttribute('data-theme') === theme.id));
			b = panel.querySelectorAll('[data-anim]');
			for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].getAttribute('data-anim') === anim.id));
		}

		panel.addEventListener('click', function (e) {
			var t = e.target.closest ? e.target.closest('[data-theme],[data-anim]') : null;
			if (!t) return;
			if (t.getAttribute('data-theme')) {
				applyTheme(find(THEMES, t.getAttribute('data-theme')));
				save(THEME_KEY, theme.id);
			} else {
				applyAnim(find(ANIMS, t.getAttribute('data-anim')));
				save(ANIM_KEY, anim.id);
			}
			mark();
		});

		function toggle(show) {
			panel.classList.toggle('st-open', show);
			btn.setAttribute('aria-expanded', String(show));
			if (show) mark();
		}
		btn.addEventListener('click', function (e) {
			e.stopPropagation();
			toggle(!panel.classList.contains('st-open'));
		});
		document.addEventListener('click', function (e) {
			if (panel.classList.contains('st-open') && !panel.contains(e.target)) toggle(false);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && panel.classList.contains('st-open')) { toggle(false); btn.focus(); }
		});

		wrap.appendChild(panel);
		wrap.appendChild(btn);
		document.body.appendChild(wrap);
		applyAnim(anim);
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
	else initUI();
})();
